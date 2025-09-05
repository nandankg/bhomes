from rest_framework import generics, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Min
from .models import City, Accommodation, AccommodationImage, RoomType
from .serializers import (
    CitySerializer,
    AccommodationListSerializer,
    AccommodationDetailSerializer,
    AccommodationCreateUpdateSerializer,
    AccommodationSearchSerializer,
    AccommodationImageSerializer,
    RoomTypeSerializer
)

class CityListView(generics.ListAPIView):
    queryset = City.objects.all().order_by('name')
    serializer_class = CitySerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'state']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        popular_only = self.request.query_params.get('popular', None)
        
        if popular_only == 'true':
            queryset = queryset.filter(is_popular=True)
        
        return queryset

class AccommodationListView(generics.ListAPIView):
    queryset = Accommodation.objects.filter(status='active')
    serializer_class = AccommodationListSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['accommodation_type', 'gender_preference', 'city', 'is_featured']
    search_fields = ['title', 'description', 'city__name', 'address']
    ordering_fields = ['rent_per_month', 'created_at', 'available_rooms']
    ordering = ['-is_featured', '-created_at']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Apply additional filters
        min_rent = self.request.query_params.get('min_rent')
        max_rent = self.request.query_params.get('max_rent')
        amenities = self.request.query_params.getlist('amenities')
        room_type = self.request.query_params.get('room_type')
        available_only = self.request.query_params.get('available_only', 'true')
        
        if min_rent:
            queryset = queryset.filter(rent_per_month__gte=min_rent)
        
        if max_rent:
            queryset = queryset.filter(rent_per_month__lte=max_rent)
        
        if amenities:
            for amenity in amenities:
                queryset = queryset.filter(amenities__contains=[amenity])
        
        if room_type:
            queryset = queryset.filter(room_types__room_type=room_type).distinct()
        
        if available_only.lower() == 'true':
            queryset = queryset.filter(available_rooms__gt=0)
        
        return queryset

@api_view(['POST'])
@permission_classes([AllowAny])
def accommodation_search(request):
    """Advanced search with filters"""
    serializer = AccommodationSearchSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    filters = serializer.validated_data
    queryset = Accommodation.objects.filter(status='active')
    
    # Apply filters
    if 'city' in filters:
        queryset = queryset.filter(
            Q(city__name__icontains=filters['city']) |
            Q(address__icontains=filters['city'])
        )
    
    if 'accommodation_type' in filters:
        queryset = queryset.filter(accommodation_type=filters['accommodation_type'])
    
    if 'gender_preference' in filters:
        queryset = queryset.filter(gender_preference=filters['gender_preference'])
    
    if 'min_rent' in filters:
        queryset = queryset.filter(rent_per_month__gte=filters['min_rent'])
    
    if 'max_rent' in filters:
        queryset = queryset.filter(rent_per_month__lte=filters['max_rent'])
    
    if 'amenities' in filters:
        for amenity in filters['amenities']:
            queryset = queryset.filter(amenities__contains=[amenity])
    
    if 'room_type' in filters:
        queryset = queryset.filter(room_types__room_type=filters['room_type']).distinct()
    
    if filters.get('available_only', True):
        queryset = queryset.filter(available_rooms__gt=0)
    
    # Ordering
    if filters.get('featured_first', False):
        queryset = queryset.order_by('-is_featured', '-created_at')
    else:
        queryset = queryset.order_by('-created_at')
    
    # Pagination
    page_size = request.data.get('page_size', 10)
    page = request.data.get('page', 1)
    
    start = (page - 1) * page_size
    end = start + page_size
    
    total_count = queryset.count()
    results = queryset[start:end]
    
    return Response({
        'count': total_count,
        'page': page,
        'page_size': page_size,
        'total_pages': (total_count + page_size - 1) // page_size,
        'results': AccommodationListSerializer(results, many=True).data
    })

class AccommodationDetailView(generics.RetrieveAPIView):
    queryset = Accommodation.objects.filter(status='active')
    serializer_class = AccommodationDetailSerializer
    permission_classes = [AllowAny]

class AccommodationCreateView(generics.CreateAPIView):
    queryset = Accommodation.objects.all()
    serializer_class = AccommodationCreateUpdateSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        # Only owners can create accommodations
        if self.request.user.user_type != 'owner':
            return Response({'error': 'Only owners can create accommodations'}, 
                          status=status.HTTP_403_FORBIDDEN)
        serializer.save()

class AccommodationUpdateView(generics.UpdateAPIView):
    queryset = Accommodation.objects.all()
    serializer_class = AccommodationCreateUpdateSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Users can only update their own accommodations
        return super().get_queryset().filter(owner=self.request.user)

class AccommodationDeleteView(generics.DestroyAPIView):
    queryset = Accommodation.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Users can only delete their own accommodations
        return super().get_queryset().filter(owner=self.request.user)

class OwnerAccommodationsView(generics.ListAPIView):
    serializer_class = AccommodationListSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'city__name']
    ordering = ['-created_at']
    
    def get_queryset(self):
        # Only show accommodations owned by the current user
        return Accommodation.objects.filter(owner=self.request.user)

@api_view(['GET'])
@permission_classes([AllowAny])
def accommodation_amenities_list(request):
    """Get list of all available amenities"""
    amenities_set = set()
    
    for accommodation in Accommodation.objects.filter(status='active'):
        if accommodation.amenities:
            amenities_set.update(accommodation.amenities)
    
    return Response(sorted(list(amenities_set)))

class AccommodationImageUploadView(generics.CreateAPIView):
    queryset = AccommodationImage.objects.all()
    serializer_class = AccommodationImageSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        accommodation_id = self.request.data.get('accommodation_id')
        try:
            accommodation = Accommodation.objects.get(id=accommodation_id, owner=self.request.user)
            serializer.save(accommodation=accommodation)
        except Accommodation.DoesNotExist:
            return Response({'error': 'Accommodation not found or you do not have permission'}, 
                          status=status.HTTP_403_FORBIDDEN)

class RoomTypeCreateView(generics.CreateAPIView):
    queryset = RoomType.objects.all()
    serializer_class = RoomTypeSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        accommodation_id = self.request.data.get('accommodation_id')
        try:
            accommodation = Accommodation.objects.get(id=accommodation_id, owner=self.request.user)
            serializer.save(accommodation=accommodation)
        except Accommodation.DoesNotExist:
            return Response({'error': 'Accommodation not found or you do not have permission'}, 
                          status=status.HTTP_403_FORBIDDEN)

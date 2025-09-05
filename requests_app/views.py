from rest_framework import generics, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import AccommodationRequest, SavedAccommodation, Review
from .serializers import (
    AccommodationRequestSerializer,
    AccommodationRequestCreateSerializer,
    AccommodationRequestResponseSerializer,
    SavedAccommodationSerializer,
    SavedAccommodationCreateSerializer,
    ReviewSerializer,
    ReviewCreateUpdateSerializer
)

# Accommodation Request Views
class AccommodationRequestCreateView(generics.CreateAPIView):
    serializer_class = AccommodationRequestCreateSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.user_type != 'visitor':
            return Response({'error': 'Only visitors can send requests'}, 
                          status=status.HTTP_403_FORBIDDEN)
        serializer.save()

class VisitorRequestsView(generics.ListAPIView):
    serializer_class = AccommodationRequestSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering = ['-created_at']
    
    def get_queryset(self):
        # Only show requests sent by the current visitor
        return AccommodationRequest.objects.filter(visitor=self.request.user)

class OwnerRequestsView(generics.ListAPIView):
    serializer_class = AccommodationRequestSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering = ['-created_at']
    
    def get_queryset(self):
        # Only show requests for accommodations owned by current user
        status_filter = self.request.query_params.get('status', None)
        queryset = AccommodationRequest.objects.filter(accommodation__owner=self.request.user)
        
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        return queryset

class AccommodationRequestDetailView(generics.RetrieveAPIView):
    serializer_class = AccommodationRequestSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'visitor':
            return AccommodationRequest.objects.filter(visitor=user)
        else:  # owner
            return AccommodationRequest.objects.filter(accommodation__owner=user)

class AccommodationRequestResponseView(generics.UpdateAPIView):
    serializer_class = AccommodationRequestResponseSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Only owners can respond to requests
        return AccommodationRequest.objects.filter(accommodation__owner=self.request.user)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def cancel_request(request, pk):
    """Allow visitors to cancel their pending requests"""
    try:
        accommodation_request = AccommodationRequest.objects.get(
            id=pk,
            visitor=request.user,
            status='pending'
        )
        accommodation_request.status = 'cancelled'
        accommodation_request.save()
        
        return Response({
            'message': 'Request cancelled successfully',
            'data': AccommodationRequestSerializer(accommodation_request).data
        })
    except AccommodationRequest.DoesNotExist:
        return Response({'error': 'Request not found or cannot be cancelled'}, 
                      status=status.HTTP_404_NOT_FOUND)

# Saved Accommodations Views
class SavedAccommodationListView(generics.ListAPIView):
    serializer_class = SavedAccommodationSerializer
    permission_classes = [IsAuthenticated]
    ordering = ['-created_at']
    
    def get_queryset(self):
        return SavedAccommodation.objects.filter(visitor=self.request.user)

class SavedAccommodationCreateView(generics.CreateAPIView):
    serializer_class = SavedAccommodationCreateSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.user_type != 'visitor':
            return Response({'error': 'Only visitors can save accommodations'}, 
                          status=status.HTTP_403_FORBIDDEN)
        serializer.save()

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_saved_accommodation(request, accommodation_id):
    """Remove accommodation from saved list"""
    try:
        saved_accommodation = SavedAccommodation.objects.get(
            visitor=request.user,
            accommodation_id=accommodation_id
        )
        saved_accommodation.delete()
        return Response({'message': 'Accommodation removed from saved list'})
    except SavedAccommodation.DoesNotExist:
        return Response({'error': 'Saved accommodation not found'}, 
                      status=status.HTTP_404_NOT_FOUND)

# Review Views
class ReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering = ['-created_at']
    
    def get_queryset(self):
        accommodation_id = self.request.query_params.get('accommodation_id')
        if accommodation_id:
            return Review.objects.filter(accommodation_id=accommodation_id)
        
        # Return reviews by current user
        return Review.objects.filter(visitor=self.request.user)

class ReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewCreateUpdateSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.user_type != 'visitor':
            return Response({'error': 'Only visitors can write reviews'}, 
                          status=status.HTTP_403_FORBIDDEN)
        serializer.save()

class ReviewUpdateView(generics.UpdateAPIView):
    serializer_class = ReviewCreateUpdateSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Review.objects.filter(visitor=self.request.user)

class ReviewDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Review.objects.filter(visitor=self.request.user)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def accommodation_reviews(request, accommodation_id):
    """Get all reviews for a specific accommodation"""
    reviews = Review.objects.filter(accommodation_id=accommodation_id).order_by('-created_at')
    serializer = ReviewSerializer(reviews, many=True)
    
    # Calculate average ratings
    if reviews.exists():
        avg_rating = sum(review.rating for review in reviews) / len(reviews)
        avg_cleanliness = sum(review.cleanliness_rating for review in reviews if review.cleanliness_rating) / len([r for r in reviews if r.cleanliness_rating]) if any(r.cleanliness_rating for r in reviews) else 0
        avg_location = sum(review.location_rating for review in reviews if review.location_rating) / len([r for r in reviews if r.location_rating]) if any(r.location_rating for r in reviews) else 0
        avg_value = sum(review.value_for_money_rating for review in reviews if review.value_for_money_rating) / len([r for r in reviews if r.value_for_money_rating]) if any(r.value_for_money_rating for r in reviews) else 0
        avg_owner_behavior = sum(review.owner_behavior_rating for review in reviews if review.owner_behavior_rating) / len([r for r in reviews if r.owner_behavior_rating]) if any(r.owner_behavior_rating for r in reviews) else 0
    else:
        avg_rating = avg_cleanliness = avg_location = avg_value = avg_owner_behavior = 0
    
    return Response({
        'reviews': serializer.data,
        'total_reviews': reviews.count(),
        'averages': {
            'overall': round(avg_rating, 1),
            'cleanliness': round(avg_cleanliness, 1),
            'location': round(avg_location, 1),
            'value_for_money': round(avg_value, 1),
            'owner_behavior': round(avg_owner_behavior, 1)
        }
    })

# Dashboard Views
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def visitor_dashboard(request):
    """Get visitor dashboard data"""
    user = request.user
    
    if user.user_type != 'visitor':
        return Response({'error': 'Only visitors can access visitor dashboard'}, 
                      status=status.HTTP_403_FORBIDDEN)
    
    # Get recent requests
    recent_requests = AccommodationRequest.objects.filter(visitor=user).order_by('-created_at')[:5]
    
    # Get saved accommodations
    saved_accommodations = SavedAccommodation.objects.filter(visitor=user).order_by('-created_at')[:5]
    
    # Get statistics
    stats = {
        'total_requests': AccommodationRequest.objects.filter(visitor=user).count(),
        'pending_requests': AccommodationRequest.objects.filter(visitor=user, status='pending').count(),
        'accepted_requests': AccommodationRequest.objects.filter(visitor=user, status='accepted').count(),
        'saved_accommodations': SavedAccommodation.objects.filter(visitor=user).count(),
        'reviews_given': Review.objects.filter(visitor=user).count(),
    }
    
    return Response({
        'stats': stats,
        'recent_requests': AccommodationRequestSerializer(recent_requests, many=True).data,
        'saved_accommodations': SavedAccommodationSerializer(saved_accommodations, many=True).data,
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def owner_dashboard(request):
    """Get owner dashboard data"""
    user = request.user
    
    if user.user_type != 'owner':
        return Response({'error': 'Only owners can access owner dashboard'}, 
                      status=status.HTTP_403_FORBIDDEN)
    
    from accommodations.models import Accommodation
    from accommodations.serializers import AccommodationListSerializer
    
    # Get recent requests
    recent_requests = AccommodationRequest.objects.filter(
        accommodation__owner=user
    ).order_by('-created_at')[:5]
    
    # Get accommodations
    accommodations = Accommodation.objects.filter(owner=user).order_by('-created_at')[:5]
    
    # Get statistics
    stats = {
        'total_accommodations': Accommodation.objects.filter(owner=user).count(),
        'active_accommodations': Accommodation.objects.filter(owner=user, status='active').count(),
        'total_requests': AccommodationRequest.objects.filter(accommodation__owner=user).count(),
        'pending_requests': AccommodationRequest.objects.filter(accommodation__owner=user, status='pending').count(),
        'total_reviews': Review.objects.filter(accommodation__owner=user).count(),
    }
    
    return Response({
        'stats': stats,
        'recent_requests': AccommodationRequestSerializer(recent_requests, many=True).data,
        'recent_accommodations': AccommodationListSerializer(accommodations, many=True).data,
    })

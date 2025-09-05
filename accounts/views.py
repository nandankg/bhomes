from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.contrib.auth import authenticate
from .models import User
from .serializers import (
    UserRegistrationSerializer,
    CustomTokenObtainPairSerializer,
    UserProfileSerializer,
    ChangePasswordSerializer
)

class UserRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        return Response({
            'message': 'User registered successfully',
            'user': UserProfileSerializer(user).data
        }, status=status.HTTP_201_CREATED)

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class UserProfileView(generics.RetrieveUpdateAPIView):
    queryset = User.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        return self.request.user

class ChangePasswordView(generics.UpdateAPIView):
    queryset = User.objects.all()
    serializer_class = ChangePasswordSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        return self.request.user
    
    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = self.get_object()
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        return Response({
            'message': 'Password updated successfully'
        }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_dashboard_stats(request):
    """Get dashboard statistics for the logged-in user"""
    user = request.user
    
    if user.user_type == 'owner':
        from accommodations.models import Accommodation
        from requests_app.models import AccommodationRequest
        
        # Owner statistics
        accommodations = Accommodation.objects.filter(owner=user)
        total_accommodations = accommodations.count()
        active_accommodations = accommodations.filter(status='active').count()
        total_requests = AccommodationRequest.objects.filter(
            accommodation__owner=user
        ).count()
        pending_requests = AccommodationRequest.objects.filter(
            accommodation__owner=user,
            status='pending'
        ).count()
        
        stats = {
            'total_accommodations': total_accommodations,
            'active_accommodations': active_accommodations,
            'total_requests': total_requests,
            'pending_requests': pending_requests
        }
    else:
        # Visitor statistics
        from requests_app.models import AccommodationRequest, SavedAccommodation, Review
        
        total_requests = AccommodationRequest.objects.filter(visitor=user).count()
        pending_requests = AccommodationRequest.objects.filter(
            visitor=user,
            status='pending'
        ).count()
        accepted_requests = AccommodationRequest.objects.filter(
            visitor=user,
            status='accepted'
        ).count()
        saved_accommodations = SavedAccommodation.objects.filter(visitor=user).count()
        reviews_given = Review.objects.filter(visitor=user).count()
        
        stats = {
            'total_requests': total_requests,
            'pending_requests': pending_requests,
            'accepted_requests': accepted_requests,
            'saved_accommodations': saved_accommodations,
            'reviews_given': reviews_given
        }
    
    return Response(stats)

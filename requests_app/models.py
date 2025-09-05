from django.db import models
from django.contrib.auth import get_user_model
from accommodations.models import Accommodation, RoomType

User = get_user_model()

class AccommodationRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
        ('cancelled', 'Cancelled'),
    ]
    
    # Request Details
    visitor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_requests')
    accommodation = models.ForeignKey(Accommodation, on_delete=models.CASCADE, related_name='received_requests')
    room_type = models.ForeignKey(RoomType, on_delete=models.CASCADE, blank=True, null=True, related_name='requests')
    
    # Request Information
    message = models.TextField(help_text="Message from visitor to owner")
    preferred_move_in_date = models.DateField(blank=True, null=True)
    duration_of_stay = models.CharField(
        max_length=50, 
        blank=True, 
        null=True, 
        help_text="e.g., 6 months, 1 year, indefinite"
    )
    number_of_occupants = models.PositiveIntegerField(default=1)
    
    # Contact Information
    visitor_phone = models.CharField(max_length=15, blank=True, null=True)
    visitor_email = models.EmailField(blank=True, null=True)
    
    # Status and Response
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    owner_reply = models.TextField(blank=True, null=True, help_text="Reply from owner")
    owner_phone = models.CharField(max_length=15, blank=True, null=True, help_text="Owner's contact number")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    responded_at = models.DateTimeField(blank=True, null=True)
    
    def __str__(self):
        return f"Request from {self.visitor.username} for {self.accommodation.title}"
    
    @property
    def is_pending(self):
        return self.status == 'pending'
    
    @property
    def owner(self):
        return self.accommodation.owner
    
    def save(self, *args, **kwargs):
        # Set responded_at when status changes from pending
        if self.pk:  # If this is an update
            old_instance = AccommodationRequest.objects.get(pk=self.pk)
            if old_instance.status == 'pending' and self.status != 'pending':
                if not self.responded_at:
                    from django.utils import timezone
                    self.responded_at = timezone.now()
        
        super().save(*args, **kwargs)
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['visitor', 'accommodation']  # Prevent duplicate requests

class SavedAccommodation(models.Model):
    visitor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_accommodations')
    accommodation = models.ForeignKey(Accommodation, on_delete=models.CASCADE, related_name='saved_by')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.visitor.username} saved {self.accommodation.title}"
    
    class Meta:
        unique_together = ['visitor', 'accommodation']
        ordering = ['-created_at']

class Review(models.Model):
    RATING_CHOICES = [
        (1, '1 Star'),
        (2, '2 Stars'),
        (3, '3 Stars'),
        (4, '4 Stars'),
        (5, '5 Stars'),
    ]
    
    visitor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews_given')
    accommodation = models.ForeignKey(Accommodation, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveIntegerField(choices=RATING_CHOICES)
    title = models.CharField(max_length=200, blank=True, null=True)
    comment = models.TextField(blank=True, null=True)
    
    # Additional rating categories
    cleanliness_rating = models.PositiveIntegerField(choices=RATING_CHOICES, blank=True, null=True)
    location_rating = models.PositiveIntegerField(choices=RATING_CHOICES, blank=True, null=True)
    value_for_money_rating = models.PositiveIntegerField(choices=RATING_CHOICES, blank=True, null=True)
    owner_behavior_rating = models.PositiveIntegerField(choices=RATING_CHOICES, blank=True, null=True)
    
    is_verified = models.BooleanField(default=False)  # For verified stays
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Review by {self.visitor.username} for {self.accommodation.title}"
    
    class Meta:
        unique_together = ['visitor', 'accommodation']  # One review per visitor per accommodation
        ordering = ['-created_at']

from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from PIL import Image
import os

User = get_user_model()

class City(models.Model):
    name = models.CharField(max_length=100, unique=True)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100, default='India')
    latitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    is_popular = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.name}, {self.state}"
    
    class Meta:
        verbose_name_plural = "Cities"
        ordering = ['name']

class Accommodation(models.Model):
    ACCOMMODATION_TYPES = [
        ('pg', 'PG (Paying Guest)'),
        ('flat', 'Flat/Apartment'),
    ]
    
    GENDER_PREFERENCES = [
        ('male', 'Male Only'),
        ('female', 'Female Only'),
        ('unisex', 'Unisex/Both'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('pending', 'Pending Approval'),
    ]
    
    # Basic Information
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='accommodations')
    title = models.CharField(max_length=200)
    description = models.TextField()
    accommodation_type = models.CharField(max_length=10, choices=ACCOMMODATION_TYPES)
    
    # Location Information
    city = models.ForeignKey(City, on_delete=models.CASCADE, related_name='accommodations')
    address = models.TextField()
    pincode = models.CharField(max_length=10)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    
    # Pricing Information
    rent_per_month = models.PositiveIntegerField()
    security_deposit = models.PositiveIntegerField(default=0)
    maintenance_charges = models.PositiveIntegerField(default=0)
    
    # Property Details
    gender_preference = models.CharField(max_length=10, choices=GENDER_PREFERENCES)
    total_rooms = models.PositiveIntegerField()
    available_rooms = models.PositiveIntegerField()
    
    # Amenities & Facilities
    amenities = models.JSONField(default=list, blank=True)  # Store as list of amenity names
    
    # Additional Information
    rules_and_regulations = models.TextField(blank=True, null=True)
    nearby_places = models.TextField(blank=True, null=True, help_text="Nearby colleges, hospitals, metro stations, etc.")
    
    # Status and Timestamps
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.title} - {self.city.name}"
    
    @property
    def is_available(self):
        return self.available_rooms > 0 and self.status == 'active'
    
    @property
    def occupancy_rate(self):
        if self.total_rooms == 0:
            return 0
        occupied = self.total_rooms - self.available_rooms
        return (occupied / self.total_rooms) * 100
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['city', 'accommodation_type']),
            models.Index(fields=['rent_per_month']),
            models.Index(fields=['status', 'is_featured']),
        ]

class AccommodationImage(models.Model):
    accommodation = models.ForeignKey(Accommodation, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='accommodation_images/')
    caption = models.CharField(max_length=200, blank=True, null=True)
    is_main = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Image for {self.accommodation.title}"
    
    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        
        # Resize image
        if self.image:
            img = Image.open(self.image.path)
            if img.height > 800 or img.width > 800:
                output_size = (800, 600)
                img.thumbnail(output_size)
                img.save(self.image.path)
    
    class Meta:
        ordering = ['-is_main', '-created_at']

class RoomType(models.Model):
    ROOM_TYPES = [
        ('single', 'Single Occupancy'),
        ('double', 'Double Occupancy'),
        ('triple', 'Triple Occupancy'),
        ('1bhk', '1 BHK'),
        ('2bhk', '2 BHK'),
        ('3bhk', '3 BHK'),
    ]
    
    accommodation = models.ForeignKey(Accommodation, on_delete=models.CASCADE, related_name='room_types')
    room_type = models.CharField(max_length=10, choices=ROOM_TYPES)
    rent_per_month = models.PositiveIntegerField()
    total_rooms = models.PositiveIntegerField()
    available_rooms = models.PositiveIntegerField()
    room_size = models.CharField(max_length=50, blank=True, null=True, help_text="e.g., 10x12 feet")
    has_attached_bathroom = models.BooleanField(default=False)
    has_balcony = models.BooleanField(default=False)
    furnishing_details = models.TextField(blank=True, null=True)
    
    def __str__(self):
        return f"{self.accommodation.title} - {self.get_room_type_display()}"
    
    @property
    def is_available(self):
        return self.available_rooms > 0
    
    class Meta:
        unique_together = ['accommodation', 'room_type']

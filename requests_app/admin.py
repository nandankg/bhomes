from django.contrib import admin
from .models import AccommodationRequest, SavedAccommodation, Review

@admin.register(AccommodationRequest)
class AccommodationRequestAdmin(admin.ModelAdmin):
    list_display = ('visitor', 'accommodation', 'status', 'preferred_move_in_date', 'created_at', 'responded_at')
    list_filter = ('status', 'created_at', 'responded_at')
    search_fields = ('visitor__username', 'accommodation__title', 'message')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'updated_at', 'responded_at')
    
    fieldsets = (
        ('Request Details', {
            'fields': ('visitor', 'accommodation', 'room_type', 'status')
        }),
        ('Request Information', {
            'fields': ('message', 'preferred_move_in_date', 'duration_of_stay', 'number_of_occupants')
        }),
        ('Contact Information', {
            'fields': ('visitor_phone', 'visitor_email')
        }),
        ('Owner Response', {
            'fields': ('owner_reply', 'owner_phone')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'responded_at'),
            'classes': ('collapse',)
        })
    )

@admin.register(SavedAccommodation)
class SavedAccommodationAdmin(admin.ModelAdmin):
    list_display = ('visitor', 'accommodation', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('visitor__username', 'accommodation__title')
    ordering = ('-created_at',)

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('visitor', 'accommodation', 'rating', 'is_verified', 'created_at')
    list_filter = ('rating', 'is_verified', 'created_at')
    search_fields = ('visitor__username', 'accommodation__title', 'title', 'comment')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('visitor', 'accommodation', 'rating', 'is_verified')
        }),
        ('Review Content', {
            'fields': ('title', 'comment')
        }),
        ('Detailed Ratings', {
            'fields': ('cleanliness_rating', 'location_rating', 'value_for_money_rating', 'owner_behavior_rating')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )

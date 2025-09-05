from django.contrib import admin
from .models import City, Accommodation, AccommodationImage, RoomType

@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ('name', 'state', 'country', 'is_popular', 'created_at')
    list_filter = ('is_popular', 'state', 'country')
    search_fields = ('name', 'state')
    ordering = ('name',)

class AccommodationImageInline(admin.TabularInline):
    model = AccommodationImage
    extra = 1

class RoomTypeInline(admin.TabularInline):
    model = RoomType
    extra = 1

@admin.register(Accommodation)
class AccommodationAdmin(admin.ModelAdmin):
    list_display = ('title', 'city', 'owner', 'accommodation_type', 'rent_per_month', 'status', 'is_featured', 'created_at')
    list_filter = ('accommodation_type', 'status', 'is_featured', 'gender_preference', 'city', 'created_at')
    search_fields = ('title', 'owner__username', 'city__name', 'address')
    ordering = ('-created_at',)
    inlines = [RoomTypeInline, AccommodationImageInline]
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('owner', 'title', 'description', 'accommodation_type', 'status', 'is_featured')
        }),
        ('Location', {
            'fields': ('city', 'address', 'pincode', 'latitude', 'longitude')
        }),
        ('Pricing', {
            'fields': ('rent_per_month', 'security_deposit', 'maintenance_charges')
        }),
        ('Property Details', {
            'fields': ('gender_preference', 'total_rooms', 'available_rooms', 'amenities')
        }),
        ('Additional Information', {
            'fields': ('rules_and_regulations', 'nearby_places')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )

@admin.register(AccommodationImage)
class AccommodationImageAdmin(admin.ModelAdmin):
    list_display = ('accommodation', 'caption', 'is_main', 'created_at')
    list_filter = ('is_main', 'created_at')
    search_fields = ('accommodation__title', 'caption')

@admin.register(RoomType)
class RoomTypeAdmin(admin.ModelAdmin):
    list_display = ('accommodation', 'room_type', 'rent_per_month', 'total_rooms', 'available_rooms')
    list_filter = ('room_type', 'has_attached_bathroom', 'has_balcony')
    search_fields = ('accommodation__title',)

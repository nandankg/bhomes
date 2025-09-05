from rest_framework import serializers
from .models import AccommodationRequest, SavedAccommodation, Review
from accounts.serializers import UserPublicSerializer
from accommodations.serializers import AccommodationListSerializer, RoomTypeSerializer

class AccommodationRequestSerializer(serializers.ModelSerializer):
    visitor = UserPublicSerializer(read_only=True)
    accommodation = AccommodationListSerializer(read_only=True)
    room_type = RoomTypeSerializer(read_only=True)
    owner = UserPublicSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_pending = serializers.ReadOnlyField()
    
    class Meta:
        model = AccommodationRequest
        fields = '__all__'
        read_only_fields = ('visitor', 'created_at', 'updated_at', 'responded_at')

class AccommodationRequestCreateSerializer(serializers.ModelSerializer):
    accommodation_id = serializers.IntegerField(write_only=True)
    room_type_id = serializers.IntegerField(write_only=True, required=False)
    
    class Meta:
        model = AccommodationRequest
        fields = ('accommodation_id', 'room_type_id', 'message', 'preferred_move_in_date', 
                 'duration_of_stay', 'number_of_occupants', 'visitor_phone', 'visitor_email')
    
    def validate_accommodation_id(self, value):
        from accommodations.models import Accommodation
        try:
            accommodation = Accommodation.objects.get(id=value, status='active')
            if not accommodation.is_available:
                raise serializers.ValidationError("This accommodation is not available")
            return value
        except Accommodation.DoesNotExist:
            raise serializers.ValidationError("Invalid accommodation ID")
    
    def validate_room_type_id(self, value):
        if value:
            from accommodations.models import RoomType
            try:
                room_type = RoomType.objects.get(id=value)
                if not room_type.is_available:
                    raise serializers.ValidationError("This room type is not available")
                return value
            except RoomType.DoesNotExist:
                raise serializers.ValidationError("Invalid room type ID")
        return value
    
    def validate(self, attrs):
        # Check if user already has a pending request for this accommodation
        user = self.context['request'].user
        accommodation_id = attrs['accommodation_id']
        
        existing_request = AccommodationRequest.objects.filter(
            visitor=user,
            accommodation_id=accommodation_id,
            status='pending'
        ).exists()
        
        if existing_request:
            raise serializers.ValidationError("You already have a pending request for this accommodation")
        
        return attrs
    
    def create(self, validated_data):
        accommodation_id = validated_data.pop('accommodation_id')
        room_type_id = validated_data.pop('room_type_id', None)
        
        from accommodations.models import Accommodation, RoomType
        accommodation = Accommodation.objects.get(id=accommodation_id)
        room_type = RoomType.objects.get(id=room_type_id) if room_type_id else None
        
        return AccommodationRequest.objects.create(
            visitor=self.context['request'].user,
            accommodation=accommodation,
            room_type=room_type,
            **validated_data
        )

class AccommodationRequestResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccommodationRequest
        fields = ('status', 'owner_reply', 'owner_phone')
    
    def validate_status(self, value):
        if value not in ['accepted', 'rejected']:
            raise serializers.ValidationError("Status must be either 'accepted' or 'rejected'")
        return value
    
    def update(self, instance, validated_data):
        # Only owner can respond
        if instance.accommodation.owner != self.context['request'].user:
            raise serializers.ValidationError("Only the owner can respond to this request")
        
        # Can only respond to pending requests
        if instance.status != 'pending':
            raise serializers.ValidationError("This request has already been responded to")
        
        return super().update(instance, validated_data)

class SavedAccommodationSerializer(serializers.ModelSerializer):
    visitor = UserPublicSerializer(read_only=True)
    accommodation = AccommodationListSerializer(read_only=True)
    
    class Meta:
        model = SavedAccommodation
        fields = '__all__'
        read_only_fields = ('visitor', 'created_at')

class SavedAccommodationCreateSerializer(serializers.ModelSerializer):
    accommodation_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = SavedAccommodation
        fields = ('accommodation_id',)
    
    def validate_accommodation_id(self, value):
        from accommodations.models import Accommodation
        try:
            Accommodation.objects.get(id=value, status='active')
            return value
        except Accommodation.DoesNotExist:
            raise serializers.ValidationError("Invalid accommodation ID")
    
    def create(self, validated_data):
        accommodation_id = validated_data.pop('accommodation_id')
        from accommodations.models import Accommodation
        accommodation = Accommodation.objects.get(id=accommodation_id)
        
        saved_accommodation, created = SavedAccommodation.objects.get_or_create(
            visitor=self.context['request'].user,
            accommodation=accommodation
        )
        
        if not created:
            raise serializers.ValidationError("Accommodation is already saved")
        
        return saved_accommodation

class ReviewSerializer(serializers.ModelSerializer):
    visitor = UserPublicSerializer(read_only=True)
    accommodation = AccommodationListSerializer(read_only=True)
    rating_display = serializers.CharField(source='get_rating_display', read_only=True)
    
    class Meta:
        model = Review
        fields = '__all__'
        read_only_fields = ('visitor', 'created_at', 'updated_at', 'is_verified')

class ReviewCreateUpdateSerializer(serializers.ModelSerializer):
    accommodation_id = serializers.IntegerField(write_only=True, required=False)
    
    class Meta:
        model = Review
        fields = ('accommodation_id', 'rating', 'title', 'comment', 'cleanliness_rating',
                 'location_rating', 'value_for_money_rating', 'owner_behavior_rating')
    
    def validate_accommodation_id(self, value):
        if value:
            from accommodations.models import Accommodation
            try:
                Accommodation.objects.get(id=value, status='active')
                return value
            except Accommodation.DoesNotExist:
                raise serializers.ValidationError("Invalid accommodation ID")
        return value
    
    def validate(self, attrs):
        user = self.context['request'].user
        accommodation_id = attrs.get('accommodation_id')
        
        if accommodation_id and not self.instance:  # Creating new review
            existing_review = Review.objects.filter(
                visitor=user,
                accommodation_id=accommodation_id
            ).exists()
            
            if existing_review:
                raise serializers.ValidationError("You have already reviewed this accommodation")
        
        return attrs
    
    def create(self, validated_data):
        accommodation_id = validated_data.pop('accommodation_id')
        from accommodations.models import Accommodation
        accommodation = Accommodation.objects.get(id=accommodation_id)
        
        return Review.objects.create(
            visitor=self.context['request'].user,
            accommodation=accommodation,
            **validated_data
        )
from rest_framework import serializers
from .models import City, Accommodation, AccommodationImage, RoomType
from accounts.serializers import UserPublicSerializer

class CitySerializer(serializers.ModelSerializer):
    accommodation_count = serializers.SerializerMethodField()
    
    class Meta:
        model = City
        fields = ('id', 'name', 'state', 'country', 'latitude', 'longitude', 
                 'is_popular', 'accommodation_count')
    
    def get_accommodation_count(self, obj):
        return obj.accommodations.filter(status='active').count()

class AccommodationImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccommodationImage
        fields = ('id', 'image', 'caption', 'is_main')

class RoomTypeSerializer(serializers.ModelSerializer):
    room_type_display = serializers.CharField(source='get_room_type_display', read_only=True)
    
    class Meta:
        model = RoomType
        fields = ('id', 'room_type', 'room_type_display', 'rent_per_month', 
                 'total_rooms', 'available_rooms', 'room_size', 
                 'has_attached_bathroom', 'has_balcony', 'furnishing_details')

class AccommodationListSerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)
    owner = UserPublicSerializer(read_only=True)
    main_image = serializers.SerializerMethodField()
    accommodation_type_display = serializers.CharField(source='get_accommodation_type_display', read_only=True)
    gender_preference_display = serializers.CharField(source='get_gender_preference_display', read_only=True)
    min_rent = serializers.SerializerMethodField()
    avg_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()
    
    class Meta:
        model = Accommodation
        fields = ('id', 'title', 'city', 'owner', 'accommodation_type', 
                 'accommodation_type_display', 'gender_preference', 
                 'gender_preference_display', 'rent_per_month', 'min_rent',
                 'available_rooms', 'main_image', 'amenities', 'is_featured',
                 'avg_rating', 'total_reviews', 'created_at')
    
    def get_main_image(self, obj):
        main_image = obj.images.filter(is_main=True).first()
        if main_image:
            return AccommodationImageSerializer(main_image).data
        first_image = obj.images.first()
        if first_image:
            return AccommodationImageSerializer(first_image).data
        return None
    
    def get_min_rent(self, obj):
        room_types = obj.room_types.all()
        if room_types:
            return min(rt.rent_per_month for rt in room_types)
        return obj.rent_per_month
    
    def get_avg_rating(self, obj):
        reviews = obj.reviews.all()
        if reviews:
            return sum(review.rating for review in reviews) / len(reviews)
        return 0
    
    def get_total_reviews(self, obj):
        return obj.reviews.count()

class AccommodationDetailSerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)
    owner = UserPublicSerializer(read_only=True)
    images = AccommodationImageSerializer(many=True, read_only=True)
    room_types = RoomTypeSerializer(many=True, read_only=True)
    accommodation_type_display = serializers.CharField(source='get_accommodation_type_display', read_only=True)
    gender_preference_display = serializers.CharField(source='get_gender_preference_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_available = serializers.ReadOnlyField()
    occupancy_rate = serializers.ReadOnlyField()
    avg_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()
    recent_reviews = serializers.SerializerMethodField()
    
    class Meta:
        model = Accommodation
        fields = '__all__'
    
    def get_avg_rating(self, obj):
        reviews = obj.reviews.all()
        if reviews:
            return round(sum(review.rating for review in reviews) / len(reviews), 1)
        return 0
    
    def get_total_reviews(self, obj):
        return obj.reviews.count()
    
    def get_recent_reviews(self, obj):
        from requests_app.serializers import ReviewSerializer
        recent_reviews = obj.reviews.all()[:3]  # Get 3 most recent reviews
        return ReviewSerializer(recent_reviews, many=True).data

class AccommodationCreateUpdateSerializer(serializers.ModelSerializer):
    images = AccommodationImageSerializer(many=True, read_only=True)
    room_types = RoomTypeSerializer(many=True, read_only=True)
    
    class Meta:
        model = Accommodation
        exclude = ('owner', 'created_at', 'updated_at')
    
    def create(self, validated_data):
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)

class AccommodationSearchSerializer(serializers.Serializer):
    city = serializers.CharField(required=False)
    accommodation_type = serializers.ChoiceField(
        choices=Accommodation.ACCOMMODATION_TYPES,
        required=False
    )
    gender_preference = serializers.ChoiceField(
        choices=Accommodation.GENDER_PREFERENCES,
        required=False
    )
    min_rent = serializers.IntegerField(required=False, min_value=0)
    max_rent = serializers.IntegerField(required=False, min_value=0)
    amenities = serializers.ListField(
        child=serializers.CharField(),
        required=False
    )
    room_type = serializers.ChoiceField(
        choices=RoomType.ROOM_TYPES,
        required=False
    )
    available_only = serializers.BooleanField(default=True)
    featured_first = serializers.BooleanField(default=False)
    
    def validate(self, attrs):
        min_rent = attrs.get('min_rent')
        max_rent = attrs.get('max_rent')
        
        if min_rent and max_rent and min_rent > max_rent:
            raise serializers.ValidationError("min_rent cannot be greater than max_rent")
        
        return attrs
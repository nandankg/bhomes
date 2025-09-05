from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from accommodations.models import City, Accommodation, RoomType
from requests_app.models import AccommodationRequest

User = get_user_model()

class Command(BaseCommand):
    help = 'Setup initial data for the application'

    def handle(self, *args, **options):
        self.stdout.write('Setting up initial data...')
        
        # Create superuser
        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser(
                username='admin',
                email='admin@example.com',
                password='admin123',
                user_type='owner'
            )
            self.stdout.write(self.style.SUCCESS('Admin user created'))
        
        # Create sample cities
        cities_data = [
            {'name': 'Delhi', 'state': 'Delhi', 'is_popular': True},
            {'name': 'Mumbai', 'state': 'Maharashtra', 'is_popular': True},
            {'name': 'Bangalore', 'state': 'Karnataka', 'is_popular': True},
            {'name': 'Pune', 'state': 'Maharashtra', 'is_popular': True},
            {'name': 'Hyderabad', 'state': 'Telangana', 'is_popular': True},
            {'name': 'Chennai', 'state': 'Tamil Nadu', 'is_popular': True},
            {'name': 'Kolkata', 'state': 'West Bengal', 'is_popular': False},
            {'name': 'Ahmedabad', 'state': 'Gujarat', 'is_popular': False},
        ]
        
        for city_data in cities_data:
            city, created = City.objects.get_or_create(
                name=city_data['name'],
                defaults=city_data
            )
            if created:
                self.stdout.write(f'Created city: {city.name}')
        
        # Create sample users
        sample_users = [
            {
                'username': 'owner1',
                'email': 'owner1@example.com',
                'password': 'password123',
                'user_type': 'owner',
                'first_name': 'John',
                'last_name': 'Doe'
            },
            {
                'username': 'owner2',
                'email': 'owner2@example.com',
                'password': 'password123',
                'user_type': 'owner',
                'first_name': 'Jane',
                'last_name': 'Smith'
            },
            {
                'username': 'visitor1',
                'email': 'visitor1@example.com',
                'password': 'password123',
                'user_type': 'visitor',
                'first_name': 'Alice',
                'last_name': 'Johnson'
            },
            {
                'username': 'visitor2',
                'email': 'visitor2@example.com',
                'password': 'password123',
                'user_type': 'visitor',
                'first_name': 'Bob',
                'last_name': 'Wilson'
            }
        ]
        
        for user_data in sample_users:
            if not User.objects.filter(username=user_data['username']).exists():
                User.objects.create_user(**user_data)
                self.stdout.write(f'Created user: {user_data["username"]}')
        
        # Create sample accommodations
        delhi = City.objects.get(name='Delhi')
        mumbai = City.objects.get(name='Mumbai')
        bangalore = City.objects.get(name='Bangalore')
        
        owner1 = User.objects.get(username='owner1')
        owner2 = User.objects.get(username='owner2')
        
        sample_accommodations = [
            {
                'owner': owner1,
                'title': 'Comfortable PG in Lajpat Nagar',
                'description': 'Well furnished PG with all amenities near metro station',
                'accommodation_type': 'pg',
                'city': delhi,
                'address': 'Lajpat Nagar, New Delhi',
                'pincode': '110024',
                'rent_per_month': 8000,
                'security_deposit': 16000,
                'maintenance_charges': 1000,
                'gender_preference': 'unisex',
                'total_rooms': 20,
                'available_rooms': 15,
                'amenities': ['WiFi', 'AC', 'Laundry', 'Meals', '24x7 Security', 'Housekeeping']
            },
            {
                'owner': owner1,
                'title': 'Modern Girls PG in Koramangala',
                'description': 'Safe and secure PG for working women with modern amenities',
                'accommodation_type': 'pg',
                'city': bangalore,
                'address': 'Koramangala 4th Block, Bangalore',
                'pincode': '560034',
                'rent_per_month': 12000,
                'security_deposit': 24000,
                'maintenance_charges': 1500,
                'gender_preference': 'female',
                'total_rooms': 15,
                'available_rooms': 8,
                'amenities': ['WiFi', 'AC', 'Gym', 'Meals', '24x7 Security', 'CCTV', 'Housekeeping']
            },
            {
                'owner': owner2,
                'title': 'Spacious 2BHK Flat in Andheri',
                'description': 'Well connected 2BHK apartment with modern amenities',
                'accommodation_type': 'flat',
                'city': mumbai,
                'address': 'Andheri East, Mumbai',
                'pincode': '400069',
                'rent_per_month': 35000,
                'security_deposit': 70000,
                'maintenance_charges': 3000,
                'gender_preference': 'unisex',
                'total_rooms': 2,
                'available_rooms': 1,
                'amenities': ['WiFi', 'AC', 'Gym', 'Swimming Pool', '24x7 Security', 'Parking', 'Lift']
            }
        ]
        
        for acc_data in sample_accommodations:
            accommodation, created = Accommodation.objects.get_or_create(
                title=acc_data['title'],
                defaults=acc_data
            )
            if created:
                self.stdout.write(f'Created accommodation: {accommodation.title}')
                
                # Add room types
                if accommodation.accommodation_type == 'pg':
                    room_types_data = [
                        {
                            'accommodation': accommodation,
                            'room_type': 'single',
                            'rent_per_month': acc_data['rent_per_month'] + 2000,
                            'total_rooms': 5,
                            'available_rooms': 3,
                            'has_attached_bathroom': True,
                            'has_balcony': False
                        },
                        {
                            'accommodation': accommodation,
                            'room_type': 'double',
                            'rent_per_month': acc_data['rent_per_month'],
                            'total_rooms': 10,
                            'available_rooms': 8,
                            'has_attached_bathroom': False,
                            'has_balcony': True
                        }
                    ]
                elif accommodation.accommodation_type == 'flat':
                    room_types_data = [
                        {
                            'accommodation': accommodation,
                            'room_type': '2bhk',
                            'rent_per_month': acc_data['rent_per_month'],
                            'total_rooms': acc_data['total_rooms'],
                            'available_rooms': acc_data['available_rooms'],
                            'has_attached_bathroom': True,
                            'has_balcony': True,
                            'room_size': '1200 sq ft'
                        }
                    ]
                
                for room_data in room_types_data:
                    RoomType.objects.create(**room_data)
        
        self.stdout.write(self.style.SUCCESS('Initial data setup completed successfully!'))
from django.urls import path
from . import views

app_name = 'accommodations'

urlpatterns = [
    # City endpoints
    path('cities/', views.CityListView.as_view(), name='city_list'),
    
    # Accommodation endpoints
    path('', views.AccommodationListView.as_view(), name='accommodation_list'),
    path('search/', views.accommodation_search, name='accommodation_search'),
    path('create/', views.AccommodationCreateView.as_view(), name='accommodation_create'),
    path('<int:pk>/', views.AccommodationDetailView.as_view(), name='accommodation_detail'),
    path('<int:pk>/update/', views.AccommodationUpdateView.as_view(), name='accommodation_update'),
    path('<int:pk>/delete/', views.AccommodationDeleteView.as_view(), name='accommodation_delete'),
    
    # Owner specific endpoints
    path('owner/my-accommodations/', views.OwnerAccommodationsView.as_view(), name='owner_accommodations'),
    
    # Utility endpoints
    path('amenities/', views.accommodation_amenities_list, name='amenities_list'),
    
    # Image and room type endpoints
    path('images/upload/', views.AccommodationImageUploadView.as_view(), name='image_upload'),
    path('room-types/create/', views.RoomTypeCreateView.as_view(), name='room_type_create'),
]
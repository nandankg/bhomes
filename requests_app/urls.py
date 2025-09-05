from django.urls import path
from . import views

app_name = 'requests'

urlpatterns = [
    # Accommodation Request endpoints
    path('send/', views.AccommodationRequestCreateView.as_view(), name='send_request'),
    path('visitor/requests/', views.VisitorRequestsView.as_view(), name='visitor_requests'),
    path('owner/requests/', views.OwnerRequestsView.as_view(), name='owner_requests'),
    path('<int:pk>/', views.AccommodationRequestDetailView.as_view(), name='request_detail'),
    path('<int:pk>/respond/', views.AccommodationRequestResponseView.as_view(), name='respond_request'),
    path('<int:pk>/cancel/', views.cancel_request, name='cancel_request'),
    
    # Saved Accommodations endpoints
    path('saved/', views.SavedAccommodationListView.as_view(), name='saved_list'),
    path('saved/add/', views.SavedAccommodationCreateView.as_view(), name='save_accommodation'),
    path('saved/remove/<int:accommodation_id>/', views.remove_saved_accommodation, name='remove_saved'),
    
    # Review endpoints
    path('reviews/', views.ReviewListView.as_view(), name='review_list'),
    path('reviews/create/', views.ReviewCreateView.as_view(), name='create_review'),
    path('reviews/<int:pk>/update/', views.ReviewUpdateView.as_view(), name='update_review'),
    path('reviews/<int:pk>/delete/', views.ReviewDeleteView.as_view(), name='delete_review'),
    path('accommodations/<int:accommodation_id>/reviews/', views.accommodation_reviews, name='accommodation_reviews'),
    
    # Dashboard endpoints
    path('dashboard/visitor/', views.visitor_dashboard, name='visitor_dashboard'),
    path('dashboard/owner/', views.owner_dashboard, name='owner_dashboard'),
]
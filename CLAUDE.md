# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Bachelor Homes is a full-stack web application for PG (paying guest) and flat rental services. The application provides a comprehensive platform for accommodation search, booking requests, and property management with separate interfaces for property owners and visitors.

## Development Commands

### Frontend Development
The React application is located in the `frontend/` directory.

```bash
cd frontend
npm run dev          # Start development server with Vite (usually http://localhost:5173)
npm run build        # Build for production
npm run lint         # Run ESLint for code linting
npm run preview      # Preview production build locally
```

### Backend Development
The Django API server is located in the root directory.

```bash
python manage.py runserver                    # Start Django development server
python manage.py makemigrations              # Create database migrations
python manage.py migrate                     # Apply database migrations
python manage.py setup_initial_data          # Setup initial data (cities, sample users, accommodations)
python manage.py createsuperuser            # Create admin user
python manage.py collectstatic              # Collect static files for production
```

### Full Stack Development
```bash
# Terminal 1 - Start Django backend
python manage.py runserver

# Terminal 2 - Start React frontend
cd frontend && npm run dev
```

## Project Architecture

### Technology Stack
**Frontend:**
- **Framework**: React 19.1.0 with Vite
- **Routing**: React Router DOM v7.6.3
- **Styling**: Tailwind CSS v4.1.11
- **State Management**: Context API for authentication
- **HTTP Client**: Axios with JWT authentication
- **Icons**: Lucide React + React Icons
- **Animations**: AOS (Animate On Scroll)
- **UI Components**: Custom components with Tailwind

**Backend:**
- **Framework**: Django 5.1.3 with Django REST Framework
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT with djangorestframework-simplejwt
- **API Features**: Filtering, searching, pagination
- **File Handling**: Pillow for image processing
- **Deployment**: Gunicorn WSGI server

### Directory Structure
```
Bachelor-Homes/
├── frontend/                    # React frontend application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page components (12 pages)
│   │   ├── contexts/           # React Context for state management
│   │   ├── services/           # API service functions
│   │   └── assets/             # Static assets (images, SVGs)
│   ├── public/                 # Static files
│   ├── Dockerfile             # Frontend Docker configuration
│   └── nginx.conf             # Nginx configuration for production
├── accounts/                   # Django app for user management
├── accommodations/             # Django app for property management
├── requests_app/               # Django app for booking requests
├── bachelor_homes_backend/     # Django project configuration
├── media/                      # User uploaded files
├── staticfiles/               # Collected static files
├── docker-compose.yml         # Multi-service Docker setup
├── Dockerfile                 # Backend Docker configuration
├── manage.py                  # Django management script
├── requirements.txt           # Python dependencies
└── .env.example              # Environment variables template
```

## Key Features Implemented

### Authentication System
- **User Types**: Owner and Visitor with role-based access
- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **Protected Routes**: Dashboard access based on user roles
- **Auto-redirect**: Users redirected to appropriate dashboards after login

### Owner Features
- **Dashboard**: Statistics overview and property management
- **Property Management**: Add, edit, delete accommodations
- **Request Handling**: View and respond to visitor requests
- **Image Upload**: Multiple images per property
- **Room Types**: Different room configurations and pricing

### Visitor Features
- **Dashboard**: Personal statistics and saved properties
- **Advanced Search**: Location-based search with multiple filters
- **Property Browsing**: List and grid view options
- **Save Properties**: Bookmark interesting accommodations
- **Request System**: Send booking requests to owners

### Search & Filtering
- **Location Search**: City-based property search
- **Advanced Filters**: Property type, gender preference, price range, amenities, room types
- **Sorting Options**: Price, date, availability, featured properties
- **Pagination**: Efficient large dataset handling

## API Endpoints

### Authentication (`/api/auth/`)
- `POST /register/` - User registration
- `POST /login/` - User login
- `POST /token/refresh/` - Refresh JWT token
- `GET /profile/` - Get user profile
- `PATCH /profile/` - Update user profile
- `GET /dashboard-stats/` - Get dashboard statistics

### Accommodations (`/api/accommodations/`)
- `GET /` - List accommodations with filters
- `POST /search/` - Advanced search with filters
- `GET /{id}/` - Get accommodation details
- `POST /create/` - Create new accommodation (Owner only)
- `PATCH /{id}/update/` - Update accommodation (Owner only)
- `DELETE /{id}/delete/` - Delete accommodation (Owner only)
- `GET /cities/` - List available cities
- `GET /amenities/` - List available amenities

### Requests (`/api/requests/`)
- `POST /send/` - Send accommodation request (Visitor only)
- `GET /visitor/requests/` - Get visitor's requests
- `GET /owner/requests/` - Get owner's requests
- `PATCH /{id}/respond/` - Respond to request (Owner only)
- `PATCH /{id}/cancel/` - Cancel request (Visitor only)
- `GET /saved/` - Get saved accommodations (Visitor only)
- `POST /saved/add/` - Save accommodation (Visitor only)

## Database Models

### User Model (Extended AbstractUser)
- `user_type`: 'owner' or 'visitor'
- `phone`: Contact number
- `profile_picture`: User avatar
- `is_verified`: Verification status

### Accommodation Model
- `owner`: ForeignKey to User
- `title`, `description`: Basic information
- `accommodation_type`: 'pg' or 'flat'
- `city`: ForeignKey to City
- `address`, `pincode`: Location details
- `rent_per_month`, `security_deposit`: Pricing
- `gender_preference`: 'male', 'female', or 'unisex'
- `amenities`: JSONField with list of amenities
- `total_rooms`, `available_rooms`: Capacity

### AccommodationRequest Model
- `visitor`: ForeignKey to User (visitor)
- `accommodation`: ForeignKey to Accommodation
- `message`: Request message
- `status`: 'pending', 'accepted', 'rejected', 'cancelled'
- `owner_reply`: Response from owner

## Configuration Files

### Environment Variables
Create `.env` file in root directory:
```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Frontend Environment
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

## Development Workflow

1. **Initial Setup**:
   ```bash
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py setup_initial_data
   cd frontend && npm install
   ```

2. **Development**:
   ```bash
   # Terminal 1: Backend
   python manage.py runserver
   
   # Terminal 2: Frontend  
   cd frontend && npm run dev
   ```

3. **Database Management**:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py setup_initial_data  # Adds sample data
   ```

## Production Deployment

### Docker Deployment
```bash
# Build and start all services
docker-compose up --build

# Access application at http://localhost
```

### Manual Deployment
1. **Backend**: Deploy Django with Gunicorn + PostgreSQL
2. **Frontend**: Build React app and serve with Nginx
3. **Database**: PostgreSQL with proper indexes
4. **Media Files**: Configure AWS S3 or local file storage

## Testing

### Sample Users (from setup_initial_data)
- **Admin**: username: `admin`, password: `admin123`
- **Owner**: username: `owner1`, password: `password123`
- **Visitor**: username: `visitor1`, password: `password123`

### API Testing
- Django Admin: http://127.0.0.1:8000/admin/
- API Root: http://127.0.0.1:8000/api/
- Frontend: http://localhost:5173/

## Code Style & Conventions

### Backend (Django)
- Follow PEP 8 style guidelines
- Use class-based views for complex logic
- Implement proper error handling and validation
- Use serializers for data transformation
- Add proper docstrings and comments

### Frontend (React)
- Use functional components with hooks
- Implement proper error boundaries
- Follow React best practices for state management
- Use TypeScript conventions (if migrating to TS)
- Maintain responsive design principles

## Future Enhancements

### Planned Features (Not Yet Implemented)
- **Map Integration**: Google Maps/OpenStreetMap for property locations
- **Real-time Chat**: Direct messaging between owners and visitors
- **Payment Integration**: Online booking and payment processing
- **Review System**: Property reviews and ratings
- **Advanced Notifications**: Email/SMS notifications for requests
- **Property Verification**: Admin verification system
- **Mobile App**: React Native mobile application
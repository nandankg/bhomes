# Bachelor Homes - PG Accommodation Platform

A comprehensive web application for finding and managing PG (Paying Guest) accommodations. This platform connects property owners with visitors looking for suitable accommodations with advanced search, filtering, and booking capabilities.

## 🏠 Project Overview

Bachelor Homes is a full-stack web application that facilitates the process of finding and managing PG accommodations. The platform serves two main user types:

- **Property Owners**: Can list, manage their properties, and handle booking requests
- **Visitors**: Can search, filter, and send booking requests for accommodations

## ✨ Key Features

### For Visitors
- 🔍 **Advanced Search**: Search accommodations by city, price range, amenities, and gender preferences
- 🏷️ **Smart Filtering**: Filter by accommodation type, room type, price, and available amenities
- 📱 **Responsive Design**: Mobile-friendly interface for seamless browsing
- 💾 **Save Properties**: Save favorite accommodations for later viewing
- 📞 **Request System**: Send booking requests directly to property owners
- ⭐ **Reviews & Ratings**: View and leave reviews for accommodations
- 🎯 **Personalized Dashboard**: Track requests, saved properties, and booking history

### For Property Owners
- 🏢 **Property Management**: Add, edit, and delete property listings
- 📊 **Analytics Dashboard**: View statistics on properties, requests, and occupancy
- 💼 **Request Management**: View and respond to visitor booking requests
- 📸 **Image Upload**: Upload multiple property images with preview functionality
- 🎛️ **Amenities Management**: Select from comprehensive list of available amenities
- 📈 **Real-time Stats**: Monitor property performance and booking trends

### General Features
- 🔐 **JWT Authentication**: Secure login and registration system
- 👥 **Role-based Access**: Different interfaces for owners and visitors
- 📱 **RESTful API**: Well-documented API endpoints for all functionality
- 🛡️ **Security**: CORS protection, input validation, and secure password handling
- 🎨 **Modern UI**: Clean, intuitive interface built with Tailwind CSS
- 📦 **Docker Support**: Easy deployment with Docker containers

## 🛠️ Technology Stack

### Backend
- **Framework**: Django 5.1.3 + Django REST Framework
- **Database**: SQLite (development) / PostgreSQL (production)
- **Authentication**: JWT (Simple JWT)
- **File Storage**: Local storage with AWS S3 support
- **Task Queue**: Celery with Redis
- **API Documentation**: Django REST Framework browsable API

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios with interceptors
- **Routing**: React Router DOM
- **State Management**: React Context API
- **Build Tool**: Vite for fast development

### DevOps & Deployment
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (production)
- **Application Server**: Gunicorn
- **Process Manager**: Docker services
- **Environment Management**: python-decouple

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Python 3.8+**
- **Node.js 16+**
- **npm or yarn**
- **Git**
- **Docker & Docker Compose** (optional, for containerized deployment)

## 🚀 Installation & Setup

### Method 1: Local Development Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/nandankg/bhomes.git
cd bhomes
```

#### 2. Backend Setup
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env
# Edit .env file with your configuration

# Run database migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Load initial data
python manage.py setup_initial_data

# Start backend server
python manage.py runserver
```

#### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env file with your configuration

# Start frontend development server
npm run dev
```

#### 4. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://127.0.0.1:8000/api/
- **Admin Panel**: http://127.0.0.1:8000/admin/

### Method 2: Docker Deployment

#### 1. Clone and Setup
```bash
git clone https://github.com/nandankg/bhomes.git
cd bhomes
```

#### 2. Configure Environment
```bash
# Copy and edit environment files
cp .env.example .env
cd frontend
cp .env.example .env
cd ..
```

#### 3. Build and Run with Docker
```bash
# Build and start all services
docker-compose up -d

# Run database migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser

# Load initial data
docker-compose exec backend python manage.py setup_initial_data
```

#### 4. Access the Application
- **Application**: http://localhost (port 80)
- **Backend API**: http://localhost:8000/api/
- **Admin Panel**: http://localhost:8000/admin/

## ⚙️ Environment Configuration

### Backend (.env)
```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Settings
DATABASE_URL=sqlite:///db.sqlite3

# CORS Settings
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173

# JWT Settings
JWT_SECRET_KEY=your-jwt-secret-key
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=60
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

# Email Settings (Optional)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

## 📚 API Documentation

The project includes a comprehensive REST API with the following main endpoints:

### Authentication Endpoints
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `GET /api/auth/profile/` - Get user profile
- `PATCH /api/auth/profile/` - Update user profile

### Accommodation Endpoints
- `GET /api/accommodations/` - List accommodations
- `POST /api/accommodations/create/` - Create accommodation (owners only)
- `GET /api/accommodations/{id}/` - Get accommodation details
- `PATCH /api/accommodations/{id}/update/` - Update accommodation
- `DELETE /api/accommodations/{id}/delete/` - Delete accommodation

### Request Endpoints
- `POST /api/requests/send/` - Send booking request
- `GET /api/requests/visitor/requests/` - Get visitor requests
- `GET /api/requests/owner/requests/` - Get owner requests
- `PATCH /api/requests/{id}/respond/` - Respond to request

### Utility Endpoints
- `GET /api/accommodations/cities/` - Get available cities
- `GET /api/accommodations/amenities/` - Get available amenities

For detailed API documentation, visit `/api/` when the server is running.

## 🏗️ Project Structure

```
bachelor-homes/
├── backend/
│   ├── bachelor_homes_backend/    # Django project settings
│   ├── accounts/                  # User management app
│   ├── accommodations/           # Property management app
│   ├── requests_app/             # Booking requests app
│   ├── media/                    # Uploaded files
│   ├── static/                   # Static files
│   └── manage.py                 # Django management script
├── frontend/
│   ├── public/                   # Static assets
│   ├── src/
│   │   ├── components/           # Reusable React components
│   │   ├── pages/               # Page components
│   │   ├── contexts/            # React contexts
│   │   ├── services/            # API services
│   │   └── styles/              # CSS and styling
│   ├── package.json             # Frontend dependencies
│   └── vite.config.js           # Vite configuration
├── docker-compose.yml           # Docker composition
├── Dockerfile                   # Docker image definition
├── requirements.txt             # Python dependencies
├── .env.example                 # Environment variables template
└── README.md                    # Project documentation
```

## 🔐 Authentication & Security

- **JWT Authentication**: Secure token-based authentication
- **Password Security**: Strong password validation and hashing
- **CORS Protection**: Configured for secure cross-origin requests
- **Input Validation**: Comprehensive data validation on both frontend and backend
- **Role-based Access**: Different permissions for owners and visitors
- **API Rate Limiting**: Protection against abuse

## 🧪 Testing

### Backend Testing
```bash
# Run Django tests
python manage.py test

# Run with coverage
coverage run --source='.' manage.py test
coverage report
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Deployment

### Production Deployment with Docker
1. Update environment variables for production
2. Set `DEBUG=False` in backend .env
3. Configure proper domain in `ALLOWED_HOSTS`
4. Set up SSL certificates (recommended)
5. Use `docker-compose -f docker-compose.prod.yml up -d`

### Manual Deployment
1. Set up production database (PostgreSQL recommended)
2. Configure web server (Nginx)
3. Set up application server (Gunicorn)
4. Configure SSL certificates
5. Set up monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Known Issues & Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure frontend URL is in `CORS_ALLOWED_ORIGINS`
2. **Database Issues**: Run `python manage.py migrate` after any model changes
3. **File Upload Issues**: Check media directory permissions
4. **JWT Token Expiry**: Tokens expire after 1 hour by default

### Getting Help

If you encounter any issues:
1. Check the console logs for detailed error messages
2. Verify environment variables are set correctly
3. Ensure all dependencies are installed
4. Check if ports 8000 (backend) and 5173 (frontend) are available

## 📞 Support & Contact

- **GitHub Issues**: [Create an issue](https://github.com/nandankg/bhomes/issues)
- **Email**: [Contact the maintainer]

## 🙏 Acknowledgments

- Django REST Framework for the robust API foundation
- React community for excellent frontend tools
- Tailwind CSS for the beautiful styling system
- All contributors who help improve this project

---

**Note**: This project is actively maintained. Please check the [GitHub repository](https://github.com/nandankg/bhomes) for the latest updates and releases.

## 📊 Project Status

- ✅ **Backend API**: Complete with all core features
- ✅ **Frontend**: Responsive design with full functionality
- ✅ **Authentication**: JWT-based secure authentication
- ✅ **Property Management**: Complete CRUD operations
- ✅ **Request System**: Full booking request workflow
- ✅ **Search & Filter**: Advanced search capabilities
- ✅ **Dashboard**: Analytics and management interfaces
- 🔄 **Maps Integration**: Coming soon
- 🔄 **Real-time Notifications**: Planned for future release
- 🔄 **Mobile App**: Under consideration

## 🚧 Roadmap

### Version 2.0 (Planned)
- [ ] Interactive maps integration
- [ ] Real-time chat between owners and visitors
- [ ] Push notifications
- [ ] Advanced analytics dashboard
- [ ] Mobile application
- [ ] Payment gateway integration
- [ ] Multi-language support

### Version 1.1 (Next Release)
- [ ] Email notifications for requests
- [ ] Property comparison feature
- [ ] Advanced image gallery
- [ ] Property verification system
- [ ] Social media integration
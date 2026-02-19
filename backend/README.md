# SAS's Backend - Sales Analytics & Solutions

A comprehensive Django backend for the SAS's Sales Analytics & Solutions platform with machine learning capabilities, data visualization, and PDF report generation.

## Features

### Authentication & User Management
- JWT-based authentication
- Role-based access control (Admin/User)
- User activity tracking
- Notification system

### Data Management
- CSV/Excel/JSON file upload and processing
- Dataset management with metadata
- Sales data storage and retrieval
- Data validation and cleaning

### Analytics & Visualization
- KPI calculations (Revenue, Orders, AOV, etc.)
- Revenue trends and forecasting
- Sales by category, region, product
- Customer segmentation analysis
- Dashboard widgets

### Machine Learning
- **5 ML Models**: Random Forest, K-Means, Decision Tree, Logistic Regression, XGBoost
- Classification and clustering
- Anomaly detection
- Feature importance analysis
- Model training and prediction

### Reports
- PDF report generation
- Multiple report templates
- Scheduled reports
- Custom report configuration

## Tech Stack

- **Framework**: Django 5.x + Django REST Framework
- **Database**: MySQL 8.0+ (with SQLite for development)
- **Authentication**: JWT (PyJWT)
- **ML Libraries**: scikit-learn, XGBoost, pandas, numpy
- **PDF Generation**: ReportLab
- **CORS**: django-cors-headers

## Installation

### 1. Clone and Setup Environment

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Setup Database

For SQLite (development):
```bash
# No setup needed, database will be created automatically
```

For MySQL:
```bash
mysql -u root -p
CREATE DATABASE sass_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sass_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON sass_db.* TO 'sass_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Run Migrations

```bash
python manage.py migrate
```

### 5. Create Superuser

```bash
python manage.py createsuperuser
```

### 6. Run Development Server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

## API Endpoints

### Authentication
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `POST /api/auth/refresh/` - Refresh access token
- `GET /api/auth/me/` - Get current user info
- `POST /api/auth/change-password/` - Change password

### User Management (Admin only)
- `GET /api/auth/users/` - List all users
- `POST /api/auth/users/` - Create new user
- `GET /api/auth/users/<id>/` - Get user details
- `PUT /api/auth/users/<id>/` - Update user
- `DELETE /api/auth/users/<id>/` - Delete user

### Datasets
- `GET /api/datasets/` - List datasets
- `POST /api/datasets/` - Upload new dataset
- `GET /api/datasets/<id>/` - Get dataset details
- `PUT /api/datasets/<id>/` - Update dataset
- `DELETE /api/datasets/<id>/` - Delete dataset
- `GET /api/datasets/<id>/preview/` - Preview dataset
- `GET /api/datasets/<id>/summary/` - Get dataset summary
- `POST /api/datasets/<id>/filter/` - Filter sales data

### Analytics
- `GET /api/analytics/datasets/<id>/kpis/` - Get KPIs
- `GET /api/analytics/datasets/<id>/revenue-trend/` - Revenue trend
- `GET /api/analytics/datasets/<id>/sales-by-category/` - Sales by category
- `GET /api/analytics/datasets/<id>/sales-by-region/` - Sales by region
- `GET /api/analytics/datasets/<id>/sales-funnel/` - Sales funnel
- `GET /api/analytics/datasets/<id>/top-products/` - Top products
- `GET /api/analytics/datasets/<id>/customer-segments/` - Customer segments

### ML Models
- `GET /api/ml/models/` - List ML models
- `POST /api/ml/models/` - Create ML model
- `GET /api/ml/models/<id>/` - Get ML model details
- `POST /api/ml/models/<id>/train/` - Train model
- `POST /api/ml/classify/<dataset_id>/` - Run classification
- `GET /api/ml/results/` - List classification results
- `POST /api/ml/segments/<dataset_id>/create/` - Create customer segments
- `POST /api/ml/anomalies/<dataset_id>/detect/` - Detect anomalies

### Reports
- `GET /api/reports/` - List reports
- `POST /api/reports/` - Create report
- `GET /api/reports/<id>/` - Get report details
- `GET /api/reports/<id>/download/` - Download report
- `POST /api/reports/generate/<dataset_id>/` - Generate report
- `GET /api/reports/templates/` - List report templates

## Project Structure

```
backend/
├── accounts/           # User authentication and management
├── datasets/           # CSV upload and data management
├── analytics/          # KPIs and data visualization
├── ml_models/          # Machine learning models
├── reports/            # PDF report generation
├── sass_backend/       # Django project settings
├── manage.py
├── requirements.txt
└── README.md
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-access-token>
```

## Development

### Running Tests

```bash
python manage.py test
```

### Creating Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Admin Panel

Access the Django admin panel at `http://localhost:8000/admin/`

## Production Deployment

1. Set `DEBUG=False` in `.env`
2. Configure proper `ALLOWED_HOSTS`
3. Use MySQL database
4. Set up proper `SECRET_KEY`
5. Configure static files collection
6. Set up HTTPS
7. Use a production WSGI server (Gunicorn, uWSGI)

## License

MIT License

# SAS Backend API Documentation

## Base URL
```
http://localhost:8000/api/
```

## Authentication

All API endpoints (except login) require authentication via JWT token.

### Header Format
```
Authorization: Bearer <access_token>
```

### Login
```http
POST /auth/login/
Content-Type: application/json

{
    "email": "admin@sass.io",
    "password": "password"
}
```

**Response:**
```json
{
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": "uuid",
        "username": "admin",
        "email": "admin@sass.io",
        "role": "admin",
        "first_name": "",
        "last_name": ""
    },
    "expires_in": 86400
}
```

---

## User Management

### List Users (Admin only)
```http
GET /auth/users/?role=admin&is_active=true&search=john
Authorization: Bearer <token>
```

### Create User (Admin only)
```http
POST /auth/users/
Authorization: Bearer <token>
Content-Type: application/json

{
    "username": "newuser",
    "email": "newuser@example.com",
    "password": "securepassword",
    "password_confirm": "securepassword",
    "role": "user",
    "first_name": "John",
    "last_name": "Doe"
}
```

### Update User (Admin only)
```http
PUT /auth/users/<id>/
Authorization: Bearer <token>
Content-Type: application/json

{
    "username": "updateduser",
    "email": "updated@example.com",
    "role": "admin",
    "is_active": true
}
```

### Delete User (Admin only)
```http
DELETE /auth/users/<id>/
Authorization: Bearer <token>
```

---

## Datasets

### List Datasets
```http
GET /datasets/?status=ready&search=sales
Authorization: Bearer <token>
```

**Response:**
```json
{
    "count": 10,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": "uuid",
            "filename": "sales_2024.csv",
            "uploaded_by": {...},
            "row_count": 15000,
            "column_count": 12,
            "status": "ready",
            "file_size": 2048576,
            "file_size_formatted": "2.0 MB",
            "created_at": "2024-01-15T10:30:00Z"
        }
    ]
}
```

### Upload Dataset
```http
POST /datasets/
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file>
description: "Q1 2024 sales data"
tags: ["sales", "2024", "q1"]
```

### Preview Dataset
```http
GET /datasets/<id>/preview/
Authorization: Bearer <token>
```

**Response:**
```json
{
    "columns": ["order_id", "date", "product", "category", "price", "quantity"],
    "rows": [...],
    "total_rows": 15000,
    "sample_size": 100
}
```

### Get Dataset Summary
```http
GET /datasets/<id>/summary/
Authorization: Bearer <token>
```

**Response:**
```json
{
    "total_revenue": 1250000.00,
    "total_orders": 5847,
    "average_order_value": 213.78,
    "total_quantity": 15234,
    "unique_products": 156,
    "unique_customers": 2341
}
```

### Filter Sales Data
```http
POST /datasets/<id>/filter/
Authorization: Bearer <token>
Content-Type: application/json

{
    "start_date": "2024-01-01",
    "end_date": "2024-01-31",
    "categories": ["Electronics", "Accessories"],
    "regions": ["North America"],
    "min_price": 100.00,
    "max_price": 1000.00
}
```

---

## Analytics

### Get KPIs
```http
GET /analytics/datasets/<id>/kpis/?date_range=30d
Authorization: Bearer <token>
```

**Response:**
```json
{
    "total_revenue": {
        "value": 1240000.00,
        "previous_value": 1080000.00,
        "change": 14.8,
        "change_type": "increase",
        "unit": "USD",
        "format": "currency"
    },
    "total_orders": {...},
    "average_order_value": {...}
}
```

### Revenue Trend
```http
GET /analytics/datasets/<id>/revenue-trend/
Authorization: Bearer <token>
```

**Response:**
```json
[
    {"date": "2024-01", "revenue": 95000.00, "orders": 450, "quantity": 1200},
    {"date": "2024-02", "revenue": 102000.00, "orders": 480, "quantity": 1350}
]
```

### Sales by Category
```http
GET /analytics/datasets/<id>/sales-by-category/
Authorization: Bearer <token>
```

### Sales by Region
```http
GET /analytics/datasets/<id>/sales-by-region/
Authorization: Bearer <token>
```

### Top Products
```http
GET /analytics/datasets/<id>/top-products/?limit=10
Authorization: Bearer <token>
```

### Customer Segments
```http
GET /analytics/datasets/<id>/customer-segments/
Authorization: Bearer <token>
```

---

## Machine Learning

### List ML Models
```http
GET /ml/models/?type=random_forest&status=ready
Authorization: Bearer <token>
```

### Create ML Model (Admin only)
```http
POST /ml/models/
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "My Random Forest",
    "model_type": "random_forest",
    "description": "Custom model for customer classification",
    "features": ["price", "quantity", "total_amount"],
    "target_column": "customer_segment",
    "hyperparameters": {"n_estimators": 200, "max_depth": 10}
}
```

### Train Model
```http
POST /ml/models/<id>/train/
Authorization: Bearer <token>
Content-Type: application/json

{
    "dataset_id": "uuid"
}
```

**Response:**
```json
{
    "message": "Model trained successfully",
    "metrics": {
        "accuracy": 0.92,
        "precision": 0.89,
        "recall": 0.91,
        "f1_score": 0.90
    },
    "result_id": "uuid"
}
```

### Run Classification
```http
POST /ml/classify/<dataset_id>/
Authorization: Bearer <token>
Content-Type: application/json

{
    "model_id": "uuid"
}
```

### List Classification Results
```http
GET /ml/results/?dataset_id=uuid&model_id=uuid
Authorization: Bearer <token>
```

### Create Customer Segments
```http
POST /ml/segments/<dataset_id>/create/
Authorization: Bearer <token>
Content-Type: application/json

{
    "n_clusters": 4,
    "features": ["price", "quantity", "total_amount"]
}
```

### Detect Anomalies
```http
POST /ml/anomalies/<dataset_id>/detect/
Authorization: Bearer <token>
Content-Type: application/json

{
    "column": "total_amount",
    "method": "iqr",
    "threshold": 1.5
}
```

### Resolve Anomaly
```http
POST /ml/anomalies/<anomaly_id>/resolve/
Authorization: Bearer <token>
```

---

## Reports

### List Reports
```http
GET /reports/?status=ready&type=sales_summary
Authorization: Bearer <token>
```

### Create Report
```http
POST /reports/
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "Q1 Sales Report",
    "report_type": "sales_summary",
    "dataset": "uuid",
    "filters": {
        "start_date": "2024-01-01",
        "end_date": "2024-03-31"
    },
    "config": {
        "include_charts": true,
        "sections": ["kpis", "revenue_trend", "top_products"]
    }
}
```

### Generate Report (Immediate)
```http
POST /reports/generate/<dataset_id>/
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "Quick Sales Report",
    "report_type": "sales_summary",
    "filters": {},
    "config": {}
}
```

### Download Report
```http
GET /reports/<id>/download/
Authorization: Bearer <token>
```

**Response:** PDF file download

### List Report Templates
```http
GET /reports/templates/
Authorization: Bearer <token>
```

---

## Dashboard Widgets

### List Widgets
```http
GET /analytics/widgets/
Authorization: Bearer <token>
```

### Create Widget
```http
POST /analytics/widgets/
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "Revenue Chart",
    "widget_type": "line_chart",
    "dataset": "uuid",
    "config": {
        "x_axis": "date",
        "y_axis": "revenue",
        "group_by": "month"
    },
    "position_x": 0,
    "position_y": 0,
    "width": 6,
    "height": 4
}
```

### Update Widget
```http
PUT /analytics/widgets/<id>/
Authorization: Bearer <token>
Content-Type: application/json

{
    "position_x": 1,
    "position_y": 1,
    "width": 8,
    "height": 6
}
```

### Delete Widget
```http
DELETE /analytics/widgets/<id>/
Authorization: Bearer <token>
```

---

## Notifications

### List Notifications
```http
GET /auth/notifications/?is_read=false
Authorization: Bearer <token>
```

### Mark Notification as Read
```http
POST /auth/notifications/<id>/read/
Authorization: Bearer <token>
```

---

## User Activities

### List Activities
```http
GET /auth/activities/?user_id=uuid&action=login
Authorization: Bearer <token>
```

---

## Error Responses

All error responses follow this format:

```json
{
    "error": "Error message",
    "details": {...}
}
```

### Common HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Permission denied |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error |

---

## Pagination

List endpoints support pagination with these query parameters:

- `page` - Page number (default: 1)
- `page_size` - Items per page (default: 20, max: 100)

**Response:**
```json
{
    "count": 100,
    "next": "http://api.example.com/items?page=2",
    "previous": null,
    "results": [...]
}
```

---

## Rate Limiting

API requests are rate-limited:
- Authenticated: 1000 requests per hour
- Unauthenticated: 100 requests per hour

# SAS Sales Analytics Platform — API Documentation

**Base URL:** `http://127.0.0.1:8000/api`
**Auth:** All protected endpoints require `Authorization: Bearer <access_token>` header
**Content-Type:** `application/json` (except file uploads which use `multipart/form-data`)

---

## Authentication

### POST `/auth/login/`

Login and get tokens. _(Public)_

**Request Body:**

```json
{
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

**Response:**

```json
{
  "access_token": "<jwt>",
  "refresh_token": "<jwt>",
  "user": { "id": "...", "email": "...", "role": "admin" },
  "expires_in": 86400
}
```

---

### POST `/auth/logout/`

Logout current user. _(Authenticated)_

**Request Body:** _(none)_

---

### POST `/auth/refresh/`

Get a new access token using refresh token. _(Public)_

**Request Body:**

```json
{
  "refresh_token": "<your_refresh_token>"
}
```

**Response:**

```json
{
  "access_token": "<new_jwt>",
  "expires_in": 86400
}
```

---

### GET `/auth/me/`

Get current logged-in user info. _(Authenticated)_

**Request Body:** _(none)_

---

### PATCH `/auth/profile/`

Update current user's profile. _(Authenticated)_

**Request Body** _(all fields optional):_

```json
{
  "username": "newname",
  "email": "newemail@example.com",
  "first_name": "John",
  "last_name": "Doe"
}
```

---

### POST `/auth/change-password/`

Change current user's password. _(Authenticated)_

**Request Body:**

```json
{
  "current_password": "oldpassword",
  "new_password": "newpassword",
  "confirm_password": "newpassword"
}
```

---

## User Management _(Admin only)_

### GET `/auth/users/`

List all users.

**Query Params (optional):**

- `role=admin|user`
- `is_active=true|false`
- `search=<term>`

---

### POST `/auth/users/`

Create a new user. _(Admin only)_

**Request Body:**

```json
{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "password123",
  "first_name": "Jane",
  "last_name": "Doe",
  "role": "user"
}
```

---

### GET `/auth/users/{id}/`

Get a specific user by UUID.

---

### PATCH `/auth/users/{id}/`

Update a user. _(Admin only)_

**Request Body** _(all fields optional):_

```json
{
  "username": "updatedname",
  "email": "updated@example.com",
  "role": "admin",
  "is_active": true
}
```

---

### DELETE `/auth/users/{id}/`

Delete a user. _(Admin only — cannot delete own account)_

---

## Notifications

### GET `/auth/notifications/`

List notifications for the current user.

**Query Params (optional):**

- `is_read=true|false`

---

### POST `/auth/notifications/{notification_id}/read/`

Mark a notification as read.

**Request Body:** _(none)_

---

### POST `/auth/notifications/create/`

Create a notification for a user. _(Admin only)_

**Request Body:**

```json
{
  "user": "<user_uuid>",
  "title": "Alert title",
  "message": "Notification message",
  "notification_type": "info"
}
```

---

## Activities

### GET `/auth/activities/`

List user activity logs.

**Query Params (optional):**

- `user_id=<uuid>` _(admin only)_
- `action=login|logout|upload|update|delete|run_ml|generate_report`

---

## Datasets

### GET `/api/datasets/`

List all datasets.

**Query Params (optional):**

- `status=processing|ready|error`
- `search=<filename>`

---

### POST `/api/datasets/`

Upload a new CSV dataset. _(multipart/form-data)_

**Headers:**

```
Content-Type: multipart/form-data
```

**Form Fields:**

```
file        → <CSV file>
name        → "My Sales Data"
description → "Q1 2025 sales"   (optional)
```

---

### GET `/api/datasets/{id}/`

Get a specific dataset.

---

### PATCH `/api/datasets/{id}/`

Update dataset metadata.

**Request Body:**

```json
{
  "name": "Updated Name",
  "description": "Updated description"
}
```

---

### DELETE `/api/datasets/{id}/`

Soft-delete a dataset.

---

### GET `/api/datasets/{dataset_id}/preview/`

Preview first 100 rows of a dataset.

---

### GET `/api/datasets/{dataset_id}/summary/`

Get summary statistics (total revenue, orders, avg order value, etc.)

---

### POST `/api/datasets/{dataset_id}/filter/`

Filter sales data by criteria.

**Request Body** _(all fields optional):_

```json
{
  "start_date": "2024-01-01",
  "end_date": "2024-12-31",
  "categories": ["Electronics", "Clothing"],
  "regions": ["North", "South"],
  "customer_segments": ["Premium", "Standard"],
  "min_price": 10.0,
  "max_price": 500.0
}
```

---

### GET `/api/datasets/{dataset_id}/categories/`

Get all unique product categories in a dataset.

---

### GET `/api/datasets/{dataset_id}/regions/`

Get all unique regions in a dataset.

---

## Analytics

### GET `/api/analytics/datasets/{dataset_id}/kpis/`

Get key performance indicators.

---

### GET `/api/analytics/datasets/{dataset_id}/revenue-trend/`

Get revenue trend over time.

---

### GET `/api/analytics/datasets/{dataset_id}/sales-by-category/`

Get sales grouped by product category.

---

### GET `/api/analytics/datasets/{dataset_id}/sales-by-region/`

Get sales grouped by region.

---

### GET `/api/analytics/datasets/{dataset_id}/sales-funnel/`

Get sales funnel data.

---

### GET `/api/analytics/datasets/{dataset_id}/top-products/`

Get top-selling products.

---

### GET `/api/analytics/datasets/{dataset_id}/customer-segments/`

Get customer segment breakdown.

---

### GET `/api/analytics/datasets/{dataset_id}/daily-sales/`

Get daily sales data.

---

### GET `/api/analytics/widgets/`

List dashboard widgets.

### POST `/api/analytics/widgets/`

Create a dashboard widget.

**Request Body:**

```json
{
  "name": "Revenue Widget",
  "widget_type": "chart",
  "config": {}
}
```

### GET `/api/analytics/widgets/{id}/`

Get, update, or delete a widget.

---

### GET `/api/analytics/saved-views/`

List saved analytics views.

### POST `/api/analytics/saved-views/`

Save an analytics view.

**Request Body:**

```json
{
  "name": "Q1 View",
  "filters": {},
  "config": {}
}
```

---

## ML Models _(Admin only for model management)_

### GET `/api/ml/models/`

List all ML models.

**Query Params (optional):**

- `type=random_forest|xgboost|logistic_regression`
- `status=ready|training|error`

---

### POST `/api/ml/models/`

Create a new ML model definition. _(Admin only)_

**Request Body:**

```json
{
  "name": "Sales Classifier",
  "model_type": "random_forest",
  "description": "Classifies customer segments",
  "features": ["price", "quantity", "total_amount"],
  "target_column": "customer_segment",
  "hyperparameters": {
    "n_estimators": 100,
    "max_depth": 5
  }
}
```

---

### GET `/api/ml/models/{id}/`

Get a specific ML model.

---

### POST `/api/ml/models/{model_id}/train/`

Train a model on a dataset. _(Admin only)_

**Request Body:**

```json
{
  "dataset_id": "<dataset_uuid>"
}
```

---

### POST `/api/ml/classify/{dataset_id}/`

Run classification on a dataset.

**Request Body:**

```json
{
  "model_id": "<model_uuid>"
}
```

---

### GET `/api/ml/results/`

List classification results.

**Query Params (optional):**

- `dataset_id=<uuid>`
- `model_id=<uuid>`

---

### GET `/api/ml/results/{id}/`

Get a specific classification result.

---

### GET `/api/ml/segments/`

List customer segments.

**Query Params (optional):**

- `dataset_id=<uuid>`

---

### POST `/api/ml/segments/{dataset_id}/create/`

Run K-Means clustering to create customer segments.

**Request Body:**

```json
{
  "n_clusters": 4,
  "features": ["price", "quantity", "total_amount"]
}
```

---

### GET `/api/ml/anomalies/`

List detected anomalies.

**Query Params (optional):**

- `dataset_id=<uuid>`
- `severity=high|medium|low`
- `is_resolved=true|false`

---

### POST `/api/ml/anomalies/{dataset_id}/detect/`

Detect anomalies in a dataset.

**Request Body:**

```json
{
  "column": "total_amount",
  "method": "iqr",
  "threshold": 1.5
}
```

---

### POST `/api/ml/anomalies/{anomaly_id}/resolve/`

Mark an anomaly as resolved.

**Request Body:** _(none)_

---

## Reports

### GET `/api/reports/`

List all reports.

**Query Params (optional):**

- `status=pending|generating|ready|error`
- `type=sales_summary|forecast|segmentation`

---

### POST `/api/reports/generate/{dataset_id}/`

Generate a report immediately.

**Request Body:**

```json
{
  "report_type": "sales_summary",
  "name": "Q1 Sales Report",
  "filters": {},
  "config": {}
}
```

> `report_type` options: `sales_summary`, `forecast`, `segmentation`

---

### GET `/api/reports/{id}/`

Get a specific report.

### DELETE `/api/reports/{id}/`

Delete a report and its file.

---

### GET `/api/reports/{report_id}/download/`

Download a generated PDF report. _(Returns file stream)_

---

### GET `/api/reports/templates/`

List all available report templates.

### GET `/api/reports/templates/{id}/`

Get a specific report template.

---

### GET `/api/reports/scheduled/`

List scheduled reports. _(Admin only)_

### POST `/api/reports/scheduled/`

Create a scheduled report. _(Admin only)_

**Request Body:**

```json
{
  "name": "Weekly Sales Report",
  "report_type": "sales_summary",
  "dataset": "<dataset_uuid>",
  "schedule": "weekly",
  "recipients": ["manager@company.com"]
}
```

### GET/PATCH/DELETE `/api/reports/scheduled/{id}/`

Get, update, or delete a scheduled report. _(Admin only)_

---

## Demo Credentials

| Role  | Email             | Password      |
| ----- | ----------------- | ------------- |
| Admin | admin@example.com | adminpassword |
| User  | purna@gmail.com   | 1234          |

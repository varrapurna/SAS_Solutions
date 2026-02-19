"""Test script for all API endpoints"""
import requests
import json
import os
import tempfile
import time

BASE = 'http://127.0.0.1:8000'

def test_all():
    # Login
    print('=== LOGIN ===')
    r = requests.post(f'{BASE}/api/auth/login/', json={'email': 'test@test.com', 'password': 'TestPass123!'})
    print(f'Status: {r.status_code}')
    data = r.json()
    token = data['access_token']
    refresh = data['refresh_token']
    headers = {'Authorization': f'Bearer {token}'}
    user_id = data['user']['id']
    print(f'User: {data["user"]["email"]} (role: {data["user"]["role"]})')

    # Me
    print('\n=== ME ===')
    r = requests.get(f'{BASE}/api/auth/me/', headers=headers)
    print(f'Status: {r.status_code}')

    # Refresh Token
    print('\n=== REFRESH TOKEN ===')
    r = requests.post(f'{BASE}/api/auth/refresh/', json={'refresh_token': refresh})
    print(f'Status: {r.status_code}, Keys: {list(r.json().keys())}')

    # Change Password
    print('\n=== CHANGE PASSWORD ===')
    r = requests.post(f'{BASE}/api/auth/change-password/', headers=headers, json={
        'current_password': 'TestPass123!',
        'new_password': 'NewTestPass123!',
        'confirm_password': 'NewTestPass123!'
    })
    print(f'Status: {r.status_code}, Response: {r.json()}')
    # Change back
    requests.post(f'{BASE}/api/auth/change-password/', headers=headers, json={
        'current_password': 'NewTestPass123!',
        'new_password': 'TestPass123!',
        'confirm_password': 'TestPass123!'
    })

    # Users List (Admin)
    print('\n=== USERS LIST ===')
    r = requests.get(f'{BASE}/api/auth/users/', headers=headers)
    print(f'Status: {r.status_code}')

    # Create User (Admin)
    print('\n=== CREATE USER ===')
    r = requests.post(f'{BASE}/api/auth/users/', headers=headers, json={
        'username': 'testcreate1',
        'email': 'testcreate1@test.com',
        'password': 'CreateUser123!@',
        'password_confirm': 'CreateUser123!@',
        'first_name': 'Test',
        'last_name': 'Create',
        'role': 'user'
    })
    print(f'Status: {r.status_code}')
    if r.status_code in [200, 201]:
        print(f'Created: {r.json().get("username")}')
    else:
        print(f'Response: {r.text[:300]}')

    # Activities
    print('\n=== ACTIVITIES ===')
    r = requests.get(f'{BASE}/api/auth/activities/', headers=headers)
    print(f'Status: {r.status_code}')

    # Notifications
    print('\n=== NOTIFICATIONS ===')
    r = requests.get(f'{BASE}/api/auth/notifications/', headers=headers)
    print(f'Status: {r.status_code}')

    # Create Notification
    print('\n=== CREATE NOTIFICATION ===')
    r = requests.post(f'{BASE}/api/auth/notifications/create/', headers=headers, json={
        'user': user_id,
        'title': 'Test Notification',
        'message': 'This is a test notification',
        'notification_type': 'info'
    })
    print(f'Status: {r.status_code}')
    if r.status_code in [200, 201]:
        notif_id = r.json()['id']
        # Mark read
        r = requests.post(f'{BASE}/api/auth/notifications/{notif_id}/read/', headers=headers)
        print(f'Mark Read Status: {r.status_code}')

    # Upload Dataset
    print('\n=== UPLOAD DATASET ===')
    csv_content = 'order_id,date,product,category,price,quantity,total_amount,region,city,country\n'
    csv_content += 'ORD001,2024-01-15,Widget A,Electronics,29.99,2,59.98,North,NYC,USA\n'
    csv_content += 'ORD002,2024-01-16,Gadget B,Electronics,49.99,1,49.99,South,LA,USA\n'
    csv_content += 'ORD003,2024-01-17,Tool C,Hardware,15.50,3,46.50,East,Boston,USA\n'
    csv_content += 'ORD004,2024-01-18,Widget A,Electronics,29.99,5,149.95,West,Seattle,USA\n'
    csv_content += 'ORD005,2024-01-19,Part D,Hardware,8.75,10,87.50,North,Chicago,USA\n'

    tmpfile = os.path.join(tempfile.gettempdir(), 'test_dataset.csv')
    with open(tmpfile, 'w') as f:
        f.write(csv_content)

    with open(tmpfile, 'rb') as f:
        r = requests.post(f'{BASE}/api/datasets/', headers=headers, files={'file': ('test_dataset.csv', f, 'text/csv')})
    print(f'Status: {r.status_code}')
    dataset_id = None
    if r.status_code in [200, 201]:
        dataset_id = r.json()['id']
        print(f'Dataset ID: {dataset_id}')
    else:
        print(f'Error: {r.text[:300]}')

    # Wait for CSV processing
    if dataset_id:
        time.sleep(3)
        r = requests.get(f'{BASE}/api/datasets/{dataset_id}/', headers=headers)
        ds = r.json()
        print(f'After processing - Status: {ds.get("status")}, Rows: {ds.get("row_count")}')

    # Dataset Preview
    if dataset_id:
        print('\n=== DATASET PREVIEW ===')
        r = requests.get(f'{BASE}/api/datasets/{dataset_id}/preview/', headers=headers)
        print(f'Status: {r.status_code}')

    # Dataset Summary
    if dataset_id:
        print('\n=== DATASET SUMMARY ===')
        r = requests.get(f'{BASE}/api/datasets/{dataset_id}/summary/', headers=headers)
        print(f'Status: {r.status_code}')
        if r.status_code == 200:
            print(f'Revenue: {r.json().get("total_revenue")}')

    # Filter Sales Data
    if dataset_id:
        print('\n=== FILTER SALES DATA ===')
        r = requests.post(f'{BASE}/api/datasets/{dataset_id}/filter/', headers=headers, json={'categories': ['Electronics']})
        print(f'Status: {r.status_code}')

    # Categories
    if dataset_id:
        print('\n=== GET CATEGORIES ===')
        r = requests.get(f'{BASE}/api/datasets/{dataset_id}/categories/', headers=headers)
        print(f'Status: {r.status_code}, Data: {r.json()}')

    # Regions
    if dataset_id:
        print('\n=== GET REGIONS ===')
        r = requests.get(f'{BASE}/api/datasets/{dataset_id}/regions/', headers=headers)
        print(f'Status: {r.status_code}, Data: {r.json()}')

    # Analytics KPIs
    if dataset_id:
        print('\n=== ANALYTICS KPIS ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/kpis/', headers=headers)
        print(f'Status: {r.status_code}')
        if r.status_code == 200:
            kpis = r.json()
            print(f'Revenue: {kpis.get("total_revenue", {}).get("value")}')

    # Revenue Trend
    if dataset_id:
        print('\n=== REVENUE TREND ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/revenue-trend/', headers=headers)
        print(f'Status: {r.status_code}, Items: {len(r.json()) if r.status_code == 200 else "N/A"}')

    # Sales by Category
    if dataset_id:
        print('\n=== SALES BY CATEGORY ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/sales-by-category/', headers=headers)
        print(f'Status: {r.status_code}, Items: {len(r.json()) if r.status_code == 200 else "N/A"}')

    # Sales by Region
    if dataset_id:
        print('\n=== SALES BY REGION ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/sales-by-region/', headers=headers)
        print(f'Status: {r.status_code}, Items: {len(r.json()) if r.status_code == 200 else "N/A"}')

    # Sales Funnel
    if dataset_id:
        print('\n=== SALES FUNNEL ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/sales-funnel/', headers=headers)
        print(f'Status: {r.status_code}')

    # Top Products
    if dataset_id:
        print('\n=== TOP PRODUCTS ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/top-products/', headers=headers)
        print(f'Status: {r.status_code}, Items: {len(r.json()) if r.status_code == 200 else "N/A"}')

    # Customer Segments Analytics
    if dataset_id:
        print('\n=== CUSTOMER SEGMENTS ANALYTICS ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/customer-segments/', headers=headers)
        print(f'Status: {r.status_code}')

    # Daily Sales
    if dataset_id:
        print('\n=== DAILY SALES ===')
        r = requests.get(f'{BASE}/api/analytics/datasets/{dataset_id}/daily-sales/', headers=headers)
        print(f'Status: {r.status_code}, Items: {len(r.json()) if r.status_code == 200 else "N/A"}')

    # Create Widget
    if dataset_id:
        print('\n=== CREATE WIDGET ===')
        r = requests.post(f'{BASE}/api/analytics/widgets/', headers=headers, json={
            'name': 'Test Widget',
            'widget_type': 'bar_chart',
            'dataset': dataset_id,
            'config': {'x_axis': 'category', 'y_axis': 'revenue'}
        })
        print(f'Status: {r.status_code}')
        if r.status_code in [200, 201]:
            print(f'Widget created: {r.json().get("name")}')
        else:
            print(f'Error: {r.text[:300]}')

    # Create Saved View
    if dataset_id:
        print('\n=== CREATE SAVED VIEW ===')
        r = requests.post(f'{BASE}/api/analytics/saved-views/', headers=headers, json={
            'name': 'Test View',
            'dataset': dataset_id,
            'filters': {'category': 'Electronics'}
        })
        print(f'Status: {r.status_code}')
        if r.status_code in [200, 201]:
            print(f'Saved view created: {r.json().get("name")}')
        else:
            print(f'Error: {r.text[:300]}')

    # Generate Report
    if dataset_id:
        print('\n=== GENERATE REPORT ===')
        r = requests.post(f'{BASE}/api/reports/generate/{dataset_id}/', headers=headers, json={
            'report_type': 'sales_summary',
            'name': 'Test Sales Report'
        })
        print(f'Status: {r.status_code}')
        if r.status_code == 200:
            report = r.json().get('report', {})
            print(f'Report status: {report.get("status")}')
            report_id = report.get('id')

            # Download Report
            if report_id:
                print('\n=== DOWNLOAD REPORT ===')
                r = requests.get(f'{BASE}/api/reports/{report_id}/download/', headers=headers)
                print(f'Status: {r.status_code}, Content-Type: {r.headers.get("content-type")}')
                print(f'File size: {len(r.content)} bytes')
        else:
            print(f'Error: {r.text[:300]}')

    # ML: Create customer segments
    if dataset_id:
        print('\n=== ML CREATE CUSTOMER SEGMENTS ===')
        r = requests.post(f'{BASE}/api/ml/segments/{dataset_id}/create/', headers=headers, json={
            'n_clusters': 3,
            'features': ['price', 'quantity', 'total_amount']
        })
        print(f'Status: {r.status_code}')
        if r.status_code == 200:
            print(f'Segments: {r.json().get("message")}')
        else:
            print(f'Error: {r.text[:300]}')

    # ML: Detect anomalies
    if dataset_id:
        print('\n=== ML DETECT ANOMALIES ===')
        r = requests.post(f'{BASE}/api/ml/anomalies/{dataset_id}/detect/', headers=headers, json={
            'column': 'total_amount',
            'method': 'iqr',
            'threshold': 1.5
        })
        print(f'Status: {r.status_code}')
        if r.status_code == 200:
            print(f'Anomalies: {r.json().get("message")}')
        else:
            print(f'Error: {r.text[:300]}')

    # Logout
    print('\n=== LOGOUT ===')
    r = requests.post(f'{BASE}/api/auth/logout/', headers=headers)
    print(f'Status: {r.status_code}')

    print('\n' + '=' * 50)
    print('ALL TESTS COMPLETE')
    print('=' * 50)


if __name__ == '__main__':
    test_all()

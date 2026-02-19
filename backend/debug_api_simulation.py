
import os
import django
from django.db.models import Sum, Count

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from datasets.models import Dataset, SalesData

def simulate_kpis():
    datasets = Dataset.objects.all()
    print(f"Checking {datasets.count()} datasets...")
    
    for d in datasets:
        print(f"\n--------------------------------------------------")
        print(f"Dataset: {d.filename} (ID: {d.id})")
        print(f"Active: {d.is_active}")
        print(f"Rows: {d.row_count}")
        print(f"Sales Records: {d.sales_records.count()}")
        
        # Simulate KPI query (All Time)
        sales_data = d.sales_records.all()
        # No date filter for 'all'
        
        kpis = sales_data.aggregate(
            total_revenue=Sum('total_amount'),
            total_orders=Count('id'),
            total_quantity=Sum('quantity')
        )
        
        print(f"KPIs (All Time):")
        print(f"  Revenue: {kpis['total_revenue']}")
        print(f"  Orders: {kpis['total_orders']}")
        print(f"  Qty: {kpis['total_quantity']}")
        
        # Check if revenue is 0 but orders > 0
        if kpis['total_orders'] > 0 and (kpis['total_revenue'] == 0 or kpis['total_revenue'] is None):
             print("  [WARNING] Orders exist but Revenue is 0. Inspecting first 5 records...")
             for s in sales_data[:5]:
                 print(f"    R: Price={s.price}, Qty={s.quantity}, Total={s.total_amount}")

if __name__ == '__main__':
    simulate_kpis()

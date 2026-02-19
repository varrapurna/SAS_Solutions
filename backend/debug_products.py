
import os
import django
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from datasets.models import Dataset

def debug_products():
    datasets = Dataset.objects.filter(filename__icontains='products')
    print(f"Found {datasets.count()} datasets.")
    
    for d in datasets:
        print(f"\nID: {d.id}")
        print(f"File: {d.filename}")
        print(f"Rows: {d.row_count}")
        print(f"Sales: {d.sales_records.count()}")
        print(f"Created: {d.created_at}")
        
        s = d.sales_records.first()
        if s:
            print(f"Sample Record:")
            print(f"  Date: {s.date}")
            print(f"  Price: {s.price}")
            print(f"  Qty: {s.quantity}")
            print(f"  Total: {s.total_amount}")
        else:
            print("  No Sales Records")

if __name__ == '__main__':
    debug_products()

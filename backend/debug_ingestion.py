
import os
import django
import pandas as pd
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from datasets.models import Dataset

def find_col(df, candidates):
    for cand in candidates:
        for col in df.columns:
            if col == cand or cand in col:
                return col
    return None

def debug_mapping():
    d = Dataset.objects.filter(filename__icontains='bestseller').last()
    print(f"File: {d.file.path}")
    
    df = pd.read_csv(d.file.path)
    df.columns = [col.lower().strip().replace(' ', '_') for col in df.columns]
    
    print(f"Columns: {list(df.columns)}")
    
    mapping = {
        'price': find_col(df, ['price', 'amount', 'mrp', 'selling', 'cost', 'discounted_price']),
        'quantity': find_col(df, ['quantity', 'qty', 'count', 'purchased_last_month', 'pieces']),
        'total_amount': find_col(df, ['total_amount', 'total', 'revenue', 'sales']),
    }
    print(f"Mapping: {mapping}")
    
    # Test first row
    row = df.iloc[0]
    print(f"Row 0 Raw Price: {row.get(mapping['price'])}")
    
    price_val = 0.0
    if mapping['price']:
        try:
            val = str(row.get(mapping['price'], 0)).replace('₹', '').replace('$', '').replace(',', '')
            print(f"Processed Price String: '{val}'")
            price_val = float(val)
        except Exception as e:
            print(f"Price Error: {e}")
            price_val = 0.0
    
    print(f"Final Price: {price_val}")

    total_val = 0.0
    if mapping['total_amount']:
        try:
            val = str(row.get(mapping['total_amount'], 0)).replace('₹', '').replace('$', '').replace(',', '')
            print(f"Processed Total String: '{val}'")
            total_val = float(val)
        except Exception as e:
            print(f"Total Error: {e}")
            total_val = 0.0
    else:
        total_val = price_val * 1
        
    print(f"Final Total: {total_val}")

if __name__ == '__main__':
    debug_mapping()

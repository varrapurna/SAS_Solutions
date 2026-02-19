
import os
import django
import pandas as pd
from datetime import datetime
import re
import math

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from datasets.models import Dataset, SalesData

def find_col(df, candidates):
    # Strict key match first
    for cand in candidates:
        for col in df.columns:
            if col == cand:
                return col
    # Fuzzy match
    for cand in candidates:
        for col in df.columns:
            if cand in col and len(col) < len(cand) + 10:
                return col
    return None

def fix_products():
    datasets = Dataset.objects.filter(filename__icontains='products')
    if not datasets.exists():
        print("No datasets found!")
        return

    print(f"Found {datasets.count()} datasets to fix.")

    for dataset in datasets:
        print(f"\nProcessing Dataset: {dataset.filename} (ID: {dataset.id})")
        
        # Clear old records
        count = dataset.sales_records.count()
        if count > 0:
            print(f"Deleting {count} records... (this may take a moment)")
            dataset.sales_records.all().delete()
        
        try:
            # Re-ingest
            print(f"Reading file: {dataset.file.path}")
            df = pd.read_csv(dataset.file.path)
            df.columns = [col.lower().strip().replace(' ', '_') for col in df.columns]
            print(f"Columns: {list(df.columns)}")

            column_mapping = {
                'order_id': find_col(df, ['order_id', 'id', 'transaction_id', 'asin', 'uniq_id']), 
                'date': find_col(df, ['date', 'time', 'timestamp', 'data_collected_at', 'purchased_at']),
                'product': find_col(df, ['product', 'title', 'item_name', 'name', 'style', 'sku', 'product_name']),
                'category': find_col(df, ['category', 'nav', 'department', 'product_category_tree']),
                'price': find_col(df, ['price', 'amount', 'mrp', 'selling', 'cost', 'discounted_price', 'retail_price']),
                'quantity': find_col(df, ['quantity', 'qty', 'count', 'purchased_last_month', 'pieces']),
                'total_amount': find_col(df, ['total_amount', 'total', 'revenue', 'sales']),
                'region': find_col(df, ['region', 'state', 'city', 'location', 'country']),
                'customer_segment': find_col(df, ['segment', 'type', 'class']),
            }
            
            print(f"Mapping: {column_mapping}")
            
            records = []
            for index, row in df.iterrows():
                try:
                    order_id_val = str(row.get(column_mapping['order_id'], f'ORD-{index}')) if column_mapping['order_id'] else f'ORD-{index}'
                    date_val = datetime.now().date()
                    if column_mapping['date'] and pd.notnull(row.get(column_mapping['date'])):
                         try:
                            date_val = pd.to_datetime(row.get(column_mapping['date'])).date()
                         except: pass

                    product_val = str(row.get(column_mapping['product'], 'Unknown'))[:255] if column_mapping['product'] else 'Unknown'
                    category_val = str(row.get(column_mapping['category'], 'Uncategorized'))[:100] if column_mapping['category'] else 'Uncategorized'
                    
                    price_val = 0.0
                    if column_mapping['price']:
                        try:
                            val = str(row.get(column_mapping['price'], 0)).replace('₹', '').replace('$', '').replace(',', '')
                            f = float(val)
                            if math.isnan(f): price_val = 0.0
                            else: price_val = f
                        except: price_val = 0.0
                    
                    qty_val = 1
                    if column_mapping['quantity']:
                        try:
                            q_raw = str(row.get(column_mapping['quantity'], 1))
                            match = re.search(r'\d+', q_raw)
                            qty_val = int(match.group()) if match else 1
                        except: qty_val = 1
                    
                    total_val = price_val * qty_val # Recalculate total
                    if math.isnan(total_val): total_val = 0.0

                    region_val = str(row.get(column_mapping['region'], 'Unknown'))[:100] if column_mapping['region'] else 'Unknown'

                    record = SalesData(
                        dataset=dataset,
                        order_id=order_id_val,
                        date=date_val,
                        product=product_val,
                        category=category_val,
                        price=price_val,
                        quantity=qty_val,
                        total_amount=total_val,
                        region=region_val,
                        city=region_val, 
                        country='Unknown',
                        payment_method='Unknown',
                        shipping_method='Unknown',
                        customer_segment='Individual',
                        customer_id=order_id_val, 
                        discount=0,
                        tax=0,
                    )
                    records.append(record)
                    
                    # Batch save occasionally to free memory if needed, but bulk_create handles list well.
                    
                except Exception as e:
                    # print(f"Row {index} failed: {e}") # Too verbose for 42k rows
                    pass
            
            if records:
                print(f"Creating {len(records)} records... (batching)")
                SalesData.objects.bulk_create(records, batch_size=1000)
                dataset.row_count = len(records)
                dataset.status = 'ready'
                dataset.save()
                print("Done!")
                
        except Exception as e:
            print(f"Failed to process dataset {dataset.id}: {e}")

if __name__ == '__main__':
    fix_products()

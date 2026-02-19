
import os
import django
import pandas as pd
import numpy as np
from django.core.files import File
from pathlib import Path
from datetime import datetime
import traceback
import sys

# Setup Django Environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from datasets.models import Dataset, SalesData
from ml_models.models import MLModel, ClassificationResult
from ml_models.ml_engine import MLEngine
from accounts.models import User
from django.contrib.auth import get_user_model

User = get_user_model()

def ingest_amazon_data():
    print("Starting Amazon Data Ingestion...")
    
    # Check for file in root or sample_data
    file_path = Path('Amazon Sale Report.csv')
    if not file_path.exists():
        file_path = Path('sample_data/amazon_sales_2025.csv')
    
    if not file_path.exists():
        print(f"File not found: locally or in sample_data")
        return

    print(f"Reading {file_path}...")

    user = User.objects.first()

    # Load Data
    try:
        try:
            df = pd.read_csv(file_path, encoding='utf-8')
        except UnicodeDecodeError:
            df = pd.read_csv(file_path, encoding='latin1')
            
        print(f"Loaded {len(df)} rows from CSV.")
        
        # Check if exists and has rows
        existing = Dataset.objects.filter(filename='amazon_sales_2025.csv').first()
        dataset = None
        
        if existing and existing.row_count > 0:
            print("Dataset already ingested. Skipping ingestion.")
            dataset = existing
        else:
            if Dataset.objects.filter(filename='amazon_sales_2025.csv').exists():
                print("Cleaning up old dataset...")
                Dataset.objects.filter(filename='amazon_sales_2025.csv').delete()

            print("Creating Dataset entry...")
            with open(file_path, 'rb') as f:
                dataset = Dataset.objects.create(
                    filename='amazon_sales_2025.csv',
                    file=File(f, name='amazon_sales_2025.csv'),
                    uploaded_by=user,
                    status='processing',
                    description='Amazon Sales Data from User Upload'
                )

            dataset.row_count = len(df)
            dataset.column_count = len(df.columns)
            dataset.columns = df.columns.tolist()
            dataset.save()

            # Transform and Save Records
            records = []
            
            # Batch processing
            batch_size = 5000
            total_rows = len(df)
            
            # Pre-process dates
            df['Date'] = pd.to_datetime(df['Date'], errors='coerce', dayfirst=True)
            
            # Fill NaNs
            df['Amount'] = df['Amount'].fillna(0)
            df['Qty'] = df['Qty'].fillna(0)
            
            count = 0
            for _, row in df.iterrows():
                date_obj = row['Date'].date() if pd.notnull(row['Date']) else datetime.now().date()
                
                total = float(row.get('Amount', 0))
                qty = int(row.get('Qty', 0))
                price = total / qty if qty > 0 else 0
                
                # Segment Inference
                if total > 1000:
                    segment = 'Enterprise'
                elif total > 500:
                    segment = 'SMB'
                else:
                    segment = 'Individual'
                
                # Location
                city = str(row.get('ship-city', 'Unknown'))
                region = str(row.get('ship-state', 'Unknown'))
                country = str(row.get('ship-country', 'Unknown'))
                
                # Payment Method
                pm = 'Amazon Pay' 
                
                record = SalesData(
                    dataset=dataset,
                    order_id=str(row.get('Order ID')),
                    date=date_obj,
                    product=str(row.get('Style', 'Unknown')),
                    category=str(row.get('Category', 'Unknown')),
                    price=price,
                    quantity=qty,
                    total_amount=total,
                    region=region,
                    city=city,
                    country=country,
                    payment_method=pm,
                    customer_segment=segment,
                    customer_id=str(row.get('Order ID')),
                    discount=0,
                    tax=0,
                    features={
                        'status': str(row.get('Status', '')),
                        'fulfillment': str(row.get('Fulfilment', '')),
                        'sku': str(row.get('SKU', '')),
                        'size': str(row.get('Size', '')),
                        'courier_status': str(row.get('Courier Status', ''))
                    }
                )
                records.append(record)
                
                if len(records) >= batch_size:
                    SalesData.objects.bulk_create(records)
                    count += len(records)
                    records = []
            
            if records:
                SalesData.objects.bulk_create(records)
            
            dataset.status = 'ready'
            dataset.processed_at = datetime.now()
            dataset.save()

        # Train Models
        print("\nRetraining models on Amazon Data...")
        
        models_to_train = MLModel.objects.all()
        engine = MLEngine()
        
        print("Fetching data for training...")
        needed_fields = ['price', 'quantity', 'total_amount', 'category', 'product', 'region', 'customer_segment', 'date', 'payment_method']
        
        # Optimize fetch
        df_train = pd.DataFrame(list(SalesData.objects.filter(dataset=dataset).values(*needed_fields)))
        print(f"Training data shape: {df_train.shape}")
        
        def safe_float(val):
            try:
                f = float(val)
                if pd.isna(f) or np.isnan(f) or np.isinf(f):
                    return 0.0
                return f
            except:
                return 0.0

        for model in models_to_train:
            print(f"Training {model.name}...")
            try:
                model.status = 'training'
                model.save()
                
                valid_features = [f for f in model.features if f in df_train.columns]
                target = model.target_column
                
                if target and target not in df_train.columns:
                     if model.model_type != 'kmeans':
                        print(f"  Skipping {model.name}: Target {target} not found.")
                        continue
                
                if model.model_type == 'kmeans':
                    target = ''

                res = engine.train_model(
                    model_type=model.model_type,
                    df=df_train,
                    features=valid_features,
                    target=target,
                    hyperparameters=model.hyperparameters
                )
                
                if res:
                    trained_model, metrics, feat_imp, cm = res
                    # Save
                    path = engine.save_model(trained_model, str(model.id))
                    model.model_file = str(path)
                    model.accuracy = safe_float(metrics['accuracy'])
                    model.status = 'ready'
                    model.last_trained_at = datetime.now()
                    model.save()
                    
                    ClassificationResult.objects.create(
                        ml_model=model,
                        dataset=dataset,
                        run_by=user,
                        accuracy=safe_float(metrics['accuracy']),
                        precision=safe_float(metrics['precision']),
                        recall=safe_float(metrics['recall']),
                        f1_score=safe_float(metrics['f1_score']),
                        confusion_matrix=cm.tolist(),
                        feature_importance=feat_imp,
                        samples_count=len(df_train)
                    )
                    print(f"  -> Accuracy: {model.accuracy:.2%}")
                
            except Exception as e:
                print(f"  -> Failed: {e}")
                model.status = 'error'
                model.error_message = str(e)
                model.save()
                traceback.print_exc()

    except Exception as e:
        print(f"Error: {e}")
        traceback.print_exc()

if __name__ == '__main__':
    ingest_amazon_data()

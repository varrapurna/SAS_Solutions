
import os
import django
import pandas as pd
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from ml_models.models import MLModel
from datasets.models import Dataset, SalesData
from ml_models.ml_engine import MLEngine

def retrain_region_classifier():
    # Find model
    try:
        model = MLModel.objects.get(name__icontains='Region Classifier')
    except MLModel.DoesNotExist:
        print("Region Classifier not found!")
        return

    print(f"Model found: {model.name} (ID: {model.id})")
    print(f"Current Status: {model.status}")
    print(f"Type: {model.model_type}")
    print(f"Params: {model.hyperparameters}")
    
    # 2. Find a valid dataset (Active one)
    # amazon_sales_2025.csv (442e...) or BestSellers?
    # Region classifier needs 'region' column.
    
    dataset = Dataset.objects.filter(is_active=True).first()
    if not dataset:
        print("No active dataset found!")
        return

    print(f"Using Dataset: {dataset.filename} (Rows: {dataset.row_count})")
    
    # 3. Load Data
    sales_data = SalesData.objects.filter(dataset=dataset)
    df = pd.DataFrame(list(sales_data.values()))
    
    if df.empty:
        print("Dataset is empty!")
        return

    print(f"Data Loaded: {len(df)} rows")
    
    # 4. Train
    engine = MLEngine()
    try:
        print("Training started...")
        model.status = 'training'
        model.save()
        
        # Train
        trained_model, metrics, feature_importance, cm = engine.train_model(
            model.model_type,
            df,
            model.features,
            model.target_column,
            model.hyperparameters
        )
        
        # Save
        engine.save_model(trained_model, str(model.id))
        
        # Update Model
        model.accuracy = metrics['accuracy']
        model.precision = metrics['precision']
        model.recall = metrics['recall']
        model.f1_score = metrics['f1_score']
        model.status = 'ready'
        model.save()
        
        print("Training SUCCESS!")
        print(f"Metrics: {metrics}")
        
    except Exception as e:
        print(f"Training FAILED: {e}")
        model.status = 'error'
        model.error_message = str(e)
        model.save()
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    retrain_region_classifier()

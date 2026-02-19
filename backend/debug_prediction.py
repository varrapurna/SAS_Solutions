
import os
import django
import pandas as pd
import traceback

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from ml_models.models import MLModel
from datasets.models import Dataset, SalesData
from ml_models.ml_engine import MLEngine

def debug_prediction():
    # 1. Get Model
    try:
        model = MLModel.objects.get(name__icontains='Region Classifier')
    except MLModel.DoesNotExist:
        print("Region Classifier not found!")
        return
        
    print(f"Model: {model.name} (Status: {model.status})")
    print(f"Features: {model.features}")
    
    # 2. Get Dataset (User selected amazon_sales_2025.csv)
    # ID: 442e0d78-f818-4f25-9a19-25cb65da10b0 (from Step 1235)
    
    try:
        dataset = Dataset.objects.get(filename='amazon_sales_2025.csv')
    except Dataset.DoesNotExist:
        # Fallback to first active
        dataset = Dataset.objects.filter(is_active=True).first()
        print(f"Warning: amazon_sales_2025.csv not found, using {dataset.filename}")
    
    print(f"Dataset: {dataset.filename}")
    
    # 3. Load Data
    sales_data = SalesData.objects.filter(dataset=dataset)
    df = pd.DataFrame(list(sales_data.values()))
    
    if df.empty:
        print("Dataset is empty!")
        return
        
    print(f"Data Loaded: {len(df)} rows")
    print(f"Columns: {list(df.columns)}")
    
    # 4. Simulate View Logic
    engine = MLEngine()
    try:
        print("Loading Model...")
        trained_model = engine.load_model(str(model.id))
        
        if not trained_model:
            print("Failed to load trained model pickle!")
            return
            
        print("Preprocessing...")
        X, _, scaler = engine.preprocess_data(df, model.features)
        print(f"X shape: {X.shape}")
        
        print("Predicting...")
        predictions, probabilities = engine.predict(
            trained_model, df, model.features, scaler
        )
        print("Prediction Success!")
        print(f"Predictions: {len(predictions)}")
        
    except Exception as e:
        print("--------------------------------------------------")
        print("PREDICTION FAILED")
        print(str(e))
        traceback.print_exc()
        print("--------------------------------------------------")

if __name__ == '__main__':
    debug_prediction()

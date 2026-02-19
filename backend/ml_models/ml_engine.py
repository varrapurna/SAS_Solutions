
"""
ML Engine - Machine Learning Model Training and Prediction
"""
import pickle
import numpy as np
import pandas as pd
from pathlib import Path
from django.conf import settings
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.cluster import KMeans
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import xgboost as xgb
from transformers import pipeline, Pipeline
import torch

class MLEngine:
    """Machine Learning Engine for training and prediction"""
    
    def __init__(self):
        self.model_path = settings.ML_MODEL_PATH
        self.model_path.mkdir(parents=True, exist_ok=True)

    def load_hf_pipeline(self, repo_id, task='zero-shot-classification'):
        """Load a pipeline from Hugging Face"""
        try:
            # Check for GPU
            device = 0 if torch.cuda.is_available() else -1
            return pipeline(task, model=repo_id, device=device)
        except Exception as e:
            raise Exception(f"Failed to load HF model {repo_id}: {str(e)}")
    
    def preprocess_data(self, df, features, target=None):
        """Preprocess data for ML"""
        # Select features
        X = df[features].copy()
        
        # Convert numeric-like objects (e.g. Decimal) to float
        for col in X.select_dtypes(include=['object']).columns:
            try:
                X[col] = X[col].astype(float)
            except (ValueError, TypeError):
                pass
        
        # Handle categorical variables
        for col in X.select_dtypes(include=['object']).columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
        
        # Fill missing values
        X = X.fillna(X.mean())
        
        # Scale features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        if target and target in df.columns:
            y = df[target].copy()
            label_classes = None
            # Encode target if categorical or object
            # XGBoost requires integer encoded labels
            if not pd.api.types.is_numeric_dtype(y):
                le = LabelEncoder()
                y = le.fit_transform(y.astype(str))
                label_classes = le.classes_.tolist()
            return X_scaled, y, scaler, label_classes

        return X_scaled, None, scaler, None
    
    def train_model(self, model_type, df, features, target, hyperparameters=None):
        """Train a machine learning model"""
        hyperparameters = hyperparameters or {}
        
        # Preprocess data
        X, y, scaler, label_classes = self.preprocess_data(df, features, target)
        
        # Split data
        if y is not None:
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
        else:
            X_train, X_test, y_train, y_test = None, None, None, None
        
        # Initialize model
        if model_type == 'random_forest':
            model = RandomForestClassifier(
                n_estimators=hyperparameters.get('n_estimators', 100),
                max_depth=hyperparameters.get('max_depth', None),
                random_state=42
            )
        elif model_type == 'decision_tree':
            model = DecisionTreeClassifier(
                max_depth=hyperparameters.get('max_depth', None),
                random_state=42
            )
        elif model_type == 'logistic_regression':
            model = LogisticRegression(
                max_iter=hyperparameters.get('max_iter', 1000),
                random_state=42
            )
        elif model_type == 'xgboost':
            model = xgb.XGBClassifier(
                n_estimators=hyperparameters.get('n_estimators', 100),
                max_depth=hyperparameters.get('max_depth', 3),
                learning_rate=hyperparameters.get('learning_rate', 0.1),
                random_state=42
            )
        elif model_type == 'kmeans':
            model = KMeans(
                n_clusters=hyperparameters.get('n_clusters', 4),
                random_state=42
            )
            # For clustering, we don't need train/test split
            model.fit(X)
            labels = model.labels_
            
            # Calculate metrics (using silhouette-like approach)
            from sklearn.metrics import silhouette_score
            try:
                score = silhouette_score(X, labels)
            except:
                score = 0
            
            metrics = {
                'accuracy': score,
                'precision': score,
                'recall': score,
                'f1_score': score,
            }
            
            # Feature importance (not available for KMeans)
            feature_importance = []
            
            return model, metrics, feature_importance, confusion_matrix(labels, labels), label_classes
        else:
            raise ValueError(f"Unknown model type: {model_type}")
        
        # Train model
        model.fit(X_train, y_train)
        
        # Make predictions
        y_pred = model.predict(X_test)
        
        # Calculate metrics
        metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred, average='weighted', zero_division=0),
            'recall': recall_score(y_test, y_pred, average='weighted', zero_division=0),
            'f1_score': f1_score(y_test, y_pred, average='weighted', zero_division=0),
        }
        
        # Get feature importance
        if hasattr(model, 'feature_importances_'):
            feature_importance = [
                {'feature': feat, 'importance': float(imp)}
                for feat, imp in zip(features, model.feature_importances_)
            ]
            feature_importance = sorted(feature_importance, key=lambda x: x['importance'], reverse=True)
        elif hasattr(model, 'coef_'):
            feature_importance = [
                {'feature': feat, 'importance': float(abs(imp))}
                for feat, imp in zip(features, model.coef_[0] if len(model.coef_.shape) > 1 else model.coef_)
            ]
            feature_importance = sorted(feature_importance, key=lambda x: x['importance'], reverse=True)
        else:
            feature_importance = []
        
        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred)

        return model, metrics, feature_importance, cm, label_classes
    
    def predict(self, model, data, features, scaler):
        """Make predictions with a trained model"""
        if isinstance(model, Pipeline):
            # Hugging Face Pipeline
            predictions = []
            probabilities = []
            
            # Decide task based on pipeline type
            if model.task == 'zero-shot-classification':
                # Assume features contains candidate labels
                candidate_labels = features if features else ['positive', 'negative']
                
                # Assume we are classifying a text column, finding first text col
                text_col = next((col for col in data.columns if data[col].dtype == 'object'), None)
                if not text_col:
                     raise ValueError("No text column found for zero-shot classification")
                
                sequences = data[text_col].astype(str).tolist()
                results = model(sequences, candidate_labels=candidate_labels)
                
                for res in results:
                    predictions.append(res['labels'][0])
                    probabilities.append(res['scores'])
            
            elif model.task == 'text-classification':
                text_col = next((col for col in data.columns if data[col].dtype == 'object'), None)
                if not text_col:
                     raise ValueError("No text column found for text classification")
                     
                sequences = data[text_col].astype(str).tolist()
                results = model(sequences)
                
                for res in results:
                    predictions.append(res['label'])
                    probabilities.append([res['score']])
            
            return predictions, probabilities

        else:
            # Native Scikit-Learn/XGBoost Model
            
            # Preprocess input data
            X = data[features].copy()
            
            # Handle categorical variables
            for col in X.select_dtypes(include=['object']).columns:
                le = LabelEncoder()
                X[col] = le.fit_transform(X[col].astype(str))
            
            X = X.fillna(0)
            X_scaled = scaler.transform(X)
            
            # Make predictions
            predictions = model.predict(X_scaled)
            
            # Get probabilities if available
            if hasattr(model, 'predict_proba'):
                probabilities = model.predict_proba(X_scaled)
            else:
                probabilities = None
            
            return predictions, probabilities
    
    def save_model(self, model, model_id, label_classes=None):
        """Save trained model to disk"""
        model_file = self.model_path / f"{model_id}.pkl"
        data = {'model': model, 'label_classes': label_classes}
        with open(model_file, 'wb') as f:
            pickle.dump(data, f)
        return model_file

    def load_model(self, model_id):
        """Load model from disk. Returns (model, label_classes) tuple."""
        model_file = self.model_path / f"{model_id}.pkl"
        if model_file.exists():
            with open(model_file, 'rb') as f:
                data = pickle.load(f)
            # Support legacy pickles that saved a bare model
            if isinstance(data, dict) and 'model' in data:
                return data['model'], data.get('label_classes')
            return data, None
        return None, None
    
    def segment_customers(self, df, features, n_clusters=4):
        """Segment customers using K-Means clustering"""
        # Preprocess data
        X, _, scaler, _ = self.preprocess_data(df, features)

        # Train KMeans
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X)

        df = df.copy()
        df['cluster'] = labels

        # Build segment summaries
        segment_names = [
            'High Value', 'Growth', 'Moderate', 'Budget',
            'Segment 5', 'Segment 6', 'Segment 7', 'Segment 8',
            'Segment 9', 'Segment 10'
        ]

        segments = []
        for cluster_id in range(n_clusters):
            cluster_data = df[df['cluster'] == cluster_id]
            total_amount_col = 'total_amount' if 'total_amount' in cluster_data.columns else features[0]
            quantity_col = 'quantity' if 'quantity' in cluster_data.columns else features[0]
            customer_col = 'customer_id' if 'customer_id' in cluster_data.columns else None

            revenue = float(cluster_data[total_amount_col].sum()) if total_amount_col in cluster_data.columns else 0
            count = int(cluster_data[customer_col].nunique()) if customer_col and customer_col in cluster_data.columns else len(cluster_data)
            avg_val = revenue / count if count > 0 else 0

            segments.append({
                'id': cluster_id,
                'name': segment_names[cluster_id] if cluster_id < len(segment_names) else f'Segment {cluster_id + 1}',
                'customer_count': count,
                'avg_order_value': round(avg_val, 2),
                'total_revenue': round(revenue, 2),
            })

        # Sort by revenue descending
        segments.sort(key=lambda x: x['total_revenue'], reverse=True)

        return segments, labels

    def detect_anomalies(self, df, column, method='iqr', threshold=1.5):
        """Detect anomalies in data"""
        # Convert Decimal to float for numpy compatibility
        df = df.copy()
        df[column] = pd.to_numeric(df[column], errors='coerce')
        data = df[column].dropna()
        
        if method == 'iqr':
            Q1 = data.quantile(0.25)
            Q3 = data.quantile(0.75)
            IQR = Q3 - Q1
            
            lower_bound = Q1 - (threshold * IQR)
            upper_bound = Q3 + (threshold * IQR)
            
            anomalies = df[(df[column] < lower_bound) | (df[column] > upper_bound)]
            return anomalies
            
        elif method == 'zscore':
            mean = data.mean()
            std = data.std()
            
            z_scores = (data - mean) / std
            anomalies = df[abs(z_scores) > threshold]
            return anomalies
            
        return pd.DataFrame()

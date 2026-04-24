"""
ML Models views - Machine Learning operations
"""
import numpy as np
import pandas as pd
from datetime import datetime
from django.utils import timezone
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from datasets.models import Dataset, SalesData
from accounts.views import IsAdminUser
from accounts.models import UserActivity
from .models import MLModel, ClassificationResult, Prediction, CustomerSegment, AnomalyDetection
from .serializers import (
    MLModelSerializer, ClassificationResultSerializer, 
    PredictionSerializer, CustomerSegmentSerializer, AnomalyDetectionSerializer
)
from .ml_engine import MLEngine


# ML Model Management (Admin only)
class MLModelListCreateView(generics.ListCreateAPIView):
    """List or create ML models (Admin only)"""
    queryset = MLModel.objects.all()
    serializer_class = MLModelSerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        queryset = MLModel.objects.all()
        
        # Filter by type
        model_type = self.request.query_params.get('type')
        if model_type:
            queryset = queryset.filter(model_type=model_type)
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        return queryset
    
    def perform_create(self, serializer):
        instance = serializer.save()
        
        # If Hugging Face model, auto-set status to 'ready' and download pipeline info
        if instance.model_source == 'huggingface' and instance.hf_repo_id:
             try:
                 engine = MLEngine()
                 # Verify we can load it? Optional, but good practice
                 # pipe = engine.load_hf_pipeline(instance.hf_repo_id)
                 
                 instance.status = 'ready'
                 instance.description = f"Hugging Face Model: {instance.hf_repo_id}"
                 instance.save()
             except Exception as e:
                 instance.status = 'error'
                 instance.error_message = f"Failed to verify/load HF model: {str(e)}"
                 instance.save()


class MLModelDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete an ML model (Admin only)"""
    queryset = MLModel.objects.all()
    serializer_class = MLModelSerializer
    permission_classes = [IsAdminUser]
    lookup_field = 'id'


@api_view(['POST'])
@permission_classes([IsAdminUser])
def train_model(request, model_id):
    """Train an ML model on a dataset"""
    try:
        ml_model = MLModel.objects.get(id=model_id)
        dataset_id = request.data.get('dataset_id')
        
        if not dataset_id:
            return Response(
                {'error': 'dataset_id is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Update status
        ml_model.status = 'training'
        ml_model.save()
        
        # Load data
        sales_data = SalesData.objects.filter(dataset=dataset)
        df = pd.DataFrame(list(sales_data.values()))

        if df.empty:
            ml_model.status = 'error'
            ml_model.error_message = 'No data available for training'
            ml_model.save()
            return Response(
                {'error': 'No data available for training'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert Decimal columns to float for sklearn compatibility
        for col in df.columns:
            if df[col].dtype == object:
                try:
                    df[col] = pd.to_numeric(df[col], errors='ignore')
                except (ValueError, TypeError):
                    pass

        # Train model
        engine = MLEngine()
        
        trained_model, metrics, feature_importance, cm, label_classes = engine.train_model(
            model_type=ml_model.model_type,
            df=df,
            features=ml_model.features,
            target=ml_model.target_column,
            hyperparameters=ml_model.hyperparameters
        )

        # Save model with label classes for decoding predictions
        model_file = engine.save_model(trained_model, str(ml_model.id), label_classes=label_classes)
        ml_model.model_file = str(model_file)
        
        # Update metrics
        ml_model.accuracy = metrics['accuracy']
        ml_model.precision = metrics['precision']
        ml_model.recall = metrics['recall']
        ml_model.f1_score = metrics['f1_score']
        ml_model.status = 'ready'
        ml_model.last_trained_at = timezone.now()
        ml_model.save()
        
        # Create classification result
        result = ClassificationResult.objects.create(
            ml_model=ml_model,
            dataset=dataset,
            run_by=request.user,
            accuracy=metrics['accuracy'],
            precision=metrics['precision'],
            recall=metrics['recall'],
            f1_score=metrics['f1_score'],
            confusion_matrix=cm.tolist(),
            feature_importance=feature_importance,
            samples_count=len(df)
        )
        
        # Log activity
        UserActivity.objects.create(
            user=request.user,
            action='run_ml',
            description=f'Trained {ml_model.name} on {dataset.filename}',
            metadata={'model_id': str(ml_model.id), 'dataset_id': str(dataset.id)}
        )
        
        return Response({
            'message': 'Model trained successfully',
            'metrics': metrics,
            'result_id': str(result.id)
        })
    
    except MLModel.DoesNotExist:
        return Response(
            {'error': 'ML Model not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        if 'ml_model' in locals():
            ml_model.status = 'error'
            ml_model.error_message = str(e)
            ml_model.save()
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def run_classification(request, dataset_id):
    """Run classification on a dataset"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        model_id = request.data.get('model_id')
        
        if not model_id:
            return Response(
                {'error': 'model_id is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        ml_model = MLModel.objects.get(id=model_id, status='ready')
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Load data
        sales_data = SalesData.objects.filter(dataset=dataset)
        df = pd.DataFrame(list(sales_data.values()))

        if df.empty:
            return Response(
                {'error': 'No data available for classification'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert Decimal columns to float for sklearn compatibility
        for col in df.columns:
            if df[col].dtype == object:
                try:
                    df[col] = pd.to_numeric(df[col], errors='ignore')
                except (ValueError, TypeError):
                    pass

        # Load trained model
        engine = MLEngine()
        
        label_classes = None
        if ml_model.model_source == 'huggingface':
            trained_model = engine.load_hf_pipeline(ml_model.hf_repo_id)
        else:
            trained_model, label_classes = engine.load_model(str(ml_model.id))

        if not trained_model:
            return Response(
                {'error': 'Model not trained yet'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # If model is native and label_classes is missing, try to reconstruct as fallback
        if not label_classes and ml_model.model_source == 'native' and ml_model.target_column and ml_model.target_column in df.columns:
            target_col = df[ml_model.target_column]
            if not pd.api.types.is_numeric_dtype(target_col):
                from sklearn.preprocessing import LabelEncoder
                le = LabelEncoder()
                le.fit(target_col.astype(str))
                label_classes = le.classes_.tolist()

        # Preprocess and predict
        X, _, scaler, _ = engine.preprocess_data(df, ml_model.features)
        predictions, probabilities = engine.predict(
            trained_model, df, ml_model.features, scaler
        )
        
        # Create classification result
        result = ClassificationResult.objects.create(
            ml_model=ml_model,
            dataset=dataset,
            run_by=request.user,
            accuracy=ml_model.accuracy,
            precision=ml_model.precision,
            recall=ml_model.recall,
            f1_score=ml_model.f1_score,
            confusion_matrix=[],
            feature_importance=[],
            samples_count=len(df),
            results=[
                {
                    'record_id': i,
                    'predicted_class': label_classes[int(pred)] if label_classes and isinstance(pred, (int, np.integer)) else str(pred),
                    'confidence': float(max(prob)) if prob is not None else 1.0,
                    'probabilities': prob.tolist() if prob is not None else []
                }
                for i, (pred, prob) in enumerate(zip(predictions, probabilities if probabilities is not None else [None] * len(predictions)))
            ]
        )
        
        # Log activity
        UserActivity.objects.create(
            user=request.user,
            action='run_ml',
            description=f'Ran {ml_model.name} classification on {dataset.filename}',
            metadata={'model_id': str(ml_model.id), 'dataset_id': str(dataset.id)}
        )

        # Notify the user
        from accounts.models import Notification
        Notification.objects.create(
            user=request.user,
            title='ML Model Complete',
            message=f'"{ml_model.name}" finished — {len(df)} records classified on {dataset.filename}.',
            notification_type='success',
        )

        return Response({
            'message': 'Classification completed',
            'result_id': str(result.id),
            'samples_processed': len(df),
            'results': result.results[:100]  # Return only first 100 to avoid browser crash/lag
        })
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except MLModel.DoesNotExist:
        return Response(
            {'error': 'ML Model not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


# Classification Results
class ClassificationResultListView(generics.ListAPIView):
    """List classification results"""
    serializer_class = ClassificationResultSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = ClassificationResult.objects.all()
        
        # Non-admin users can only see their own results
        if not self.request.user.is_admin:
            queryset = queryset.filter(run_by=self.request.user)
        
        # Filter by dataset
        dataset_id = self.request.query_params.get('dataset_id')
        if dataset_id:
            queryset = queryset.filter(dataset_id=dataset_id)
        
        # Filter by model
        model_id = self.request.query_params.get('model_id')
        if model_id:
            queryset = queryset.filter(ml_model_id=model_id)
        
        return queryset


class ClassificationResultDetailView(generics.RetrieveAPIView):
    """Retrieve a classification result"""
    queryset = ClassificationResult.objects.all()
    serializer_class = ClassificationResultSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'


# Customer Segments
class CustomerSegmentListView(generics.ListAPIView):
    """List customer segments"""
    serializer_class = CustomerSegmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = CustomerSegment.objects.filter(is_active=True)
        
        # Filter by dataset
        dataset_id = self.request.query_params.get('dataset_id')
        if dataset_id:
            queryset = queryset.filter(dataset_id=dataset_id)
        
        return queryset


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_customer_segments(request, dataset_id):
    """Create customer segments using K-Means clustering"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Get parameters
        n_clusters = request.data.get('n_clusters', 4)
        features = request.data.get('features', ['price', 'quantity', 'total_amount'])
        
        # Load data
        sales_data = SalesData.objects.filter(dataset=dataset)
        df = pd.DataFrame(list(sales_data.values()))

        if df.empty:
            return Response(
                {'error': 'No data available'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert Decimal columns to float for sklearn compatibility
        for col in df.columns:
            if df[col].dtype == object:
                try:
                    df[col] = pd.to_numeric(df[col], errors='ignore')
                except (ValueError, TypeError):
                    pass

        # Segment customers
        engine = MLEngine()
        segments, labels = engine.segment_customers(df, features, n_clusters)
        
        # Create segment records
        created_segments = []
        for segment_data in segments:
            segment = CustomerSegment.objects.create(
                name=segment_data['name'],
                description=f"Auto-generated segment with {segment_data['customer_count']} customers",
                dataset=dataset,
                customer_count=segment_data['customer_count'],
                avg_order_value=segment_data['avg_order_value'],
                total_revenue=segment_data['total_revenue'],
                criteria={'features': features, 'cluster_id': segment_data['id']}
            )
            created_segments.append(CustomerSegmentSerializer(segment).data)
        
        return Response({
            'message': f'Created {len(created_segments)} customer segments',
            'segments': created_segments
        })
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


# Anomaly Detection
class AnomalyDetectionListView(generics.ListAPIView):
    """List anomaly detections"""
    serializer_class = AnomalyDetectionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = AnomalyDetection.objects.all()
        
        # Filter by dataset
        dataset_id = self.request.query_params.get('dataset_id')
        if dataset_id:
            queryset = queryset.filter(dataset_id=dataset_id)
        
        # Filter by severity
        severity = self.request.query_params.get('severity')
        if severity:
            queryset = queryset.filter(severity=severity)
        
        # Filter by resolved status
        is_resolved = self.request.query_params.get('is_resolved')
        if is_resolved is not None:
            queryset = queryset.filter(is_resolved=is_resolved.lower() == 'true')
        
        return queryset


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def detect_anomalies(request, dataset_id):
    """Detect anomalies in a dataset"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Get parameters
        column = request.data.get('column', 'total_amount')
        method = request.data.get('method', 'iqr')
        threshold = request.data.get('threshold', 1.5)
        
        # Load data
        sales_data = SalesData.objects.filter(dataset=dataset)
        df = pd.DataFrame(list(sales_data.values()))

        if df.empty or column not in df.columns:
            return Response(
                {'error': f'Column {column} not found in dataset'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert Decimal columns to float for numpy compatibility
        for col in df.select_dtypes(include=['object']).columns:
            try:
                df[col] = pd.to_numeric(df[col], errors='ignore')
            except (ValueError, TypeError):
                pass
        df[column] = pd.to_numeric(df[column], errors='coerce')

        # Detect anomalies
        engine = MLEngine()
        anomalies = engine.detect_anomalies(df, column, method, threshold)

        # Create anomaly records
        col_mean = float(df[column].mean())
        col_std = float(df[column].std()) if float(df[column].std()) > 0 else 1.0
        created_anomalies = []
        for _, row in anomalies.iterrows():
            val = float(row[column])
            anomaly = AnomalyDetection.objects.create(
                dataset=dataset,
                anomaly_type=f'{column} Anomaly',
                severity='high' if abs(val - col_mean) > 3 * col_std else 'medium',
                description=f'Unusual value detected in {column}',
                detected_value=val,
                expected_value=col_mean,
                deviation_percentage=float((val - col_mean) / col_mean * 100) if col_mean != 0 else 0,
                related_records=[str(row.get('id', row.name))]
            )
            created_anomalies.append(AnomalyDetectionSerializer(anomaly).data)
        
        return Response({
            'message': f'Detected {len(created_anomalies)} anomalies',
            'anomalies': created_anomalies
        })
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def resolve_anomaly(request, anomaly_id):
    """Mark an anomaly as resolved"""
    try:
        anomaly = AnomalyDetection.objects.get(id=anomaly_id)
        anomaly.is_resolved = True
        anomaly.resolved_at = timezone.now()
        anomaly.resolved_by = request.user
        anomaly.save()
        
        return Response({'message': 'Anomaly marked as resolved'})
    
    except AnomalyDetection.DoesNotExist:
        return Response(
            {'error': 'Anomaly not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )

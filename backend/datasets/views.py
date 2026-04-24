"""
Datasets views - CSV upload and data management
"""
import re
import math
import pandas as pd
import json
from datetime import datetime
from django.db import transaction
from django.utils import timezone
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Dataset, SalesData, DataImportLog
from .serializers import (
    DatasetSerializer, DatasetCreateSerializer, DatasetUpdateSerializer,
    SalesDataSerializer, SalesDataSummarySerializer, DataImportLogSerializer,
    CSVPreviewSerializer, DataFilterSerializer
)
from accounts.views import IsAdminUser, get_client_ip
from accounts.models import UserActivity


class DatasetListCreateView(generics.ListCreateAPIView):
    """List all datasets or upload new dataset"""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return DatasetCreateSerializer
        return DatasetSerializer
    
    def get_queryset(self):
        queryset = Dataset.objects.filter(is_active=True)
        
        # Non-admin users can only see their own datasets
        if not self.request.user.is_admin:
            queryset = queryset.filter(uploaded_by=self.request.user)
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Search by filename
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(filename__icontains=search)
        
        return queryset
    
    def perform_create(self, serializer):
        # Set filename explicitly
        filename = self.request.FILES['file'].name

        dataset = serializer.save(
            uploaded_by=self.request.user,
            file_size=self.request.FILES['file'].size,
            filename=filename,
            status='processing'
        )

        # Process the CSV file asynchronously using threading
        # (Since we don't have a Celery worker running, we use a thread)
        import threading
        thread = threading.Thread(target=process_csv_file, args=(dataset.id,))
        thread.start()

        # Log activity
        UserActivity.objects.create(
            user=self.request.user,
            action='upload',
            description=f'Uploaded dataset: {dataset.filename}',
            metadata={'dataset_id': str(dataset.id), 'file_size': dataset.file_size}
        )

        return dataset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dataset = self.perform_create(serializer)
        # Return full dataset data using the read serializer
        output_serializer = DatasetSerializer(dataset)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)


class DatasetDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a dataset"""
    queryset = Dataset.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return DatasetUpdateSerializer
        return DatasetSerializer
    
    def get_object(self):
        obj = super().get_object()
        # Check permission
        if not self.request.user.is_admin and obj.uploaded_by != self.request.user:
            raise permissions.PermissionDenied("You don't have permission to access this dataset.")
        return obj
    
    def perform_destroy(self, instance):
        # Soft delete
        instance.is_active = False
        instance.save()
        
        UserActivity.objects.create(
            user=self.request.user,
            action='delete',
            description=f'Deleted dataset: {instance.filename}',
            metadata={'dataset_id': str(instance.id)}
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dataset_preview(request, dataset_id):
    """Preview dataset (first 100 rows)"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Read CSV file
        df = pd.read_csv(dataset.file.path, nrows=100)
        
        # Convert to dict
        preview_data = {
            'columns': df.columns.tolist(),
            'rows': df.fillna('').to_dict('records'),
            'total_rows': dataset.row_count,
            'sample_size': min(100, dataset.row_count)
        }
        
        return Response(preview_data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dataset_summary(request, dataset_id):
    """Get summary statistics for a dataset"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Calculate summary statistics
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        from django.db.models import Sum, Count, Avg, F
        
        summary = {
            'total_revenue': sales_data.aggregate(Sum('total_amount'))['total_amount__sum'] or 0,
            'total_orders': sales_data.count(),
            'average_order_value': sales_data.aggregate(Avg('total_amount'))['total_amount__avg'] or 0,
            'total_quantity': sales_data.aggregate(Sum('quantity'))['quantity__sum'] or 0,
            'unique_products': sales_data.values('product').distinct().count(),
            'unique_customers': sales_data.values('customer_id').distinct().count(),
        }
        
        return Response(summary)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def filter_sales_data(request, dataset_id):
    """Filter sales data with various criteria"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Validate filter params
        serializer = DataFilterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        filters = serializer.validated_data
        
        # Build query
        queryset = SalesData.objects.filter(dataset=dataset)
        
        if 'start_date' in filters:
            queryset = queryset.filter(date__gte=filters['start_date'])
        if 'end_date' in filters:
            queryset = queryset.filter(date__lte=filters['end_date'])
        if 'categories' in filters:
            queryset = queryset.filter(category__in=filters['categories'])
        if 'regions' in filters:
            queryset = queryset.filter(region__in=filters['regions'])
        if 'customer_segments' in filters:
            queryset = queryset.filter(customer_segment__in=filters['customer_segments'])
        if 'min_price' in filters:
            queryset = queryset.filter(price__gte=filters['min_price'])
        if 'max_price' in filters:
            queryset = queryset.filter(price__lte=filters['max_price'])
        
        # Paginate results
        from rest_framework.pagination import PageNumberPagination
        paginator = PageNumberPagination()
        paginator.page_size = 100
        result_page = paginator.paginate_queryset(queryset, request)
        
        serializer = SalesDataSerializer(result_page, many=True)
        return paginator.get_paginated_response(serializer.data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_categories(request, dataset_id):
    """Get unique categories from dataset"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        categories = SalesData.objects.filter(dataset=dataset).values_list('category', flat=True).distinct()
        return Response({'categories': list(categories)})
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_regions(request, dataset_id):
    """Get unique regions from dataset"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        regions = SalesData.objects.filter(dataset=dataset).values_list('region', flat=True).distinct()
        return Response({'regions': list(regions)})
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dataset_download(request, dataset_id):
    """Download the original dataset file"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)

        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        import os
        from django.http import FileResponse

        file_path = dataset.file.path
        if not os.path.exists(file_path):
            return Response({'error': 'File not found on server'}, status=status.HTTP_404_NOT_FOUND)

        response = FileResponse(open(file_path, 'rb'), content_type='application/octet-stream')
        response['Content-Disposition'] = f'attachment; filename="{dataset.filename}"'

        UserActivity.objects.create(
            user=request.user,
            action='download',
            description=f'Downloaded dataset: {dataset.filename}',
            metadata={'dataset_id': str(dataset.id)}
        )

        return response

    except Dataset.DoesNotExist:
        return Response({'error': 'Dataset not found'}, status=status.HTTP_404_NOT_FOUND)


def process_csv_file(dataset_id):
    """Process CSV file and import data"""
    print(f"[{datetime.now()}] Starting CSV processing for dataset {dataset_id}")
    try:
        dataset = Dataset.objects.get(id=dataset_id)
        
        # Create import log
        import_log = DataImportLog.objects.create(
            dataset=dataset,
            status='in_progress'
        )
        
        # Read CSV file
        print(f"Reading file: {dataset.file.path}")
        df = pd.read_csv(dataset.file.path)
        print(f"DataFrame shape: {df.shape}")
        
        # Update dataset info
        dataset.row_count = len(df)
        dataset.column_count = len(df.columns)
        dataset.columns = df.columns.tolist()
        dataset.save()
        print(f"Updated dataset row_count: {dataset.row_count}")
        
        # Map CSV columns to model fields
        column_mapping = {
            'order_id': 'order_id',
            'date': 'date',
            'product': 'product',
            'category': 'category',
            'price': 'price',
            'quantity': 'quantity',
            'region': 'region',
            'city': 'city',
            'country': 'country',
            'payment_method': 'payment_method',
            'shipping_method': 'shipping_method',
            'customer_segment': 'customer_segment',
            'customer_id': 'customer_id',
            'discount': 'discount',
            'tax': 'tax',
        }
        
        # Normalize column names first
        df.columns = [col.lower().strip().replace(' ', '_') for col in df.columns]
        
        # Helper to find column from potential matching names
        def find_col(df, candidates):
            # Try exact match first
            for cand in candidates:
                for col in df.columns:
                    if col == cand:
                        return col
            # Try word-segment match: candidate words must be a subset of column words (split by '_')
            for cand in candidates:
                cand_parts = set(cand.split('_'))
                for col in df.columns:
                    col_parts = set(col.split('_'))
                    if cand_parts.issubset(col_parts):
                        if 'total' in cand and 'review' in col: continue
                        if 'sales' in cand and 'rank' in col: continue
                        return col
            return None

        # Smart Mapping
        column_mapping = {
            'order_id': find_col(df, ['order_id', 'id', 'transaction_id', 'asin', 'uniq_id']), 
            'date': find_col(df, ['date', 'time', 'timestamp', 'data_collected_at', 'purchased_at']),
            'product': find_col(df, ['product_name', 'product', 'title', 'item_name', 'name', 'style', 'sku']),
            'category': find_col(df, ['category', 'nav', 'department', 'product_category_tree']),
            'price': find_col(df, ['price', 'amount', 'mrp', 'selling', 'cost', 'discounted_price', 'retail_price']),
            'quantity': find_col(df, ['quantity', 'qty', 'count', 'purchased_last_month', 'pieces']),
            'total_amount': find_col(df, ['total_amount', 'total_revenue', 'sales_amount', 'revenue', 'gross_sales']),
            'region': find_col(df, ['state', 'region', 'location', 'country']),
            'city': find_col(df, ['city', 'town', 'district']),
            'customer_segment': find_col(df, ['segment', 'type', 'class']),
        }
        
        print(f"Column mapping: { {k: v for k, v in column_mapping.items() if v} }")

        # Convert date column
        date_col = column_mapping['date']
        if date_col and date_col in df.columns:
            df[date_col] = pd.to_datetime(df[date_col], errors='coerce').dt.date
        
        # Bulk create sales records using vectorized pandas operations
        batch_size = 1000

        # Helper to clean currency strings to float
        def clean_currency(series):
            return pd.to_numeric(
                series.astype(str).str.replace('₹', '', regex=False)
                      .str.replace('$', '', regex=False)
                      .str.replace(',', '', regex=False),
                errors='coerce'
            ).fillna(0.0)

        # Helper to extract first number from text like "100+ bought"
        def extract_qty(series):
            return series.astype(str).str.extract(r'(\d+)', expand=False).pipe(pd.to_numeric, errors='coerce').fillna(1).astype(int)

        # Vectorized column preparation
        if column_mapping['order_id']:
            df['_order_id'] = df[column_mapping['order_id']].astype(str)
        else:
            df['_order_id'] = ['ORD-' + str(i) for i in range(len(df))]

        default_date = datetime.now().date()
        if column_mapping['date']:
            df['_date'] = pd.to_datetime(df[column_mapping['date']], errors='coerce').dt.date
            df['_date'] = df['_date'].fillna(default_date)
        else:
            df['_date'] = default_date

        if column_mapping['product']:
            df['_product'] = df[column_mapping['product']].astype(str).str[:255]
        else:
            df['_product'] = 'Unknown'

        if column_mapping['category']:
            df['_category'] = df[column_mapping['category']].astype(str).str[:100]
        else:
            df['_category'] = 'Uncategorized'

        if column_mapping['price']:
            df['_price'] = clean_currency(df[column_mapping['price']])
        else:
            df['_price'] = 0.0

        if column_mapping['quantity']:
            df['_quantity'] = extract_qty(df[column_mapping['quantity']])
        else:
            df['_quantity'] = 1

        if column_mapping['total_amount']:
            df['_total_amount'] = clean_currency(df[column_mapping['total_amount']])
        else:
            df['_total_amount'] = df['_price'] * df['_quantity']

        if column_mapping['region']:
            df['_region'] = df[column_mapping['region']].astype(str).str[:100]
        else:
            df['_region'] = 'Unknown'

        if column_mapping['city']:
            df['_city'] = df[column_mapping['city']].astype(str).str[:100]
        else:
            df['_city'] = df['_region'] # Fallback to region/state name if city is missing

        # Build records using itertuples (much faster than iterrows)
        # NOTE: pandas itertuples() silently drops columns starting with '_',
        # so we renamed them to 'p_' prefix below.
        df = df.rename(columns={
            '_order_id': 'p_order_id',
            '_date': 'p_date',
            '_product': 'p_product',
            '_category': 'p_category',
            '_price': 'p_price',
            '_quantity': 'p_quantity',
            '_total_amount': 'p_total_amount',
            '_region': 'p_region',
            '_city': 'p_city',
        })

        records = []
        for row in df.itertuples(index=True):
            try:
                record = SalesData(
                    dataset=dataset,
                    order_id=row.p_order_id,
                    date=row.p_date,
                    product=row.p_product,
                    category=row.p_category,
                    price=row.p_price,
                    quantity=row.p_quantity,
                    total_amount=row.p_total_amount,
                    region=row.p_region,
                    city=row.p_city,
                    country='Unknown',
                    payment_method='Unknown',
                    shipping_method='Unknown',
                    customer_segment='Individual',
                    customer_id=row.p_order_id,
                    discount=0,
                    tax=0,
                )
                records.append(record)

                if len(records) >= batch_size:
                    SalesData.objects.bulk_create(records)
                    records = []
                    import_log.rows_processed = row.Index + 1
                    import_log.save()

            except Exception as e:
                import_log.rows_failed += 1
                import_log.error_details.append({
                    'row': row.Index,
                    'error': str(e)
                })
        
        # Create remaining records
        if records:
            SalesData.objects.bulk_create(records)
        
        # Update dataset status
        dataset.status = 'ready'
        dataset.processed_at = timezone.now()
        dataset.save()

        # Update import log
        import_log.status = 'completed'
        import_log.rows_processed = dataset.row_count
        import_log.completed_at = timezone.now()
        import_log.save()

        # Notify the uploader
        from accounts.models import Notification
        Notification.objects.create(
            user=dataset.uploaded_by,
            title='Dataset Ready',
            message=f'"{dataset.filename}" has been processed — {dataset.row_count} rows imported successfully.',
            notification_type='success',
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error processing CSV: {e}")
        dataset.status = 'error'
        dataset.error_message = str(e)
        dataset.save()
        
        if 'import_log' in locals():
            import_log.status = 'failed'
            import_log.error_details.append({'error': str(e)})
            import_log.save()

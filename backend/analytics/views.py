"""
Analytics views - KPIs, charts, and data visualization
"""
from datetime import datetime, timedelta
from django.db.models import Sum, Count, Avg, Min, Max, F, Q
from django.db.models.functions import TruncMonth, TruncWeek, TruncDay
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from datasets.models import Dataset, SalesData
from .models import DashboardWidget, SavedView
from .serializers import DashboardWidgetSerializer, SavedViewSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_kpis(request, dataset_id):
    """Get Key Performance Indicators for a dataset"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        # Date range filter
        date_range = request.query_params.get('date_range', 'all')
        if date_range == '7d':
            start_date = datetime.now().date() - timedelta(days=7)
        elif date_range == '30d':
            start_date = datetime.now().date() - timedelta(days=30)
        elif date_range == '90d':
            start_date = datetime.now().date() - timedelta(days=90)
        elif date_range == 'ytd':
            start_date = datetime.now().date().replace(month=1, day=1)
        else:
            start_date = None
        
        if start_date:
            sales_data = sales_data.filter(date__gte=start_date)
        
        # Calculate KPIs
        kpis = {
            'total_revenue': {
                'value': float(sales_data.aggregate(Sum('total_amount'))['total_amount__sum'] or 0),
                'previous_value': 0,  # Would need historical comparison
                'change': 0,
                'change_type': 'neutral',
                'unit': 'USD',
                'format': 'currency'
            },
            'total_orders': {
                'value': sales_data.count(),
                'previous_value': 0,
                'change': 0,
                'change_type': 'neutral',
                'unit': '',
                'format': 'number'
            },
            'average_order_value': {
                'value': float(sales_data.aggregate(Avg('total_amount'))['total_amount__avg'] or 0),
                'previous_value': 0,
                'change': 0,
                'change_type': 'neutral',
                'unit': 'USD',
                'format': 'currency'
            },
            'total_quantity': {
                'value': sales_data.aggregate(Sum('quantity'))['quantity__sum'] or 0,
                'previous_value': 0,
                'change': 0,
                'change_type': 'neutral',
                'unit': '',
                'format': 'number'
            },
            'unique_products': {
                'value': sales_data.values('product').distinct().count(),
                'previous_value': 0,
                'change': 0,
                'change_type': 'neutral',
                'unit': '',
                'format': 'number'
            },
            'unique_customers': {
                'value': sales_data.values('customer_id').distinct().count(),
                'previous_value': 0,
                'change': 0,
                'change_type': 'neutral',
                'unit': '',
                'format': 'number'
            },
        }
        
        return Response(kpis)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_revenue_trend(request, dataset_id):
    """Get revenue trend data for line chart"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        # Group by month
        trend_data = sales_data.annotate(
            month=TruncMonth('date')
        ).values('month').annotate(
            revenue=Sum('total_amount'),
            orders=Count('id'),
            quantity=Sum('quantity')
        ).order_by('month')
        
        data = [
            {
                'date': item['month'].strftime('%Y-%m'),
                'revenue': float(item['revenue']),
                'orders': item['orders'],
                'quantity': item['quantity']
            }
            for item in trend_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_sales_by_category(request, dataset_id):
    """Get sales grouped by category for pie chart"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        # Get total revenue for percentage calculation
        total_revenue = sales_data.aggregate(Sum('total_amount'))['total_amount__sum'] or 1
        
        # Group by category without complex percentage calculation in DB
        category_data = sales_data.values('category').annotate(
            revenue=Sum('total_amount'),
            orders=Count('id')
        ).order_by('-revenue')
        
        # Calculate percentages in Python to avoid FieldError
        data = [
            {
                'category': item['category'] or 'Uncategorized',
                'revenue': float(item['revenue']),
                'orders': item['orders'],
                'percentage': float(item['revenue']) * 100.0 / float(total_revenue)
            }
            for item in category_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_sales_by_region(request, dataset_id):
    """Get sales grouped by region for bar chart"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        region_data = sales_data.values('region').annotate(
            revenue=Sum('total_amount'),
            orders=Count('id'),
            avg_order_value=Avg('total_amount')
        ).order_by('-revenue')
        
        data = [
            {
                'region': item['region'] or 'Unknown',
                'revenue': float(item['revenue']),
                'orders': item['orders'],
                'avg_order_value': float(item['avg_order_value'])
            }
            for item in region_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_sales_funnel(request, dataset_id):
    """Get sales funnel data"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        # Simulate funnel stages based on customer segments
        funnel_data = sales_data.values('customer_segment').annotate(
            count=Count('id'),
            revenue=Sum('total_amount')
        ).order_by('-revenue')
        
        # Map to funnel stages
        stage_mapping = {
            'Enterprise': 'Qualified',
            'SMB': 'Prospect',
            'Individual': 'Lead',
            '': 'Visitor',
        }
        
        data = [
            {
                'stage': stage_mapping.get(item['customer_segment'], 'Other'),
                'count': item['count'],
                'revenue': float(item['revenue'])
            }
            for item in funnel_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_top_products(request, dataset_id):
    """Get top performing products"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        limit = int(request.query_params.get('limit', 10))
        
        product_data = sales_data.values('product').annotate(
            revenue=Sum('total_amount'),
            units_sold=Sum('quantity'),
            orders=Count('id'),
            avg_price=Avg('price')
        ).order_by('-revenue')[:limit]
        
        data = [
            {
                'product': item['product'],
                'revenue': float(item['revenue']),
                'units_sold': item['units_sold'],
                'orders': item['orders'],
                'avg_price': float(item['avg_price'])
            }
            for item in product_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_customer_segments(request, dataset_id):
    """Get customer segment analysis"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        segment_data = sales_data.values('customer_segment').annotate(
            customer_count=Count('customer_id', distinct=True),
            total_revenue=Sum('total_amount'),
            avg_order_value=Avg('total_amount'),
            total_orders=Count('id')
        ).order_by('-total_revenue')
        
        data = [
            {
                'segment': item['customer_segment'] or 'Unsegmented',
                'customer_count': item['customer_count'],
                'total_revenue': float(item['total_revenue']),
                'avg_order_value': float(item['avg_order_value']),
                'total_orders': item['total_orders']
            }
            for item in segment_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_daily_sales(request, dataset_id):
    """Get daily sales data"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        sales_data = SalesData.objects.filter(dataset=dataset)
        
        # Group by day
        daily_data = sales_data.annotate(
            day=TruncDay('date')
        ).values('day').annotate(
            revenue=Sum('total_amount'),
            orders=Count('id'),
            quantity=Sum('quantity')
        ).order_by('day')
        
        data = [
            {
                'date': item['day'].strftime('%Y-%m-%d'),
                'revenue': float(item['revenue']),
                'orders': item['orders'],
                'quantity': item['quantity']
            }
            for item in daily_data
        ]
        
        return Response(data)
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


# Dashboard Widget Views
class DashboardWidgetListCreateView(generics.ListCreateAPIView):
    """List or create dashboard widgets"""
    serializer_class = DashboardWidgetSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return DashboardWidget.objects.filter(
            user=self.request.user,
            is_active=True
        )
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DashboardWidgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a dashboard widget"""
    serializer_class = DashboardWidgetSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'id'
    
    def get_queryset(self):
        return DashboardWidget.objects.filter(user=self.request.user)
    
    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save()


# Saved Views
class SavedViewListCreateView(generics.ListCreateAPIView):
    """List or create saved views"""
    serializer_class = SavedViewSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return SavedView.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SavedViewDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a saved view"""
    serializer_class = SavedViewSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'id'
    
    def get_queryset(self):
        return SavedView.objects.filter(user=self.request.user)

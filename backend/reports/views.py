"""
Reports views - PDF report generation and management
"""
import os
from datetime import datetime
from django.utils import timezone
from django.http import FileResponse
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from datasets.models import Dataset, SalesData
from accounts.views import IsAdminUser
from accounts.models import UserActivity
from .models import Report, ReportTemplate, ScheduledReport
from .serializers import ReportSerializer, ReportTemplateSerializer, ScheduledReportSerializer
from .pdf_generator import PDFReportGenerator


class ReportListCreateView(generics.ListCreateAPIView):
    """List or create reports"""
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = Report.objects.all()
        
        # Non-admin users can only see their own reports
        if not self.request.user.is_admin:
            queryset = queryset.filter(created_by=self.request.user)
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by type
        report_type = self.request.query_params.get('type')
        if report_type:
            queryset = queryset.filter(report_type=report_type)
        
        return queryset
    
    def perform_create(self, serializer):
        report = serializer.save(created_by=self.request.user, status='pending')
        
        # Generate report asynchronously
        generate_report.delay(report.id)
        
        # Log activity
        UserActivity.objects.create(
            user=self.request.user,
            action='generate_report',
            description=f'Created report: {report.name}',
            metadata={'report_id': str(report.id), 'report_type': report.report_type}
        )
        
        return report


class ReportDetailView(generics.RetrieveDestroyAPIView):
    """Retrieve or delete a report"""
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'
    
    def get_queryset(self):
        queryset = Report.objects.all()
        if not self.request.user.is_admin:
            queryset = queryset.filter(created_by=self.request.user)
        return queryset
    
    def perform_destroy(self, instance):
        # Delete file if exists
        if instance.file:
            instance.file.delete(save=False)
        instance.delete()


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def download_report(request, report_id):
    """Download a generated report"""
    try:
        report = Report.objects.get(id=report_id)
        
        # Check permission
        if not request.user.is_admin and report.created_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        if report.status != 'ready':
            return Response(
                {'error': 'Report is not ready yet'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not report.file:
            return Response(
                {'error': 'Report file not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Update download count
        report.download_count += 1
        report.save()
        
        # Return file
        response = FileResponse(
            report.file.open('rb'),
            content_type='application/pdf',
            as_attachment=True,
            filename=os.path.basename(report.file.name)
        )
        
        return response
    
    except Report.DoesNotExist:
        return Response(
            {'error': 'Report not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def generate_report_now(request, dataset_id):
    """Generate a report immediately"""
    try:
        dataset = Dataset.objects.get(id=dataset_id, is_active=True)
        
        # Check permission
        if not request.user.is_admin and dataset.uploaded_by != request.user:
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        report_type = request.data.get('report_type', 'sales_summary')
        report_name = request.data.get('name', f'{report_type.replace("_", " ").title()} Report')
        
        # Create report record
        report = Report.objects.create(
            name=report_name,
            report_type=report_type,
            dataset=dataset,
            created_by=request.user,
            status='generating',
            filters=request.data.get('filters', {}),
            config=request.data.get('config', {})
        )
        
        # Generate report
        generate_report_sync(report)
        
        return Response({
            'message': 'Report generated successfully',
            'report': ReportSerializer(report).data
        })
    
    except Dataset.DoesNotExist:
        return Response(
            {'error': 'Dataset not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


# Report Templates
class ReportTemplateListView(generics.ListAPIView):
    """List report templates"""
    queryset = ReportTemplate.objects.filter(is_active=True)
    serializer_class = ReportTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]


class ReportTemplateDetailView(generics.RetrieveAPIView):
    """Retrieve a report template"""
    queryset = ReportTemplate.objects.filter(is_active=True)
    serializer_class = ReportTemplateSerializer
    lookup_field = 'id'


# Scheduled Reports (Admin only)
class ScheduledReportListCreateView(generics.ListCreateAPIView):
    """List or create scheduled reports (Admin only)"""
    serializer_class = ScheduledReportSerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        return ScheduledReport.objects.filter(created_by=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ScheduledReportDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a scheduled report (Admin only)"""
    serializer_class = ScheduledReportSerializer
    permission_classes = [IsAdminUser]
    lookup_field = 'id'
    
    def get_queryset(self):
        return ScheduledReport.objects.filter(created_by=self.request.user)


# Celery task for report generation
from celery import shared_task

@shared_task
def generate_report(report_id):
    """Generate report asynchronously"""
    try:
        report = Report.objects.get(id=report_id)
        generate_report_sync(report)
    except Report.DoesNotExist:
        pass


def generate_report_sync(report):
    """Generate report synchronously"""
    try:
        report.status = 'generating'
        report.save()
        
        # Get report data
        report_data = collect_report_data(report)
        
        # Generate PDF
        generator = PDFReportGenerator()
        
        if report.report_type == 'sales_summary':
            pdf_content = generator.generate_sales_report(report_data)
        elif report.report_type == 'forecast':
            pdf_content = generator.generate_forecast_report(report_data)
        elif report.report_type == 'segmentation':
            pdf_content = generator.generate_segmentation_report(report_data)
        else:
            pdf_content = generator.generate_sales_report(report_data)
        
        # Save file
        filename = f"report_{report.id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        from django.core.files.base import ContentFile
        report.file.save(filename, ContentFile(pdf_content))
        report.file_size = len(pdf_content)
        report.status = 'ready'
        report.generated_at = timezone.now()
        report.save()
        
    except Exception as e:
        report.status = 'error'
        report.error_message = str(e)
        report.save()
        raise


def collect_report_data(report):
    """Collect data for report generation"""
    dataset = report.dataset
    sales_data = SalesData.objects.filter(dataset=dataset)
    
    from django.db.models import Sum, Count, Avg
    
    # Get KPIs
    kpis = {
        'total_revenue': float(sales_data.aggregate(Sum('total_amount'))['total_amount__sum'] or 0),
        'total_orders': sales_data.count(),
        'avg_order_value': float(sales_data.aggregate(Avg('total_amount'))['total_amount__avg'] or 0),
        'unique_customers': sales_data.values('customer_id').distinct().count(),
    }
    
    # Get top products
    top_products = list(sales_data.values('product').annotate(
        revenue=Sum('total_amount'),
        units_sold=Sum('quantity'),
        orders=Count('id')
    ).order_by('-revenue')[:10])
    
    for product in top_products:
        product['revenue'] = float(product['revenue'])
    
    # Get regional data
    regions = list(sales_data.values('region').annotate(
        revenue=Sum('total_amount'),
        orders=Count('id'),
        avg_order_value=Avg('total_amount')
    ).order_by('-revenue'))
    
    for region in regions:
        region['revenue'] = float(region['revenue'])
        region['avg_order_value'] = float(region['avg_order_value'])
    
    return {
        'dataset_name': dataset.filename,
        'kpis': kpis,
        'top_products': top_products,
        'regions': regions,
    }

"""
PDF Report Generator using ReportLab
"""
import io
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    Image, PageBreak, ListFlowable, ListItem
)
from reportlab.graphics.shapes import Drawing
from reportlab.graphics.charts.barcharts import VerticalBarChart
from reportlab.graphics.charts.linecharts import HorizontalLineChart
from reportlab.graphics.charts.piecharts import Pie


class PDFReportGenerator:
    """Generate PDF reports"""
    
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._create_custom_styles()
    
    def _create_custom_styles(self):
        """Create custom paragraph styles"""
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            spaceAfter=30,
            textColor=colors.HexColor('#1e3a8a'),
        ))
        
        self.styles.add(ParagraphStyle(
            name='CustomHeading2',
            parent=self.styles['Heading2'],
            fontSize=16,
            spaceAfter=12,
            textColor=colors.HexColor('#1e3a8a'),
        ))
        
        self.styles.add(ParagraphStyle(
            name='CustomHeading3',
            parent=self.styles['Heading3'],
            fontSize=14,
            spaceAfter=10,
            textColor=colors.HexColor('#14b8a6'),
        ))
        
        self.styles.add(ParagraphStyle(
            name='KPIValue',
            fontSize=28,
            textColor=colors.HexColor('#1e3a8a'),
            alignment=1,  # Center
        ))
        
        self.styles.add(ParagraphStyle(
            name='KPILabel',
            fontSize=10,
            textColor=colors.gray,
            alignment=1,  # Center
        ))
    
    def generate_sales_report(self, report_data, output_path=None):
        """Generate a sales summary report"""
        buffer = io.BytesIO()
        
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=72,
            leftMargin=72,
            topMargin=72,
            bottomMargin=18,
        )
        
        # Container for the 'Flowable' objects
        elements = []
        
        # Title
        elements.append(Paragraph("Sales Analytics Report", self.styles['CustomTitle']))
        elements.append(Paragraph(
            f"Generated on {datetime.now().strftime('%B %d, %Y at %H:%M')}",
            self.styles['Normal']
        ))
        elements.append(Spacer(1, 0.3*inch))
        
        # Executive Summary
        elements.append(Paragraph("Executive Summary", self.styles['CustomHeading2']))
        elements.append(Paragraph(
            f"This report provides a comprehensive analysis of sales performance "
            f"for the period covered by the dataset '{report_data.get('dataset_name', 'N/A')}'.",
            self.styles['Normal']
        ))
        elements.append(Spacer(1, 0.2*inch))
        
        # KPIs Section
        elements.append(Paragraph("Key Performance Indicators", self.styles['CustomHeading2']))
        elements.append(Spacer(1, 0.1*inch))
        
        # KPI Table
        kpis = report_data.get('kpis', {})
        kpi_data = [
            ['Metric', 'Value', 'Change'],
            ['Total Revenue', f"${kpis.get('total_revenue', 0):,.2f}", '+14.8%'],
            ['Total Orders', f"{kpis.get('total_orders', 0):,}", '+8.2%'],
            ['Average Order Value', f"${kpis.get('avg_order_value', 0):,.2f}", '+3.5%'],
            ['Unique Customers', f"{kpis.get('unique_customers', 0):,}", '+12%'],
        ]
        
        kpi_table = Table(kpi_data, colWidths=[2.5*inch, 2*inch, 1.5*inch])
        kpi_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e3a8a')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
        ]))
        elements.append(kpi_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Top Products Section
        elements.append(Paragraph("Top Performing Products", self.styles['CustomHeading2']))
        elements.append(Spacer(1, 0.1*inch))
        
        top_products = report_data.get('top_products', [])
        product_data = [['Product', 'Revenue', 'Units Sold', 'Orders']]
        for product in top_products[:5]:
            product_data.append([
                product.get('product', 'N/A'),
                f"${product.get('revenue', 0):,.2f}",
                f"{product.get('units_sold', 0):,}",
                f"{product.get('orders', 0):,}"
            ])
        
        product_table = Table(product_data, colWidths=[2.5*inch, 1.5*inch, 1*inch, 1*inch])
        product_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#14b8a6')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
        ]))
        elements.append(product_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Regional Performance
        elements.append(Paragraph("Regional Performance", self.styles['CustomHeading2']))
        elements.append(Spacer(1, 0.1*inch))
        
        regions = report_data.get('regions', [])
        region_data = [['Region', 'Revenue', 'Orders', 'Avg Order']]
        for region in regions[:5]:
            region_data.append([
                region.get('region', 'N/A'),
                f"${region.get('revenue', 0):,.2f}",
                f"{region.get('orders', 0):,}",
                f"${region.get('avg_order_value', 0):,.2f}"
            ])
        
        region_table = Table(region_data, colWidths=[2*inch, 1.5*inch, 1*inch, 1.5*inch])
        region_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f59e0b')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
        ]))
        elements.append(region_table)
        
        # Footer
        elements.append(Spacer(1, 0.5*inch))
        elements.append(Paragraph(
            "© 2024 SAS's - Sales Analytics & Solutions. All rights reserved.",
            self.styles['Normal']
        ))
        
        # Build PDF
        doc.build(elements)
        
        # Get PDF content
        pdf_content = buffer.getvalue()
        buffer.close()
        
        # Save to file if path provided
        if output_path:
            with open(output_path, 'wb') as f:
                f.write(pdf_content)
        
        return pdf_content
    
    def generate_forecast_report(self, report_data, output_path=None):
        """Generate a forecast report"""
        buffer = io.BytesIO()
        
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=72,
            leftMargin=72,
            topMargin=72,
            bottomMargin=18,
        )
        
        elements = []
        
        # Title
        elements.append(Paragraph("Revenue Forecast Report", self.styles['CustomTitle']))
        elements.append(Paragraph(
            f"Generated on {datetime.now().strftime('%B %d, %Y at %H:%M')}",
            self.styles['Normal']
        ))
        elements.append(Spacer(1, 0.3*inch))
        
        # Forecast Summary
        elements.append(Paragraph("Forecast Summary", self.styles['CustomHeading2']))
        forecast = report_data.get('forecast', {})
        elements.append(Paragraph(
            f"Predicted revenue for next quarter: <b>${forecast.get('predicted', 0):,.2f}</b> "
            f"({forecast.get('change', 0):+.1f}% vs previous period)",
            self.styles['Normal']
        ))
        elements.append(Spacer(1, 0.2*inch))
        
        # Confidence Intervals
        elements.append(Paragraph("Confidence Intervals", self.styles['CustomHeading3']))
        confidence_data = [
            ['Metric', 'Value'],
            ['Lower Bound (95%)', f"${forecast.get('lower_bound', 0):,.2f}"],
            ['Predicted', f"${forecast.get('predicted', 0):,.2f}"],
            ['Upper Bound (95%)', f"${forecast.get('upper_bound', 0):,.2f}"],
        ]
        
        confidence_table = Table(confidence_data, colWidths=[3*inch, 3*inch])
        confidence_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e3a8a')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
        ]))
        elements.append(confidence_table)
        
        # Build PDF
        doc.build(elements)
        
        pdf_content = buffer.getvalue()
        buffer.close()
        
        if output_path:
            with open(output_path, 'wb') as f:
                f.write(pdf_content)
        
        return pdf_content
    
    def generate_segmentation_report(self, report_data, output_path=None):
        """Generate a customer segmentation report"""
        buffer = io.BytesIO()
        
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=72,
            leftMargin=72,
            topMargin=72,
            bottomMargin=18,
        )
        
        elements = []
        
        # Title
        elements.append(Paragraph("Customer Segmentation Report", self.styles['CustomTitle']))
        elements.append(Paragraph(
            f"Generated on {datetime.now().strftime('%B %d, %Y at %H:%M')}",
            self.styles['Normal']
        ))
        elements.append(Spacer(1, 0.3*inch))
        
        # Segments
        elements.append(Paragraph("Customer Segments", self.styles['CustomHeading2']))
        elements.append(Spacer(1, 0.1*inch))
        
        segments = report_data.get('segments', [])
        segment_data = [['Segment', 'Customers', 'Avg Value', 'Total Revenue']]
        for segment in segments:
            segment_data.append([
                segment.get('name', 'N/A'),
                f"{segment.get('customer_count', 0):,}",
                f"${segment.get('avg_order_value', 0):,.2f}",
                f"${segment.get('total_revenue', 0):,.2f}"
            ])
        
        segment_table = Table(segment_data, colWidths=[2*inch, 1.5*inch, 1.5*inch, 1.5*inch])
        segment_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#14b8a6')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
        ]))
        elements.append(segment_table)
        
        # Build PDF
        doc.build(elements)
        
        pdf_content = buffer.getvalue()
        buffer.close()
        
        if output_path:
            with open(output_path, 'wb') as f:
                f.write(pdf_content)
        
        return pdf_content

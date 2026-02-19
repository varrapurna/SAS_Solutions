"""
Create sample dataset for training ML models
"""
from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from datasets.models import Dataset
from django.contrib.auth import get_user_model
import pandas as pd
import io


User = get_user_model()


class Command(BaseCommand):
    help = 'Create a sample dataset for ML model training'

    def handle(self, *args, **kwargs):
        # Check if dataset already exists
        if Dataset.objects.filter(filename='sample_sales_data.csv').exists():
            self.stdout.write(
                self.style.SUCCESS('✅ Sample dataset already exists!')
            )
            return

        # Create sample data
        self.stdout.write('📊 Creating sample sales dataset...')
        
        data = {
            'product': ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Laptop', 
                       'Mouse', 'Keyboard', 'Monitor', 'Laptop', 'Headset',
                       'Mouse', 'Keyboard', 'Monitor', 'Laptop', 'Headset',
                       'Keyboard', 'Mouse', 'Monitor', 'Laptop', 'Headset'] * 5,
            'price': [999, 25, 75, 350, 1099, 22, 65, 320, 1299, 89,
                     28, 70, 380, 950, 95, 60, 30, 400, 1150, 85] * 5,
            'quantity': [1, 5, 2, 1, 1, 10, 3, 2, 1, 2,
                        8, 4, 1, 1, 3, 2, 6, 1, 1, 4] * 5,
            'total_amount': [999, 125, 150, 350, 1099, 220, 195, 640, 1299, 178,
                           224, 280, 380, 950, 285, 120, 180, 400, 1150, 340] * 5,
            'category': ['Electronics', 'Accessories', 'Accessories', 'Electronics', 'Electronics',
                        'Accessories', 'Accessories', 'Electronics', 'Electronics', 'Accessories',
                        'Accessories', 'Accessories', 'Electronics', 'Electronics', 'Accessories',
                        'Accessories', 'Accessories', 'Electronics', 'Electronics', 'Accessories'] * 5
        }
        
        df = pd.DataFrame(data)
        
        # Convert to CSV
        csv_buffer = io.StringIO()
        df.to_csv(csv_buffer, index=False)
        csv_content = csv_buffer.getvalue()
        
        # Get or create a user for the dataset
        user = User.objects.filter(role='admin').first()
        if not user:
            user = User.objects.first()
        
        if not user:
            self.stdout.write(
                self.style.ERROR('❌ No users found. Please create a user first.')
            )
            return

        # Create the dataset
        dataset = Dataset.objects.create(
            filename='sample_sales_data.csv',
            file_size=len(csv_content),
            uploaded_by=user,
            status='ready'
        )
        
        # Save the file
        dataset.file.save(
            'sample_sales_data.csv',
            ContentFile(csv_content.encode('utf-8')),
            save=True
        )
        
        self.stdout.write(
            self.style.SUCCESS(f'✅ Created sample dataset: {dataset.filename}')
        )
        self.stdout.write(
            self.style.SUCCESS(f'   📈 {len(df)} rows with columns: {", ".join(df.columns)}')
        )
        self.stdout.write('')
        self.stdout.write(
            self.style.SUCCESS('🎉 You can now train ML models with this dataset!')
        )

"""
Train all pending ML models
Usage: python manage.py train_models
"""
from django.core.management.base import BaseCommand
from ml_models.models import MLModel
from datasets.models import Dataset
from ml_models.ml_engine import MLEngine


class Command(BaseCommand):
    help = 'Train all pending native ML models'

    def handle(self, *args, **options):
        self.stdout.write('🔍 Finding pending models...\n')
        
        # Get dataset
        dataset = Dataset.objects.filter(is_active=True).first()
        if not dataset:
            self.stdout.write(self.style.ERROR('❌ No active dataset found!'))
            return
        
        self.stdout.write(f'📊 Using dataset: {dataset.filename}')
        self.stdout.write(f'   Records: {dataset.row_count:,}\n')
        
        # Get pending models
        pending_models = MLModel.objects.filter(status='pending', model_source='native')
        
        if not pending_models.exists():
            self.stdout.write(self.style.SUCCESS('✅ No pending models to train!'))
            return
        
        self.stdout.write(f'🎯 Found {pending_models.count()} models to train:\n')
        
        for i, model in enumerate(pending_models, 1):
            self.stdout.write(f'{i}. {model.name}')
            self.stdout.write(f'   Type: {model.model_type}')
            self.stdout.write(f'   🚀 Training...')
            
            try:
                engine = MLEngine(model, dataset)
                result = engine.train()
                
                # Refresh from database
                model.refresh_from_db()
                
                self.stdout.write(self.style.SUCCESS(f'   ✅ Success!'))
                if model.accuracy:
                    self.stdout.write(f'   📈 Accuracy: {model.accuracy:.2%}')
                self.stdout.write(f'   Status: {model.status}\n')
                
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'   ❌ Error: {str(e)}\n'))
                continue
        
        # Summary
        ready_count = MLModel.objects.filter(status='ready', model_source='native').count()
        pending_count = MLModel.objects.filter(status='pending', model_source='native').count()
        
        self.stdout.write('=' * 60)
        self.stdout.write(self.style.SUCCESS('\n✨ Training complete!\n'))
        self.stdout.write('=' * 60)
        self.stdout.write(f'\n📊 Summary:')
        self.stdout.write(f'   Ready models: {ready_count}')
        self.stdout.write(f'   Pending models: {pending_count}')

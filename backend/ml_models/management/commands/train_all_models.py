"""
Train all pending ML models
"""
from django.core.management.base import BaseCommand
from ml_models.models import MLModel
from ml_models.ml_engine import MLEngine
from datasets.models import Dataset


class Command(BaseCommand):
    help = 'Train all pending ML models'

    def handle(self, *args, **kwargs):
        # Get all pending native models
        pending_models = MLModel.objects.filter(
            model_source='native',
            status='pending'
        )

        if not pending_models.exists():
            self.stdout.write(
                self.style.SUCCESS('✅ All native models are already trained!')
            )
            return

        # Get a dataset for training (first available)
        dataset = Dataset.objects.first()
        if not dataset:
            self.stdout.write(
                self.style.ERROR('❌ No datasets found. Please upload a dataset first.')
            )
            return

        self.stdout.write(
            self.style.SUCCESS(f'📊 Using dataset: {dataset.filename}')
        )
        self.stdout.write('')

        ml_engine = MLEngine()
        trained_count = 0

        for model in pending_models:
            self.stdout.write(f'⏳ Training: {model.name}...')
            
            try:
                # Train the model
                result = ml_engine.train_model(
                    model_id=str(model.id),
                    dataset_path=dataset.file.path
                )

                if result.get('success'):
                    accuracy = result.get('accuracy', 0)
                    model.accuracy = accuracy
                    model.status = 'ready'
                    model.save()
                    
                    self.stdout.write(
                        self.style.SUCCESS(
                            f'   ✅ Trained successfully! Accuracy: {accuracy * 100:.1f}%'
                        )
                    )
                    trained_count += 1
                else:
                    error_msg = result.get('error', 'Unknown error')
                    self.stdout.write(
                        self.style.ERROR(f'   ❌ Training failed: {error_msg}')
                    )
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f'   ❌ Exception: {str(e)}')
                )

        self.stdout.write('')
        self.stdout.write(
            self.style.SUCCESS(
                f'✨ Training complete! Trained {trained_count} model(s)'
            )
        )
        self.stdout.write(
            self.style.SUCCESS('🎉 All native models are now ready to use!')
        )

"""
Populate ML Models with recommended models
"""
from django.core.management.base import BaseCommand
from ml_models.models import MLModel


class Command(BaseCommand):
    help = 'Populate the database with recommended ML models'

    def handle(self, *args, **kwargs):
        models_data = [
            # Native Scikit-Learn Models
            {
                'name': 'Random Forest Classifier',
                'description': 'Ensemble learning method using multiple decision trees for robust classification',
                'model_type': 'random_forest',
                'model_source': 'native',
                'features': ['price', 'quantity', 'total_amount'],
                'target_column': 'category',
                'status': 'pending',
                'hyperparameters': {'n_estimators': 100, 'max_depth': 10}
            },
            {
                'name': 'XGBoost Classifier',
                'description': 'Gradient boosting framework optimized for speed and performance',
                'model_type': 'xgboost',
                'model_source': 'native',
                'features': ['price', 'quantity', 'total_amount'],
                'target_column': 'category',
                'status': 'pending',
                'hyperparameters': {'n_estimators': 100, 'learning_rate': 0.1}
            },
            {
                'name': 'Logistic Regression',
                'description': 'Simple and interpretable classification algorithm',
                'model_type': 'logistic_regression',
                'model_source': 'native',
                'features': ['price', 'quantity', 'total_amount'],
                'target_column': 'category',
                'status': 'pending',
                'hyperparameters': {'max_iter': 1000}
            },
            
            # Hugging Face Models
            {
                'name': 'BART Zero-Shot Classifier',
                'description': 'Facebook BART model fine-tuned for zero-shot classification on MNLI',
                'model_type': 'zero-shot-classification',
                'model_source': 'huggingface',
                'hf_repo_id': 'facebook/bart-large-mnli',
                'features': [],
                'target_column': '',
                'status': 'ready'
            },
            {
                'name': 'DeBERTa Zero-Shot (Best)',
                'description': 'State-of-the-art zero-shot classifier with exceptional accuracy',
                'model_type': 'zero-shot-classification',
                'model_source': 'huggingface',
                'hf_repo_id': 'MoritzLaurer/deberta-v3-large-zeroshot-v1.1-all-33',
                'features': [],
                'target_column': '',
                'status': 'ready'
            },
            {
                'name': 'DistilBERT Sentiment Analyzer',
                'description': 'Lightweight sentiment analysis model fine-tuned on SST-2',
                'model_type': 'text-classification',
                'model_source': 'huggingface',
                'hf_repo_id': 'distilbert-base-uncased-finetuned-sst-2-english',
                'features': [],
                'target_column': '',
                'status': 'ready'
            },
            {
                'name': 'RoBERTa Sentiment (Latest)',
                'description': 'Twitter-trained RoBERTa model for sentiment analysis',
                'model_type': 'text-classification',
                'model_source': 'huggingface',
                'hf_repo_id': 'cardiffnlp/twitter-roberta-base-sentiment-latest',
                'features': [],
                'target_column': '',
                'status': 'ready'
            },
        ]

        created_count = 0
        updated_count = 0

        for model_data in models_data:
            model, created = MLModel.objects.update_or_create(
                name=model_data['name'],
                defaults=model_data
            )
            
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'✓ Created model: {model.name}')
                )
            else:
                updated_count += 1
                self.stdout.write(
                    self.style.WARNING(f'↻ Updated model: {model.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'\n✨ Done! Created {created_count} models, updated {updated_count} models'
            )
        )

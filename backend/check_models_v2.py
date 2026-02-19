
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()
from ml_models.models import MLModel

with open('model_errors_final.txt', 'w') as f:
    f.write("--- Model Report ---\n")
    for m in MLModel.objects.all():
        if m.status == 'error':
            f.write(f"{m.name}: ERROR - {m.error_message}\n")
        else:
            f.write(f"{m.name}: {m.accuracy:.4f} (Status: {m.status})\n")
    f.write("--- End ---\n")


import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')
django.setup()

from datasets.models import Dataset

def activate_and_cleanup():
    # 1. Activate Product Dataset
    # ID: 2626a051...
    try:
        ds = Dataset.objects.get(id='2626a051-d919-42a5-808e-0ebf86a464b0')
        ds.is_active = True
        ds.save()
        print(f"Activated Product Dataset {ds.id}")
    except Dataset.DoesNotExist:
        print("Product dataset 2626... not found?")

    # 2. Activate Bestseller Dataset (The good one)
    # The output in Step 1235 showed 'ad29422f...' having revenue.
    # ID ends in '6fe90c8'?
    # Let's find by filename and revenue > 0
    
    bestsellers = Dataset.objects.filter(filename__icontains='bestseller')
    for d in bestsellers:
        revenue = 0
        from django.db.models import Sum
        rev = d.sales_records.aggregate(r=Sum('total_amount'))['r']
        if rev and rev > 0:
            d.is_active = True
            d.save()
            print(f"Activated Bestseller {d.id} (Revenue: {rev})")
        else:
            print(f"Deleting Empty/Zero Bestseller {d.id} (Revenue: {rev})")
            d.delete()

    # 3. Activate Products (Generic)
    products = Dataset.objects.filter(filename__icontains='products')
    for d in products:
        rev = d.sales_records.aggregate(r=Sum('total_amount'))['r']
        if rev and rev > 0:
            d.is_active = True
            d.save()
            print(f"Activated Products {d.id} (Revenue: {rev})")
        else:
            if d.id != '2626a051-d919-42a5-808e-0ebf86a464b0': # Don't delete connection if valid (though logic above handles it)
                 print(f"Deleting Empty Products {d.id} (Revenue: {rev})")
                 d.delete()

if __name__ == '__main__':
    activate_and_cleanup()

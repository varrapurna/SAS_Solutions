"""
Create realistic Amazon India 2025 dataset
"""
from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from datasets.models import Dataset
from django.contrib.auth import get_user_model
import pandas as pd
import numpy as np
import io
from datetime import datetime, timedelta
import random


User = get_user_model()


class Command(BaseCommand):
    help = 'Create Amazon India 2025 sales dataset with realistic data'

    def handle(self, *args, **kwargs):
        # Check if dataset already exists
        if Dataset.objects.filter(filename='amazon_india_sales_2025.csv').exists():
            self.stdout.write(
                self.style.WARNING('⚠️ Amazon India dataset already exists. Deleting and recreating...')
            )
            Dataset.objects.filter(filename='amazon_india_sales_2025.csv').delete()

        self.stdout.write('🇮🇳 Creating Amazon India 2025 Sales dataset...')
        
        # Indian product categories and items
        categories = {
            'Electronics': ['Samsung Galaxy S25', 'OnePlus 12', 'iPhone 15', 'Xiaomi Redmi Note 13', 
                           'Realme Narzo 60', 'Sony WH-1000XM5', 'boAt Airdopes', 'Fire TV Stick'],
            'Fashion': ['Jeans', 'Kurta', 'Saree', 'T-Shirt', 'Sneakers', 'Formal Shoes', 'Handbag', 'Watch'],
            'Home & Kitchen': ['Mixer Grinder', 'Pressure Cooker', 'Air Fryer', 'Induction Cooktop', 
                              'Bedsheet Set', 'Curtains', 'Water Purifier', 'Vacuum Cleaner'],
            'Books': ['NCERT Books', 'Competitive Exam Books', 'Novels', 'Self-Help Books', 
                     'Children Books', 'Comics', 'Biographies', 'Programming Books'],
            'Sports': ['Cricket Bat', 'Football', 'Yoga Mat', 'Dumbbells', 'Badminton Racket', 
                      'Gym Bag', 'Running Shoes', 'Fitness Tracker'],
            'Beauty': ['Lakme Lipstick', 'Mamaearth Face Wash', 'Himalaya Cream', 'Body Lotion', 
                      'Hair Oil', 'Perfume', 'Sunscreen', 'Shampoo']
        }
        
        # Indian states
        states = ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 
                 'Gujarat', 'West Bengal', 'Rajasthan', 'Kerala', 'Punjab',
                 'Andhra Pradesh', 'Telangana', 'Haryana', 'Bihar', 'Madhya Pradesh']
        
        # Indian cities
        cities = {
            'Maharashtra': ['Mumbai', 'Pune', 'Nagpur'],
            'Karnataka': ['Bangalore', 'Mysore', 'Mangalore'],
            'Delhi': ['New Delhi', 'Delhi'],
            'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
            'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Noida'],
            'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara'],
            'West Bengal': ['Kolkata', 'Darjeeling', 'Siliguri'],
            'Rajasthan': ['Jaipur', 'Udaipur', 'Jodhpur'],
            'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
            'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar'],
            'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada'],
            'Telangana': ['Hyderabad', 'Warangal'],
            'Haryana': ['Gurgaon', 'Faridabad'],
            'Bihar': ['Patna', 'Gaya'],
            'Madhya Pradesh': ['Indore', 'Bhopal']
        }
        
        payment_methods = ['UPI', 'Credit Card', 'Debit Card', 'Cash on Delivery', 'Net Banking', 'Amazon Pay']
        
        # Generate 15,000 records
        np.random.seed(42)
        random.seed(42)
        n_records = 15000
        
        data = []
        start_date = datetime(2025, 1, 1)
        
        for i in range(n_records):
            category = random.choice(list(categories.keys()))
            product = random.choice(categories[category])
            state = random.choice(states)
            city = random.choice(cities[state])
            
            # Realistic pricing based on category
            if category == 'Electronics':
                price = random.randint(500, 80000)
            elif category == 'Fashion':
                price = random.randint(300, 5000)
            elif category == 'Home & Kitchen':
                price = random.randint(500, 25000)
            elif category == 'Books':
                price = random.randint(100, 2000)
            elif category == 'Sports':
                price = random.randint(200, 10000)
            else:  # Beauty
                price = random.randint(150, 3000)
            
            quantity = random.choices([1, 2, 3, 4, 5], weights=[50, 25, 15, 7, 3])[0]
            discount_pct = random.choices([0, 10, 20, 30, 40, 50], weights=[20, 30, 25, 15, 7, 3])[0]
            
            original_price = price
            discounted_price = price * (1 - discount_pct/100)
            total_amount = discounted_price * quantity
            
            # Random date in 2025
            days_offset = random.randint(0, 364)
            order_date = start_date + timedelta(days=days_offset)
            
            # Delivery within 2-7 days
            delivery_days = random.choices([2, 3, 4, 5, 6,7], weights=[10, 20, 30, 20, 15, 5])[0]
            delivery_date = order_date + timedelta(days=delivery_days)
            
            payment_method = random.choice(payment_methods)
            
            # Rating (1-5)
            rating = random.choices([1, 2, 3, 4, 5], weights=[2, 3, 10, 35, 50])[0]
            
            # Status
            status = random.choices(['Delivered', 'Shipped', 'Processing', 'Cancelled', 'Returned'], 
                                  weights=[75, 10, 5, 7, 3])[0]
            
            data.append({
                'order_id': f'IN-{i+1:06d}',
                'order_date': order_date.strftime('%Y-%m-%d'),
                'product_name': product,
                'category': category,
                'original_price': round(original_price, 2),
                'discount_percentage': discount_pct,
                'discounted_price': round(discounted_price, 2),
                'quantity': quantity,
                'total_amount': round(total_amount, 2),
                'payment_method': payment_method,
                'state': state,
                'city': city,
                'delivery_date': delivery_date.strftime('%Y-%m-%d'),
                'delivery_days': delivery_days,
                'rating': rating,
                'status': status
            })
        
        df = pd.DataFrame(data)
        
        # Convert to CSV
        csv_buffer = io.StringIO()
        df.to_csv(csv_buffer, index=False)
        csv_content = csv_buffer.getvalue()
        
        # Get admin user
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
            filename='amazon_india_sales_2025.csv',
            file_size=len(csv_content),
            uploaded_by=user,
            status='ready'
        )
        
        # Save the file
        dataset.file.save(
            'amazon_india_sales_2025.csv',
            ContentFile(csv_content.encode('utf-8')),
            save=True
        )
        
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(f'✅ Created Amazon India 2025 dataset!'))
        self.stdout.write(self.style.SUCCESS(f'   📊 {len(df):,} transactions'))
        self.stdout.write(self.style.SUCCESS(f'   📦 {df["product_name"].nunique()} unique products'))
        self.stdout.write(self.style.SUCCESS(f'   🏷️ {df["category"].nunique()} categories'))
        self.stdout.write(self.style.SUCCESS(f'   🌏 {df["state"].nunique()} Indian states'))
        self.stdout.write(self.style.SUCCESS(f'   💰 Total sales value: ₹{df["total_amount"].sum():,.2f}'))
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('🎉 Dataset ready for ML model training!'))

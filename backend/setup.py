#!/usr/bin/env python
"""
Setup script for SAS Backend
"""
from setuptools import setup, find_packages

setup(
    name='sass-backend',
    version='1.0.0',
    description='SAS\'s - Sales Analytics & Solutions Backend',
    author='SAS Team',
    packages=find_packages(),
    install_requires=[
        'Django>=5.0,<6.0',
        'djangorestframework>=3.14.0',
        'django-cors-headers>=4.3.0',
        'PyJWT>=2.8.0',
        'PyMySQL>=1.1.0',
        'pandas>=2.1.0',
        'numpy>=1.24.0',
        'scikit-learn>=1.3.0',
        'xgboost>=2.0.0',
        'reportlab>=4.0.0',
        'matplotlib>=3.8.0',
        'seaborn>=0.13.0',
        'python-dotenv>=1.0.0',
    ],
    python_requires='>=3.11',
)

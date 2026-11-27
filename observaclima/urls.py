"""
URL configuration for observaclima project.
"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('climate.urls')),  # ← Inclui as URLs do climate na raiz
]
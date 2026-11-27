from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Router para a API REST
router = DefaultRouter()
router.register(r'weather', views.WeatherRecordViewSet, basename='weather')

# URLs da aplicação
urlpatterns = [
    path('', views.dashboard_view, name='dashboard'),  # Dashboard na raiz
    path('api/', include(router.urls)),  # API sob /api/
]
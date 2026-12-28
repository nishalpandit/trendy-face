from django.urls import path, re_path
from . import views

urlpatterns = [
    path('api/health/', views.health, name='health'),
    re_path(r'^(?!admin/|static/|api/|assets/|photos/|media/|ritual/).*$', views.spa, name='spa'),
]

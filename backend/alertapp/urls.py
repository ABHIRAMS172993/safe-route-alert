from django.urls import path
from . import views

urlpatterns = [
    path('add-report/', views.add_report, name='add-report'),
    path('get-report/',views.get_reports),
]
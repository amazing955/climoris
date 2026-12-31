from django.urls import path
from .views import forecast

urlpatterns = [
    path('forecast/', forecast, name='weather-forecast'),
]

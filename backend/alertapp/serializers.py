
from rest_framework import serializers
from .models import FloodReport

class FloodReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = FloodReport
        fields = '__all__'
        read_only_fields = ['user']  # Django won't expect 'user' in request.data
        
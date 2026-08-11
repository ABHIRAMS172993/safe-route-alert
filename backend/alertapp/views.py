from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import FloodReport
from .serializers import FloodReportSerializer  # create this if using DRF

@api_view(['GET'])
def get_reports(request):
    reports = FloodReport.objects.all().order_by('-id')
    serializer = FloodReportSerializer(reports, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
def add_report(request):
    serializer = FloodReportSerializer(data=request.data)
    if serializer.is_valid():
        # If user is a ForeignKey to User model:
        # serializer.save(user=request.user if request.user.is_authenticated else None)
        
        # Or if user is a CharField:
        serializer.save(user="@anonymous")
        
        return Response({
            "message": "Report created successfully",
            "report": serializer.data
        }, status=status.HTTP_201_CREATED)
    
    print("Serializer Validation Errors:", serializer.errors)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
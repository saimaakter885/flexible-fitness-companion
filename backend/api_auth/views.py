from django.shortcuts import render
from django.conf import settings
from django.contrib.auth.models import User
from knox.views import LoginView as KnoxLoginView
from rest_framework.authentication import BasicAuthentication
from rest_framework.permissions import BasePermission
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import authentication, permissions, status
from api_auth.serializers import UserSerializer


class LoginView(KnoxLoginView):
    authentication_classes = [BasicAuthentication]


class UserRegisterView(APIView):
    """
    View for registering a user account

    Requires no authentication
    """

    authentication_classes = []
    permission_classes = [BasePermission]

    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
              "message": "Registered user"
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
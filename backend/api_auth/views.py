from django.contrib.auth import authenticate
from knox.views import LoginView as KnoxLoginView
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from api_auth.serializers import UserSerializer

class LoginView(KnoxLoginView):
    authentication_classes = []
    permission_classes = (AllowAny,)

    def post(self, request, format=None):
        email = request.data.get("email", "").strip()
        password = request.data.get("password", "")
        user = authenticate(
            request,
            username=email,
            password=password
        )
        if user is None:
            return Response(
                {"error": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        request.user = user
        return super().post(request, format=None)

class UserRegisterView(APIView):
    authentication_classes = []
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Registered user"},
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class IsAdminView(APIView):
    permission_classes = (IsAdminUser,)

    def get(self, request):
        return Response(
            status=status.HTTP_200_OK
        )
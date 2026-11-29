"""
URL configuration for flexiblefitness project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from exercises.views import ListExercisesView, ModifyExerciseView, CreateExerciseView
from knox import views as knox_views
from api_auth.views import LoginView, UserRegisterView, IsAdminView
from rest_framework.routers import DefaultRouter
from schedules.views import ScheduleActivityViewSet
from workouts.views import SavedWorkoutViewSet

router = DefaultRouter()
router.register(r"schedules", ScheduleActivityViewSet)
router.register(r"workouts", SavedWorkoutViewSet, basename="workout")

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/exercises/', ListExercisesView.as_view(), name='exercise_list'),
    path('api/exercise/', CreateExerciseView.as_view(), name='create_exercise'),
    path('api/exercise/<str:exercise_id>/', ModifyExerciseView.as_view(), name='modify_exercise'),
    path('api/login/', LoginView.as_view(), name='user_login'),
    path('api/logout/', knox_views.LogoutView.as_view(), name='user_logout'),
    path('api/logoutall/', knox_views.LogoutAllView.as_view(), name='user_logoutall'),
    path('api/register/', UserRegisterView.as_view(), name='user_register'),
    path('api/is_admin/', IsAdminView.as_view(), name='is_admin'),
    path("api/", include(router.urls)),
]

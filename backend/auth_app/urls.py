from django.urls import path
from .views import LogoutView, MeView, loginView

urlpatterns = [
    path('login/', loginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('me/', MeView.as_view(), name='me'),
]

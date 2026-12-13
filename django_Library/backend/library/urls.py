
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    CategoryViewSet,
    BookViewSet,
    StudentViewSet,
    IssueBookViewSet,
    RegisterView,
    LoginView,
    LogoutView,
    StudentIssueHistoryView,
    AdminAllIssuesView,
    AdminDashboardView,
    StudentProfileView,
    BookAvailabilityView,
)

router = DefaultRouter()

router.register('categories', CategoryViewSet)
router.register('books', BookViewSet)
router.register('students', StudentViewSet)
router.register('issues', IssueBookViewSet, basename='issuebook')

urlpatterns = [
    path('', include(router.urls)),

    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),

    path('profile/', StudentProfileView.as_view(), name='profile'),

    path(
        'admin-dashboard/',
        AdminDashboardView.as_view(),
        name='admin-dashboard'
    ),

    path(
        'my-issues/',
        StudentIssueHistoryView.as_view(),
        name='my-issues'
    ),

    path(
        'all-issues/',
        AdminAllIssuesView.as_view(),
        name='all-issues'
    ),

    path(
        'books/<int:book_id>/availability/',
        BookAvailabilityView.as_view(),
        name='book-availability'
    ),
]

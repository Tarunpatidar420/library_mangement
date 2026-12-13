
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):

    def has_permission(self, request, view):

        if request.user and request.user.is_authenticated:
            if request.user.is_staff:
                return True

            return request.method in SAFE_METHODS

        return request.method in SAFE_METHODS


class IsAdminUser(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )

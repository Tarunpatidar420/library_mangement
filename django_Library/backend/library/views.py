

from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from rest_framework.filters import SearchFilter
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from django.db import transaction
from django.db.models import Sum
from django.contrib.auth import authenticate
from django.utils import timezone

from .models import Category, Book, Student, IssueBook

from .permissions import IsAdminOrReadOnly, IsAdminUser

from .serializers import (
    CategorySerializer,
    BookSerializer,
    StudentSerializer,
    IssueBookSerializer,
    RegisterSerializer,
    StudentProfileSerializer,
    IssueHistorySerializer,
    AdminStudentSerializer,
    AdminIssueHistorySerializer,
)

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().order_by('-created_at')
    serializer_class = BookSerializer
    filter_backends = [SearchFilter]
    permission_classes = [IsAdminOrReadOnly]

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    search_fields = [
        'title',
        'author',
        'isbn',
        'category__name'
    ]



class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.select_related("user").all().order_by("id")
    serializer_class = AdminStudentSerializer
    permission_classes = [IsAdminUser]

    @transaction.atomic
    def destroy(self, request, *args, **kwargs):
        student = self.get_object()

        # Do not delete records that have issue history
        if IssueBook.objects.filter(student=student).exists():
            return Response(
                {
                    "message": (
                        "Student cannot be deleted because issue history "
                        "exists. Library records are preserved."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = student.user
        user.delete()

        return Response(
            {"message": "Student deleted successfully."},
            status=status.HTTP_200_OK
        )

class IssueBookViewSet(viewsets.ModelViewSet):

    serializer_class = IssueBookSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        if self.request.user.is_staff:
            return IssueBook.objects.all().order_by('-issue_date')

        try:
            student = self.request.user.student
        except Student.DoesNotExist:
            return IssueBook.objects.none()

        return IssueBook.objects.filter(
            student=student
        ).order_by('-issue_date')

   

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        data = request.data.copy()

        # Admin selects a student
        if request.user.is_staff:

            student_id = (
                data.get('student_id') or data.get('student')
            )

            if not student_id:
                return Response(
                    {"message": "Please select a student."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            try:
                student = Student.objects.get(id=student_id)
            except (Student.DoesNotExist, ValueError, TypeError):
                return Response(
                    {"message": "Invalid student ID."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            data['student'] = student.id

        else:
            # Student can issue only for themselves
            try:
                student = request.user.student
            except Student.DoesNotExist:
                return Response(
                    {"message": "Student profile not found."},
                    status=status.HTTP_403_FORBIDDEN
                )

            data['student'] = student.id

        # Get book ID
        book_id = data.get('book')

        if not book_id:
            return Response(
                {"message": "Book ID is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Lock book row
        book = Book.objects.select_for_update().filter(
            id=book_id
        ).first()

        if not book:
            return Response(
                {"message": "Book not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if book.available_quantity <= 0:
            return Response(
                {"message": "Book is not available."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent duplicate issue
        already_issued = IssueBook.objects.filter(
            student=student,
            book=book,
            is_returned=False
        ).exists()

        if already_issued:
            return Response(
                {"message": "This student has already issued this book."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Save issue
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Update quantity
        book.available_quantity -= 1
        book.save(update_fields=['available_quantity'])

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


    @transaction.atomic
    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):

        # get_object uses get_queryset, so students
        # cannot return another student's issue.
        issue = self.get_object()

        if issue.is_returned:
            return Response(
                {"message": "Book already returned."},
                status=status.HTTP_400_BAD_REQUEST
            )

        book = Book.objects.select_for_update().get(
            id=issue.book_id
        )

        issue.is_returned = True
        issue.return_date = timezone.now().date()
        issue.save()

        book.available_quantity += 1
        book.save(update_fields=['available_quantity'])

        return Response({
            "message": "Book returned successfully.",
            "book": book.title,
            "available_quantity": book.available_quantity
        }, status=status.HTTP_200_OK)

# Student Registration API
# Student Registration API
class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = RegisterSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():

                user = serializer.save()

                token, created = Token.objects.get_or_create(
                    user=user
                )

                return Response({
                    "message": "Registration successful",
                    "token": token.key,
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                        "is_staff": user.is_staff
                    }
                }, status=status.HTTP_201_CREATED)

        except Exception as e:
            print("REGISTRATION ERROR:", repr(e))

            return Response({
                "message": "Registration failed. Please check server logs.",
                "error": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# Student Login API

# Student and Admin Login API
class LoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(
            username=username,
            password=password
        )

        if user is not None:

            token, created = Token.objects.get_or_create(user=user)

            return Response({
                "message": "Login successful",
                "token": token.key,
                "username": user.username,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser
            }, status=status.HTTP_200_OK)

        return Response({
            "message": "Invalid username or password"
        }, status=status.HTTP_401_UNAUTHORIZED)

# Logout API
class LogoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        request.user.auth_token.delete()

        return Response({
            "message": "Logout successful"
        }, status=status.HTTP_200_OK)

class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        student = request.user.student

        serializer = StudentProfileSerializer(student)

        return Response(serializer.data)

    def put(self, request):
        student = request.user.student

        serializer = StudentProfileSerializer(
            student,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "message": "Profile updated successfully",
                "profile": serializer.data
            })

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class AdminDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not request.user.is_staff:
            return Response(
                {"message": "Only admin can access dashboard."},
                status=status.HTTP_403_FORBIDDEN
            )

        total_books = Book.objects.count()

        total_students = Student.objects.count()

        total_categories = Category.objects.count()

        issued_books = IssueBook.objects.filter(
            is_returned=False
        ).count()

        returned_books = IssueBook.objects.filter(
            is_returned=True
        ).count()

        available_books = Book.objects.aggregate(
            total=Sum('available_quantity')
        )['total'] or 0

        return Response({
            "total_books": total_books,
            "total_students": total_students,
            "total_categories": total_categories,
            "issued_books": issued_books,
            "returned_books": returned_books,
            "available_books": available_books
        })
class StudentIssueHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            student = request.user.student
        except Student.DoesNotExist:
            return Response(
                {"message": "Student profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        issues = IssueBook.objects.filter(
            student=student
        ).order_by('-issue_date')

        serializer = IssueHistorySerializer(
            issues,
            many=True
        )

        return Response(serializer.data)



class AdminAllIssuesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response(
                {"message": "Only admin can access this data."},
                status=status.HTTP_403_FORBIDDEN
            )

        issues = IssueBook.objects.select_related(
            "student__user",
            "book"
        ).all().order_by("-issue_date")

        serializer = AdminIssueHistorySerializer(
            issues,
            many=True
        )

        return Response(serializer.data)

class BookAvailabilityView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, book_id):

        try:
            book = Book.objects.get(id=book_id)

        except Book.DoesNotExist:
            return Response(
                {"message": "Book not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "book_id": book.id,
            "title": book.title,
            "author": book.author,
            "total_quantity": book.quantity,
            "available_quantity": book.available_quantity,
            "is_available": book.available_quantity > 0
        })
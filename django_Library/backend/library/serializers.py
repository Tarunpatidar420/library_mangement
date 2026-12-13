
import re

from rest_framework import serializers
from django.contrib.auth.models import User
from django.db import transaction

from .models import Category, Book, Student, IssueBook


# Common Validation Functions

def validate_strong_password(value):
    if not 8 <= len(value) <= 16:
        raise serializers.ValidationError(
            "Password must be between 8 and 16 characters."
        )

    if not value[0].isupper():
        raise serializers.ValidationError(
            "First character must be a capital letter."
        )

    if not re.fullmatch(r"[A-Za-z0-9#$@]+", value):
        raise serializers.ValidationError(
            "Only letters, numbers and # $ @ symbols are allowed."
        )

    if not re.search(r"[A-Za-z]", value):
        raise serializers.ValidationError(
            "Password must contain letters."
        )

    if not re.search(r"[0-9]", value):
        raise serializers.ValidationError(
            "Password must contain at least one number."
        )

    special_count = len(re.findall(r"[#$@]", value))

    if special_count < 1 or special_count > 2:
        raise serializers.ValidationError(
            "Password must contain 1 or 2 special symbols (# $ @)."
        )

    return value

#


def validate_mobile(value):
    if not re.fullmatch(r"[0-9]{10}", str(value)):
        raise serializers.ValidationError(
            "Mobile number must contain exactly 10 digits."
        )
    return value



def validate_enrollment(value):
    if not re.fullmatch(r"[A-Za-z0-9]{13}", value):
        raise serializers.ValidationError(
            "Enrollment number must contain exactly 13 alphanumeric characters."
        )
    return value


# Category

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


# Book

class BookSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    class Meta:
        model = Book
        fields = "__all__"


# Student

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = "__all__"


# Issue Book

class IssueBookSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source="student.user.username",
        read_only=True
    )

    book_title = serializers.CharField(
        source="book.title",
        read_only=True
    )

    class Meta:
        model = IssueBook
        fields = "__all__"
        read_only_fields = [
            "issue_date",
            "return_date",
            "is_returned"
        ]


# Register

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_strong_password]
    )

    email = serializers.EmailField()

    phone = serializers.CharField(
        validators=[validate_mobile]
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    enrollment_number = serializers.CharField(
        validators=[validate_enrollment]
    )

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "phone",
            "address",
            "enrollment_number"
        ]

    def validate_enrollment_number(self, value):
        if Student.objects.filter(
            enrollment_number=value
        ).exists():
            raise serializers.ValidationError(
                "Enrollment number already exists."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        phone = validated_data.pop("phone")
        address = validated_data.pop("address", "")
        enrollment_number = validated_data.pop("enrollment_number")
        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        Student.objects.create(
            user=user,
            phone=phone,
            address=address,
            enrollment_number=enrollment_number
        )

        return user


# Student Profile Update

class StudentProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    email = serializers.EmailField(
        source="user.email",
        required=False
    )

    phone = serializers.CharField(
        validators=[validate_mobile]
    )

    class Meta:
        model = Student
        fields = [
            "id",
            "username",
            "email",
            "phone",
            "address",
            "enrollment_number"
        ]

        read_only_fields = [
            "id",
            "username",
            "enrollment_number"
        ]

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})

        if "email" in user_data:
            instance.user.email = user_data["email"]
            instance.user.save()

        return super().update(instance, validated_data)


# Issue History

class IssueHistorySerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(
        source="book.title",
        read_only=True
    )

    author = serializers.CharField(
        source="book.author",
        read_only=True
    )

    class Meta:
        model = IssueBook
        fields = [
            "id",
            "book",
            "book_title",
            "author",
            "issue_date",
            "return_date",
            "is_returned"
        ]


# Admin: Student Management

class AdminStudentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username")

    email = serializers.EmailField(
        source="user.email",
        required=False,
        allow_blank=False
    )

    phone = serializers.CharField(
        validators=[validate_mobile]
    )

    enrollment_number = serializers.CharField(
        validators=[validate_enrollment]
    )

    class Meta:
        model = Student
        fields = [
            "id",
            "username",
            "email",
            "enrollment_number",
            "phone",
            "address"
        ]

    def validate(self, attrs):
        user_data = attrs.get("user", {})
        username = user_data.get("username")

        if username:
            qs = User.objects.filter(username=username)

            if self.instance:
                qs = qs.exclude(pk=self.instance.user_id)

            if qs.exists():
                raise serializers.ValidationError({
                    "username": "Username already exists."
                })

        return attrs

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})

        for field in ["username", "email"]:
            if field in user_data:
                setattr(
                    instance.user,
                    field,
                    user_data[field]
                )

        instance.user.save()

        return super().update(instance, validated_data)


# Admin: All Student Book Issue History

class AdminIssueHistorySerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source="student.user.username",
        read_only=True
    )

    enrollment_number = serializers.CharField(
        source="student.enrollment_number",
        read_only=True
    )

    book_title = serializers.CharField(
        source="book.title",
        read_only=True
    )

    author = serializers.CharField(
        source="book.author",
        read_only=True
    )

    class Meta:
        model = IssueBook
        fields = [
            "id",
            "student",
            "student_name",
            "enrollment_number",
            "book",
            "book_title",
            "author",
            "issue_date",
            "return_date",
            "is_returned"
        ]

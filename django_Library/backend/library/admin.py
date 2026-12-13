from django.contrib import admin
from .models import Category, Book, Student, IssueBook


admin.site.register(Category)
admin.site.register(Book)
admin.site.register(Student)
admin.site.register(IssueBook)
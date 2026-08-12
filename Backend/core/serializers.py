from rest_framework import serializers
from .models import User, MasterStudent

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'enrollment_number', 'email', 'is_verified_student', 'first_name', 'last_name', 'avatar']

class MasterStudentSerializer(serializers.ModelSerializer):
    user_identity = UserSerializer(read_only=True)
    class Meta:
        model = MasterStudent
        fields = ['id', 'enrollment_no', 'student_name', 'department', 'academic_year', 'division', 'contact_number', 'blood_group', 'user_identity']

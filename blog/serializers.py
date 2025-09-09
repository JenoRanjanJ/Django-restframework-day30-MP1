from rest_framework import serializers
from .models import BlogPost, Comment
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']

class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    
    class Meta:
        model = Comment
        fields = ['id', 'blog_post', 'author', 'comment_text', 'created_at', 'updated_at']
        read_only_fields = ['id', 'author', 'created_at', 'updated_at']
    
    def validate_comment_text(self, value):
        if not value.strip():
            raise serializers.ValidationError("Comment text cannot be empty.")
        return value

class BlogPostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    comment_count = serializers.SerializerMethodField()
    
    class Meta:
        model = BlogPost
        fields = ['id', 'title', 'content', 'author', 'created_at', 'updated_at', 'comments', 'comment_count']
        read_only_fields = ['id', 'author', 'created_at', 'updated_at', 'comments', 'comment_count']
    
    def get_comment_count(self, obj):
        return obj.comments.count()
    
    def validate_title(self, value):
        # Check if title is unique (excluding current instance for updates)
        instance = self.instance
        if instance:
            if BlogPost.objects.filter(title=value).exclude(id=instance.id).exists():
                raise serializers.ValidationError("A blog post with this title already exists.")
        else:
            if BlogPost.objects.filter(title=value).exists():
                raise serializers.ValidationError("A blog post with this title already exists.")
        return value
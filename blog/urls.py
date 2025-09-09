from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()

urlpatterns = [
    path('api/blogposts/', views.BlogPostListCreateView.as_view(), name='blogpost-list'),
    path('api/blogposts/<int:pk>/', views.BlogPostRetrieveUpdateDestroyView.as_view(), name='blogpost-detail'),
    path('api/blogposts/<int:blog_post_id>/comments/', views.CommentListCreateView.as_view(), name='comment-list'),
    path('api/blogposts/<int:blog_post_id>/comments-list/', views.blog_post_comments, name='blogpost-comments'),
    
    # Web views
    path('blogs/', views.blog_list, name='blog_list'),
    path('blogs/create/', views.blog_create, name='blog_create'),
    path('blogs/<int:pk>/', views.blog_detail, name='blog_detail'),
    path('blogs/<int:pk>/edit/', views.blog_edit, name='blog_edit'),
    path('login/', views.login_view, name='login'),
    path('register/', views.register_view, name='register'),
    path('logout/', views.logout_view, name='logout'),
]
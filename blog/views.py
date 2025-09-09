from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, logout
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth.decorators import login_required
from .models import BlogPost, Comment
from .serializers import BlogPostSerializer, CommentSerializer

# API Views
class BlogPostListCreateView(generics.ListCreateAPIView):
    queryset = BlogPost.objects.all()
    serializer_class = BlogPostSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

class BlogPostRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = BlogPost.objects.all()
    serializer_class = BlogPostSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

class CommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        return Comment.objects.filter(blog_post_id=self.kwargs['blog_post_id'])
    
    def perform_create(self, serializer):
        blog_post = get_object_or_404(BlogPost, id=self.kwargs['blog_post_id'])
        serializer.save(author=self.request.user, blog_post=blog_post)

@api_view(['GET'])
@permission_classes([IsAuthenticatedOrReadOnly])
def blog_post_comments(request, blog_post_id):
    comments = Comment.objects.filter(blog_post_id=blog_post_id)
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data)

# Web Views
@login_required
def blog_list(request):
    return render(request, 'blog_list.html')

@login_required
def blog_detail(request, pk):
    return render(request, 'blog_detail.html', {'blog_id': pk})

@login_required
def blog_create(request):
    return render(request, 'blog_form.html', {'action': 'Create'})

@login_required
def blog_edit(request, pk):
    return render(request, 'blog_form.html', {'action': 'Edit', 'blog_id': pk})

def login_view(request):
    if request.user.is_authenticated:
        return redirect('blog_list')
        
    if request.method == 'POST':
        form = AuthenticationForm(data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            next_url = request.GET.get('next', 'blog_list')
            return redirect(next_url)
    else:
        form = AuthenticationForm()
    return render(request, 'login.html', {'form': form})

def register_view(request):
    if request.user.is_authenticated:
        return redirect('blog_list')
        
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('blog_list')
    else:
        form = UserCreationForm()
    return render(request, 'register.html', {'form': form})

def logout_view(request):
    logout(request)
    return redirect('login')
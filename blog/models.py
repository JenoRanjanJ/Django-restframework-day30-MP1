from django.db import models
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError

class BlogPost(models.Model):
    title = models.CharField(max_length=200, unique=True)
    content = models.TextField()
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.title
    
    def clean(self):
        # Validate that title is unique (though the model field already ensures this)
        if BlogPost.objects.filter(title=self.title).exclude(id=self.id).exists():
            raise ValidationError({'title': 'A blog post with this title already exists.'})

class Comment(models.Model):
    blog_post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    comment_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Comment by {self.author} on {self.blog_post.title}"
    
    def clean(self):
        # Validate that comment_text is not empty
        if not self.comment_text.strip():
            raise ValidationError({'comment_text': 'Comment text cannot be empty.'})
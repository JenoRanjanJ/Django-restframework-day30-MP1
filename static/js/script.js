// Utility Functions
function getCSRFToken() {
    const cookieValue = document.cookie
        .split('; ')
        .find(row => row.startsWith('csrftoken='))
        ?.split('=')[1];
    return cookieValue;
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Blog List Page Functions
function loadBlogs() {
    if (!document.getElementById('blogs-container')) return;
    
    try {
        fetch('/api/blogposts/')
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else if (response.status === 403) {
                    window.location.href = '/login/';
                    throw new Error('Not authenticated');
                } else {
                    throw new Error('Failed to load blogs');
                }
            })
            .then(blogs => {
                renderBlogs(blogs);
            })
            .catch(error => {
                console.error('Error loading blogs:', error);
            });
    } catch (error) {
        console.error('Error loading blogs:', error);
    }
}

function renderBlogs(blogs) {
    const container = document.getElementById('blogs-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!blogs || blogs.length === 0) {
        container.innerHTML = '<p>No blog posts yet. Create your first post!</p>';
        return;
    }
    
    blogs.forEach(blog => {
        const blogElement = createBlogElement(blog);
        container.appendChild(blogElement);
    });
}

function createBlogElement(blog) {
    const blogDiv = document.createElement('div');
    blogDiv.className = 'blog-item';
    
    const createdDate = new Date(blog.created_at);
    const formattedDate = createdDate.toLocaleString();
    
    blogDiv.innerHTML = `
        <div class="blog-info">
            <h2 class="blog-title">${escapeHtml(blog.title)}</h2>
            <div class="blog-meta">
                By ${escapeHtml(blog.author.username)} on ${formattedDate} | 
                Comments: ${blog.comment_count || 0}
            </div>
            <div class="blog-content">${escapeHtml(blog.content.substring(0, 200))}...</div>
        </div>
        <div class="blog-actions">
            <a href="/blogs/${blog.id}/" class="btn-view">View</a>
            <a href="/blogs/${blog.id}/edit/" class="btn-edit">Edit</a>
            <button class="btn-delete" onclick="deleteBlog(${blog.id})">Delete</button>
        </div>
    `;
    
    return blogDiv;
}

async function deleteBlog(blogId) {
    if (!confirm('Are you sure you want to delete this blog post?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/blogposts/${blogId}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': getCSRFToken()
            }
        });
        
        if (response.ok) {
            loadBlogs();
        } else if (response.status === 403) {
            window.location.href = '/login/';
        } else {
            console.error('Failed to delete blog');
        }
    } catch (error) {
        console.error('Error deleting blog:', error);
    }
}

// Blog Detail Page Functions
function loadBlogDetail() {
    const pathParts = window.location.pathname.split('/');
    const blogId = pathParts[2];
    
    if (!blogId || !document.getElementById('blog-container')) return;
    
    try {
        fetch(`/api/blogposts/${blogId}/`)
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else if (response.status === 403) {
                    window.location.href = '/login/';
                    throw new Error('Not authenticated');
                } else {
                    throw new Error('Failed to load blog');
                }
            })
            .then(blog => {
                renderBlogDetail(blog);
            })
            .catch(error => {
                console.error('Error loading blog:', error);
            });
    } catch (error) {
        console.error('Error loading blog:', error);
    }
}

function renderBlogDetail(blog) {
    const container = document.getElementById('blog-container');
    if (!container) return;
    
    const createdDate = new Date(blog.created_at);
    const formattedDate = createdDate.toLocaleString();
    
    container.innerHTML = `
        <div class="blog-detail">
            <h1>${escapeHtml(blog.title)}</h1>
            <div class="blog-meta">
                By ${escapeHtml(blog.author.username)} on ${formattedDate}
            </div>
            <div class="blog-content">${escapeHtml(blog.content)}</div>
        </div>
    `;
}

function loadComments() {
    const pathParts = window.location.pathname.split('/');
    const blogId = pathParts[2];
    
    if (!blogId || !document.getElementById('comments-container')) return;
    
    try {
        fetch(`/api/blogposts/${blogId}/comments/`)
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else if (response.status === 403) {
                    window.location.href = '/login/';
                    throw new Error('Not authenticated');
                } else {
                    throw new Error('Failed to load comments');
                }
            })
            .then(comments => {
                renderComments(comments);
            })
            .catch(error => {
                console.error('Error loading comments:', error);
            });
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

function renderComments(comments) {
    const container = document.getElementById('comments-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!comments || comments.length === 0) {
        container.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
        return;
    }
    
    comments.forEach(comment => {
        const commentElement = createCommentElement(comment);
        container.appendChild(commentElement);
    });
}

function createCommentElement(comment) {
    const commentDiv = document.createElement('div');
    commentDiv.className = 'comment-item';
    
    const createdDate = new Date(comment.created_at);
    const formattedDate = createdDate.toLocaleString();
    
    commentDiv.innerHTML = `
        <div class="comment-info">
            <div class="comment-meta">
                By ${escapeHtml(comment.author.username)} on ${formattedDate}
            </div>
            <div class="comment-text">${escapeHtml(comment.comment_text)}</div>
        </div>
    `;
    
    return commentDiv;
}

function setupCommentForm() {
    const form = document.getElementById('comment-create-form');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        createComment();
    });
}

async function createComment() {
    const pathParts = window.location.pathname.split('/');
    const blogId = pathParts[2];
    const form = document.getElementById('comment-create-form');
    
    if (!blogId || !form) return;
    
    const formData = new FormData(form);
    const commentData = {
        comment_text: formData.get('comment_text')
    };
    
    try {
        const response = await fetch(`/api/blogposts/${blogId}/comments/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(commentData)
        });
        
        if (response.ok) {
            form.reset();
            loadComments();
        } else if (response.status === 403) {
            window.location.href = '/login/';
        } else {
            console.error('Failed to create comment');
        }
    } catch (error) {
        console.error('Error creating comment:', error);
    }
}

// Blog Form Page Functions (Create/Edit)
function setupBlogForm() {
    const form = document.getElementById('blog-form');
    if (!form) return;
    
    const pathParts = window.location.pathname.split('/');
    const isEditPage = pathParts.length >= 4 && pathParts[3] === 'edit';
    const blogId = isEditPage ? pathParts[2] : null;
    
    if (isEditPage && blogId) {
        loadBlogForEdit(blogId);
    }
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        if (isEditPage) {
            updateBlog(blogId);
        } else {
            createBlog();
        }
    });
}

function loadBlogForEdit(blogId) {
    if (!blogId) return;
    
    try {
        fetch(`/api/blogposts/${blogId}/`)
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else if (response.status === 403) {
                    window.location.href = '/login/';
                    throw new Error('Not authenticated');
                } else {
                    throw new Error('Failed to load blog');
                }
            })
            .then(blog => {
                document.getElementById('title').value = blog.title;
                document.getElementById('content').value = blog.content;
            })
            .catch(error => {
                console.error('Error loading blog:', error);
            });
    } catch (error) {
        console.error('Error loading blog:', error);
    }
}

async function createBlog() {
    const form = document.getElementById('blog-form');
    if (!form) return;
    
    const formData = new FormData(form);
    const blogData = {
        title: formData.get('title'),
        content: formData.get('content')
    };
    
    try {
        const response = await fetch('/api/blogposts/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(blogData)
        });
        
        if (response.ok) {
            window.location.href = '/blogs/';
        } else if (response.status === 403) {
            window.location.href = '/login/';
        } else {
            const errorData = await response.json();
            alert(`Error: ${JSON.stringify(errorData)}`);
        }
    } catch (error) {
        console.error('Error creating blog:', error);
    }
}

async function updateBlog(blogId) {
    const form = document.getElementById('blog-form');
    if (!form || !blogId) return;
    
    const formData = new FormData(form);
    const blogData = {
        title: formData.get('title'),
        content: formData.get('content')
    };
    
    try {
        const response = await fetch(`/api/blogposts/${blogId}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(blogData)
        });
        
        if (response.ok) {
            window.location.href = `/blogs/${blogId}/`;
        } else if (response.status === 403) {
            window.location.href = '/login/';
        } else {
            const errorData = await response.json();
            alert(`Error: ${JSON.stringify(errorData)}`);
        }
    } catch (error) {
        console.error('Error updating blog:', error);
    }
}

// Initialize page based on current URL
function initializePage() {
    const path = window.location.pathname;
    
    if (path === '/blogs/' || path === '/blogs') {
        loadBlogs();
    } else if (path.startsWith('/blogs/') && path.split('/').length === 3) {
        // Blog detail page
        loadBlogDetail();
        loadComments();
        setupCommentForm();
    } else if (path === '/blogs/create/' || path === '/blogs/create') {
        // Blog create page
        setupBlogForm();
    } else if (path.includes('/edit')) {
        // Blog edit page
        setupBlogForm();
    }
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
});
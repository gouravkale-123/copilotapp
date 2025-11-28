// Authentication functions

function showMessage(message, type = 'info', elementId = 'message') {
    const messageEl = document.getElementById(elementId);
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = `message ${type}`;
        messageEl.style.display = 'block';
        
        if (type === 'success') {
            setTimeout(() => {
                messageEl.style.display = 'none';
            }, 3000);
        }
    }
}

function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    localStorage.setItem('token', token);
}

function clearToken() {
    localStorage.removeItem('token');
}

function isAuthenticated() {
    return !!getToken();
}

function handleUnauthorized() {
    clearToken();
    window.location.href = '/';
}

async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    const token = getToken();
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    const response = await fetch(endpoint, options);
    
    if (response.status === 401) {
        handleUnauthorized();
        throw new Error('Unauthorized');
    }
    
    return response.json();
}

// Register form handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();
        
        if (password !== confirmPassword) {
            showMessage('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            showMessage('Password must be at least 6 characters', 'error');
            return;
        }
        
        try {
            const response = await apiCall('/api/register', 'POST', {
                username: username,
                password: password
            });
            
            if (response.success) {
                showMessage('Registration successful! Redirecting to login...', 'success');
                setTimeout(() => {
                    window.location.href = '/static/login.html';
                }, 2000);
            } else {
                showMessage(response.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Register error:', error);
            showMessage('An error occurred during registration', 'error');
        }
    });
}

// Login form handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        try {
            const response = await apiCall('/api/login', 'POST', {
                username: username,
                password: password
            });
            
            if (response.success) {
                setToken(response.token);
                showMessage('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '/static/home.html';
                }, 1500);
            } else {
                showMessage(response.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showMessage('An error occurred during login', 'error');
        }
    });
}

// Check authentication on protected pages
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('home.html') || 
        currentPage.includes('students.html') || 
        currentPage.includes('subjects.html') || 
        currentPage.includes('marks.html') || 
        currentPage.includes('attendance.html')) {
        
        if (!isAuthenticated()) {
            window.location.href = '/';
        }
    }
});

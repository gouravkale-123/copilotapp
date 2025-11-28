// Home page and logout functionality

// Logout handler
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            clearToken();
            window.location.href = '/';
        });
    }
    
    // Check if user is authenticated
    if (!isAuthenticated()) {
        window.location.href = '/';
    }
});

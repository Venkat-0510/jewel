// Admin Authentication JavaScript

const API_BASE = 'http://localhost:4002';
console.log('API_BASE set to:', API_BASE);

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('adminToken');
    if (token && !window.location.pathname.includes('login.html')) {
        // Verify token is still valid
        verifyToken();
    } else if (!token && !window.location.pathname.includes('login.html')) {
        // Redirect to login if no token
        window.location.href = './login.html';
    }
});

// Login form submission
document.getElementById('loginForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
        }
        
        const data = await response.json();
        
        // Store token and redirect
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        
        window.location.href = './dashboard.html';
        
    } catch (error) {
        console.error('Login error:', error);
        errorMessage.textContent = error.message;
        errorMessage.style.display = 'block';
    }
});

// Logout function
function logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    window.location.href = './login.html';
}

// Verify token validity
async function verifyToken() {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        logout();
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/verify`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Token invalid');
        }
        
    } catch (error) {
        console.error('Token verification failed:', error);
        logout();
    }
}

// Get auth headers for API calls
function getAuthHeaders() {
    const token = localStorage.getItem('adminToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// Make authenticated API call
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        ...options,
        headers: {
            ...getAuthHeaders(),
            ...options.headers
        }
    };
    
    try {
        console.log(`Making API call to: ${url}`);
        const response = await fetch(url, config);
        
        if (response.status === 401) {
            // Token expired or invalid
            console.error('Authentication failed: Token expired or invalid');
            logout();
            return null;
        }
        
        if (!response.ok) {
            let errorMessage = `API call failed with status: ${response.status}`;
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                // If response is not JSON, use status text
                errorMessage = `${errorMessage} - ${response.statusText}`;
            }
            console.error(errorMessage);
            throw new Error(errorMessage);
        }
        
        const data = await response.json();
        console.log(`API call to ${endpoint} successful`, data);
        return data;
        
    } catch (error) {
        console.error(`API call to ${endpoint} failed:`, error);
        throw error;
    }
}

// Add logout event listeners
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtns = document.querySelectorAll('#logoutBtn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', logout);
    });
});

// Export functions for use in other scripts
window.logout = logout;
window.apiCall = apiCall;
window.getAuthHeaders = getAuthHeaders;

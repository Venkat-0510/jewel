// Admin Dashboard JavaScript

let bookingsChart, categoriesChart;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    setupCharts();
});

// Load dashboard statistics
async function loadDashboardData() {
    try {
        // Load stats in parallel
        const [products, bookings, customers, branches] = await Promise.all([
            apiCall('/api/products?limit=1'),
            apiCall('/api/bookings?limit=1'),
            apiCall('/api/customers?limit=1'),
            apiCall('/api/branches')
        ]);

        // Update stats cards
        document.getElementById('totalProducts').textContent = products?.total || 0;
        document.getElementById('totalBookings').textContent = bookings?.total || 0;
        document.getElementById('totalCustomers').textContent = customers?.total || 0;
        document.getElementById('totalBranches').textContent = branches?.length || 0;

        // Load recent activity
        loadRecentActivity();

    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Failed to load dashboard data');
    }
}

// Setup charts
function setupCharts() {
    // Bookings Chart
    const bookingsCtx = document.getElementById('bookingsChart');
    if (bookingsCtx) {
        bookingsChart = new Chart(bookingsCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Bookings',
                    data: [],
                    borderColor: '#d4a574',
                    backgroundColor: 'rgba(212, 165, 116, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Categories Chart
    const categoriesCtx = document.getElementById('categoriesChart');
    if (categoriesCtx) {
        categoriesChart = new Chart(categoriesCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#d4a574',
                        '#2c3e50',
                        '#17a2b8',
                        '#28a745',
                        '#ffc107',
                        '#dc3545'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Load chart data
    loadChartData();
}

// Load data for charts
async function loadChartData() {
    try {
        // Load bookings data for the last 7 days
        const bookingsResponse = await apiCall('/api/bookings?limit=100');
        const bookings = bookingsResponse?.items || [];
        
        // Process bookings data for chart
        const last7Days = getLast7Days();
        const bookingsByDay = {};
        
        last7Days.forEach(day => {
            bookingsByDay[day] = 0;
        });
        
        bookings.forEach(booking => {
            const date = new Date(booking.createdAt).toISOString().split('T')[0];
            if (bookingsByDay.hasOwnProperty(date)) {
                bookingsByDay[date]++;
            }
        });
        
        // Update bookings chart
        if (bookingsChart) {
            bookingsChart.data.labels = last7Days.map(day => 
                new Date(day).toLocaleDateString('en-US', { weekday: 'short' })
            );
            bookingsChart.data.datasets[0].data = last7Days.map(day => bookingsByDay[day]);
            bookingsChart.update();
        }

        // Load products data for categories chart
        const productsResponse = await apiCall('/api/products?limit=1000');
        const products = productsResponse?.items || [];
        
        // Count products by category
        const categoryCount = {};
        products.forEach(product => {
            categoryCount[product.category] = (categoryCount[product.category] || 0) + 1;
        });
        
        // Update categories chart
        if (categoriesChart) {
            categoriesChart.data.labels = Object.keys(categoryCount);
            categoriesChart.data.datasets[0].data = Object.values(categoryCount);
            categoriesChart.update();
        }

    } catch (error) {
        console.error('Error loading chart data:', error);
    }
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const [bookingsResponse, productsResponse] = await Promise.all([
            apiCall('/api/bookings?limit=5&sort=-createdAt'),
            apiCall('/api/products?limit=5&sort=-createdAt')
        ]);

        const bookings = bookingsResponse?.items || [];
        const products = productsResponse?.items || [];
        
        // Combine and sort activities
        const activities = [
            ...bookings.map(booking => ({
                type: 'booking',
                icon: '📅',
                title: 'New Booking',
                description: `${booking.name} booked a visit`,
                time: new Date(booking.createdAt)
            })),
            ...products.map(product => ({
                type: 'product',
                icon: '📦',
                title: 'New Product',
                description: `${product.name} added to catalog`,
                time: new Date(product.createdAt)
            }))
        ].sort((a, b) => b.time - a.time).slice(0, 10);

        displayRecentActivity(activities);

    } catch (error) {
        console.error('Error loading recent activity:', error);
        document.getElementById('activityList').innerHTML = 
            '<div class="loading">Failed to load recent activity</div>';
    }
}

// Display recent activity
function displayRecentActivity(activities) {
    const container = document.getElementById('activityList');
    
    if (activities.length === 0) {
        container.innerHTML = '<div class="loading">No recent activity</div>';
        return;
    }

    const activitiesHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-content">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
            </div>
            <div class="activity-time">${formatTimeAgo(activity.time)}</div>
        </div>
    `).join('');

    container.innerHTML = activitiesHTML;
}

// Helper functions
function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toISOString().split('T')[0]);
    }
    return days;
}

function formatTimeAgo(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return date.toLocaleDateString();
}

function showError(message) {
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.position = 'fixed';
    errorDiv.style.top = '20px';
    errorDiv.style.right = '20px';
    errorDiv.style.zIndex = '9999';
    
    document.body.appendChild(errorDiv);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Refresh dashboard data
function refreshDashboard() {
    loadDashboardData();
    loadChartData();
    loadRecentActivity();
}

// Auto-refresh every 5 minutes
setInterval(refreshDashboard, 5 * 60 * 1000);

// Export functions
window.refreshDashboard = refreshDashboard;

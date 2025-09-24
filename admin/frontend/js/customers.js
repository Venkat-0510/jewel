// Admin Customers JavaScript

let currentPage = 1;
let currentFilters = {};

// Initialize customers page
document.addEventListener('DOMContentLoaded', function() {
    loadCustomers();
    setupEventListeners();
    setupModal();
});

// Setup event listeners
function setupEventListeners() {
    // Search inputs
    document.getElementById('searchInput').addEventListener('input', debounce(() => {
        currentPage = 1;
        applyFilters();
    }, 500));

    document.getElementById('phoneSearch').addEventListener('input', debounce(() => {
        currentPage = 1;
        applyFilters();
    }, 500));

    // Filter buttons
    document.getElementById('applyFiltersBtn').addEventListener('click', applyFilters);
    document.getElementById('clearFiltersBtn').addEventListener('click', clearFilters);
    
    // Setup view details button event delegation
    document.getElementById('customersTableBody').addEventListener('click', function(e) {
        const viewDetailsBtn = e.target.closest('.view-details-btn');
        if (viewDetailsBtn) {
            const phone = viewDetailsBtn.getAttribute('data-phone');
            if (phone) {
                viewCustomer(phone);
            }
        }
    });
}

// Setup modal
function setupModal() {
    const modal = document.getElementById('customerModal');
    const closeBtn = document.querySelector('.modal-close');
    
    if (!modal || !closeBtn) {
        console.error('Modal elements not found');
        return;
    }
    
    // Close modal
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('show');
    });

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
    
    console.log('Modal setup complete');
}

// Load customers
async function loadCustomers() {
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 10,
            ...currentFilters
        });

        const data = await apiCall(`/api/customers?${params}`);
        
        displayCustomers(data);
        updatePagination(data);
        
    } catch (error) {
        console.error('Error loading customers:', error);
        showError('Failed to load customers');
    }
}

// Display customers in table
function displayCustomers(data) {
    const tbody = document.getElementById('customersTableBody');
    
    if (data.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No customers found</td></tr>';
        return;
    }

    const customersHTML = data.items.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.email || 'N/A'}</td>
            <td>${customer.totalBookings || 0}</td>
            <td>${customer.lastBooking ? formatDate(customer.lastBooking) : 'Never'}</td>
            <td>
                <button class="btn btn-sm btn-outline view-details-btn" data-phone="${customer.phone}">
                    View Details
                </button>
            </td>
        </tr>
    `).join('');

    tbody.innerHTML = customersHTML;
}

// Update pagination
function updatePagination(data) {
    const container = document.getElementById('pagination');
    const totalPages = data.pages || 1;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
            Previous
        </button>
    `;

    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
        paginationHTML += `<button onclick="changePage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span>...</span>`;
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">
                ${i}
            </button>
        `;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span>...</span>`;
        }
        paginationHTML += `<button onclick="changePage(${totalPages})">${totalPages}</button>`;
    }

    // Next button
    paginationHTML += `
        <button ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
            Next
        </button>
    `;

    container.innerHTML = paginationHTML;
}

// Apply filters
function applyFilters() {
    currentFilters = {
        q: document.getElementById('searchInput').value,
        phone: document.getElementById('phoneSearch').value
    };

    // Remove empty values
    Object.keys(currentFilters).forEach(key => {
        if (!currentFilters[key]) delete currentFilters[key];
    });

    currentPage = 1;
    loadCustomers();
}

// Clear filters
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('phoneSearch').value = '';
    
    currentFilters = {};
    currentPage = 1;
    loadCustomers();
}

// Change page
function changePage(page) {
    currentPage = page;
    loadCustomers();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// View customer details
async function viewCustomer(phone) {
    try {
        console.log('Viewing customer details for phone:', phone);
        const bookings = await apiCall(`/api/customers/${phone}`);
        console.log('Customer data received:', bookings);
        
        // Extract customer info from the first booking
        const customerInfo = bookings.length > 0 ? {
            name: bookings[0].name,
            phone: bookings[0].phone,
            email: bookings[0].email
        } : { name: 'Unknown', phone: phone, email: null };
        
        // Calculate booking statistics
        const totalBookings = bookings.length;
        const sortedBookings = [...bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const lastBooking = sortedBookings.length > 0 ? sortedBookings[0].createdAt : null;
        const firstBooking = sortedBookings.length > 0 ? sortedBookings[sortedBookings.length - 1].createdAt : null;
        
        const detailsHTML = `
            <div class="customer-details">
                <h3>Customer Information</h3>
                <div class="detail-row">
                    <strong>Name:</strong> ${customerInfo.name}
                </div>
                <div class="detail-row">
                    <strong>Phone:</strong> ${customerInfo.phone}
                </div>
                <div class="detail-row">
                    <strong>Email:</strong> ${customerInfo.email || 'Not provided'}
                </div>
                <div class="detail-row">
                    <strong>Total Bookings:</strong> ${totalBookings || 0}
                </div>
                <div class="detail-row">
                    <strong>Last Booking:</strong> ${lastBooking ? formatDate(lastBooking) : 'Never'}
                </div>
                <div class="detail-row">
                    <strong>First Booking:</strong> ${firstBooking ? formatDate(firstBooking) : 'N/A'}
                </div>
                
                ${bookings && bookings.length > 0 ? `
                <h4 style="margin-top: 2rem; margin-bottom: 1rem;">Booking History</h4>
                <div class="bookings-list">
                    ${bookings.map(booking => `
                        <div class="booking-item">
                            <div class="booking-info">
                                <strong>${formatDate(booking.preferredDateTime)}</strong>
                                <span class="status-badge status-${booking.status || 'pending'}">
                                    ${(booking.status || 'pending').charAt(0).toUpperCase() + (booking.status || 'pending').slice(1)}
                                </span>
                            </div>
                            <div class="booking-details">
                                <div>Store: ${booking.store?.name || 'N/A'}</div>
                                <div>Product: ${booking.product?.name || 'N/A'}</div>
                                ${booking.message ? `<div>Message: ${booking.message}</div>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
                ` : ''}
            </div>
        `;
        
        const customerDetailsElement = document.getElementById('customerDetails');
        const customerModalElement = document.getElementById('customerModal');
        
        if (!customerDetailsElement || !customerModalElement) {
            console.error('Modal elements not found');
            showError('Failed to display customer details');
            return;
        }
        
        customerDetailsElement.innerHTML = detailsHTML;
        customerModalElement.classList.add('show');
        
        // Add event listener for closing this specific modal instance
        const closeModalBtn = customerModalElement.querySelector('.modal-close');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                customerModalElement.classList.remove('show');
            });
        }
        
    } catch (error) {
        console.error('Error loading customer details:', error);
        showError('Failed to load customer details');
    }
}

// Utility functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.position = 'fixed';
    errorDiv.style.top = '20px';
    errorDiv.style.right = '20px';
    errorDiv.style.zIndex = '9999';
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 5000);
}

// Export functions
window.viewCustomer = viewCustomer;
window.changePage = changePage;

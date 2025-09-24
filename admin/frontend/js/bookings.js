// Admin Bookings JavaScript

let currentPage = 1;
let currentFilters = {};
let allBookings = [];

// Initialize bookings page
document.addEventListener('DOMContentLoaded', function() {
    loadBookings();
    setupEventListeners();
    setupModals();
});

// Setup event listeners
function setupEventListeners() {
    // Search input
    document.getElementById('searchInput').addEventListener('input', debounce(() => {
        currentPage = 1;
        applyFilters();
    }, 500));

    // Filter selects
    ['statusFilter', 'dateFromFilter', 'dateToFilter'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            currentPage = 1;
            applyFilters();
        });
    });

    // Filter buttons
    document.getElementById('applyFiltersBtn').addEventListener('click', applyFilters);
    document.getElementById('clearFiltersBtn').addEventListener('click', clearFilters);

    // Export CSV button
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
}

// Setup modals
function setupModals() {
    const bookingModal = document.getElementById('bookingModal');
    const statusModal = document.getElementById('statusModal');
    
    // Close modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('show');
        });
    });

    // Close on outside click
    [bookingModal, statusModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    // Status form submission
    document.getElementById('statusForm').addEventListener('submit', handleStatusUpdate);
}

// Load bookings
async function loadBookings() {
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 10,
            ...currentFilters
        });

        const data = await apiCall(`/api/bookings?${params}`);
        allBookings = data.items || [];
        
        displayBookings(data);
        updatePagination(data);
        
    } catch (error) {
        console.error('Error loading bookings:', error);
        showError('Failed to load bookings');
    }
}

// Display bookings in table
function displayBookings(data) {
    const tbody = document.getElementById('bookingsTableBody');
    
    if (data.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">No bookings found</td></tr>';
        return;
    }

    const bookingsHTML = data.items.map(booking => `
        <tr>
            <td>${booking._id.slice(-8)}</td>
            <td>${booking.name}</td>
            <td>${booking.phone}</td>
            <td>${booking.email || 'N/A'}</td>
            <td>${formatDateTime(booking.preferredDateTime)}</td>
            <td>${booking.store?.name || 'N/A'}</td>
            <td>${booking.product?.name || 'N/A'}</td>
            <td>
                <span class="status-badge status-${(booking.status || 'Pending').toLowerCase()}">
                    ${booking.status === 'Visited' ? 'Completed' : (booking.status || 'Pending')}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline" onclick="viewBooking('${booking._id}')">
                    View
                </button>
                <button class="btn btn-sm btn-secondary" onclick="updateStatus('${booking._id}')">
                    Update
                </button>
            </td>
        </tr>
    `).join('');

    tbody.innerHTML = bookingsHTML;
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
        status: document.getElementById('statusFilter').value,
        dateFrom: document.getElementById('dateFromFilter').value,
        dateTo: document.getElementById('dateToFilter').value
    };

    // Remove empty values
    Object.keys(currentFilters).forEach(key => {
        if (!currentFilters[key]) delete currentFilters[key];
    });

    currentPage = 1;
    loadBookings();
}

// Clear filters
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('dateFromFilter').value = '';
    document.getElementById('dateToFilter').value = '';
    
    currentFilters = {};
    currentPage = 1;
    loadBookings();
}

// Change page
function changePage(page) {
    currentPage = page;
    loadBookings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// View booking details
async function viewBooking(bookingId) {
    // Show loading state in the modal
    document.getElementById('bookingDetails').innerHTML = '<div class="loading">Loading booking details...</div>';
    document.getElementById('bookingModal').classList.add('show');
    
    try {
        const booking = await apiCall(`/api/bookings/${bookingId}`);
        
        if (!booking) {
            throw new Error('Booking not found');
        }
        
        const detailsHTML = `
            <div class="booking-details">
                <h3>Booking Information</h3>
                <div class="detail-row">
                    <strong>Booking ID:</strong> ${booking._id}
                </div>
                <div class="detail-row">
                    <strong>Customer Name:</strong> ${booking.name}
                </div>
                <div class="detail-row">
                    <strong>Phone:</strong> ${booking.phone}
                </div>
                <div class="detail-row">
                    <strong>Email:</strong> ${booking.email || 'Not provided'}
                </div>
                <div class="detail-row">
                    <strong>Preferred Date & Time:</strong> ${formatDateTime(booking.preferredDateTime)}
                </div>
                <div class="detail-row">
                    <strong>Store:</strong> ${booking.store?.name || 'N/A'}
                </div>
                <div class="detail-row">
                    <strong>Product:</strong> ${booking.product?.name || 'N/A'}
                </div>
                <div class="detail-row">
                    <strong>Status:</strong> 
                    <span class="status-badge status-${(booking.status || 'Pending').toLowerCase()}">
                        ${booking.status === 'Visited' ? 'Completed' : (booking.status || 'Pending')}
                    </span>
                </div>
                ${booking.message ? `
                <div class="detail-row">
                    <strong>Message:</strong> ${booking.message}
                </div>
                ` : ''}
                <div class="detail-row">
                    <strong>Created:</strong> ${formatDateTime(booking.createdAt)}
                </div>
                ${booking.updatedAt ? `
                <div class="detail-row">
                    <strong>Last Updated:</strong> ${formatDateTime(booking.updatedAt)}
                </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('bookingDetails').innerHTML = detailsHTML;
        document.getElementById('bookingModal').classList.add('show');
        
    } catch (error) {
        console.error('Error loading booking details:', error);
        document.getElementById('bookingDetails').innerHTML = `
            <div class="error-state">
                <h3>Error Loading Booking</h3>
                <p>Failed to load booking details: ${error.message || 'Unknown error'}</p>
                <button class="btn btn-secondary" onclick="document.getElementById('bookingModal').classList.remove('show')">
                    Close
                </button>
            </div>
        `;
        showError('Failed to load booking details: ' + (error.message || 'Unknown error'));
    }
}

// Update booking status
function updateStatus(bookingId) {
    const modal = document.getElementById('statusModal');
    const form = document.getElementById('statusForm');
    
    form.dataset.bookingId = bookingId;
    modal.classList.add('show');
}

// Handle status update
async function handleStatusUpdate(e) {
    e.preventDefault();
    
    const bookingId = e.target.dataset.bookingId;
    let status = document.getElementById('newStatus').value;
    const notes = document.getElementById('statusNotes').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Convert status to match backend expectations (capitalize first letter)
    status = status.charAt(0).toUpperCase() + status.slice(1);
    
    // Map 'Completed' to 'Visited' as expected by backend
    if (status === 'Completed') {
        status = 'Visited';
    }
    
    // Show loading state
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Updating...';
    submitBtn.disabled = true;
    
    try {
        await apiCall(`/api/bookings/${bookingId}`, {
            method: 'PUT',
            body: JSON.stringify({ status, notes })
        });
        
        showSuccess('Booking status updated successfully');
        document.getElementById('statusModal').classList.remove('show');
        loadBookings();
        
    } catch (error) {
        console.error('Error updating booking status:', error);
        showError('Failed to update booking status: ' + (error.message || 'Unknown error'));
    } finally {
        // Restore button state
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
    }
}

// Export CSV
async function exportCSV() {
    try {
        const response = await fetch(`${API_BASE}/api/bookings/export/csv`, {
            headers: getAuthHeaders()
        });
        
        if (!response.ok) {
            throw new Error('Export failed');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showSuccess('CSV exported successfully');
        
    } catch (error) {
        console.error('Error exporting CSV:', error);
        showError('Failed to export CSV');
    }
}

// Utility functions
function formatDateTime(dateString) {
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

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    successDiv.style.position = 'fixed';
    successDiv.style.top = '20px';
    successDiv.style.right = '20px';
    successDiv.style.zIndex = '9999';
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.parentNode.removeChild(successDiv);
        }
    }, 3000);
}

// Export functions
window.viewBooking = viewBooking;
window.updateStatus = updateStatus;
window.changePage = changePage;

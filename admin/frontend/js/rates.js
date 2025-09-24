// Admin Rates JavaScript

// Initialize the page
document.addEventListener('DOMContentLoaded', async function() {
    // Check if user is authenticated
    if (!isAuthenticated()) {
        window.location.href = './login.html';
        return;
    }
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup modal
    setupModal();
    
    // Fetch fresh data from API
    await fetchFreshRatesData();
});

// Setup event listeners
function setupEventListeners() {
    // Update rates button
    const updateRatesBtn = document.getElementById('updateRatesBtn');
    if (updateRatesBtn) {
        updateRatesBtn.addEventListener('click', openUpdateRatesModal);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('token');
            window.location.href = './login.html';
        });
    }
    
    // Cancel button in modal
    const cancelRatesBtn = document.getElementById('cancelRatesBtn');
    if (cancelRatesBtn) {
        cancelRatesBtn.addEventListener('click', closeModal);
    }
}

// Setup modal
function setupModal() {
    const modal = document.getElementById('ratesModal');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.getElementById('cancelRatesBtn');
    const form = document.getElementById('ratesForm');

    // Close modal
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }

    // Close on outside click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    // Form submission
    if (form) {
        form.addEventListener('submit', handleRatesUpdate);
    }
}

// Fetch fresh rates data from API
async function fetchFreshRatesData() {
    try {
        // Show loading state
        document.getElementById('currentGoldRate').textContent = 'Loading...';
        document.getElementById('currentSilverRate').textContent = 'Loading...';
        document.getElementById('ratesHistoryBody').innerHTML = '<tr><td colspan="4" class="loading">Loading rate history...</td></tr>';
        
        // Fetch current rates
        const currentRates = await apiCall('/api/rates/latest');
        console.log('Fetched fresh current rates:', currentRates);
        
        if (currentRates) {
            // Store and display current rates
            localStorage.setItem('currentRates', JSON.stringify(currentRates));
            displayCurrentRates(currentRates);
        }
        
        // Fetch rates history
        const historyData = await apiCall('/api/rates');
        console.log('Fetched fresh rates history:', historyData);
        
        if (historyData) {
            // Store and display rates history
            localStorage.setItem('ratesHistory', JSON.stringify(historyData));
            displayRatesHistory(historyData);
        }
        
        return true;
    } catch (error) {
        console.error('Error fetching fresh rates data:', error);
        showError('Failed to refresh rates from server');
        return false;
    }
}

// Load current rates
async function loadCurrentRates() {
    try {
        // Check if we have stored rates in localStorage
        const storedRates = localStorage.getItem('currentRates');
        
        if (storedRates) {
            // Use stored rates if available
            const data = JSON.parse(storedRates);
            console.log('Using stored rates data:', data);
            
            displayCurrentRates(data);
        } else {
            // If no stored rates, fetch from API
            const data = await apiCall('/api/rates/latest');
            console.log('Fetched current rates data:', data);
            
            if (data) {
                // Store the rates in localStorage
                localStorage.setItem('currentRates', JSON.stringify(data));
                displayCurrentRates(data);
            }
        }
    } catch (error) {
        console.error('Error loading current rates:', error);
        showError('Failed to load current rates');
    }
}

// Display current rates
function displayCurrentRates(data) {
    document.getElementById('currentGoldRate').textContent = `₹${data.goldRate ? data.goldRate.toLocaleString() : '0'}`;
    document.getElementById('currentSilverRate').textContent = `₹${data.silverRate ? data.silverRate.toLocaleString() : '0'}`;
    
    const lastUpdated = data.updatedAt ? new Date(data.updatedAt) : null;
    if (lastUpdated) {
        document.getElementById('goldLastUpdated').textContent = 
            `Last updated: ${lastUpdated.toLocaleString()}`;
        document.getElementById('silverLastUpdated').textContent = 
            `Last updated: ${lastUpdated.toLocaleString()}`;
    }
}

// Load rates history
async function loadRatesHistory() {
    try {
        // Check if we have stored rates history in localStorage
        const storedRatesHistory = localStorage.getItem('ratesHistory');
        
        if (storedRatesHistory) {
            // Use stored rates history if available
            const data = JSON.parse(storedRatesHistory);
            console.log('Using stored rates history data:', data);
            const rates = data || [];
            
            displayRatesHistory(rates);
        } else {
            // If no stored rates history, fetch from API
            const data = await apiCall('/api/rates');
            console.log('Fetched rates history data:', data);
            const rates = data || [];
            
            // Store the rates history in localStorage
            localStorage.setItem('ratesHistory', JSON.stringify(rates));
            
            displayRatesHistory(rates);
        }
    } catch (error) {
        console.error('Error loading rates history:', error);
        showError('Failed to load rates history');
    }
}

// Display rates history
function displayRatesHistory(rates) {
    const tbody = document.getElementById('ratesHistoryBody');
    
    if (rates.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="loading">No rate history found</td></tr>';
        return;
    }

    const ratesHTML = rates.map(rate => `
        <tr>
            <td>${formatDate(rate.createdAt)}</td>
            <td>₹${rate.goldRate ? rate.goldRate.toLocaleString() : '0'}</td>
            <td>₹${rate.silverRate ? rate.silverRate.toLocaleString() : '0'}</td>
            <td>${rate.updatedBy || 'System'}</td>
        </tr>
    `).join('');

    tbody.innerHTML = ratesHTML;
}

// Open update rates modal
function openUpdateRatesModal() {
    const modal = document.getElementById('ratesModal');
    const form = document.getElementById('ratesForm');
    
    form.reset();
    modal.classList.add('show');
}

// Handle rates update
async function handleRatesUpdate(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const ratesData = {
        goldRate: parseFloat(formData.get('goldRate')),
        silverRate: parseFloat(formData.get('silverRate')),
        notes: formData.get('notes')
    };

    console.log('Submitting rate update:', ratesData);

    // Validate rates
    if (ratesData.goldRate <= 0 || ratesData.silverRate <= 0) {
        showError('Rates must be greater than 0');
        return;
    }

    try {
        const result = await apiCall('/api/rates', {
            method: 'POST',
            body: JSON.stringify(ratesData)
        });
        
        console.log('Rate update response:', result);
        showSuccess('Rates updated successfully');
        closeModal();
        
        // Immediately update the displayed rates and store in localStorage
        if (result) {
            // Store the updated rates in localStorage
            localStorage.setItem('currentRates', JSON.stringify(result));
            
            // Update the DOM directly for immediate feedback
            displayCurrentRates(result);
        }
        
        // Update rates history in localStorage
        setTimeout(() => {
            // Fetch updated history and store it
            apiCall('/api/rates').then(historyData => {
                if (historyData) {
                    localStorage.setItem('ratesHistory', JSON.stringify(historyData));
                    displayRatesHistory(historyData);
                }
            }).catch(err => {
                console.error('Error updating rates history:', err);
            });
        }, 500);
        
    } catch (error) {
        console.error('Error updating rates:', error);
        showError('Failed to update rates');
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('ratesModal');
    modal.classList.remove('show');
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

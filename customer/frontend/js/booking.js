const API_BASE = location.origin;

let branches = [];

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  loadBranches();
  setupFormValidation();
  
  // Set minimum date to today
  const now = new Date();
  const minDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  document.getElementById('preferredDateTime').min = minDateTime;
});

async function loadBranches() {
  try {
    const response = await fetch(`${API_BASE}/api/branches`);
    if (!response.ok) throw new Error('Failed to load branches');
    
    branches = await response.json();
    populateStoreSelect();
    displayStoresList();
  } catch (error) {
    console.error('Error loading branches:', error);
    showMessage('Unable to load store locations. Please try again later.', 'error');
  }
}

function populateStoreSelect() {
  const storeSelect = document.getElementById('store');
  storeSelect.innerHTML = '<option value="">Choose a store location</option>';
  
  branches.forEach(branch => {
    const option = document.createElement('option');
    option.value = branch._id;
    option.textContent = `${branch.name} - ${branch.address}`;
    storeSelect.appendChild(option);
  });
}

function displayStoresList() {
  const container = document.getElementById('storesList');
  
  if (branches.length === 0) {
    container.innerHTML = '<p class="muted">No store locations available.</p>';
    return;
  }

  const storesHTML = branches.map(branch => `
    <div class="store-card">
      <div class="store-name">${branch.name}</div>
      <div class="store-address">${branch.address}</div>
      <div class="store-phone">📞 ${branch.phone}</div>
    </div>
  `).join('');

  container.innerHTML = storesHTML;
}

function setupFormValidation() {
  const form = document.getElementById('bookingForm');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');

  // Phone number validation
  phoneInput.addEventListener('input', function() {
    const phone = this.value.replace(/\D/g, '');
    if (phone.length < 10) {
      this.setCustomValidity('Phone number must be at least 10 digits');
    } else {
      this.setCustomValidity('');
    }
  });

  // Email validation
  emailInput.addEventListener('input', function() {
    if (this.value && !this.value.includes('@')) {
      this.setCustomValidity('Please enter a valid email address');
    } else {
      this.setCustomValidity('');
    }
  });

  // Date validation
  const dateInput = document.getElementById('preferredDateTime');
  dateInput.addEventListener('change', function() {
    const selectedDate = new Date(this.value);
    const now = new Date();
    
    if (selectedDate < now) {
      this.setCustomValidity('Please select a future date and time');
    } else {
      this.setCustomValidity('');
    }
  });
}

async function submitBooking(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const bookingData = {
    name: formData.get('name').trim(),
    phone: formData.get('phone').trim(),
    email: formData.get('email').trim() || null,
    preferredDateTime: formData.get('preferredDateTime'),
    store: formData.get('store'),
    message: formData.get('message').trim() || null,
    product: formData.get('product').trim() || null
  };

  // Validate required fields
  if (!bookingData.name || !bookingData.phone || !bookingData.preferredDateTime || !bookingData.store) {
    showMessage('Please fill in all required fields.', 'error');
    return;
  }

  // Validate phone number
  const phoneDigits = bookingData.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    showMessage('Please enter a valid phone number with at least 10 digits.', 'error');
    return;
  }

  // Validate date
  const selectedDate = new Date(bookingData.preferredDateTime);
  const now = new Date();
  if (selectedDate < now) {
    showMessage('Please select a future date and time.', 'error');
    return;
  }

  try {
    showMessage('Submitting your booking request...', 'info');
    
    const response = await fetch(`${API_BASE}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to submit booking');
    }

    const result = await response.json();
    
    showSuccess('Booking submitted successfully! We will contact you soon to confirm your visit.', {
      title: 'Booking Confirmed',
      actions: [
        {
          text: 'View Details',
          type: 'primary',
          onclick: `window.location.href='./booking.html?id=${result._id}'`
        }
      ],
      persistent: true
    });
    
    // Reset form
    event.target.reset();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
  } catch (error) {
    console.error('Error submitting booking:', error);
    showError(`Failed to submit booking: ${error.message}`);
  }
}

function showMessage(message, type) {
  const container = document.getElementById('messageContainer');
  
  const messageDiv = document.createElement('div');
  messageDiv.className = type === 'success' ? 'success-message' : 
                        type === 'error' ? 'error-message' : 
                        'info-message';
  messageDiv.textContent = message;
  
  container.innerHTML = '';
  container.appendChild(messageDiv);
  
  // Auto-hide success messages after 5 seconds
  if (type === 'success') {
    setTimeout(() => {
      if (container.contains(messageDiv)) {
        container.removeChild(messageDiv);
      }
    }, 5000);
  }
}

// Export functions for global access
window.submitBooking = submitBooking;

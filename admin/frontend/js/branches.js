// Admin Branches JavaScript

let allBranches = [];

// Initialize branches page
document.addEventListener('DOMContentLoaded', function() {
    loadBranches();
    setupEventListeners();
    setupModal();
});

// Setup event listeners
function setupEventListeners() {
    // Add branch button
    document.getElementById('addBranchBtn').addEventListener('click', openAddBranchModal);
}

// Setup modal
function setupModal() {
    const modal = document.getElementById('branchModal');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.getElementById('cancelBranchBtn');
    const form = document.getElementById('branchForm');

    // Close modal
    [closeBtn, cancelBtn].forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Form submission
    form.addEventListener('submit', handleBranchSubmit);
}

// Load branches
async function loadBranches() {
    try {
        const data = await apiCall('/api/branches');
        allBranches = data || [];
        
        displayBranches(allBranches);
        
    } catch (error) {
        console.error('Error loading branches:', error);
        showError('Failed to load branches');
    }
}

// Display branches in grid
function displayBranches(branches) {
    const container = document.getElementById('branchesGrid');
    
    if (branches.length === 0) {
        container.innerHTML = '<div class="loading">No branches found</div>';
        return;
    }

    const branchesHTML = branches.map(branch => `
        <div class="branch-card">
            <div class="branch-header">
                <h3 class="branch-name">${branch.name}</h3>
                <div class="branch-actions">
                    <button class="btn btn-sm btn-outline" onclick="editBranch('${branch._id}')">
                        Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteBranch('${branch._id}')">
                        Delete
                    </button>
                </div>
            </div>
            <div class="branch-address">${branch.address}</div>
            <div class="branch-phone">📞 ${branch.phone}</div>
            ${branch.email ? `<div class="branch-email">✉️ ${branch.email}</div>` : ''}
            ${branch.hours ? `<div class="branch-hours">🕒 ${branch.hours}</div>` : ''}
            ${branch.description ? `<div class="branch-description">${branch.description}</div>` : ''}
        </div>
    `).join('');

    container.innerHTML = branchesHTML;
}

// Open add branch modal
function openAddBranchModal() {
    const modal = document.getElementById('branchModal');
    const form = document.getElementById('branchForm');
    const title = document.getElementById('branchModalTitle');
    
    title.textContent = 'Add Branch';
    form.reset();
    form.removeAttribute('data-branch-id');
    
    modal.classList.add('show');
}

// Edit branch
async function editBranch(branchId) {
    try {
        const branch = await apiCall(`/api/branches/${branchId}`);
        
        // Populate form
        document.getElementById('branchName').value = branch.name || '';
        document.getElementById('branchAddress').value = branch.address || '';
        document.getElementById('branchPhone').value = branch.phone || '';
        document.getElementById('branchEmail').value = branch.email || '';
        document.getElementById('branchLatitude').value = branch.location?.lat || '';
        document.getElementById('branchLongitude').value = branch.location?.lng || '';
        document.getElementById('branchHours').value = branch.hours || '';
        document.getElementById('branchDescription').value = branch.description || '';
        
        // Update modal
        const modal = document.getElementById('branchModal');
        const title = document.getElementById('branchModalTitle');
        const form = document.getElementById('branchForm');
        
        title.textContent = 'Edit Branch';
        form.dataset.branchId = branchId;
        modal.classList.add('show');
        
    } catch (error) {
        console.error('Error loading branch:', error);
        showError('Failed to load branch details');
    }
}

// Handle branch form submission
async function handleBranchSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const branchData = {
        name: formData.get('name'),
        address: formData.get('address'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        location: {
            lat: parseFloat(formData.get('latitude')),
            lng: parseFloat(formData.get('longitude'))
        },
        hours: formData.get('hours'),
        description: formData.get('description')
    };

    try {
        const branchId = e.target.dataset.branchId;
        
        if (branchId) {
            // Update existing branch
            await apiCall(`/api/branches/${branchId}`, {
                method: 'PUT',
                body: JSON.stringify(branchData)
            });
            showSuccess('Branch updated successfully');
        } else {
            // Create new branch
            await apiCall('/api/branches', {
                method: 'POST',
                body: JSON.stringify(branchData)
            });
            showSuccess('Branch created successfully');
        }
        
        closeModal();
        loadBranches();
        
    } catch (error) {
        console.error('Error saving branch:', error);
        showError('Failed to save branch');
    }
}

// Delete branch
async function deleteBranch(branchId) {
    if (!confirm('Are you sure you want to delete this branch?')) return;
    
    try {
        await apiCall(`/api/branches/${branchId}`, {
            method: 'DELETE'
        });
        
        showSuccess('Branch deleted successfully');
        loadBranches();
        
    } catch (error) {
        console.error('Error deleting branch:', error);
        showError('Failed to delete branch');
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('branchModal');
    modal.classList.remove('show');
}

// Utility functions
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
window.editBranch = editBranch;
window.deleteBranch = deleteBranch;

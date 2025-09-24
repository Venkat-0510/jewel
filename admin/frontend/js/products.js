// Admin Products JavaScript

let currentPage = 1;
let currentFilters = {};
let allProducts = [];

// Initialize products page
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    setupEventListeners();
    setupModal();
});

// Setup event listeners
function setupEventListeners() {
    // Search input
    document.getElementById('searchInput').addEventListener('input', debounce(() => {
        currentPage = 1;
        applyFilters();
    }, 500));

    // Filter selects
    ['categoryFilter', 'metalFilter'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            currentPage = 1;
            applyFilters();
        });
    });

    // Filter buttons
    document.getElementById('applyFiltersBtn').addEventListener('click', applyFilters);
    document.getElementById('clearFiltersBtn').addEventListener('click', clearFilters);

    // Add product button
    document.getElementById('addProductBtn').addEventListener('click', openAddProductModal);
}

// Setup modal functionality
function setupModal() {
    const modal = document.getElementById('productModal');
    const closeBtn = document.querySelector('.modal-close');
    const cancelBtn = document.getElementById('cancelBtn');
    const form = document.getElementById('productForm');

    // Close modal
    [closeBtn, cancelBtn].forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Form submission
    form.addEventListener('submit', handleProductSubmit);

    // Image upload
    document.getElementById('uploadImagesBtn').addEventListener('click', () => {
        document.getElementById('imageUpload').click();
    });

    document.getElementById('imageUpload').addEventListener('change', handleImageUpload);
}

// Load products
async function loadProducts() {
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: 10,
            ...currentFilters
        });

        const data = await apiCall(`/api/products?${params}`);
        allProducts = data.items || [];
        
        displayProducts(data);
        updatePagination(data);
        
    } catch (error) {
        console.error('Error loading products:', error);
        showError('Failed to load products');
    }
}

// Display products in table
function displayProducts(data) {
    const tbody = document.getElementById('productsTableBody');
    
    if (data.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No products found</td></tr>';
        return;
    }

    const productsHTML = data.items.map(product => `
        <tr>
            <td>
                <img src="${product.images[0]?.url || 'https://via.placeholder.com/50x50?text=No+Image'}" 
                     alt="${product.name}" 
                     style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
            </td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${product.metalType}</td>
            <td>₹${product.price?.toLocaleString() || 'N/A'}</td>
            <td>
                <span class="status-badge status-${product.status || 'active'}">
                    ${product.status || 'Active'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline" onclick="editProduct('${product._id}')">
                    Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product._id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');

    tbody.innerHTML = productsHTML;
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
        category: document.getElementById('categoryFilter').value,
        metalType: document.getElementById('metalFilter').value
    };

    // Remove empty values
    Object.keys(currentFilters).forEach(key => {
        if (!currentFilters[key]) delete currentFilters[key];
    });

    currentPage = 1;
    loadProducts();
}

// Clear filters
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('metalFilter').value = '';
    
    currentFilters = {};
    currentPage = 1;
    loadProducts();
}

// Change page
function changePage(page) {
    currentPage = page;
    loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Open add product modal
function openAddProductModal() {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('modalTitle');
    
    title.textContent = 'Add Product';
    form.reset();
    document.getElementById('imagePreview').innerHTML = '';
    
    modal.classList.add('show');
}

// Edit product
async function editProduct(productId) {
    try {
        // Show loading indicator
        showLoading('Loading product details...');
        
        const product = await apiCall(`/api/products/${productId}`);
        
        // Hide loading indicator
        hideLoading();
        
        if (!product) {
            throw new Error('Product data not received');
        }
        
        // Populate form
        document.getElementById('productName').value = product.name || '';
        document.getElementById('productSku').value = product.sku || '';
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productMetalType').value = product.metalType || '';
        document.getElementById('productStoneType').value = product.stoneType || 'None';
        document.getElementById('productPrice').value = product.price || '';
        document.getElementById('productPurity').value = product.purity || '';
        document.getElementById('productWeight').value = product.weight || '';
        document.getElementById('productSize').value = product.size || '';
        document.getElementById('productMakingCharges').value = product.makingCharges || '';
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productTags').value = product.tags?.join(', ') || '';
        
        // Set collections
        document.querySelectorAll('input[name="collections"]').forEach(checkbox => {
            checkbox.checked = product.collections?.includes(checkbox.value) || false;
        });
        
        // Display existing images
        displayImages(product.images || []);
        
        // Update modal
        const modal = document.getElementById('productModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('productForm');
        
        title.textContent = 'Edit Product';
        form.dataset.productId = productId;
        modal.classList.add('show');
        
    } catch (error) {
        console.error('Error loading product:', error);
        hideLoading();
        showError('Failed to load product details: ' + (error.message || 'Unknown error'));
    }
}

// Handle product form submission
async function handleProductSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const productData = {
        name: formData.get('name'),
        sku: formData.get('sku'),
        category: formData.get('category'),
        metalType: formData.get('metalType'),
        stoneType: formData.get('stoneType'),
        price: parseFloat(formData.get('price')) || 0,
        purity: formData.get('purity'),
        weight: parseFloat(formData.get('weight')) || 0,
        size: formData.get('size'),
        makingCharges: parseFloat(formData.get('makingCharges')) || 0,
        description: formData.get('description'),
        tags: formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag),
        collections: Array.from(formData.getAll('collections'))
    };

    try {
        const productId = e.target.dataset.productId;
        
        if (productId) {
            // Update existing product
            await apiCall(`/api/products/${productId}`, {
                method: 'PUT',
                body: JSON.stringify(productData)
            });
            showSuccess('Product updated successfully');
        } else {
            // Create new product
            await apiCall('/api/products', {
                method: 'POST',
                body: JSON.stringify(productData)
            });
            showSuccess('Product created successfully');
        }
        
        closeModal();
        loadProducts();
        
    } catch (error) {
        console.error('Error saving product:', error);
        showError('Failed to save product');
    }
}

// Handle image upload
function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    const preview = document.getElementById('imagePreview');
    
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageDiv = document.createElement('div');
                imageDiv.className = 'image-preview-item';
                imageDiv.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <button type="button" class="remove-image" onclick="removeImage(this)">&times;</button>
                `;
                preview.appendChild(imageDiv);
            };
            reader.readAsDataURL(file);
        }
    });
}

// Display existing images
function displayImages(images) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    
    images.forEach(image => {
        const imageDiv = document.createElement('div');
        imageDiv.className = 'image-preview-item';
        imageDiv.innerHTML = `
            <img src="${image.url}" alt="${image.alt || 'Product image'}">
            <button type="button" class="remove-image" onclick="removeImage(this)">&times;</button>
        `;
        preview.appendChild(imageDiv);
    });
}

// Remove image
function removeImage(button) {
    button.parentElement.remove();
}

// Delete product
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
        await apiCall(`/api/products/${productId}`, {
            method: 'DELETE'
        });
        
        showSuccess('Product deleted successfully');
        loadProducts();
        
    } catch (error) {
        console.error('Error deleting product:', error);
        showError('Failed to delete product');
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('show');
}

// Utility functions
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
    // Create error notification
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
    // Create success notification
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

// Show loading indicator
function showLoading(message = 'Loading...') {
    // Remove any existing loading indicator
    hideLoading();
    
    // Create loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loadingIndicator';
    loadingDiv.className = 'loading-indicator';
    loadingDiv.innerHTML = `
        <div class="loading-spinner"></div>
        <div class="loading-message">${message}</div>
    `;
    loadingDiv.style.position = 'fixed';
    loadingDiv.style.top = '0';
    loadingDiv.style.left = '0';
    loadingDiv.style.width = '100%';
    loadingDiv.style.height = '100%';
    loadingDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    loadingDiv.style.display = 'flex';
    loadingDiv.style.flexDirection = 'column';
    loadingDiv.style.alignItems = 'center';
    loadingDiv.style.justifyContent = 'center';
    loadingDiv.style.zIndex = '10000';
    
    document.body.appendChild(loadingDiv);
}

// Hide loading indicator
function hideLoading() {
    const loadingDiv = document.getElementById('loadingIndicator');
    if (loadingDiv && loadingDiv.parentNode) {
        loadingDiv.parentNode.removeChild(loadingDiv);
    }
}

// Export functions
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.changePage = changePage;
window.removeImage = removeImage;
window.showLoading = showLoading;
window.hideLoading = hideLoading;

const API_BASE = location.origin;

let currentPage = 1;
let currentFilters = {};
let allProducts = [];
let sessionId = localStorage.getItem('sessionId') || generateSessionId();
let wishlist = [];

// Generate unique session ID
function generateSessionId() {
  const id = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  localStorage.setItem('sessionId', id);
  return id;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  // Check for collection filter from URL
  const urlParams = new URLSearchParams(window.location.search);
  const collection = urlParams.get('collection');
  if (collection) {
    document.getElementById('collectionFilter').value = collection;
  }
  
  loadWishlist();
  loadProducts();
  setupEventListeners();
});

function setupEventListeners() {
  // Search input with debounce
  let searchTimeout;
  document.getElementById('searchInput').addEventListener('input', function() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      currentPage = 1;
      applyFilters();
    }, 500);
  });

  // Filter change events
  ['categoryFilter', 'metalFilter', 'stoneFilter', 'collectionFilter', 'sortSelect'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      currentPage = 1;
      applyFilters();
    });
  });

  // Price range inputs
  ['minPrice', 'maxPrice'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      currentPage = 1;
      applyFilters();
    });
  });
}

async function loadProducts() {
  try {
    const params = new URLSearchParams({
      page: currentPage,
      limit: 12,
      ...currentFilters
    });

    const response = await fetch(`${API_BASE}/api/products?${params}`);
    if (!response.ok) throw new Error('Failed to load products');
    
    const data = await response.json();
    allProducts = data.items;
    
    displayProducts(data);
    updatePagination(data);
  } catch (error) {
    console.error('Error loading products:', error);
    document.getElementById('productsContainer').innerHTML = 
      '<div class="no-products">Unable to load products. Please try again later.</div>';
  }
}

function displayProducts(data) {
  const container = document.getElementById('productsContainer');
  const resultsCount = document.getElementById('resultsCount');
  
  if (data.items.length === 0) {
    container.innerHTML = '<div class="no-products">No products found matching your criteria.</div>';
    resultsCount.textContent = 'No products found';
    return;
  }

  resultsCount.textContent = `Showing ${data.items.length} of ${data.total} products`;

  const productsHTML = data.items.map(product => `
    <div class="product-card" onclick="viewProduct('${product._id}')">
      <img src="${product.images[0]?.url || 'https://via.placeholder.com/280x220?text=No+Image'}" 
           alt="${product.name}" class="product-image" />
      <div class="product-info">
        <div class="product-name">${product.name}</div>
        <div class="product-category">${product.category}</div>
        <div class="product-price">₹${product.price?.toLocaleString() || 'Price on request'}</div>
        <div class="product-tags">
          ${product.metalType ? `<span class="tag">${product.metalType}</span>` : ''}
          ${product.stoneType && product.stoneType !== 'None' ? `<span class="tag">${product.stoneType}</span>` : ''}
          ${product.collections?.map(c => `<span class="tag">${c}</span>`).join('') || ''}
        </div>
        <div class="product-actions">
          <button class="btn btn-small" onclick="event.stopPropagation(); viewProduct('${product._id}')">
            View Details
          </button>
          <button class="wishlist-btn ${wishlist.includes(product._id) ? 'active' : ''}" 
                  onclick="event.stopPropagation(); toggleWishlist('${product._id}')">
            ${wishlist.includes(product._id) ? '❤️' : '🤍'}
          </button>
        </div>
      </div>
    </div>
  `).join('');

  container.innerHTML = `<div class="product-grid">${productsHTML}</div>`;
}

function updatePagination(data) {
  const container = document.getElementById('paginationContainer');
  const totalPages = data.pages;
  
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

function changePage(page) {
  currentPage = page;
  loadProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyFilters() {
  currentFilters = {
    q: document.getElementById('searchInput').value,
    category: document.getElementById('categoryFilter').value,
    metalType: document.getElementById('metalFilter').value,
    stoneType: document.getElementById('stoneFilter').value,
    collection: document.getElementById('collectionFilter').value,
    minPrice: document.getElementById('minPrice').value,
    maxPrice: document.getElementById('maxPrice').value,
    sort: document.getElementById('sortSelect').value
  };

  // Remove empty values
  Object.keys(currentFilters).forEach(key => {
    if (!currentFilters[key]) delete currentFilters[key];
  });

  currentPage = 1;
  loadProducts();
}

function clearFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('categoryFilter').value = '';
  document.getElementById('metalFilter').value = '';
  document.getElementById('stoneFilter').value = '';
  document.getElementById('collectionFilter').value = '';
  document.getElementById('minPrice').value = '';
  document.getElementById('maxPrice').value = '';
  document.getElementById('sortSelect').value = 'newest';
  
  currentFilters = {};
  currentPage = 1;
  loadProducts();
}

function viewProduct(productId) {
  window.location.href = `./product.html?id=${productId}`;
}

async function toggleWishlist(productId) {
  try {
    const isInWishlist = wishlist.some(item => item.productId === productId);
    
    if (isInWishlist) {
      // Remove from wishlist
      const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}/remove/${productId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to remove from wishlist');
      
      const data = await response.json();
      wishlist = data.wishlist.products || [];
    } else {
      // Add to wishlist
      const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ productId })
      });
      
      if (!response.ok) throw new Error('Failed to add to wishlist');
      
      const data = await response.json();
      wishlist = data.wishlist.products || [];
    }
    
    // Update the button appearance
    const button = event.target;
    const isNowInWishlist = wishlist.some(item => item.productId === productId);
    if (isNowInWishlist) {
      button.classList.add('active');
      button.textContent = '❤️';
    } else {
      button.classList.remove('active');
      button.textContent = '🤍';
    }
    
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    alert('Failed to update wishlist. Please try again.');
  }
}

// Load wishlist from server
async function loadWishlist() {
  try {
    const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}`);
    if (response.ok) {
      const data = await response.json();
      wishlist = data.products || [];
    }
  } catch (error) {
    console.error('Error loading wishlist:', error);
  }
}

// Export functions for global access
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
window.viewProduct = viewProduct;
window.toggleWishlist = toggleWishlist;
window.changePage = changePage;

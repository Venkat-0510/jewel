const API_BASE = location.origin;

let sessionId = localStorage.getItem('sessionId') || generateSessionId();
let wishlist = [];
let wishlistProducts = [];
let allProducts = [];

// Generate unique session ID
function generateSessionId() {
  const id = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  localStorage.setItem('sessionId', id);
  return id;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  loadWishlistProducts();
});

async function loadWishlistProducts() {
  try {
    // Load wishlist from server
    const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}`);
    if (!response.ok) throw new Error('Failed to load wishlist');
    
    const data = await response.json();
    wishlist = data.products || [];
    
    if (wishlist.length === 0) {
      displayEmptyWishlist();
      return;
    }

    // Extract product IDs and load product details
    const productIds = wishlist.map(item => item.productId._id || item.productId);
    wishlistProducts = wishlist.map(item => ({
      ...item.productId,
      addedAt: item.addedAt
    }));
    
    displayWishlist();
    updateStats();
  } catch (error) {
    console.error('Error loading wishlist products:', error);
    document.getElementById('wishlistContainer').innerHTML = 
      '<div class="empty-wishlist"><h2>Error</h2><p>Unable to load your wishlist. Please try again later.</p></div>';
  }
}

function displayWishlist() {
  const container = document.getElementById('wishlistContainer');
  const countElement = document.getElementById('wishlistCount');
  
  if (wishlistProducts.length === 0) {
    displayEmptyWishlist();
    return;
  }

  countElement.textContent = `${wishlistProducts.length} item${wishlistProducts.length === 1 ? '' : 's'} in wishlist`;

  const productsHTML = wishlistProducts.map(product => `
    <div class="wishlist-item">
      <button class="remove-btn" onclick="removeFromWishlist('${product._id}')" title="Remove from wishlist">
        ×
      </button>
      <img src="${product.images[0]?.url || 'https://via.placeholder.com/300x220?text=No+Image'}" 
           alt="${product.name}" 
           onclick="viewProduct('${product._id}')" />
      <div class="wishlist-item-info">
        <div class="wishlist-item-name" onclick="viewProduct('${product._id}')">${product.name}</div>
        <div class="wishlist-item-category">${product.category}</div>
        <div class="wishlist-item-price">₹${product.price?.toLocaleString() || 'Price on request'}</div>
        <div class="wishlist-item-tags">
          ${product.metalType ? `<span class="tag">${product.metalType}</span>` : ''}
          ${product.stoneType && product.stoneType !== 'None' ? `<span class="tag">${product.stoneType}</span>` : ''}
          ${product.collections?.map(c => `<span class="tag">${c}</span>`).join('') || ''}
        </div>
        <div class="wishlist-item-actions">
          <button class="btn btn-small" onclick="viewProduct('${product._id}')">
            View Details
          </button>
          <button class="btn btn-small btn-outline" onclick="bookVisit('${product._id}')">
            Book Visit
          </button>
        </div>
      </div>
    </div>
  `).join('');

  container.innerHTML = `<div class="wishlist-grid">${productsHTML}</div>`;
}

function displayEmptyWishlist() {
  const container = document.getElementById('wishlistContainer');
  const countElement = document.getElementById('wishlistCount');
  const statsElement = document.getElementById('wishlistStats');
  
  countElement.textContent = 'Your wishlist is empty';
  statsElement.style.display = 'none';
  
  container.innerHTML = `
    <div class="empty-wishlist">
      <h2>Your Wishlist is Empty</h2>
      <p>Start exploring our jewelry collection and save your favorite pieces to your wishlist.</p>
      <a href="./catalog.html" class="btn">Browse Catalog</a>
    </div>
  `;
}

function updateStats() {
  if (wishlistProducts.length === 0) return;

  const statsElement = document.getElementById('wishlistStats');
  const totalItems = wishlistProducts.length;
  const totalValue = wishlistProducts.reduce((sum, product) => sum + (product.price || 0), 0);
  const categories = new Set(wishlistProducts.map(product => product.category)).size;

  document.getElementById('totalItems').textContent = totalItems;
  document.getElementById('totalValue').textContent = `₹${totalValue.toLocaleString()}`;
  document.getElementById('categories').textContent = categories;
  
  statsElement.style.display = 'grid';
}

async function removeFromWishlist(productId) {
  if (!confirm('Remove this item from your wishlist?')) return;

  try {
    const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}/remove/${productId}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('Failed to remove from wishlist');
    
    const data = await response.json();
    wishlist = data.wishlist.products || [];
    wishlistProducts = wishlist.map(item => ({
      ...item.productId,
      addedAt: item.addedAt
    }));
    
    displayWishlist();
    updateStats();
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    alert('Failed to remove item from wishlist. Please try again.');
  }
}

async function clearWishlist() {
  if (wishlist.length === 0) return;
  
  if (!confirm('Are you sure you want to clear your entire wishlist? This action cannot be undone.')) return;

  try {
    const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}/clear`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('Failed to clear wishlist');
    
    wishlist = [];
    wishlistProducts = [];
    
    displayEmptyWishlist();
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    alert('Failed to clear wishlist. Please try again.');
  }
}

function sortWishlist() {
  const sortBy = document.getElementById('sortSelect').value;
  
  switch (sortBy) {
    case 'newest':
      wishlistProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'oldest':
      wishlistProducts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    case 'price-low':
      wishlistProducts.sort((a, b) => (a.price || 0) - (b.price || 0));
      break;
    case 'price-high':
      wishlistProducts.sort((a, b) => (b.price || 0) - (a.price || 0));
      break;
    case 'name':
      wishlistProducts.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }
  
  displayWishlist();
}

function viewProduct(productId) {
  window.location.href = `./product.html?id=${productId}`;
}

function bookVisit(productId) {
  window.location.href = `./booking.html?product=${productId}`;
}

// Export functions for global access
window.removeFromWishlist = removeFromWishlist;
window.clearWishlist = clearWishlist;
window.sortWishlist = sortWishlist;
window.viewProduct = viewProduct;
window.bookVisit = bookVisit;

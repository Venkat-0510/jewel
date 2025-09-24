const API_BASE = location.origin;

let currentProduct = null;
let sessionId = localStorage.getItem('sessionId') || generateSessionId();
let wishlist = [];
let branches = [];

// Generate unique session ID
function generateSessionId() {
  const id = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  localStorage.setItem('sessionId', id);
  return id;
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  if (!productId) {
    showError('Product ID not found');
    return;
  }
  
  loadWishlist();
  loadProduct(productId);
  loadBranches();
  loadReviews(productId);
});

async function loadProduct(productId) {
  try {
    const response = await fetch(`${API_BASE}/api/products/${productId}`);
    if (!response.ok) {
      if (response.status === 404) {
        showError('Product not found');
      } else {
        throw new Error('Failed to load product');
      }
      return;
    }
    
    currentProduct = await response.json();
    displayProduct();
  } catch (error) {
    console.error('Error loading product:', error);
    showError('Unable to load product details. Please try again later.');
  }
}

async function loadBranches() {
  try {
    const response = await fetch(`${API_BASE}/api/branches`);
    if (response.ok) {
      branches = await response.json();
    }
  } catch (error) {
    console.error('Error loading branches:', error);
  }
}

function displayProduct() {
  if (!currentProduct) return;

  const container = document.getElementById('productContainer');
  const isInWishlist = wishlist.includes(currentProduct._id);

  const imagesHTML = currentProduct.images.length > 0 
    ? currentProduct.images.map((img, index) => `
        <img src="${img.url}" alt="${img.alt || currentProduct.name}" 
             class="gallery-thumb ${index === 0 ? 'active' : ''}" 
             onclick="changeMainImage('${img.url}', this)" />
      `).join('')
    : '<img src="https://via.placeholder.com/80x80?text=No+Image" class="gallery-thumb active" />';

  const mainImage = currentProduct.images[0]?.url || 'https://via.placeholder.com/400x400?text=No+Image';

  const specsHTML = `
    <div class="spec-row">
      <span class="spec-label">Category</span>
      <span class="spec-value">${currentProduct.category}</span>
    </div>
    <div class="spec-row">
      <span class="spec-label">Metal Type</span>
      <span class="spec-value">${currentProduct.metalType}</span>
    </div>
    <div class="spec-row">
      <span class="spec-label">Stone Type</span>
      <span class="spec-value">${currentProduct.stoneType}</span>
    </div>
    ${currentProduct.purity ? `
    <div class="spec-row">
      <span class="spec-label">Purity</span>
      <span class="spec-value">${currentProduct.purity}</span>
    </div>
    ` : ''}
    ${currentProduct.weight ? `
    <div class="spec-row">
      <span class="spec-label">Weight</span>
      <span class="spec-value">${currentProduct.weight}g</span>
    </div>
    ` : ''}
    ${currentProduct.size ? `
    <div class="spec-row">
      <span class="spec-label">Size</span>
      <span class="spec-value">${currentProduct.size}</span>
    </div>
    ` : ''}
    ${currentProduct.makingCharges ? `
    <div class="spec-row">
      <span class="spec-label">Making Charges</span>
      <span class="spec-value">₹${currentProduct.makingCharges}</span>
    </div>
    ` : ''}
  `;

  const collectionsHTML = currentProduct.collections?.map(c => `<span class="tag">${c}</span>`).join('') || '';
  const tagsHTML = currentProduct.tags?.map(t => `<span class="tag">${t}</span>`).join('') || '';

  container.innerHTML = `
    <div class="product-header">
      <div class="product-images">
        <img src="${mainImage}" alt="${currentProduct.name}" class="main-image" id="mainImage" />
        <div class="image-gallery">
          ${imagesHTML}
        </div>
      </div>
      
      <div class="product-info">
        <h1 class="product-title">${currentProduct.name}</h1>
        <div class="product-category">${currentProduct.category}</div>
        <div class="product-price">₹${currentProduct.price?.toLocaleString() || 'Price on request'}</div>
        
        <div class="product-tags">
          ${collectionsHTML}
          ${tagsHTML}
        </div>
        
        ${currentProduct.description ? `
        <div class="product-description">
          ${currentProduct.description}
        </div>
        ` : ''}
        
        <div class="product-specs">
          <h3 style="margin: 0 0 16px; color: var(--text);">Specifications</h3>
          ${specsHTML}
        </div>
        
        <div class="product-actions">
          <button class="btn btn-large" onclick="openBookingModal()">
            Book Store Visit
          </button>
          <button class="wishlist-btn ${isInWishlist ? 'active' : ''}" 
                  onclick="toggleWishlist()">
            ${isInWishlist ? '❤️ Remove from Wishlist' : '🤍 Add to Wishlist'}
          </button>
        </div>
      </div>
    </div>
    
    <div class="booking-section">
      <h2>Book a Store Visit</h2>
      <p class="muted">Visit our showroom to see this piece in person and get expert advice from our jewelry specialists.</p>
      
      <form class="booking-form" onsubmit="submitBooking(event)">
        <input type="text" name="name" placeholder="Your Name" required />
        <input type="tel" name="phone" placeholder="Phone Number" required />
        <input type="email" name="email" placeholder="Email (Optional)" />
        <input type="datetime-local" name="preferredDateTime" required />
        <select name="store" required>
          <option value="">Select Store</option>
          ${branches.map(branch => `
            <option value="${branch._id}">${branch.name} - ${branch.address}</option>
          `).join('')}
        </select>
        <textarea name="message" placeholder="Any specific requirements or questions about this piece?"></textarea>
        <button type="submit" class="btn btn-large">Book Visit</button>
      </form>
    </div>
  `;

  // Update page title
  document.title = `${currentProduct.name} - JEWEL Showroom`;
}

function changeMainImage(imageUrl, thumbElement) {
  document.getElementById('mainImage').src = imageUrl;
  
  // Update active thumbnail
  document.querySelectorAll('.gallery-thumb').forEach(thumb => {
    thumb.classList.remove('active');
  });
  thumbElement.classList.add('active');
}

async function toggleWishlist() {
  if (!currentProduct) return;

  try {
    const isInWishlist = wishlist.some(item => item.productId === currentProduct._id);
    
    if (isInWishlist) {
      // Remove from wishlist
      const response = await fetch(`${API_BASE}/api/wishlist/${sessionId}/remove/${currentProduct._id}`, {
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
        body: JSON.stringify({ productId: currentProduct._id })
      });
      
      if (!response.ok) throw new Error('Failed to add to wishlist');
      
      const data = await response.json();
      wishlist = data.wishlist.products || [];
    }
    
    // Update button appearance
    const button = document.querySelector('.wishlist-btn');
    const isNowInWishlist = wishlist.some(item => item.productId === currentProduct._id);
    if (isNowInWishlist) {
      button.classList.add('active');
      button.innerHTML = '❤️ Remove from Wishlist';
    } else {
      button.classList.remove('active');
      button.innerHTML = '🤍 Add to Wishlist';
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

async function submitBooking(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const bookingData = {
    name: formData.get('name'),
    phone: formData.get('phone'),
    email: formData.get('email') || null,
    preferredDateTime: formData.get('preferredDateTime'),
    store: formData.get('store'),
    message: formData.get('message') || null,
    product: currentProduct._id
  };

  try {
    const response = await fetch(`${API_BASE}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      throw new Error('Failed to submit booking');
    }

    const result = await response.json();
    
    // Show success message
    alert('Booking submitted successfully! We will contact you soon to confirm your visit.');
    
    // Reset form
    event.target.reset();
    
  } catch (error) {
    console.error('Error submitting booking:', error);
    alert('Failed to submit booking. Please try again later.');
  }
}

function showError(message) {
  document.getElementById('productContainer').innerHTML = `
    <div class="error">
      <h2>Error</h2>
      <p>${message}</p>
      <a href="./catalog.html" class="btn">Back to Catalog</a>
    </div>
  `;
}

// Load reviews for product
async function loadReviews(productId) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/product/${productId}?limit=5`);
    if (!response.ok) throw new Error('Failed to load reviews');
    
    const data = await response.json();
    displayReviews(data);
  } catch (error) {
    console.error('Error loading reviews:', error);
  }
}

// Display reviews
function displayReviews(data) {
  const container = document.getElementById('productContainer');
  
  // Add reviews section to the product container
  const reviewsHTML = `
    <div class="reviews-section">
      <h3>Customer Reviews</h3>
      <div class="rating-summary">
        <div class="rating-display">
          <div class="stars">
            ${generateStars(data.statistics.averageRating)}
          </div>
          <div class="rating-info">
            <span class="average-rating">${data.statistics.averageRating.toFixed(1)}</span>
            <span class="total-reviews">(${data.statistics.totalReviews} reviews)</span>
          </div>
        </div>
        <div class="rating-distribution">
          ${generateRatingDistribution(data.statistics.ratingDistribution)}
        </div>
      </div>
      
      <div class="reviews-list">
        ${data.reviews.map(review => `
          <div class="review-item">
            <div class="review-header">
              <div class="review-rating">${generateStars(review.rating)}</div>
              <div class="review-meta">
                <span class="reviewer-name">${review.customerName}</span>
                <span class="review-date">${review.formattedDate}</span>
              </div>
            </div>
            <h4 class="review-title">${review.title}</h4>
            <p class="review-comment">${review.comment}</p>
            <div class="review-actions">
              <button class="btn-helpful" onclick="voteHelpful('${review._id}')">
                👍 Helpful (${review.helpfulVotes || 0})
              </button>
            </div>
          </div>
        `).join('')}
      </div>
      
      ${data.pagination.total > 5 ? `
        <div class="reviews-pagination">
          <button class="btn btn-outline" onclick="loadMoreReviews()">
            Load More Reviews (${data.pagination.total - 5} remaining)
          </button>
        </div>
      ` : ''}
      
      <button class="btn btn-outline" onclick="openReviewModal()">Write a Review</button>
    </div>
  `;
  
  // Append reviews to the product container
  container.insertAdjacentHTML('beforeend', reviewsHTML);
}

// Generate star rating HTML
function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  
  let stars = '';
  for (let i = 0; i < fullStars; i++) {
    stars += '★';
  }
  if (hasHalfStar) {
    stars += '☆';
  }
  for (let i = 0; i < emptyStars; i++) {
    stars += '☆';
  }
  
  return `<span class="stars">${stars}</span>`;
}

// Generate rating distribution HTML
function generateRatingDistribution(distribution) {
  const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);
  if (total === 0) return '<p>No reviews yet</p>';
  
  return Object.entries(distribution)
    .sort((a, b) => parseInt(b[0]) - parseInt(a[0]))
    .map(([rating, count]) => {
      const percentage = (count / total) * 100;
      return `
        <div class="rating-bar">
          <span class="rating-label">${rating}★</span>
          <div class="rating-progress">
            <div class="rating-fill" style="width: ${percentage}%"></div>
          </div>
          <span class="rating-count">${count}</span>
        </div>
      `;
    }).join('');
}

// Open review modal
function openReviewModal() {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>Write a Review</h3>
        <button class="modal-close" onclick="closeReviewModal()">&times;</button>
      </div>
      <form id="reviewForm" class="modal-body">
        <div class="form-group">
          <label>Rating *</label>
          <div class="rating-input">
            <input type="radio" name="rating" value="5" id="star5">
            <label for="star5">★</label>
            <input type="radio" name="rating" value="4" id="star4">
            <label for="star4">★</label>
            <input type="radio" name="rating" value="3" id="star3">
            <label for="star3">★</label>
            <input type="radio" name="rating" value="2" id="star2">
            <label for="star2">★</label>
            <input type="radio" name="rating" value="1" id="star1">
            <label for="star1">★</label>
          </div>
        </div>
        <div class="form-group">
          <label for="reviewTitle">Review Title *</label>
          <input type="text" id="reviewTitle" name="title" required maxlength="200">
        </div>
        <div class="form-group">
          <label for="reviewComment">Your Review *</label>
          <textarea id="reviewComment" name="comment" rows="4" required maxlength="1000"></textarea>
        </div>
        <div class="form-group">
          <label for="reviewerName">Your Name *</label>
          <input type="text" id="reviewerName" name="customerName" required maxlength="100">
        </div>
        <div class="form-group">
          <label for="reviewerEmail">Your Email *</label>
          <input type="email" id="reviewerEmail" name="customerEmail" required maxlength="255">
        </div>
        <div class="form-group">
          <label for="reviewerPhone">Your Phone *</label>
          <input type="tel" id="reviewerPhone" name="customerPhone" required maxlength="20">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" onclick="closeReviewModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Submit Review</button>
        </div>
      </form>
    </div>
  `;
  
  document.body.appendChild(modal);
  modal.classList.add('show');
  
  // Handle form submission
  document.getElementById('reviewForm').addEventListener('submit', submitReview);
}

// Close review modal
function closeReviewModal() {
  const modal = document.querySelector('.modal');
  if (modal) {
    modal.remove();
  }
}

// Submit review
async function submitReview(event) {
  event.preventDefault();
  
  const formData = new FormData(event.target);
  const reviewData = {
    productId: currentProduct._id,
    customerName: formData.get('customerName'),
    customerEmail: formData.get('customerEmail'),
    customerPhone: formData.get('customerPhone'),
    rating: parseInt(formData.get('rating')),
    title: formData.get('title'),
    comment: formData.get('comment'),
    sessionId: sessionId
  };
  
  try {
    const response = await fetch(`${API_BASE}/api/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reviewData)
    });
    
    if (!response.ok) throw new Error('Failed to submit review');
    
    alert('Review submitted successfully! Thank you for your feedback.');
    closeReviewModal();
    loadReviews(currentProduct._id); // Reload reviews
    
  } catch (error) {
    console.error('Error submitting review:', error);
    alert('Failed to submit review. Please try again.');
  }
}

// Vote helpful for a review
async function voteHelpful(reviewId) {
  try {
    const response = await fetch(`${API_BASE}/api/reviews/${reviewId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sessionId })
    });
    
    if (!response.ok) throw new Error('Failed to vote');
    
    // Reload reviews to show updated vote count
    loadReviews(currentProduct._id);
    
  } catch (error) {
    console.error('Error voting helpful:', error);
    alert('Failed to record vote. Please try again.');
  }
}

// Load more reviews
async function loadMoreReviews() {
  // This would load additional reviews with pagination
  // For now, just reload all reviews
  loadReviews(currentProduct._id);
}

// Export functions for global access
window.changeMainImage = changeMainImage;
window.toggleWishlist = toggleWishlist;
window.submitBooking = submitBooking;
window.openReviewModal = openReviewModal;
window.closeReviewModal = closeReviewModal;
window.voteHelpful = voteHelpful;

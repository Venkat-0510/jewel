// Notification System for Customer Frontend

class NotificationManager {
  constructor() {
    this.notifications = [];
    this.container = null;
    this.init();
  }

  init() {
    // Create notification container
    this.container = document.createElement('div');
    this.container.id = 'notification-container';
    this.container.className = 'notification-container';
    document.body.appendChild(this.container);

    // Add CSS styles
    this.addStyles();

    // Load notifications from localStorage
    this.loadNotifications();
  }

  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .notification-container {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        max-width: 400px;
        pointer-events: none;
      }

      .notification {
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        margin-bottom: 12px;
        padding: 16px;
        border-left: 4px solid #007bff;
        pointer-events: auto;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        position: relative;
        max-width: 100%;
      }

      .notification.show {
        transform: translateX(0);
      }

      .notification.success {
        border-left-color: #28a745;
      }

      .notification.warning {
        border-left-color: #ffc107;
      }

      .notification.error {
        border-left-color: #dc3545;
      }

      .notification.info {
        border-left-color: #17a2b8;
      }

      .notification-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 8px;
      }

      .notification-title {
        font-weight: 600;
        color: #333;
        margin: 0;
        font-size: 14px;
      }

      .notification-close {
        background: none;
        border: none;
        font-size: 18px;
        color: #999;
        cursor: pointer;
        padding: 0;
        margin-left: 8px;
        line-height: 1;
      }

      .notification-close:hover {
        color: #333;
      }

      .notification-message {
        color: #666;
        font-size: 13px;
        line-height: 1.4;
        margin: 0;
      }

      .notification-actions {
        margin-top: 12px;
        display: flex;
        gap: 8px;
      }

      .notification-btn {
        padding: 6px 12px;
        border: none;
        border-radius: 4px;
        font-size: 12px;
        cursor: pointer;
        text-decoration: none;
        display: inline-block;
        text-align: center;
      }

      .notification-btn-primary {
        background: #007bff;
        color: white;
      }

      .notification-btn-secondary {
        background: #6c757d;
        color: white;
      }

      .notification-btn-outline {
        background: transparent;
        color: #007bff;
        border: 1px solid #007bff;
      }

      .notification-progress {
        position: absolute;
        bottom: 0;
        left: 0;
        height: 3px;
        background: rgba(0, 123, 255, 0.3);
        border-radius: 0 0 8px 8px;
        transition: width linear;
      }

      @media (max-width: 480px) {
        .notification-container {
          top: 10px;
          right: 10px;
          left: 10px;
          max-width: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  show(message, type = 'info', options = {}) {
    const notification = {
      id: Date.now() + Math.random(),
      message,
      type,
      title: options.title || this.getDefaultTitle(type),
      duration: options.duration || 5000,
      actions: options.actions || [],
      persistent: options.persistent || false,
      timestamp: new Date()
    };

    this.notifications.push(notification);
    this.renderNotification(notification);
    this.saveNotifications();

    // Auto-remove after duration (unless persistent)
    if (!notification.persistent && notification.duration > 0) {
      setTimeout(() => {
        this.remove(notification.id);
      }, notification.duration);
    }

    return notification.id;
  }

  success(message, options = {}) {
    return this.show(message, 'success', options);
  }

  error(message, options = {}) {
    return this.show(message, 'error', options);
  }

  warning(message, options = {}) {
    return this.show(message, 'warning', options);
  }

  info(message, options = {}) {
    return this.show(message, 'info', options);
  }

  getDefaultTitle(type) {
    const titles = {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Information'
    };
    return titles[type] || 'Notification';
  }

  renderNotification(notification) {
    const element = document.createElement('div');
    element.className = `notification ${notification.type}`;
    element.dataset.id = notification.id;

    const actionsHTML = notification.actions.map(action => 
      `<a href="${action.href || '#'}" class="notification-btn notification-btn-${action.type || 'primary'}" onclick="${action.onclick || 'return false;'}">${action.text}</a>`
    ).join('');

    element.innerHTML = `
      <div class="notification-header">
        <h4 class="notification-title">${notification.title}</h4>
        <button class="notification-close" onclick="notificationManager.remove('${notification.id}')">&times;</button>
      </div>
      <p class="notification-message">${notification.message}</p>
      ${actionsHTML ? `<div class="notification-actions">${actionsHTML}</div>` : ''}
      ${!notification.persistent && notification.duration > 0 ? '<div class="notification-progress"></div>' : ''}
    `;

    this.container.appendChild(element);

    // Trigger animation
    setTimeout(() => {
      element.classList.add('show');
    }, 10);

    // Start progress bar
    if (!notification.persistent && notification.duration > 0) {
      const progressBar = element.querySelector('.notification-progress');
      if (progressBar) {
        progressBar.style.width = '100%';
        progressBar.style.transitionDuration = `${notification.duration}ms`;
      }
    }
  }

  remove(id) {
    const element = this.container.querySelector(`[data-id="${id}"]`);
    if (element) {
      element.classList.remove('show');
      setTimeout(() => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      }, 300);
    }

    // Remove from array
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.saveNotifications();
  }

  clear() {
    this.notifications.forEach(notification => {
      this.remove(notification.id);
    });
  }

  saveNotifications() {
    // Only save persistent notifications
    const persistentNotifications = this.notifications.filter(n => n.persistent);
    localStorage.setItem('jewel_notifications', JSON.stringify(persistentNotifications));
  }

  loadNotifications() {
    try {
      const saved = localStorage.getItem('jewel_notifications');
      if (saved) {
        const notifications = JSON.parse(saved);
        notifications.forEach(notification => {
          // Check if notification is not too old (24 hours)
          const notificationTime = new Date(notification.timestamp);
          const now = new Date();
          const hoursDiff = (now - notificationTime) / (1000 * 60 * 60);
          
          if (hoursDiff < 24) {
            this.notifications.push(notification);
            this.renderNotification(notification);
          }
        });
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  }

  // Booking-specific notification methods
  showBookingConfirmation(bookingId) {
    return this.success('Your store visit has been booked successfully! We will contact you soon to confirm the details.', {
      title: 'Booking Confirmed',
      actions: [
        {
          text: 'View Details',
          type: 'primary',
          onclick: `window.location.href='./booking.html?id=${bookingId}'`
        }
      ],
      persistent: true
    });
  }

  showBookingUpdate(bookingId, status) {
    const messages = {
      confirmed: 'Your booking has been confirmed! We look forward to seeing you.',
      cancelled: 'Your booking has been cancelled. Please contact us if you have any questions.',
      completed: 'Thank you for visiting us! We hope you had a great experience.'
    };

    return this.info(messages[status] || 'Your booking status has been updated.', {
      title: 'Booking Update',
      actions: [
        {
          text: 'View Details',
          type: 'primary',
          onclick: `window.location.href='./booking.html?id=${bookingId}'`
        }
      ],
      persistent: true
    });
  }

  showWishlistUpdate(action, productName) {
    const messages = {
      added: `"${productName}" has been added to your wishlist.`,
      removed: `"${productName}" has been removed from your wishlist.`
    };

    return this.success(messages[action] || 'Your wishlist has been updated.', {
      title: 'Wishlist Updated',
      actions: [
        {
          text: 'View Wishlist',
          type: 'primary',
          href: './wishlist.html'
        }
      ]
    });
  }

  showReviewSubmitted() {
    return this.success('Thank you for your review! It will be published after moderation.', {
      title: 'Review Submitted',
      persistent: true
    });
  }

  showRateUpdate() {
    return this.info('Gold and silver rates have been updated. Check the latest prices!', {
      title: 'Rates Updated',
      actions: [
        {
          text: 'View Rates',
          type: 'primary',
          onclick: 'window.location.href="./index.html#rates"'
        }
      ]
    });
  }
}

// Create global notification manager instance
const notificationManager = new NotificationManager();

// Export for use in other scripts
window.notificationManager = notificationManager;

// Export individual methods for convenience
window.showNotification = (message, type, options) => notificationManager.show(message, type, options);
window.showSuccess = (message, options) => notificationManager.success(message, options);
window.showError = (message, options) => notificationManager.error(message, options);
window.showWarning = (message, options) => notificationManager.warning(message, options);
window.showInfo = (message, options) => notificationManager.info(message, options);

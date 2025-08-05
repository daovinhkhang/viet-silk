/**
 * Viet Silk Vogue - Main JavaScript
 * Handles navigation, search, modals, and general site functionality
 */

// Global variables
let isMenuOpen = false;
let isSearchOpen = false;

// DOM elements
const elements = {
  mobileMenuBtn: null,
  navbarMenu: null,
  searchBtn: null,
  searchOverlay: null,
  searchInput: null,
  searchClose: null,
  cartCount: null,
  newsletterForm: null
};

/**
 * Initialize the application
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeElements();
  bindEvents();
  initializeCart();
  initializeScrollEffects();  
  initializeLazyLoading();
  updateCartDisplay();
  
  // Load featured products on homepage
  if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
    loadHomepageFeaturedProducts();
  }
  
  // Netlify Identity initialization for admin
  if (window.netlifyIdentity) {
    window.netlifyIdentity.on("init", user => {
      if (!user) {
        window.netlifyIdentity.on("login", () => {
          document.location.href = "/admin/";
        });
      }
    });
  }
});

/**
 * Initialize DOM elements
 */
function initializeElements() {
  elements.mobileMenuBtn = document.getElementById('mobileMenuBtn');
  elements.navbarMenu = document.getElementById('navbarMenu');
  elements.searchBtn = document.getElementById('searchBtn');
  elements.searchOverlay = document.getElementById('searchOverlay');
  elements.searchInput = document.getElementById('searchInput');
  elements.searchClose = document.getElementById('searchClose');
  elements.cartCount = document.getElementById('cartCount');
  elements.newsletterForm = document.getElementById('newsletterForm');
}

/**
 * Bind event listeners
 */
function bindEvents() {
  // Mobile menu toggle
  if (elements.mobileMenuBtn && elements.navbarMenu) {
    elements.mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  }
  
  // Search functionality
  if (elements.searchBtn) {
    elements.searchBtn.addEventListener('click', openSearch);
  }
  
  if (elements.searchClose) {
    elements.searchClose.addEventListener('click', closeSearch);
  }
  
  if (elements.searchOverlay) {
    elements.searchOverlay.addEventListener('click', function(e) {
      if (e.target === elements.searchOverlay) {
        closeSearch();
      }
    });
  }
  
  if (elements.searchInput) {
    elements.searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
  }
  
  // Newsletter form
  if (elements.newsletterForm) {
    elements.newsletterForm.addEventListener('submit', handleNewsletterSubmission);
  }
  
  // Escape key handling
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (isSearchOpen) closeSearch();
      if (isMenuOpen) closeMobileMenu();
    }
  });
  
  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', handleSmoothScroll);
  });
  
  // FAQ accordion
  initializeFAQ();
  
  // Hero slider
  initializeHeroSlider();
}

/**
 * Mobile menu functions
 */
function toggleMobileMenu() {
  if (isMenuOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

function openMobileMenu() {
  if (elements.navbarMenu) {
    elements.navbarMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
    isMenuOpen = true;
    
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay active';
    overlay.addEventListener('click', closeMobileMenu);
    document.body.appendChild(overlay);
  }
}

function closeMobileMenu() {
  if (elements.navbarMenu) {
    elements.navbarMenu.classList.remove('active');
    document.body.style.overflow = '';
    isMenuOpen = false;
    
    // Remove overlay
    const overlay = document.querySelector('.mobile-menu-overlay');
    if (overlay) {
      overlay.remove();
    }
  }
}

/**
 * Search functions
 */
function openSearch() {
  if (elements.searchOverlay) {
    elements.searchOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    isSearchOpen = true;
    
    // Focus on search input
    setTimeout(() => {
      if (elements.searchInput) {
        elements.searchInput.focus();
      }
    }, 300);
  }
}

function closeSearch() {
  if (elements.searchOverlay) {
    elements.searchOverlay.classList.remove('active');
    document.body.style.overflow = '';
    isSearchOpen = false;
    
    // Clear search input
    if (elements.searchInput) {
      elements.searchInput.value = '';
    }
  }
}

function performSearch() {
  const query = elements.searchInput?.value?.trim();
  if (query) {
    // Redirect to products page with search query
    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
  }
}

/**
 * Cart functions
 */
function initializeCart() {
  // Initialize empty cart if none exists
  if (!localStorage.getItem('viet-silk-cart')) {
    localStorage.setItem('viet-silk-cart', JSON.stringify([]));
  }
}

function updateCartDisplay() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  if (elements.cartCount) {
    elements.cartCount.textContent = totalItems;
  }
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('viet-silk-cart') || '[]');
  } catch (error) {
    console.error('Error parsing cart data:', error);
    return [];
  }
}

function addToCart(product) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += product.quantity || 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: product.quantity || 1,
      size: product.size || '',
      color: product.color || ''
    });
  }
  
  localStorage.setItem('viet-silk-cart', JSON.stringify(cart));
  updateCartDisplay();
  
  // Show notification
  showNotification('Product added to cart!', 'success');
}

function removeFromCart(productId) {
  const cart = getCart();
  const updatedCart = cart.filter(item => item.id !== productId);
  localStorage.setItem('viet-silk-cart', JSON.stringify(updatedCart));
  updateCartDisplay();
}

function updateCartItemQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(item => item.id === productId);
  
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      localStorage.setItem('viet-silk-cart', JSON.stringify(cart));
      updateCartDisplay();
    }
  }
}

function clearCart() {
  localStorage.setItem('viet-silk-cart', JSON.stringify([]));
  updateCartDisplay();
}

/**
 * Newsletter subscription
 */
function handleNewsletterSubmission(e) {
  e.preventDefault();
  
  const emailInput = e.target.querySelector('input[type="email"]');
  const email = emailInput?.value?.trim();
  
  if (!email) {
    showNotification('Please enter a valid email address.', 'error');
    return;
  }
  
  // Show loading state
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Subscribing...';
  submitBtn.disabled = true;
  
  // Simulate API call (replace with actual newsletter service)
  setTimeout(() => {
    // Reset button
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    
    // Clear form
    emailInput.value = '';
    
    // Show success message
    showNotification('Thank you for subscribing to our newsletter!', 'success');
  }, 2000);
}

/**
 * FAQ accordion
 */
function initializeFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    
    if (question && answer) {
      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        
        // Close all other FAQ items
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
          }
        });
        
        // Toggle current item
        item.classList.toggle('active', !isOpen);
      });
    }
  });
}

/**
 * Hero slider
 */
function initializeHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  const indicators = document.querySelectorAll('.indicator');
  
  if (slides.length <= 1) return;
  
  let currentSlide = 0;
  const totalSlides = slides.length;
  
  function showSlide(index) {
    // Hide all slides
    slides.forEach(slide => slide.classList.remove('active'));
    indicators.forEach(indicator => indicator.classList.remove('active'));
    
    // Show current slide
    slides[index].classList.add('active');
    if (indicators[index]) {
      indicators[index].classList.add('active');
    }
  }
  
  function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    showSlide(currentSlide);
  }
  
  function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    showSlide(currentSlide);
  }
  
  // Event listeners
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  
  indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
      currentSlide = index;
      showSlide(currentSlide);
    });
  });
  
  // Auto-play
  setInterval(nextSlide, 6000); // Change slide every 6 seconds
}

/**
 * Scroll effects
 */
function initializeScrollEffects() {
  // Header scroll effect
  const header = document.querySelector('.header');
  let lastScrollY = window.scrollY;
  
  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    if (header) {
      if (currentScrollY > 100) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    
    lastScrollY = currentScrollY;
  });
  
  // Animate elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
      }
    });
  }, observerOptions);
  
  // Observe elements with animation classes
  document.querySelectorAll('.fade-in, .slide-up, .slide-in').forEach(el => {
    observer.observe(el);
  });
}

/**
 * Lazy loading for images
 */
function initializeLazyLoading() {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          const src = img.dataset.src;
          
          if (src) {
            img.src = src;
            img.classList.remove('lazy');
            img.classList.add('loaded');
            imageObserver.unobserve(img);
          }
        }
      });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }
}

/**
 * Smooth scrolling
 */
function handleSmoothScroll(e) {
  const href = e.target.getAttribute('href');
  
  if (href.startsWith('#')) {
    e.preventDefault();
    const targetId = href.substring(1);
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
      const targetPosition = targetElement.offsetTop - headerHeight - 20;
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  }
}

/**
 * Notification system
 */
function showNotification(message, type = 'info', duration = 4000) {
  // Remove existing notifications
  const existing = document.querySelector('.notification');
  if (existing) {
    existing.remove();
  }
  
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-message">${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;
  
  // Add styles if not already present
  if (!document.querySelector('#notification-styles')) {
    const styles = document.createElement('style');
    styles.id = 'notification-styles';
    styles.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 400px;
        border-left: 4px solid #007bff;
      }
      
      .notification.notification-success {
        border-left-color: #28a745;
      }
      
      .notification.notification-error {
        border-left-color: #dc3545;
      }
      
      .notification.notification-warning {
        border-left-color: #ffc107;
      }
      
      .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px;
      }
      
      .notification-message {
        flex: 1;
        margin-right: 12px;
        font-size: 14px;
        color: #333;
      }
      
      .notification-close {
        background: none;
        border: none;
        color: #666;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        transition: background-color 0.2s;
      }
      
      .notification-close:hover {
        background-color: #f5f5f5;
      }
      
      .notification.show {
        transform: translateX(0);
      }
    `;
    document.head.appendChild(styles);
  }
  
  // Add to page
  document.body.appendChild(notification);
  
  // Trigger animation
  setTimeout(() => notification.classList.add('show'), 100);
  
  // Auto remove
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, duration);
}

/**
 * Utility functions
 */
function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(date));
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

function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Load featured products for homepage
 */
async function loadHomepageFeaturedProducts() {
  const featuredContainer = document.getElementById('featuredProducts');
  if (!featuredContainer) return;
  
  try {
    // Show loading state
    featuredContainer.innerHTML = `
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading featured products...</p>
      </div>  
    `;
    
    // Simulate API call to load featured products
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Sample featured products data
    const featuredProducts = [
      {
        id: 'silk-scarf-lotus-classic',
        title: 'Lotus Garden Classic Silk Scarf',
        price: 189.00,
        image: 'assets/images/products/lotus-classic.jpg',
        excerpt: 'Elegant lotus pattern on premium Vietnamese silk',
        category: 'classic',
        featured: true
      },
      {
        id: 'silk-scarf-bamboo-modern',
        title: 'Bamboo Breeze Modern Silk Scarf',
        price: 225.00,
        sale_price: 199.00,
        image: 'assets/images/products/bamboo-modern.jpg',  
        excerpt: 'Contemporary bamboo design with geometric patterns',
        category: 'modern',
        featured: true
      },
      {
        id: 'silk-scarf-dragon-limited',
        title: 'Golden Dragon Limited Edition',
        price: 350.00,
        image: 'assets/images/products/dragon-limited.jpg',
        excerpt: 'Exclusive golden dragon design with hand-embroidered details',
        category: 'limited',
        featured: true
      },
      {
        id: 'silk-scarf-cherry-classic',
        title: 'Cherry Blossom Classic Scarf',
        price: 165.00,
        image: 'assets/images/products/cherry-classic.jpg',
        excerpt: 'Delicate cherry blossom pattern in soft pastels',
        category: 'classic',
        featured: false
      },
      {
        id: 'silk-scarf-phoenix-modern',
        title: 'Phoenix Rising Modern',
        price: 210.00,
        image: 'assets/images/products/phoenix-modern.jpg',
        excerpt: 'Bold phoenix design for the contemporary woman',
        category: 'modern',
        featured: false
      },
      {
        id: 'silk-scarf-mountain-classic',
        title: 'Mountain Mist Classic',
        price: 150.00,
        image: 'assets/images/products/mountain-classic.jpg',
        excerpt: 'Serene mountain landscape in traditional style',
        category: 'classic',
        featured: false
      },
      {
        id: 'silk-scarf-ocean-modern',
        title: 'Ocean Breeze Modern',
        price: 195.00,
        image: 'assets/images/products/ocean-modern.jpg',
        excerpt: 'Flowing ocean patterns in contemporary blue tones',
        category: 'modern',
        featured: false
      },
      {
        id: 'silk-scarf-butterfly-limited',
        title: 'Butterfly Garden Limited',
        price: 275.00,
        image: 'assets/images/products/butterfly-limited.jpg',
        excerpt: 'Intricate butterfly motifs in limited quantities',
        category: 'limited',
        featured: false
      }
    ];
    
    // Create product cards HTML
    const productsHTML = featuredProducts.map(product => {
      const hasDiscount = product.sale_price && product.sale_price < product.price;
      const finalPrice = product.sale_price || product.price;
      const discountPercent = hasDiscount ? Math.round((1 - product.sale_price / product.price) * 100) : 0;
      
      return `
        <div class="product-card" data-product-id="${product.id}">
          <div class="product-image">
            <img src="${product.image}" alt="${product.title}" loading="lazy">
            
            ${product.featured ? '<div class="product-badge featured">Featured</div>' : ''}
            ${hasDiscount ? '<div class="product-badge sale">Sale</div>' : ''}
            
            <div class="product-actions">
              <button class="product-action-btn quick-view-btn" title="Quick View" onclick="location.href='product-detail.html?id=${product.id}'">
                <i class="fas fa-eye"></i>
              </button>
              <button class="product-action-btn wishlist-btn" title="Add to Wishlist">
                <i class="fas fa-heart"></i>
              </button>
            </div>
          </div>
          
          <div class="product-info">
            <div class="product-category">${getCategoryDisplayName(product.category)}</div>
            <h3 class="product-title">
              <a href="product-detail.html?id=${product.id}">${product.title}</a>
            </h3>
            <p class="product-excerpt">${product.excerpt}</p>
            
            <div class="product-price">
              <span class="price-current">$${finalPrice.toFixed(2)}</span>
              ${hasDiscount ? `<span class="price-original">$${product.price.toFixed(2)}</span>` : ''}
              ${hasDiscount ? `<span class="price-discount">-${discountPercent}%</span>` : ''}
            </div>
          </div>
          
          <div class="product-footer">
            <button class="add-to-cart-btn" onclick="addFeaturedToCart('${product.id}', '${product.title}', ${finalPrice}, '${product.image}')">
              Add to Cart
            </button>
          </div>
        </div>
      `;
    }).join('');
    
    featuredContainer.innerHTML = productsHTML;
    
  } catch (error) {
    console.error('Error loading featured products:', error);
    featuredContainer.innerHTML = `
      <div class="error-state">
        <p>Unable to load featured products. Please refresh the page.</p>
      </div>
    `;
  }
}

/**
 * Get category display name
 */
function getCategoryDisplayName(category) {
  const names = {
    'classic': 'Classic Collection',
    'modern': 'Modern Collection', 
    'limited': 'Limited Edition'
  };
  return names[category] || category;
}

/**
 * Add featured product to cart (global function)
 */
window.addFeaturedToCart = function(id, title, price, image) {
  addToCart({
    id: id,
    title: title,
    price: price,
    image: image,
    quantity: 1
  });
};

// Export functions for use in other modules
window.VietSilkVogue = {
  addToCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
  getCart,
  updateCartDisplay,
  showNotification,
  formatCurrency,
  formatDate
};
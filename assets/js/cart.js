/**
 * Viet Silk Vogue - Cart JavaScript
 * Handles shopping cart functionality, display, and management
 */

// Global cart state
let cartData = [];
let cartTotals = {
  subtotal: 0,
  shipping: 0,
  tax: 0,
  total: 0
};

// DOM elements
const cartElements = {
  cartContent: null,
  emptyCart: null,
  cartWithItems: null,
  cartItemsList: null,
  subtotalElement: null,
  shippingElement: null,
  taxElement: null,
  totalElement: null,
  itemCountElement: null,
  clearCartBtn: null,
  recommendedProducts: null
};

/**
 * Initialize cart functionality
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeCartElements();
  loadCartData();
  renderCart();
  bindCartEvents();
  loadRecommendedProducts();
});

/**
 * Initialize DOM elements
 */
function initializeCartElements() {
  cartElements.cartContent = document.getElementById('cartContent');
  cartElements.emptyCart = document.getElementById('emptyCart');
  cartElements.cartWithItems = document.getElementById('cartWithItems');
  cartElements.cartItemsList = document.getElementById('cartItemsList');
  cartElements.subtotalElement = document.getElementById('subtotal');
  cartElements.shippingElement = document.getElementById('shipping');
  cartElements.taxElement = document.getElementById('tax');
  cartElements.totalElement = document.getElementById('total');
  cartElements.itemCountElement = document.getElementById('itemCount');
  cartElements.clearCartBtn = document.getElementById('clearCartBtn');
  cartElements.recommendedProducts = document.getElementById('recommendedProducts');
}

/**
 * Load cart data from localStorage
 */
function loadCartData() {
  try {
    const savedCart = localStorage.getItem('viet-silk-cart');
    cartData = savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error('Error loading cart data:', error);
    cartData = [];
  }
}

/**
 * Save cart data to localStorage
 */
function saveCartData() {
  try {
    localStorage.setItem('viet-silk-cart', JSON.stringify(cartData));
    
    // Update global cart count
    if (window.VietSilkVogue && window.VietSilkVogue.updateCartDisplay) {
      window.VietSilkVogue.updateCartDisplay();
    }
  } catch (error) {
    console.error('Error saving cart data:', error);
  }
}

/**
 * Calculate cart totals
 */
function calculateTotals() {
  cartTotals.subtotal = cartData.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Free shipping over $200
  cartTotals.shipping = cartTotals.subtotal >= 200 ? 0 : 15;
  
  // Tax calculation (8.5% - adjust based on requirements)
  cartTotals.tax = cartTotals.subtotal * 0.085;
  
  // Total
  cartTotals.total = cartTotals.subtotal + cartTotals.shipping + cartTotals.tax;
}

/**
 * Render cart content
 */
function renderCart() {
  calculateTotals();
  
  if (cartData.length === 0) {
    showEmptyCart();
  } else {
    showCartWithItems();
    renderCartItems();
    updateCartSummary();
  }
}

/**
 * Show empty cart state
 */
function showEmptyCart() {
  if (cartElements.emptyCart) {
    cartElements.emptyCart.style.display = 'block';
  }
  if (cartElements.cartWithItems) {
    cartElements.cartWithItems.style.display = 'none';
  }
}

/**
 * Show cart with items
 */
function showCartWithItems() {
  if (cartElements.emptyCart) {
    cartElements.emptyCart.style.display = 'none';
  }
  if (cartElements.cartWithItems) {
    cartElements.cartWithItems.style.display = 'block';
  }
}

/**
 * Render individual cart items
 */
function renderCartItems() {
  if (!cartElements.cartItemsList) return;
  
  const itemsHTML = cartData.map(item => createCartItemHTML(item)).join('');
  cartElements.cartItemsList.innerHTML = itemsHTML;
  
  // Bind item events
  bindCartItemEvents();
}

/**
 * Create HTML for a cart item
 */
function createCartItemHTML(item) {
  return `
    <div class="cart-item" data-item-id="${item.id}">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
      </div>
      
      <div class="cart-item-details">
        <div class="cart-item-header">
          <h3 class="cart-item-title">
            <a href="product-detail.html?id=${item.id}">${item.title}</a>
          </h3>
          <button class="cart-item-remove" data-item-id="${item.id}" title="Remove item">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="cart-item-options">
          ${item.color ? `<span class="cart-item-option">Color: ${item.color}</span>` : ''}
          ${item.size ? `<span class="cart-item-option">Size: ${item.size}</span>` : ''}
        </div>
        
        <div class="cart-item-actions">
          <div class="quantity-controls">
            <button class="quantity-btn quantity-decrease" data-item-id="${item.id}">
              <i class="fas fa-minus"></i>
            </button>
            <input type="number" class="quantity-input" 
                   value="${item.quantity}" 
                   min="1" 
                   max="10" 
                   data-item-id="${item.id}">
            <button class="quantity-btn quantity-increase" data-item-id="${item.id}">
              <i class="fas fa-plus"></i>
            </button>
          </div>
          
          <div class="cart-item-price">
            <span class="item-price">$${item.price.toFixed(2)}</span>
            <span class="item-total">$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Update cart summary
 */
function updateCartSummary() {
  if (cartElements.subtotalElement) {
    cartElements.subtotalElement.textContent = `$${cartTotals.subtotal.toFixed(2)}`;
  }
  
  if (cartElements.shippingElement) {
    cartElements.shippingElement.textContent = cartTotals.shipping === 0 ? 'Free' : `$${cartTotals.shipping.toFixed(2)}`;
  }
  
  if (cartElements.taxElement) {
    cartElements.taxElement.textContent = `$${cartTotals.tax.toFixed(2)}`;
  }
  
  if (cartElements.totalElement) {
    cartElements.totalElement.textContent = `$${cartTotals.total.toFixed(2)}`;
  }
  
  if (cartElements.itemCountElement) {
    const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
    cartElements.itemCountElement.textContent = totalItems;
  }
}

/**
 * Bind cart-specific events
 */
function bindCartEvents() {
  // Clear cart button
  if (cartElements.clearCartBtn) {
    cartElements.clearCartBtn.addEventListener('click', handleClearCart);
  }
  
  // Continue shopping modal handlers
  const continueShopping = document.getElementById('continueShopping');
  if (continueShopping) {
    continueShopping.addEventListener('click', () => {
      window.location.href = 'products.html';
    });
  }
}

/**
 * Bind events for individual cart items
 */
function bindCartItemEvents() {
  // Remove item buttons
  const removeButtons = document.querySelectorAll('.cart-item-remove');
  removeButtons.forEach(button => {
    button.addEventListener('click', handleRemoveItem);
  });
  
  // Quantity controls
  const decreaseButtons = document.querySelectorAll('.quantity-decrease');
  const increaseButtons = document.querySelectorAll('.quantity-increase');
  const quantityInputs = document.querySelectorAll('.quantity-input');
  
  decreaseButtons.forEach(button => {
    button.addEventListener('click', handleQuantityDecrease);
  });
  
  increaseButtons.forEach(button => {
    button.addEventListener('click', handleQuantityIncrease);
  });
  
  quantityInputs.forEach(input => {
    input.addEventListener('change', handleQuantityChange);
    input.addEventListener('blur', handleQuantityChange);
  });
}

/**
 * Event handlers
 */
function handleRemoveItem(e) {
  const itemId = e.target.closest('.cart-item-remove').dataset.itemId;
  
  if (confirm('Are you sure you want to remove this item from your cart?')) {
    removeCartItem(itemId);
  }
}

function handleQuantityDecrease(e) {
  const itemId = e.target.closest('.quantity-decrease').dataset.itemId;
  const item = cartData.find(item => item.id === itemId);
  
  if (item && item.quantity > 1) {
    updateItemQuantity(itemId, item.quantity - 1);
  }
}

function handleQuantityIncrease(e) {
  const itemId = e.target.closest('.quantity-increase').dataset.itemId;
  const item = cartData.find(item => item.id === itemId);
  
  if (item && item.quantity < 10) {
    updateItemQuantity(itemId, item.quantity + 1);
  }
}

function handleQuantityChange(e) {
  const itemId = e.target.dataset.itemId;
  const newQuantity = parseInt(e.target.value);
  
  if (newQuantity >= 1 && newQuantity <= 10) {
    updateItemQuantity(itemId, newQuantity);
  } else {
    // Reset to current quantity if invalid
    const item = cartData.find(item => item.id === itemId);
    if (item) {
      e.target.value = item.quantity;
    }
  }
}

function handleClearCart() {
  if (confirm('Are you sure you want to clear your entire cart?')) {
    clearCart();
  }
}

/**
 * Cart manipulation functions
 */
function removeCartItem(itemId) {
  cartData = cartData.filter(item => item.id !== itemId);
  saveCartData();
  renderCart();
  
  // Show notification
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification('Item removed from cart', 'info');
  }
}

function updateItemQuantity(itemId, newQuantity) {
  const item = cartData.find(item => item.id === itemId);
  
  if (item) {
    item.quantity = newQuantity;
    saveCartData();
    renderCart();
    
    // Update quantity input
    const quantityInput = document.querySelector(`input[data-item-id="${itemId}"]`);
    if (quantityInput) {
      quantityInput.value = newQuantity;
    }
  }
}

function clearCart() {
  cartData = [];
  saveCartData();
  renderCart();
  
  // Show notification
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification('Cart cleared', 'info');
  }
}

/**
 * Add item to cart (called from other pages)
 */
function addToCart(product) {
  const existingItem = cartData.find(item => 
    item.id === product.id && 
    item.color === (product.color || '') && 
    item.size === (product.size || '')
  );
  
  if (existingItem) {
    existingItem.quantity += product.quantity || 1;
  } else {
    cartData.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: product.quantity || 1,
      color: product.color || '',
      size: product.size || ''
    });
  }
  
  saveCartData();
  
  // If on cart page, re-render
  if (window.location.pathname.includes('cart.html')) {
    renderCart();
  }
  
  // Show notification
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification('Product added to cart!', 'success');
  }
}

/**
 * Get cart data for checkout
 */
function getCartForCheckout() {
  calculateTotals();
  return {
    items: cartData,
    totals: cartTotals,
    itemCount: cartData.reduce((sum, item) => sum + item.quantity, 0)
  };
}

/**
 * Load recommended products
 */
async function loadRecommendedProducts() {
  if (!cartElements.recommendedProducts) return;
  
  try {
    // Simulate loading recommended products
    // In production, this would be based on cart contents or user preferences
    const recommendedHTML = `
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading recommendations...</p>
      </div>
    `;
    
    cartElements.recommendedProducts.innerHTML = recommendedHTML;
    
    // Simulate API call
    setTimeout(() => {
      cartElements.recommendedProducts.innerHTML = `
        <div class="products-grid">
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/recommended-1.jpg" alt="Recommended Product 1">
            </div>
            <div class="product-info">
              <h3 class="product-title">Phoenix Rising Silk Scarf</h3>
              <div class="product-price">
                <span class="price-current">$175.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRecommendedToCart('phoenix-rising', 'Phoenix Rising Silk Scarf', 175, 'assets/images/products/recommended-1.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
          
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/recommended-2.jpg" alt="Recommended Product 2">
            </div>
            <div class="product-info">
              <h3 class="product-title">Mountain Mist Classic</h3>
              <div class="product-price">
                <span class="price-current">$150.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRecommendedToCart('mountain-mist', 'Mountain Mist Classic', 150, 'assets/images/products/recommended-2.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
          
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/recommended-3.jpg" alt="Recommended Product 3">
            </div>
            <div class="product-info">
              <h3 class="product-title">Ocean Breeze Modern</h3>
              <div class="product-price">
                <span class="price-current">$195.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRecommendedToCart('ocean-breeze', 'Ocean Breeze Modern', 195, 'assets/images/products/recommended-3.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      `;
    }, 1500);
    
  } catch (error) {
    console.error('Error loading recommended products:', error);
    cartElements.recommendedProducts.innerHTML = '<p>Unable to load recommendations</p>';
  }
}

/**
 * Add recommended product to cart
 */
window.addRecommendedToCart = function(id, title, price, image) {
  addToCart({
    id: id,
    title: title,
    price: price,
    image: image,
    quantity: 1
  });
};

/**
 * Initialize PayPal checkout
 */
function initializePayPalCheckout() {
  if (typeof paypal !== 'undefined' && cartData.length > 0) {
    const paypalContainer = document.getElementById('paypal-button-container');
    
    if (paypalContainer) {
      // Clear existing buttons
      paypalContainer.innerHTML = '';
      
      paypal.Buttons({
        createOrder: function(data, actions) {
          return actions.order.create({
            purchase_units: [{
              amount: {
                value: cartTotals.total.toFixed(2),
                currency_code: 'USD',
                breakdown: {
                  item_total: {
                    currency_code: 'USD',
                    value: cartTotals.subtotal.toFixed(2)
                  },
                  shipping: {
                    currency_code: 'USD',
                    value: cartTotals.shipping.toFixed(2)
                  },
                  tax_total: {
                    currency_code: 'USD',
                    value: cartTotals.tax.toFixed(2)
                  }
                }
              },
              items: cartData.map(item => ({
                name: item.title,
                unit_amount: {
                  currency_code: 'USD',
                  value: item.price.toFixed(2)
                },
                quantity: item.quantity.toString()
              }))
            }],
            application_context: {
              brand_name: 'Viet Silk Vogue',
              locale: 'en-US',
              landing_page: 'BILLING',
              shipping_preference: 'SET_PROVIDED_ADDRESS',
              user_action: 'PAY_NOW'
            }
          });
        },
        
        onApprove: function(data, actions) {
          return actions.order.capture().then(function(details) {
            handlePaymentSuccess(details);
          });
        },
        
        onError: function(err) {
          console.error('PayPal error:', err);
          if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
            window.VietSilkVogue.showNotification('Payment failed. Please try again.', 'error');
          }
        },
        
        onCancel: function(data) {
          console.log('PayPal payment cancelled:', data);
          if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
            window.VietSilkVogue.showNotification('Payment cancelled.', 'info');
          }
        }
      }).render('#paypal-button-container');
    }
  }
}

/**
 * Handle successful payment
 */
function handlePaymentSuccess(details) {
  console.log('Payment successful:', details);
  
  // Send order confirmation email
  sendOrderConfirmationEmail(details);
  
  // Clear cart
  cartData = [];
  saveCartData();
  
  // Show success modal
  showSuccessModal(details);
}

/**
 * Send order confirmation email
 */
function sendOrderConfirmationEmail(paymentDetails) {
  if (typeof emailjs !== 'undefined') {
    const orderData = {
      order_id: paymentDetails.id,
      customer_email: paymentDetails.payer.email_address,
      customer_name: `${paymentDetails.payer.name.given_name} ${paymentDetails.payer.name.surname}`,
      order_total: cartTotals.total.toFixed(2),
      order_items: cartData.map(item => `${item.title} (Qty: ${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`).join('\n'),
      order_date: new Date().toLocaleDateString(),
      shipping_address: paymentDetails.purchase_units[0].shipping ? 
        `${paymentDetails.purchase_units[0].shipping.address.address_line_1}, ${paymentDetails.purchase_units[0].shipping.address.admin_area_2}, ${paymentDetails.purchase_units[0].shipping.address.admin_area_1} ${paymentDetails.purchase_units[0].shipping.address.postal_code}` : 
        'N/A'
    };
    
    // Initialize EmailJS with provided credentials
    emailjs.init("YOUR_EMAILJS_PUBLIC_KEY"); // Replace with actual key
    
    emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", orderData)
      .then(function() {
        console.log('Order confirmation email sent successfully');
      })
      .catch(function(error) {
        console.error('Failed to send order confirmation email:', error);
      });
  }
}

/**
 * Show success modal
 */
function showSuccessModal(details) {
  const modal = document.getElementById('successModal');
  const orderDetails = document.getElementById('orderDetails');
  
  if (modal && orderDetails) {
    orderDetails.innerHTML = `
      <div class="order-summary">
        <h4>Order Details</h4>
        <p><strong>Order ID:</strong> ${details.id}</p>
        <p><strong>Total:</strong> $${cartTotals.total.toFixed(2)}</p>
        <p><strong>Payment Method:</strong> PayPal</p>
      </div>
    `;
    
    modal.style.display = 'flex';
    
    // Close modal handlers
    const closeButtons = modal.querySelectorAll('.modal-close, .btn');
    closeButtons.forEach(button => {
      button.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    });
  }
}

// Initialize PayPal when cart is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Small delay to ensure cart is rendered
  setTimeout(() => {
    if (cartData.length > 0) {
      initializePayPalCheckout();
    }
  }, 1000);
});

// Re-initialize PayPal when cart changes
const originalRenderCart = renderCart;
renderCart = function() {
  originalRenderCart();
  
  // Re-initialize PayPal after cart update
  setTimeout(() => {
    if (cartData.length > 0) {
      initializePayPalCheckout();
    }
  }, 100);
};

// Export functions for global use
window.VietSilkCart = {
  addToCart,
  removeCartItem,
  updateItemQuantity,
  clearCart,
  getCartForCheckout,
  cartData: () => cartData,
  cartTotals: () => cartTotals
};
/**
 * Viet Silk Vogue - Payment JavaScript
 * Handles PayPal integration and EmailJS for order confirmations
 */

// Payment configuration - Sử dụng từ config.js
const PAYMENT_CONFIG = {
  paypal: {
    clientId: window.PAYPAL_CONFIG?.clientId || 'AZqHIBQ3gMKxAgY0t-nfFF_CxyY4nYjYVoxfU8gYPHpOyN6v64PKyTSj0s7bxvPSocTR-6Dp4kDcBVFz',
    currency: window.PAYPAL_CONFIG?.currency || 'USD',
    environment: window.PAYPAL_CONFIG?.environment || 'sandbox'
  },
  emailjs: {
    publicKey: window.EMAILJS_CONFIG?.publicKey || 'jjnv vjxv cbnx yjni',
    serviceId: window.EMAILJS_CONFIG?.serviceId || 'gmail',
    templateId: window.EMAILJS_CONFIG?.templates?.orderConfirmation || 'order_confirmation'
  }
};

// Global payment state
let paymentInProgress = false;
let currentOrderData = null;

/**
 * Initialize payment systems
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeEmailJS();
  initializePayPalButtons();
  bindPaymentEvents();
});

/**
 * Initialize EmailJS
 */
function initializeEmailJS() {
  if (typeof emailjs !== 'undefined') {
    emailjs.init(PAYMENT_CONFIG.emailjs.publicKey);
    console.log('EmailJS initialized');
  } else {
    console.error('EmailJS not loaded');
  }
}

/**
 * Initialize PayPal buttons on all relevant pages
 */
function initializePayPalButtons() {
  // Find all PayPal button containers
  const paypalContainers = document.querySelectorAll('#paypal-button-container');
  
  paypalContainers.forEach(container => {
    if (container && typeof paypal !== 'undefined') {
      renderPayPalButton(container);
    }
  });
}

/**
 * Render PayPal button in a specific container
 */
function renderPayPalButton(container) {
  // Clear existing content
  container.innerHTML = '';
  
  // Get cart data for payment
  const cartData = getCartDataForPayment();
  
  if (!cartData || cartData.items.length === 0) {
    container.innerHTML = '<p class="payment-error">Cart is empty</p>';
    return;
  }
  
  paypal.Buttons({
    style: {
      layout: 'vertical',
      color: 'blue',
      shape: 'rect',
      tagline: false,
      height: 40
    },
    
    createOrder: function(data, actions) {
      return createPayPalOrder(actions, cartData);
    },
    
    onApprove: function(data, actions) {
      return handlePayPalApproval(data, actions);
    },
    
    onError: function(err) {
      handlePaymentError(err);
    },
    
    onCancel: function(data) {
      handlePaymentCancel(data);
    }
  }).render(container);
}

/**
 * Create PayPal order
 */
function createPayPalOrder(actions, cartData) {
  const orderData = {
    purchase_units: [{
      amount: {
        value: cartData.totals.total.toFixed(2),
        currency_code: PAYMENT_CONFIG.paypal.currency,
        breakdown: {
          item_total: {
            currency_code: PAYMENT_CONFIG.paypal.currency,
            value: cartData.totals.subtotal.toFixed(2)
          },
          shipping: {
            currency_code: PAYMENT_CONFIG.paypal.currency,
            value: cartData.totals.shipping.toFixed(2)
          },
          tax_total: {
            currency_code: PAYMENT_CONFIG.paypal.currency,
            value: cartData.totals.tax.toFixed(2)
          }
        }
      },
      items: cartData.items.map(item => ({
        name: item.title,
        unit_amount: {
          currency_code: PAYMENT_CONFIG.paypal.currency,
          value: item.price.toFixed(2)
        },
        quantity: item.quantity.toString(),
        description: `Vietnamese silk scarf - ${item.color ? item.color + ' - ' : ''}${item.size || 'One Size'}`,
        category: 'PHYSICAL_GOODS'
      })),
      shipping: {
        method: cartData.totals.shipping === 0 ? 'Free Standard Shipping' : 'Standard Shipping',
        address: {
          country_code: 'US'
        }
      }
    }],
    application_context: {
      brand_name: 'Viet Silk Vogue',
      locale: 'en-US',
      landing_page: 'BILLING',
      shipping_preference: 'GET_FROM_FILE',
      user_action: 'PAY_NOW',
      payment_method: {
        payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED'
      }
    }
  };
  
  return actions.order.create(orderData);
}

/**
 * Handle PayPal payment approval
 */
async function handlePayPalApproval(data, actions) {
  if (paymentInProgress) {
    return;
  }
  
  paymentInProgress = true;
  showPaymentProcessing();
  
  try {
    const details = await actions.order.capture();
    console.log('Payment captured:', details);
    
    // Store order data for email
    currentOrderData = {
      paypalDetails: details,
      cartData: getCartDataForPayment(),
      timestamp: new Date().toISOString()
    };
    
    // Send confirmation email
    await sendOrderConfirmationEmail(currentOrderData);
    
    // Clear cart
    clearCartAfterSuccessfulPayment();
    
    // Show success
    showPaymentSuccess(details);
    
  } catch (error) {
    console.error('Payment processing error:', error);
    handlePaymentError(error);
  } finally {
    paymentInProgress = false;
    hidePaymentProcessing();
  }
}

/**
 * Send order confirmation email using EmailJS
 */
async function sendOrderConfirmationEmail(orderData) {
  if (typeof emailjs === 'undefined') {
    console.error('EmailJS not available');
    return;
  }
  
  const { paypalDetails, cartData } = orderData;
  const customer = paypalDetails.payer;
  
  // Prepare email template parameters
  const templateParams = {
    // Customer information
    customer_name: `${customer.name.given_name} ${customer.name.surname}`,
    customer_email: customer.email_address,
    
    // Order information
    order_id: paypalDetails.id,
    order_date: new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    order_time: new Date().toLocaleTimeString('en-US'),
    
    // Financial details
    subtotal: `$${cartData.totals.subtotal.toFixed(2)}`,
    shipping: cartData.totals.shipping === 0 ? 'Free' : `$${cartData.totals.shipping.toFixed(2)}`,
    tax: `$${cartData.totals.tax.toFixed(2)}`,
    total: `$${cartData.totals.total.toFixed(2)}`,
    
    // Items
    items_count: cartData.itemCount,
    items_list: cartData.items.map(item => 
      `• ${item.title} (Qty: ${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n'),
    
    // Shipping address
    shipping_address: paypalDetails.purchase_units[0].shipping ? 
      formatShippingAddress(paypalDetails.purchase_units[0].shipping.address) : 
      'Not provided',
    
    // Additional details
    payment_method: 'PayPal',
    transaction_id: paypalDetails.id,
    
    // Company information
    company_name: 'Viet Silk Vogue',
    company_email: 'info@vietnsilkvogue.com',
    company_phone: '+1 (555) 123-4567',
    website_url: window.location.origin,
    
    // Order items as HTML for rich formatting
    items_html: cartData.items.map(item => `
      <tr>
        <td>${item.title}</td>
        <td>${item.quantity}</td>
        <td>$${item.price.toFixed(2)}</td>
        <td>$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join('')
  };
  
  try {
    const response = await emailjs.send(
      PAYMENT_CONFIG.emailjs.serviceId,
      PAYMENT_CONFIG.emailjs.templateId,
      templateParams
    );
    
    console.log('Order confirmation email sent successfully:', response);
    return response;
    
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
    
    // Show warning to user but don't fail the order
    if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
      window.VietSilkVogue.showNotification(
        'Order completed successfully, but confirmation email failed to send. Please contact us if you need a receipt.',
        'warning',
        8000
      );
    }
    
    throw error;
  }
}

/**
 * Format shipping address for display
 */
function formatShippingAddress(address) {
  const parts = [];
  
  if (address.address_line_1) parts.push(address.address_line_1);
  if (address.address_line_2) parts.push(address.address_line_2);
  if (address.admin_area_2) parts.push(address.admin_area_2); // City
  if (address.admin_area_1) parts.push(address.admin_area_1); // State
  if (address.postal_code) parts.push(address.postal_code);
  if (address.country_code) parts.push(address.country_code);
  
  return parts.join(', ');
}

/**
 * Get cart data for payment processing
 */
function getCartDataForPayment() {
  // Try different methods to get cart data
  if (window.VietSilkCart && typeof window.VietSilkCart.getCartForCheckout === 'function') {
    return window.VietSilkCart.getCartForCheckout();
  }
  
  // Fallback: read directly from localStorage
  try {
    const cartItems = JSON.parse(localStorage.getItem('viet-silk-cart') || '[]');
    
    if (cartItems.length === 0) {
      return null;
    }
    
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 200 ? 0 : 15;
    const tax = subtotal * 0.085;
    const total = subtotal + shipping + tax;
    
    return {
      items: cartItems,
      totals: { subtotal, shipping, tax, total },
      itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0)
    };
  } catch (error) {
    console.error('Error getting cart data:', error);
    return null;
  }
}

/**
 * Clear cart after successful payment
 */
function clearCartAfterSuccessfulPayment() {
  try {
    // Clear localStorage
    localStorage.setItem('viet-silk-cart', JSON.stringify([]));
    
    // Update cart display if function exists
    if (window.VietSilkVogue && window.VietSilkVogue.updateCartDisplay) {
      window.VietSilkVogue.updateCartDisplay();
    }
    
    // Clear cart data if VietSilkCart exists
    if (window.VietSilkCart && typeof window.VietSilkCart.clearCart === 'function') {
      window.VietSilkCart.clearCart();
    }
    
    console.log('Cart cleared after successful payment');
  } catch (error) {
    console.error('Error clearing cart after payment:', error);
  }
}

/**
 * Payment UI handlers
 */
function showPaymentProcessing() {
  // Disable all payment buttons
  const paypalButtons = document.querySelectorAll('#paypal-button-container button');
  paypalButtons.forEach(button => {
    button.disabled = true;
  });
  
  // Show processing overlay
  showProcessingOverlay();
}

function hidePaymentProcessing() {
  // Re-enable payment buttons
  const paypalButtons = document.querySelectorAll('#paypal-button-container button');
  paypalButtons.forEach(button => {
    button.disabled = false;
  });
  
  // Hide processing overlay
  hideProcessingOverlay();
}

function showProcessingOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'payment-processing-overlay';
  overlay.className = 'payment-overlay';
  overlay.innerHTML = `
    <div class="payment-overlay-content">
      <div class="spinner"></div>
      <h3>Processing Your Payment</h3>
      <p>Please wait while we process your order...</p>
      <small>Do not refresh or close this page</small>
    </div>
  `;
  
  document.body.appendChild(overlay);
}

function hideProcessingOverlay() {
  const overlay = document.getElementById('payment-processing-overlay');
  if (overlay) {
    overlay.remove();
  }
}

function showPaymentSuccess(details) {
  hideProcessingOverlay();
  
  // Show success modal
  const modal = document.getElementById('successModal');
  if (modal) {
    const orderDetails = document.getElementById('orderDetails');
    if (orderDetails) {
      orderDetails.innerHTML = `
        <div class="order-summary">
          <h4>Order Confirmation</h4>
          <div class="order-detail">
            <span class="label">Order ID:</span>
            <span class="value">${details.id}</span>
          </div>
          <div class="order-detail">
            <span class="label">Total Paid:</span>
            <span class="value">$${currentOrderData.cartData.totals.total.toFixed(2)}</span>
          </div>
          <div class="order-detail">
            <span class="label">Payment Method:</span>
            <span class="value">PayPal</span>
          </div>
          <div class="order-detail">
            <span class="label">Confirmation Email:</span>
            <span class="value">Sent to ${details.payer.email_address}</span>
          </div>
        </div>
      `;
    }
    
    modal.style.display = 'flex';
    
    // Bind close events
    bindSuccessModalEvents(modal);
  } else {
    // Fallback: redirect to thank you page or show alert
    alert(`Payment successful! Order ID: ${details.id}`);
    window.location.href = 'index.html';
  }
}

function bindSuccessModalEvents(modal) {
  const closeButtons = modal.querySelectorAll('.modal-close, .btn');
  
  closeButtons.forEach(button => {
    button.addEventListener('click', function() {
      modal.style.display = 'none';
      
      // Redirect based on button
      if (this.id === 'continueShopping') {
        window.location.href = 'products.html';
      } else if (this.textContent.includes('Home')) {
        window.location.href = 'index.html';
      }
    });
  });
  
  // Close on backdrop click
  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
}

/**
 * Error handling
 */
function handlePaymentError(error) {
  console.error('Payment error:', error);
  
  hidePaymentProcessing();
  
  let errorMessage = 'Payment failed. Please try again.';
  
  if (error.message) {
    if (error.message.includes('INSTRUMENT_DECLINED')) {
      errorMessage = 'Your payment method was declined. Please try a different payment method.';
    } else if (error.message.includes('PAYER_ACTION_REQUIRED')) {
      errorMessage = 'Additional verification required. Please complete the payment process.';
    } else if (error.message.includes('INTERNAL_SERVICE_ERROR')) {
      errorMessage = 'Payment service temporarily unavailable. Please try again later.';
    }
  }
  
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification(errorMessage, 'error', 6000);
  } else {
    alert(errorMessage);
  }
}

function handlePaymentCancel(data) {
  console.log('Payment cancelled:', data);
  
  hidePaymentProcessing();
  
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification('Payment was cancelled.', 'info');
  }
}

/**
 * Bind additional payment events
 */
function bindPaymentEvents() {
  // Quick buy functionality
  const quickBuyModal = document.getElementById('quickBuyModal');
  if (quickBuyModal) {
    bindQuickBuyEvents(quickBuyModal);
  }
  
  // Listen for cart updates to reinitialize PayPal
  document.addEventListener('cartUpdated', function() {
    setTimeout(() => {
      initializePayPalButtons();
    }, 500);
  });
}

/**
 * Quick buy modal functionality
 */
function bindQuickBuyEvents(modal) {
  const closeButtons = modal.querySelectorAll('.modal-close');
  
  closeButtons.forEach(button => {
    button.addEventListener('click', function() {
      modal.style.display = 'none';
    });
  });
  
  // Close on backdrop click
  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
}

/**
 * Show quick buy modal for individual products
 */
function showQuickBuyModal(productData) {
  const modal = document.getElementById('quickBuyModal');
  const productContainer = document.getElementById('quickBuyProduct');
  
  if (modal && productContainer) {
    // Update product information
    productContainer.innerHTML = `
      <div class="quick-buy-item">
        <img src="${productData.image}" alt="${productData.title}">
        <div class="quick-buy-details">
          <h3>${productData.title}</h3>
          <div class="price">$${productData.price.toFixed(2)}</div>
          ${productData.color ? `<div class="option">Color: ${productData.color}</div>` : ''}
          ${productData.size ? `<div class="option">Size: ${productData.size}</div>` : ''}
        </div>
      </div>
    `;
    
    // Initialize PayPal for this specific product
    const paypalContainer = modal.querySelector('#paypal-button-container');
    if (paypalContainer) {
      renderQuickBuyPayPal(paypalContainer, productData);
    }
    
    modal.style.display = 'flex';
  }
}

/**
 * Render PayPal button for quick buy
 */
function renderQuickBuyPayPal(container, productData) {
  container.innerHTML = '';
  
  const orderData = {
    items: [productData],
    totals: {
      subtotal: productData.price,
      shipping: productData.price >= 200 ? 0 : 15,
      tax: productData.price * 0.085,
      total: productData.price + (productData.price >= 200 ? 0 : 15) + (productData.price * 0.085)
    },
    itemCount: 1
  };
  
  paypal.Buttons({
    style: {
      layout: 'vertical',
      color: 'blue',
      shape: 'rect',
      tagline: false
    },
    
    createOrder: function(data, actions) {
      return createPayPalOrder(actions, orderData);
    },
    
    onApprove: function(data, actions) {
      return handlePayPalApproval(data, actions);
    },
    
    onError: function(err) {
      handlePaymentError(err);
    },
    
    onCancel: function(data) {
      handlePaymentCancel(data);
    }
  }).render(container);
}

// Add styles for payment overlay
const paymentStyles = document.createElement('style');
paymentStyles.textContent = `
  .payment-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  }
  
  .payment-overlay-content {
    background: white;
    padding: 40px;
    border-radius: 12px;
    text-align: center;
    max-width: 400px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  }
  
  .payment-overlay-content .spinner {
    width: 50px;
    height: 50px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #2c3e50;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 20px;
  }
  
  .payment-overlay-content h3 {
    color: #2c3e50;
    margin-bottom: 10px;
  }
  
  .payment-overlay-content p {
    color: #666;
    margin-bottom: 10px;
  }
  
  .payment-overlay-content small {
    color: #999;
    font-style: italic;
  }
  
  .order-summary {
    text-align: left;
  }
  
  .order-detail {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    padding: 8px 0;
    border-bottom: 1px solid #eee;
  }
  
  .order-detail .label {
    font-weight: 500;
    color: #666;
  }
  
  .order-detail .value {
    font-weight: 600;
    color: #2c3e50;
  }
`;
document.head.appendChild(paymentStyles);

// Export functions for global use
window.VietSilkPayment = {
  showQuickBuyModal,
  initializePayPalButtons,
  getCartDataForPayment
};
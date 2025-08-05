/**
 * Viet Silk Vogue - Product Detail JavaScript
 * Handles individual product page functionality
 */

// Global variables
let currentProduct = null;
let selectedOptions = {
  color: '',
  size: '',
  quantity: 1
};
let currentImageIndex = 0;
let productImages = [];

// DOM elements
const productDetailElements = {
  productLayout: null,
  mainImage: null,
  thumbnails: null,
  productTitle: null,
  productPrice: null,
  colorOptions: null,
  sizeOptions: null,
  quantityInput: null,
  addToCartBtn: null,
  buyNowBtn: null,
  productTabs: null,
  relatedProducts: null
};

/**
 * Initialize product detail functionality
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeProductDetailElements();
  loadProduct();
  bindProductDetailEvents();
  initializeProductTabs();
});

/**
 * Initialize DOM elements
 */
function initializeProductDetailElements() {
  productDetailElements.productLayout = document.getElementById('productLayout');
  productDetailElements.mainImage = document.querySelector('.main-image img');
  productDetailElements.thumbnails = document.querySelector('.gallery-thumbnails');
  productDetailElements.productTitle = document.querySelector('.product-title');
  productDetailElements.productPrice = document.querySelector('.product-price');
  productDetailElements.colorOptions = document.querySelector('.color-options');
  productDetailElements.sizeOptions = document.querySelector('.size-options');
  productDetailElements.quantityInput = document.querySelector('.quantity-input');
  productDetailElements.addToCartBtn = document.querySelector('.add-to-cart-btn');
  productDetailElements.buyNowBtn = document.querySelector('.buy-now-btn');
  productDetailElements.productTabs = document.querySelectorAll('.tab-btn');
  productDetailElements.relatedProducts = document.getElementById('relatedProducts');
}

/**
 * Load product data based on URL parameter
 */
async function loadProduct() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  if (!productId) {
    showProductNotFound();
    return;
  }
  
  try {
    showLoadingState();
    
    // In production, this would fetch from Netlify CMS API
    const product = await fetchProductById(productId);
    
    if (!product) {
      showProductNotFound();
      return;
    }
    
    currentProduct = product;
    renderProduct(product);
    updatePageMetadata(product);
    loadRelatedProducts(product.category);
    hideLoadingState();
    
  } catch (error) {
    console.error('Error loading product:', error);
    showErrorState();
  }
}

/**
 * Fetch product by ID (simulated for demo)
 */
async function fetchProductById(productId) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Sample product data - in production this would come from Netlify CMS
  const sampleProducts = {
    'silk-scarf-lotus-classic': {
      id: 'silk-scarf-lotus-classic',
      title: 'Lotus Garden Classic Silk Scarf',
      sku: 'VSV-001',
      price: 189.00,
      sale_price: null,
      category: 'classic',
      featured: true,
      in_stock: true,
      stock_quantity: 15,
      image: 'assets/images/products/lotus-classic.jpg',
      gallery: [
        'assets/images/products/lotus-classic.jpg',
        'assets/images/products/lotus-classic-2.jpg',
        'assets/images/products/lotus-classic-3.jpg',
        'assets/images/products/lotus-classic-4.jpg'
      ],
      excerpt: 'Elegant lotus pattern on premium Vietnamese silk, perfect for any occasion.',
      description: `# Lotus Garden Classic Silk Scarf

Our signature **Lotus Garden Classic** captures the essence of Vietnamese beauty and elegance in every thread. This exquisite silk scarf features a timeless lotus motif that has been cherished in Vietnamese culture for centuries.

## Features:
- Premium 100% Vietnamese Silk
- Traditional Lotus Motif  
- Hand-rolled Edges
- Vibrant, Lasting Colors
- Versatile Styling Options

## Care Instructions:
Professional dry cleaning recommended for best results. If hand washing, use cold water with gentle silk detergent.`,
      colors: [
        { name: 'Royal Blue', code: '#1e40af', image: 'assets/images/products/lotus-blue.jpg' },
        { name: 'Emerald Green', code: '#059669', image: 'assets/images/products/lotus-green.jpg' },
        { name: 'Sunset Orange', code: '#ea580c', image: 'assets/images/products/lotus-orange.jpg' }
      ],
      sizes: [
        { size: 'Medium (90x90cm)', available: true },
        { size: 'Large (110x110cm)', available: true }
      ],
      materials: ['100% Vietnamese Silk', 'Hand-rolled edges'],
      care_instructions: ['Dry clean recommended', 'Hand wash in cold water', 'Lay flat to dry'],
      made_in: 'Vietnam',
      weight: 85,
      dimensions: '90x90cm',
      rating: 4.8,
      reviews_count: 24
    },
    
    'silk-scarf-bamboo-modern': {
      id: 'silk-scarf-bamboo-modern',
      title: 'Bamboo Breeze Modern Silk Scarf',
      sku: 'VSV-002',
      price: 225.00,
      sale_price: 199.00,
      category: 'modern',
      featured: true,
      in_stock: true,
      stock_quantity: 8,
      image: 'assets/images/products/bamboo-modern.jpg',
      gallery: [
        'assets/images/products/bamboo-modern.jpg',
        'assets/images/products/bamboo-modern-2.jpg',
        'assets/images/products/bamboo-modern-3.jpg'
      ],
      excerpt: 'Contemporary bamboo design with geometric patterns for the modern woman.',
      description: `# Bamboo Breeze Modern Silk Scarf

A fresh take on traditional Vietnamese motifs, this modern scarf features abstract bamboo patterns and contemporary color palettes.

## Modern Features:
- Abstract Bamboo Patterns
- Contemporary Color Palette  
- Lightweight Premium Silk
- Versatile Styling Options
- Minimalist Aesthetic

Perfect for the fashion-forward individual who appreciates both tradition and innovation.`,
      colors: [
        { name: 'Charcoal Gray', code: '#374151', image: 'assets/images/products/bamboo-gray.jpg' },
        { name: 'Blush Pink', code: '#f472b6', image: 'assets/images/products/bamboo-pink.jpg' }
      ],
      sizes: [
        { size: 'Small (70x70cm)', available: true },
        { size: 'Medium (90x90cm)', available: true }
      ],
      materials: ['100% Vietnamese Silk', 'Modern weave technique'],
      care_instructions: ['Professional dry cleaning preferred', 'Steam lightly if needed'],
      made_in: 'Vietnam',
      weight: 70,
      dimensions: '90x90cm',
      rating: 4.9,
      reviews_count: 18
    }
  };
  
  return sampleProducts[productId] || null;
}

/**
 * Render product data to the page
 */
function renderProduct(product) {
  if (!productDetailElements.productLayout) return;
  
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const finalPrice = product.sale_price || product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.sale_price / product.price) * 100) : 0;
  
  productImages = product.gallery || [product.image];
  
  const productHTML = `
    <div class="product-gallery">
      <div class="main-image">
        <img src="${productImages[0]}" alt="${product.title}" id="mainProductImage">
        
        ${product.featured ? '<div class="image-badge featured">Featured</div>' : ''}
        ${hasDiscount ? '<div class="image-badge sale">Sale</div>' : ''}
        ${!product.in_stock ? '<div class="image-badge out-of-stock">Out of Stock</div>' : ''}
        
        <div class="image-actions">
          <button class="image-action-btn" id="zoomBtn" title="Zoom">
            <i class="fas fa-search-plus"></i>
          </button>
          <button class="image-action-btn" id="shareBtn" title="Share">
            <i class="fas fa-share-alt"></i>
          </button>
        </div>
      </div>
      
      ${productImages.length > 1 ? `
        <div class="gallery-thumbnails">
          ${productImages.map((img, index) => `
            <div class="thumbnail ${index === 0 ? 'active' : ''}" data-image="${img}" data-index="${index}">
              <img src="${img}" alt="${product.title} - Image ${index + 1}">
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
    
    <div class="product-info">
      <div class="product-category">${getCategoryName(product.category)}</div>
      
      <h1 class="product-title">${product.title}</h1>
      
      ${product.rating ? `
        <div class="product-rating">
          <div class="stars">
            ${generateStarRating(product.rating)}
          </div>
          <span class="rating-text">${product.rating} (${product.reviews_count || 0} reviews)</span>
        </div>
      ` : ''}
      
      <div class="product-price">
        <span class="current-price">$${finalPrice.toFixed(2)}</span>
        ${hasDiscount ? `<span class="original-price">$${product.price.toFixed(2)}</span>` : ''}
        ${hasDiscount ? `<span class="discount-badge">-${discountPercent}%</span>` : ''}
      </div>
      
      <p class="product-excerpt">${product.excerpt}</p>
      
      <div class="product-options">
        ${product.colors && product.colors.length > 0 ? `
          <div class="option-group">
            <label class="option-label">Color: <span id="selectedColorName">Select a color</span></label>
            <div class="color-options">
              ${product.colors.map(color => `
                <div class="color-option" 
                     data-color="${color.name}" 
                     data-image="${color.image || product.image}"
                     style="background-color: ${color.code}"
                     title="${color.name}">
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        ${product.sizes && product.sizes.length > 0 ? `
          <div class="option-group">
            <label class="option-label">Size: <span id="selectedSizeName">Select a size</span></label>
            <div class="size-options">
              ${product.sizes.map(size => `
                <div class="size-option ${size.available ? '' : 'unavailable'}" 
                     data-size="${size.size}"
                     ${size.available ? '' : 'disabled'}>
                  ${size.size}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        <div class="quantity-selector">
          <label class="quantity-label">Quantity:</label>
          <div class="quantity-controls">
            <button class="quantity-btn" id="decreaseQty">
              <i class="fas fa-minus"></i>
            </button>
            <input type="number" class="quantity-input" value="1" min="1" max="10" id="productQuantity">
            <button class="quantity-btn" id="increaseQty">
              <i class="fas fa-plus"></i>
            </button>
          </div>
        </div>
      </div>
      
      <div class="product-actions">
        <div class="action-buttons">
          <button class="add-to-cart-btn" id="addToCartBtn" ${!product.in_stock ? 'disabled' : ''}>
            <i class="fas fa-shopping-cart"></i>
            ${product.in_stock ? 'Add to Cart' : 'Out of Stock'}
          </button>
          ${product.in_stock ? `
            <button class="buy-now-btn" id="buyNowBtn">
              Buy Now
            </button>
          ` : ''}
        </div>
        
        <button class="wishlist-btn" id="wishlistBtn">
          <i class="far fa-heart"></i>
          Add to Wishlist
        </button>
        
        <div class="action-info">
          <div class="info-item">
            <i class="fas fa-truck"></i>
            <span>Free shipping on orders over $200</span>
          </div>
          <div class="info-item">
            <i class="fas fa-undo"></i>
            <span>30-day return policy</span>
          </div>
          <div class="info-item">
            <i class="fas fa-certificate"></i>
            <span>Certificate of authenticity included</span>
          </div>
        </div>
      </div>
      
      <div class="product-details">
        <div class="details-header">
          <h3 class="details-title">Product Details</h3>
        </div>
        <div class="details-content">
          <div class="details-grid">
            <div class="detail-item">
              <div class="detail-label">SKU</div>
              <div class="detail-value">${product.sku}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Made In</div>
              <div class="detail-value">${product.made_in}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Dimensions</div>
              <div class="detail-value">${product.dimensions}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Weight</div>
              <div class="detail-value">${product.weight}g</div>
            </div>
            ${product.materials ? `
              <div class="detail-item">
                <div class="detail-label">Materials</div>
                <ul class="detail-list">
                  ${product.materials.map(material => `<li>${material}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            ${product.care_instructions ? `
              <div class="detail-item">
                <div class="detail-label">Care Instructions</div>
                <ul class="detail-list">
                  ${product.care_instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
  
  productDetailElements.productLayout.innerHTML = productHTML;
  
  // Update tab content
  updateTabContent(product);
  
  // Bind new events
  bindProductInteractionEvents();
}

/**
 * Generate star rating HTML
 */
function generateStarRating(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  
  let starsHTML = '';
  
  // Full stars
  for (let i = 0; i < fullStars; i++) {
    starsHTML += '<i class="fas fa-star star"></i>';
  }
  
  // Half star
  if (hasHalfStar) {
    starsHTML += '<i class="fas fa-star-half-alt star"></i>';
  }
  
  // Empty stars
  for (let i = 0; i < emptyStars; i++) {
    starsHTML += '<i class="far fa-star star empty"></i>';
  }
  
  return starsHTML;
}

/**
 * Update tab content with product information
 */
function updateTabContent(product) {
  // Description tab
  const descriptionTab = document.getElementById('productDescription');
  if (descriptionTab && product.description) {
    // Convert markdown to HTML (simplified)
    const htmlDescription = product.description
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/\n/gim, '<br>');
    
    descriptionTab.innerHTML = htmlDescription;
  }
  
  // Details tab
  const detailsTab = document.getElementById('productDetails');
  if (detailsTab) {
    detailsTab.innerHTML = `
      <div class="detail-item">
        <div class="detail-label">SKU</div>
        <div class="detail-value">${product.sku}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Category</div>
        <div class="detail-value">${getCategoryName(product.category)}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Made In</div>
        <div class="detail-value">${product.made_in}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Dimensions</div>
        <div class="detail-value">${product.dimensions}</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">Weight</div>
        <div class="detail-value">${product.weight}g</div>
      </div>
      <div class="detail-item">
        <div class="detail-label">In Stock</div>
        <div class="detail-value">${product.stock_quantity} pieces</div>
      </div>
    `;
  }
}

/**
 * Bind product interaction events
 */
function bindProductInteractionEvents() {
  // Image gallery
  const thumbnails = document.querySelectorAll('.thumbnail');
  thumbnails.forEach(thumbnail => {
    thumbnail.addEventListener('click', handleThumbnailClick);
  });
  
  // Color selection
  const colorOptions = document.querySelectorAll('.color-option');
  colorOptions.forEach(option => {
    option.addEventListener('click', handleColorSelection);
  });
  
  // Size selection
  const sizeOptions = document.querySelectorAll('.size-option:not(.unavailable)');
  sizeOptions.forEach(option => {
    option.addEventListener('click', handleSizeSelection);
  });
  
  // Quantity controls
  const decreaseBtn = document.getElementById('decreaseQty');
  const increaseBtn = document.getElementById('increaseQty');
  const quantityInput = document.getElementById('productQuantity');
  
  if (decreaseBtn) decreaseBtn.addEventListener('click', decreaseQuantity);
  if (increaseBtn) increaseBtn.addEventListener('click', increaseQuantity);
  if (quantityInput) quantityInput.addEventListener('change', handleQuantityChange);
  
  // Action buttons
  const addToCartBtn = document.getElementById('addToCartBtn');
  const buyNowBtn = document.getElementById('buyNowBtn');
  const wishlistBtn = document.getElementById('wishlistBtn');
  
  if (addToCartBtn) addToCartBtn.addEventListener('click', handleAddToCart);
  if (buyNowBtn) buyNowBtn.addEventListener('click', handleBuyNow);
  if (wishlistBtn) wishlistBtn.addEventListener('click', handleWishlist);
}

/**
 * Event handlers
 */
function handleThumbnailClick(e) {
  const thumbnail = e.currentTarget;
  const imageIndex = parseInt(thumbnail.dataset.index);
  const imageSrc = thumbnail.dataset.image;
  
  // Update main image
  const mainImage = document.getElementById('mainProductImage');
  if (mainImage) {
    mainImage.src = imageSrc;
  }
  
  // Update active thumbnail
  document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
  thumbnail.classList.add('active');
  
  currentImageIndex = imageIndex;
}

function handleColorSelection(e) {
  const colorOption = e.currentTarget;
  const colorName = colorOption.dataset.color;
  const colorImage = colorOption.dataset.image;
  
  // Update selection
  document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
  colorOption.classList.add('selected');
  
  // Update selected color display
  const selectedColorName = document.getElementById('selectedColorName');
  if (selectedColorName) {
    selectedColorName.textContent = colorName;
  }
  
  // Update main image if color has specific image
  if (colorImage) {
    const mainImage = document.getElementById('mainProductImage');
    if (mainImage) {
      mainImage.src = colorImage;
    }
  }
  
  selectedOptions.color = colorName;
}

function handleSizeSelection(e) {
  const sizeOption = e.currentTarget;
  const sizeName = sizeOption.dataset.size;
  
  // Update selection
  document.querySelectorAll('.size-option').forEach(o => o.classList.remove('selected'));
  sizeOption.classList.add('selected');
  
  // Update selected size display
  const selectedSizeName = document.getElementById('selectedSizeName');
  if (selectedSizeName) {
    selectedSizeName.textContent = sizeName;
  }
  
  selectedOptions.size = sizeName;
}

function decreaseQuantity() {
  const quantityInput = document.getElementById('productQuantity');
  if (quantityInput) {
    const currentValue = parseInt(quantityInput.value);
    if (currentValue > 1) {
      quantityInput.value = currentValue - 1;
      selectedOptions.quantity = currentValue - 1;
    }
  }
}

function increaseQuantity() {
  const quantityInput = document.getElementById('productQuantity');
  if (quantityInput) {
    const currentValue = parseInt(quantityInput.value);
    if (currentValue < 10) {
      quantityInput.value = currentValue + 1;
      selectedOptions.quantity = currentValue + 1;
    }
  }
}

function handleQuantityChange(e) {
  const value = parseInt(e.target.value);
  if (value >= 1 && value <= 10) {
    selectedOptions.quantity = value;
  } else {
    e.target.value = selectedOptions.quantity;
  }
}

function handleAddToCart() {
  if (!currentProduct) return;
  
  // Validate required selections
  if (currentProduct.colors && currentProduct.colors.length > 0 && !selectedOptions.color) {
    showNotification('Please select a color', 'warning');
    return;
  }
  
  if (currentProduct.sizes && currentProduct.sizes.length > 0 && !selectedOptions.size) {
    showNotification('Please select a size', 'warning');
    return;
  }
  
  const cartItem = {
    id: currentProduct.id,
    title: currentProduct.title,
    price: currentProduct.sale_price || currentProduct.price,
    image: currentProduct.image,
    quantity: selectedOptions.quantity,
    color: selectedOptions.color,
    size: selectedOptions.size
  };
  
  if (window.VietSilkVogue && window.VietSilkVogue.addToCart) {
    window.VietSilkVogue.addToCart(cartItem);
  }
}

function handleBuyNow() {
  if (!currentProduct) return;
  
  // Validate selections first
  if (currentProduct.colors && currentProduct.colors.length > 0 && !selectedOptions.color) {
    showNotification('Please select a color', 'warning');
    return;
  }
  
  if (currentProduct.sizes && currentProduct.sizes.length > 0 && !selectedOptions.size) {
    showNotification('Please select a size', 'warning');
    return;
  }
  
  // Show quick buy modal
  if (window.VietSilkPayment && window.VietSilkPayment.showQuickBuyModal) {
    const productData = {
      id: currentProduct.id,
      title: currentProduct.title,
      price: currentProduct.sale_price || currentProduct.price,
      image: currentProduct.image,
      quantity: selectedOptions.quantity,
      color: selectedOptions.color,
      size: selectedOptions.size
    };
    
    window.VietSilkPayment.showQuickBuyModal(productData);
  } else {
    // Fallback: add to cart and redirect
    handleAddToCart();
    setTimeout(() => {
      window.location.href = 'cart.html';
    }, 1000);
  }
}

function handleWishlist() {
  // Implement wishlist functionality
  showNotification('Added to wishlist!', 'success');
}

/**
 * Initialize product tabs
 */
function initializeProductTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', function() {
      const targetTab = this.dataset.tab;
      
      // Update button states
      tabButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');
      
      // Update panel states
      tabPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === targetTab) {
          panel.classList.add('active');
        }
      });
    });
  });
}

/**
 * Load related products
 */
async function loadRelatedProducts(category) {
  if (!productDetailElements.relatedProducts) return;
  
  try {
    // Show loading
    productDetailElements.relatedProducts.innerHTML = `
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading related products...</p>
      </div>
    `;
    
    // Simulate loading related products
    setTimeout(() => {
      productDetailElements.relatedProducts.innerHTML = `
        <div class="products-grid">
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/related-1.jpg" alt="Cherry Blossom Classic">
            </div>
            <div class="product-info">
              <div class="product-category">Classic Collection</div>
              <h3 class="product-title">
                <a href="product-detail.html?id=cherry-blossom-classic">Cherry Blossom Classic</a>
              </h3>
              <div class="product-price">
                <span class="price-current">$165.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRelatedToCart('cherry-blossom-classic', 'Cherry Blossom Classic', 165, 'assets/images/products/related-1.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
          
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/related-2.jpg" alt="Phoenix Rising">
            </div>
            <div class="product-info">
              <div class="product-category">Modern Collection</div>
              <h3 class="product-title">
                <a href="product-detail.html?id=phoenix-rising">Phoenix Rising</a>
              </h3>
              <div class="product-price">
                <span class="price-current">$175.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRelatedToCart('phoenix-rising', 'Phoenix Rising', 175, 'assets/images/products/related-2.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
          
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/related-3.jpg" alt="Ocean Breeze">
            </div>
            <div class="product-info">
              <div class="product-category">Modern Collection</div>
              <h3 class="product-title">
                <a href="product-detail.html?id=ocean-breeze">Ocean Breeze</a>
              </h3>
              <div class="product-price">
                <span class="price-current">$195.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRelatedToCart('ocean-breeze', 'Ocean Breeze', 195, 'assets/images/products/related-3.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
          
          <div class="product-card">
            <div class="product-image">
              <img src="assets/images/products/related-4.jpg" alt="Mountain Mist">
            </div>
            <div class="product-info">
              <div class="product-category">Classic Collection</div>
              <h3 class="product-title">
                <a href="product-detail.html?id=mountain-mist">Mountain Mist</a>
              </h3>
              <div class="product-price">
                <span class="price-current">$150.00</span>
              </div>
            </div>
            <div class="product-footer">
              <button class="add-to-cart-btn" onclick="addRelatedToCart('mountain-mist', 'Mountain Mist', 150, 'assets/images/products/related-4.jpg')">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      `;
    }, 1500);
    
  } catch (error) {
    console.error('Error loading related products:', error);
    productDetailElements.relatedProducts.innerHTML = '<p>Unable to load related products</p>';
  }
}

/**
 * Utility functions
 */
function bindProductDetailEvents() {
  // Update breadcrumb
  updateBreadcrumb();
}

function updatePageMetadata(product) {
  // Update page title
  document.title = `${product.title} - Viet Silk Vogue`;
  
  // Update meta description
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute('content', product.excerpt);
  }
  
  // Update breadcrumb
  const breadcrumbProduct = document.getElementById('breadcrumbProduct');
  if (breadcrumbProduct) {
    breadcrumbProduct.textContent = product.title;
  }
}

function updateBreadcrumb() {
  const breadcrumbProduct = document.getElementById('breadcrumbProduct');
  if (breadcrumbProduct && currentProduct) {
    breadcrumbProduct.textContent = currentProduct.title;
  }
}

function getCategoryName(category) {
  const categoryNames = {
    'classic': 'Classic Collection',
    'modern': 'Modern Collection',
    'limited': 'Limited Edition'
  };
  return categoryNames[category] || category;
}

function showLoadingState() {
  if (productDetailElements.productLayout) {
    productDetailElements.productLayout.innerHTML = `
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading product...</p>
      </div>
    `;
  }
}

function hideLoadingState() {
  // Loading state is hidden when product is rendered
}

function showProductNotFound() {
  if (productDetailElements.productLayout) {
    productDetailElements.productLayout.innerHTML = `
      <div class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <h2>Product Not Found</h2>
        <p>The product you're looking for doesn't exist or has been removed.</p>
        <a href="products.html" class="btn btn-primary">Browse All Products</a>
      </div>
    `;
  }
}

function showErrorState() {
  if (productDetailElements.productLayout) {
    productDetailElements.productLayout.innerHTML = `
      <div class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <h2>Unable to Load Product</h2>
        <p>There was an error loading the product. Please try refreshing the page.</p>
        <button class="btn btn-primary" onclick="location.reload()">Refresh Page</button>
      </div>
    `;
  }
}

function showNotification(message, type = 'info') {
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification(message, type);
  } else {
    alert(message);
  }
}

// Global function to add related products to cart
window.addRelatedToCart = function(id, title, price, image) {
  if (window.VietSilkVogue && window.VietSilkVogue.addToCart) {
    window.VietSilkVogue.addToCart({
      id: id,
      title: title,
      price: price,
      image: image,
      quantity: 1
    });
  }
};
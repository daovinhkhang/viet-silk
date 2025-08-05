/**
 * Viet Silk Vogue - Products JavaScript
 * Handles product loading, filtering, and display from Netlify CMS
 */

// Global variables
let allProducts = [];
let filteredProducts = [];
let currentFilters = {
  category: '',
  priceMin: '',
  priceMax: '',
  colors: [],
  sizes: [],
  search: ''
};
let currentSort = 'featured';
let currentView = 'grid';
let productsPerPage = 12;
let currentPage = 1;

// DOM elements
const productElements = {
  productsGrid: null,
  productsCount: null,
  sortSelect: null,
  viewButtons: null,
  filterInputs: null,
  activeFilters: null,
  loadMoreBtn: null,
  noResults: null,
  loadingSpinner: null
};

/**
 * Initialize products functionality
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeProductElements();
  bindProductEvents();
  parseURLParameters();
  loadProducts();
});

/**
 * Initialize DOM elements
 */
function initializeProductElements() {
  productElements.productsGrid = document.getElementById('productsGrid');
  productElements.productsCount = document.getElementById('productsCount');
  productElements.sortSelect = document.getElementById('sortSelect');
  productElements.viewButtons = document.querySelectorAll('.view-btn');
  productElements.activeFilters = document.getElementById('activeFilters');
  productElements.loadMoreBtn = document.getElementById('loadMoreBtn');
  productElements.noResults = document.getElementById('noResults');
  productElements.loadingSpinner = document.querySelector('.loading-spinner');
  
  // Filter inputs
  productElements.filterInputs = {
    category: document.querySelectorAll('input[name="category"]'),
    priceMin: document.getElementById('priceMin'),
    priceMax: document.getElementById('priceMax'),
    colors: document.querySelectorAll('input[name="color"]'),
    sizes: document.querySelectorAll('input[name="size"]')
  };
}

/**
 * Bind event listeners
 */
function bindProductEvents() {
  // Sort functionality
  if (productElements.sortSelect) {
    productElements.sortSelect.addEventListener('change', handleSortChange);
  }
  
  // View toggle
  productElements.viewButtons.forEach(btn => {
    btn.addEventListener('click', handleViewChange);
  });
  
  // Filter inputs
  if (productElements.filterInputs.category) {
    productElements.filterInputs.category.forEach(input => {
      input.addEventListener('change', handleCategoryFilter);
    });
  }
  
  // Price filter
  const priceApplyBtn = document.getElementById('applyPriceFilter');
  if (priceApplyBtn) {
    priceApplyBtn.addEventListener('click', handlePriceFilter);
  }
  
  // Size and color filters
  if (productElements.filterInputs.sizes) {
    productElements.filterInputs.sizes.forEach(input => {
      input.addEventListener('change', handleSizeFilter);
    });
  }
  
  if (productElements.filterInputs.colors) {
    productElements.filterInputs.colors.forEach(input => {
      input.addEventListener('change', handleColorFilter);
    });
  }
  
  // Clear filters
  const clearFiltersBtn = document.getElementById('clearFilters');
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', clearAllFilters);
  }
  
  // Load more
  if (productElements.loadMoreBtn) {
    productElements.loadMoreBtn.addEventListener('click', loadMoreProducts);
  }
  
  // Mobile filter toggle
  const filterToggle = document.getElementById('filterToggle');
  const sidebar = document.querySelector('.products-sidebar');
  if (filterToggle && sidebar) {
    filterToggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }
}

/**
 * Parse URL parameters for initial filters
 */
function parseURLParameters() {
  const urlParams = new URLSearchParams(window.location.search);
  
  // Category filter
  const category = urlParams.get('category');
  if (category) {
    currentFilters.category = category;
    updatePageTitle(category);
  }
  
  // Search query
  const search = urlParams.get('search');
  if (search) {
    currentFilters.search = search;
    updatePageTitle('Search Results');
  }
  
  // Update filter UI
  updateFilterUI();
}

/**
 * Load products from Netlify CMS
 */
async function loadProducts() {
  try {
    showLoadingState();
    
    // In a real implementation, this would fetch from Netlify CMS API
    // For now, we'll simulate the data structure
    const products = await fetchProductsFromCMS();
    
    allProducts = products;
    applyFilters();
    renderProducts();
    updateProductsCount();
    hideLoadingState();
    
  } catch (error) {
    console.error('Error loading products:', error);
    showErrorState();
  }
}

/**
 * Simulate fetching products from Netlify CMS
 * In production, this would be replaced with actual CMS API calls
 */
async function fetchProductsFromCMS() {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Sample product data structure matching Netlify CMS
  return [
    {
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
        'assets/images/products/lotus-classic-2.jpg',
        'assets/images/products/lotus-classic-3.jpg'
      ],
      excerpt: 'Elegant lotus pattern on premium Vietnamese silk, perfect for any occasion.',
      description: '# Lotus Garden Classic Silk Scarf\n\nOur signature lotus garden design captures the essence of Vietnamese beauty and elegance. Hand-crafted by master artisans in Hanoi, this scarf features:\n\n- Premium 100% Vietnamese silk\n- Traditional lotus motif\n- Hand-rolled edges\n- Vibrant, lasting colors\n\nPerfect for adding sophistication to any outfit.',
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
      care_instructions: ['Dry clean recommended', 'Or hand wash in cold water', 'Lay flat to dry'],
      made_in: 'Vietnam',
      weight: 85,
      dimensions: '90x90cm',
      date: '2024-01-15',
      draft: false
    },
    {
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
        'assets/images/products/bamboo-modern-2.jpg',
        'assets/images/products/bamboo-modern-3.jpg'
      ],
      excerpt: 'Contemporary bamboo design with geometric patterns for the modern woman.',
      description: '# Bamboo Breeze Modern Silk Scarf\n\nA fresh take on traditional Vietnamese motifs, this modern scarf features:\n\n- Abstract bamboo patterns\n- Contemporary color palette\n- Lightweight premium silk\n- Versatile styling options\n\nIdeal for the fashion-forward individual who appreciates both tradition and innovation.',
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
      date: '2024-01-20',
      draft: false
    },
    {
      id: 'silk-scarf-dragon-limited',
      title: 'Golden Dragon Limited Edition',
      sku: 'VSV-LE-001',
      price: 350.00,
      sale_price: null,
      category: 'limited',
      featured: true,
      in_stock: true,
      stock_quantity: 3,
      image: 'assets/images/products/dragon-limited.jpg',
      gallery: [
        'assets/images/products/dragon-limited-2.jpg',
        'assets/images/products/dragon-limited-3.jpg',
        'assets/images/products/dragon-limited-4.jpg'
      ],
      excerpt: 'Exclusive golden dragon design with hand-embroidered details.',
      description: '# Golden Dragon Limited Edition\n\nOur most exclusive piece, featuring:\n\n- Hand-embroidered gold thread details\n- Traditional dragon motif\n- Ultra-premium silk quality\n- Limited to 50 pieces worldwide\n- Certificate of authenticity included\n\nA true collector\'s item for those who appreciate the finest craftsmanship.',
      colors: [
        { name: 'Imperial Gold', code: '#d4af37', image: 'assets/images/products/dragon-gold.jpg' }
      ],
      sizes: [
        { size: 'Large (110x110cm)', available: true }
      ],
      materials: ['100% Vietnamese Silk', 'Hand-embroidered gold thread', 'Hand-rolled edges'],
      care_instructions: ['Professional dry cleaning only', 'Store flat in tissue paper'],
      made_in: 'Vietnam',
      weight: 120,
      dimensions: '110x110cm',
      date: '2024-01-10',
      draft: false
    },
    // Add more sample products...
    {
      id: 'silk-scarf-cherry-classic',
      title: 'Cherry Blossom Classic Scarf',
      sku: 'VSV-003',
      price: 165.00,
      sale_price: null,
      category: 'classic',
      featured: false,
      in_stock: true,
      stock_quantity: 20,
      image: 'assets/images/products/cherry-classic.jpg',
      gallery: ['assets/images/products/cherry-classic-2.jpg'],
      excerpt: 'Delicate cherry blossom pattern in soft pastels.',
      description: '# Cherry Blossom Classic Scarf\n\nCapturing the beauty of spring with delicate cherry blossoms.',
      colors: [
        { name: 'Soft Pink', code: '#f8bbd9', image: 'assets/images/products/cherry-pink.jpg' },
        { name: 'Ivory White', code: '#fffbf0', image: 'assets/images/products/cherry-white.jpg' }
      ],
      sizes: [
        { size: 'Small (70x70cm)', available: true },
        { size: 'Medium (90x90cm)', available: true }
      ],
      materials: ['100% Vietnamese Silk'],
      care_instructions: ['Dry clean recommended'],
      made_in: 'Vietnam',
      weight: 75,
      dimensions: '90x90cm',
      date: '2024-01-25',
      draft: false
    }
  ];
}

/**
 * Apply current filters to products
 */
function applyFilters() {
  filteredProducts = allProducts.filter(product => {
    // Category filter
    if (currentFilters.category && product.category !== currentFilters.category) {
      return false;
    }
    
    // Price filter
    if (currentFilters.priceMin && product.price < parseFloat(currentFilters.priceMin)) {
      return false;
    }
    if (currentFilters.priceMax && product.price > parseFloat(currentFilters.priceMax)) {
      return false;
    }
    
    // Search filter
    if (currentFilters.search) {
      const searchTerm = currentFilters.search.toLowerCase();
      const searchableText = `${product.title} ${product.excerpt} ${product.description}`.toLowerCase();
      if (!searchableText.includes(searchTerm)) {
        return false;
      }
    }
    
    // Size filter
    if (currentFilters.sizes.length > 0) {
      const productSizes = product.sizes?.map(s => s.size) || [];
      const hasMatchingSize = currentFilters.sizes.some(size => 
        productSizes.includes(size)
      );
      if (!hasMatchingSize) {
        return false;
      }
    }
    
    // Color filter (simplified - in real implementation would be more complex)
    if (currentFilters.colors.length > 0) {
      const productColors = product.colors?.map(c => c.name.toLowerCase()) || [];
      const hasMatchingColor = currentFilters.colors.some(color => 
        productColors.includes(color.toLowerCase())
      );
      if (!hasMatchingColor) {
        return false;
      }
    }
    
    return true;
  });
  
  // Apply sorting
  applySorting();
  
  // Reset pagination
  currentPage = 1;
  
  // Update active filters display
  updateActiveFiltersDisplay();
}

/**
 * Apply sorting to filtered products
 */
function applySorting() {
  switch (currentSort) {
    case 'name-asc':
      filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'name-desc':
      filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case 'price-asc':
      filteredProducts.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
      break;
    case 'price-desc':
      filteredProducts.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
      break;
    case 'newest':
      filteredProducts.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
    case 'featured':
    default:
      filteredProducts.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.date) - new Date(a.date);
      });
      break;
  }
}

/**
 * Render products to the grid
 */
function renderProducts(append = false) {
  if (!productElements.productsGrid) return;
  
  const startIndex = append ? (currentPage - 1) * productsPerPage : 0;
  const endIndex = currentPage * productsPerPage;
  const productsToShow = filteredProducts.slice(startIndex, endIndex);
  
  if (productsToShow.length === 0 && !append) {
    showNoResults();
    return;
  }
  
  hideNoResults();
  
  const productsHTML = productsToShow.map(product => createProductCard(product)).join('');
  
  if (append) {
    productElements.productsGrid.insertAdjacentHTML('beforeend', productsHTML);
  } else {
    productElements.productsGrid.innerHTML = productsHTML;
  }
  
  // Update view class
  productElements.productsGrid.className = `products-grid ${currentView}-view`;
  
  // Show/hide load more button
  updateLoadMoreButton();
  
  // Bind add to cart events
  bindAddToCartEvents();
}

/**
 * Create HTML for a product card
 */
function createProductCard(product) {
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const finalPrice = product.sale_price || product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.sale_price / product.price) * 100) : 0;
  
  return `
    <div class="product-card" data-product-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.title}" loading="lazy">
        
        ${product.featured ? '<div class="product-badge featured">Featured</div>' : ''}
        ${hasDiscount ? '<div class="product-badge sale">Sale</div>' : ''}
        ${!product.in_stock ? '<div class="product-badge out-of-stock">Out of Stock</div>' : ''}
        
        <div class="product-actions">
          <button class="product-action-btn quick-view-btn" title="Quick View" data-product-id="${product.id}">
            <i class="fas fa-eye"></i>
          </button>
          <button class="product-action-btn wishlist-btn" title="Add to Wishlist">
            <i class="fas fa-heart"></i>
          </button>
        </div>
      </div>
      
      <div class="product-info">
        <div class="product-category">${getCategoryName(product.category)}</div>
        <h3 class="product-title">
          <a href="product-detail.html?id=${product.id}">${product.title}</a>
        </h3>
        <p class="product-excerpt">${product.excerpt}</p>
        
        <div class="product-price">
          <span class="price-current">$${finalPrice.toFixed(2)}</span>
          ${hasDiscount ? `<span class="price-original">$${product.price.toFixed(2)}</span>` : ''}
          ${hasDiscount ? `<span class="price-discount">-${discountPercent}%</span>` : ''}
        </div>
        
        ${product.colors && product.colors.length > 0 ? `
          <div class="product-colors">
            ${product.colors.slice(0, 4).map(color => `
              <div class="product-color" style="background-color: ${color.code}" title="${color.name}"></div>
            `).join('')}
            ${product.colors.length > 4 ? '<span class="color-more">+' + (product.colors.length - 4) + '</span>' : ''}
          </div>
        ` : ''}
      </div>
      
      <div class="product-footer">
        <button class="add-to-cart-btn" 
                data-product-id="${product.id}" 
                ${!product.in_stock ? 'disabled' : ''}>
          ${product.in_stock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  `;
}

/**
 * Get display name for category
 */
function getCategoryName(category) {
  const categoryNames = {
    'classic': 'Classic Collection',
    'modern': 'Modern Collection',
    'limited': 'Limited Edition'
  };
  return categoryNames[category] || category;
}

/**
 * Bind add to cart events
 */
function bindAddToCartEvents() {
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn:not([disabled])');
  
  addToCartButtons.forEach(button => {
    button.addEventListener('click', function() {
      const productId = this.dataset.productId;
      const product = allProducts.find(p => p.id === productId);
      
      if (product && window.VietSilkVogue) {
        window.VietSilkVogue.addToCart({
          id: product.id,
          title: product.title,
          price: product.sale_price || product.price,
          image: product.image,
          quantity: 1
        });
      }
    });
  });
  
  // Bind quick view events
  const quickViewButtons = document.querySelectorAll('.quick-view-btn');
  quickViewButtons.forEach(button => {
    button.addEventListener('click', function() {
      const productId = this.dataset.productId;
      // Open quick view modal or redirect to product detail
      window.location.href = `product-detail.html?id=${productId}`;
    });
  });
}

/**
 * Event handlers
 */
function handleSortChange(e) {
  currentSort = e.target.value;
  applyFilters();
  renderProducts();
  updateProductsCount();
}

function handleViewChange(e) {
  const newView = e.target.dataset.view;
  if (newView) {
    currentView = newView;
    
    // Update button states
    productElements.viewButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === newView);
    });
    
    // Update grid class
    if (productElements.productsGrid) {
      productElements.productsGrid.className = `products-grid ${newView}-view`;
    }
  }
}

function handleCategoryFilter(e) {
  currentFilters.category = e.target.value;
  applyFilters();
  renderProducts();
  updateProductsCount();
  updateURL();
}

function handlePriceFilter() {
  const minPrice = productElements.filterInputs.priceMin?.value || '';
  const maxPrice = productElements.filterInputs.priceMax?.value || '';
  
  currentFilters.priceMin = minPrice;
  currentFilters.priceMax = maxPrice;
  
  applyFilters();
  renderProducts();
  updateProductsCount();
}

function handleSizeFilter(e) {
  const size = e.target.value;
  if (e.target.checked) {
    if (!currentFilters.sizes.includes(size)) {
      currentFilters.sizes.push(size);
    }
  } else {
    currentFilters.sizes = currentFilters.sizes.filter(s => s !== size);
  }
  
  applyFilters();
  renderProducts();
  updateProductsCount();
}

function handleColorFilter(e) {
  const color = e.target.value;
  if (e.target.checked) {
    if (!currentFilters.colors.includes(color)) {
      currentFilters.colors.push(color);
    }
  } else {
    currentFilters.colors = currentFilters.colors.filter(c => c !== color);
  }
  
  applyFilters();
  renderProducts();
  updateProductsCount();
}

function clearAllFilters() {
  // Reset filters
  currentFilters = {
    category: '',
    priceMin: '',
    priceMax: '',
    colors: [],
    sizes: [],
    search: ''
  };
  
  // Reset UI
  updateFilterUI();
  
  // Apply and render
  applyFilters();
  renderProducts();
  updateProductsCount();
  updateURL();
}

function loadMoreProducts() {
  currentPage++;
  renderProducts(true);
}

/**
 * UI update functions
 */
function updateProductsCount() {
  if (productElements.productsCount) {
    const count = filteredProducts.length;
    const itemText = count === 1 ? 'item' : 'items';
    productElements.productsCount.textContent = `${count} ${itemText} found`;
  }
}

function updateFilterUI() {
  // Update category radio buttons
  if (productElements.filterInputs.category) {
    productElements.filterInputs.category.forEach(input => {
      input.checked = input.value === currentFilters.category;
    });
  }
  
  // Update price inputs
  if (productElements.filterInputs.priceMin) {
    productElements.filterInputs.priceMin.value = currentFilters.priceMin;
  }
  if (productElements.filterInputs.priceMax) {
    productElements.filterInputs.priceMax.value = currentFilters.priceMax;
  }
  
  // Update size checkboxes
  if (productElements.filterInputs.sizes) {
    productElements.filterInputs.sizes.forEach(input => {
      input.checked = currentFilters.sizes.includes(input.value);
    });
  }
  
  // Update color checkboxes
  if (productElements.filterInputs.colors) {
    productElements.filterInputs.colors.forEach(input => {
      input.checked = currentFilters.colors.includes(input.value);
    });
  }
}

function updateActiveFiltersDisplay() {
  if (!productElements.activeFilters) return;
  
  const activeFilters = [];
  
  // Add active filters
  if (currentFilters.category) {
    activeFilters.push({
      type: 'category',
      value: currentFilters.category,
      label: getCategoryName(currentFilters.category)
    });
  }
  
  if (currentFilters.priceMin || currentFilters.priceMax) {
    const min = currentFilters.priceMin || '0';
    const max = currentFilters.priceMax || '∞';
    activeFilters.push({
      type: 'price',
      value: 'price-range',
      label: `Price: $${min} - $${max}`
    });
  }
  
  currentFilters.sizes.forEach(size => {
    activeFilters.push({
      type: 'size',
      value: size,
      label: size
    });
  });
  
  currentFilters.colors.forEach(color => {
    activeFilters.push({
      type: 'color',
      value: color,
      label: color
    });
  });
  
  if (currentFilters.search) {
    activeFilters.push({
      type: 'search',
      value: currentFilters.search,
      label: `Search: "${currentFilters.search}"`
    });
  }
  
  // Render active filters
  if (activeFilters.length > 0) {
    const filtersHTML = activeFilters.map(filter => `
      <div class="filter-tag">
        ${filter.label}
        <button onclick="removeFilter('${filter.type}', '${filter.value}')">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `).join('');
    
    productElements.activeFilters.innerHTML = filtersHTML;
  } else {
    productElements.activeFilters.innerHTML = '';
  }
}

function updateLoadMoreButton() {
  if (!productElements.loadMoreBtn) return;
  
  const totalShown = currentPage * productsPerPage;
  const hasMore = totalShown < filteredProducts.length;
  
  if (hasMore) {
    productElements.loadMoreBtn.style.display = 'block';
  } else {
    productElements.loadMoreBtn.style.display = 'none';
  }
}

function showLoadingState() {
  if (productElements.loadingSpinner) {
    productElements.loadingSpinner.style.display = 'flex';
  }
  if (productElements.productsGrid) {
    productElements.productsGrid.style.display = 'none';
  }
}

function hideLoadingState() {
  if (productElements.loadingSpinner) {
    productElements.loadingSpinner.style.display = 'none';
  }
  if (productElements.productsGrid) {
    productElements.productsGrid.style.display = 'grid';
  }
}

function showNoResults() {
  if (productElements.noResults) {
    productElements.noResults.style.display = 'block';
  }
  if (productElements.productsGrid) {
    productElements.productsGrid.style.display = 'none';
  }
}

function hideNoResults() {
  if (productElements.noResults) {
    productElements.noResults.style.display = 'none';
  }
}

function showErrorState() {
  if (productElements.productsGrid) {
    productElements.productsGrid.innerHTML = `
      <div class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <h3>Unable to load products</h3>
        <p>Please try refreshing the page or contact us if the problem persists.</p>
        <button class="btn btn-primary" onclick="location.reload()">Refresh Page</button>
      </div>
    `;
    productElements.productsGrid.style.display = 'flex';
  }
  hideLoadingState();
}

function updatePageTitle(category) {
  const titleElement = document.getElementById('pageTitle');
  const subtitleElement = document.getElementById('pageSubtitle');
  
  if (category && titleElement) {
    const categoryTitles = {
      'classic': 'Classic Collection',
      'modern': 'Modern Collection',
      'limited': 'Limited Edition',
      'Search Results': 'Search Results'
    };
    
    titleElement.textContent = categoryTitles[category] || category;
    
    if (subtitleElement) {
      const subtitles = {
        'classic': 'Timeless elegance meets traditional craftsmanship',
        'modern': 'Contemporary designs for the fashion-forward',
        'limited': 'Exclusive pieces for discerning collectors',
        'Search Results': 'Find your perfect silk scarf'
      };
      
      subtitleElement.textContent = subtitles[category] || 'Discover beautiful Vietnamese silk scarves';
    }
  }
}

function updateURL() {
  const params = new URLSearchParams();
  
  if (currentFilters.category) {
    params.set('category', currentFilters.category);
  }
  
  if (currentFilters.search) {
    params.set('search', currentFilters.search);
  }
  
  const newURL = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
  window.history.replaceState({}, '', newURL);
}

/**
 * Global function to remove individual filters
 */
window.removeFilter = function(type, value) {
  switch (type) {
    case 'category':
      currentFilters.category = '';
      break;
    case 'price':
      currentFilters.priceMin = '';
      currentFilters.priceMax = '';
      break;
    case 'size':
      currentFilters.sizes = currentFilters.sizes.filter(s => s !== value);
      break;
    case 'color':
      currentFilters.colors = currentFilters.colors.filter(c => c !== value);
      break;
    case 'search':
      currentFilters.search = '';
      break;
  }
  
  updateFilterUI();
  applyFilters();
  renderProducts();
  updateProductsCount();
  updateURL();
};

// Load featured products for homepage
window.loadFeaturedProducts = async function(containerId, limit = 8) {
  try {
    const products = await fetchProductsFromCMS();
    const featuredProducts = products.filter(p => p.featured).slice(0, limit);
    const container = document.getElementById(containerId);
    
    if (container) {
      container.innerHTML = featuredProducts.map(product => createProductCard(product)).join('');
      
      // Bind events
      bindAddToCartEvents();
    }
  } catch (error) {
    console.error('Error loading featured products:', error);
  }
};
/**
 * Viet Silk Vogue - Filters JavaScript
 * Handles advanced filtering functionality for products
 */

// Filter state management
let filterState = {
  categories: [],
  priceRange: { min: null, max: null },
  colors: [],
  sizes: [],
  materials: [],
  availability: null,
  sortBy: 'featured',
  searchQuery: ''
};

// Available filter options
const filterOptions = {
  categories: [
    { value: 'classic', label: 'Classic Collection' },
    { value: 'modern', label: 'Modern Collection' },
    { value: 'limited', label: 'Limited Edition' }
  ],
  colors: [
    { value: 'blue', label: 'Blue', code: '#1e40af' },
    { value: 'green', label: 'Green', code: '#059669' },
    { value: 'orange', label: 'Orange', code: '#ea580c' },
    { value: 'pink', label: 'Pink', code: '#f472b6' },
    { value: 'gray', label: 'Gray', code: '#374151' },
    { value: 'white', label: 'White', code: '#ffffff' },
    { value: 'gold', label: 'Gold', code: '#d4af37' }
  ],
  sizes: [
    { value: 'small', label: 'Small (70x70cm)' },
    { value: 'medium', label: 'Medium (90x90cm)' },
    { value: 'large', label: 'Large (110x110cm)' }
  ],
  materials: [
    { value: 'silk', label: '100% Vietnamese Silk' },
    { value: 'handwoven', label: 'Hand-woven' },
    { value: 'embroidered', label: 'Hand-embroidered' }
  ],
  sortOptions: [
    { value: 'featured', label: 'Featured' },
    { value: 'name-asc', label: 'Name A-Z' },
    { value: 'name-desc', label: 'Name Z-A' },
    { value: 'price-asc', label: 'Price Low to High' },
    { value: 'price-desc', label: 'Price High to Low' },
    { value: 'newest', label: 'Newest First' },
    { value: 'rating', label: 'Highest Rated' }
  ]
};

/**
 * Initialize filters functionality
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeFilterUI();
  bindFilterEvents();
  loadFilterStateFromURL();
  populateColorOptions();
});

/**
 * Initialize filter UI elements
 */
function initializeFilterUI() {
  // Initialize price range slider if available
  initializePriceRange();
  
  // Initialize mobile filter toggle
  initializeMobileFilters();
  
  // Initialize filter persistence
  loadSavedFilters();
}

/**
 * Initialize price range functionality
 */
function initializePriceRange() {
  const priceMinInput = document.getElementById('priceMin');
  const priceMaxInput = document.getElementById('priceMax');
  const applyPriceBtn = document.getElementById('applyPriceFilter');
  
  if (priceMinInput && priceMaxInput && applyPriceBtn) {
    // Set default values based on product range
    priceMinInput.placeholder = '0';
    priceMaxInput.placeholder = '500';
    
    // Apply price filter
    applyPriceBtn.addEventListener('click', function() {
      const minValue = parseFloat(priceMinInput.value) || null;
      const maxValue = parseFloat(priceMaxInput.value) || null;
      
      if (minValue && maxValue && minValue > maxValue) {
        showNotification('Minimum price cannot be greater than maximum price', 'warning');
        return;
      }
      
      updatePriceFilter(minValue, maxValue);
    });
    
    // Apply on Enter key
    [priceMinInput, priceMaxInput].forEach(input => {
      input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          applyPriceBtn.click();
        }
      });
    });
  }
}

/**
 * Initialize mobile filters
 */
function initializeMobileFilters() {
  const filterToggle = document.getElementById('filterToggle');
  const filterSidebar = document.querySelector('.products-sidebar');
  const filterClose = document.createElement('button');
  
  if (filterToggle && filterSidebar) {
    // Create close button for mobile
    filterClose.className = 'filter-close';
    filterClose.innerHTML = '<i class="fas fa-times"></i>';
    filterClose.setAttribute('aria-label', 'Close filters');
    
    // Insert close button at the top of sidebar
    filterSidebar.insertBefore(filterClose, filterSidebar.firstChild);
    
    // Toggle filter sidebar
    filterToggle.addEventListener('click', function() {
      filterSidebar.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
    
    // Close filter sidebar
    filterClose.addEventListener('click', function() {
      filterSidebar.classList.remove('active');
      document.body.style.overflow = '';
    });
    
    // Close on backdrop click
    filterSidebar.addEventListener('click', function(e) {
      if (e.target === filterSidebar) {
        filterSidebar.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
}

/**
 * Populate color options dynamically
 */
function populateColorOptions() {
  const colorContainer = document.getElementById('colorOptions');
  
  if (colorContainer) {
    const colorsHTML = filterOptions.colors.map(color => `
      <div class="color-option" 
           data-color="${color.value}" 
           style="background-color: ${color.code}"
           title="${color.label}"
           role="button"
           tabindex="0"
           aria-label="Filter by ${color.label}">
      </div>
    `).join('');
    
    colorContainer.innerHTML = colorsHTML;
    
    // Bind color filter events
    const colorOptions = colorContainer.querySelectorAll('.color-option');
    colorOptions.forEach(option => {
      option.addEventListener('click', handleColorFilter);
      option.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleColorFilter.call(this, e);
        }
      });
    });
  }
}

/**
 * Bind filter events
 */
function bindFilterEvents() {
  // Category filters
  const categoryInputs = document.querySelectorAll('input[name="category"]');
  categoryInputs.forEach(input => {
    input.addEventListener('change', handleCategoryFilter);
  });
  
  // Size filters
  const sizeInputs = document.querySelectorAll('input[name="size"]');
  sizeInputs.forEach(input => {
    input.addEventListener('change', handleSizeFilter);
  });
  
  // Availability filter
  const availabilityInputs = document.querySelectorAll('input[name="availability"]');
  availabilityInputs.forEach(input => {
    input.addEventListener('change', handleAvailabilityFilter);
  });
  
  // Clear filters
  const clearFiltersBtn = document.getElementById('clearFilters');
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', clearAllFilters);
  }
  
  // Reset filters
  const resetFiltersBtn = document.getElementById('resetFilters');
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', clearAllFilters);
  }
}

/**
 * Filter event handlers
 */
function handleCategoryFilter(e) {
  const category = e.target.value;
  
  if (e.target.checked) {
    if (!filterState.categories.includes(category)) {
      filterState.categories.push(category);
    }
  } else {
    filterState.categories = filterState.categories.filter(c => c !== category);
  }
  
  applyFilters();
}

function handleColorFilter(e) {
  const color = e.currentTarget.dataset.color;
  const colorOption = e.currentTarget;
  
  if (colorOption.classList.contains('active')) {
    colorOption.classList.remove('active');
    filterState.colors = filterState.colors.filter(c => c !== color);
  } else {
    colorOption.classList.add('active');
    if (!filterState.colors.includes(color)) {
      filterState.colors.push(color);
    }
  }
  
  applyFilters();
}

function handleSizeFilter(e) {
  const size = e.target.value;
  
  if (e.target.checked) {
    if (!filterState.sizes.includes(size)) {
      filterState.sizes.push(size);
    }
  } else {
    filterState.sizes = filterState.sizes.filter(s => s !== size);
  }
  
  applyFilters();
}

function handleAvailabilityFilter(e) {
  filterState.availability = e.target.checked ? e.target.value : null;
  applyFilters();
}

function updatePriceFilter(min, max) {
  filterState.priceRange = { min, max };
  applyFilters();
}

/**
 * Apply all active filters
 */
function applyFilters() {
  // Update URL with current filters
  updateURLWithFilters();
  
  // Save filters to localStorage
  saveFiltersToStorage();
  
  // Trigger filter event for products page
  const filterEvent = new CustomEvent('filtersChanged', {
    detail: { filters: filterState }
  });
  document.dispatchEvent(filterEvent);
  
  // Update active filters display
  updateActiveFiltersDisplay();
}

/**
 * Clear all active filters
 */
function clearAllFilters() {
  // Reset filter state
  filterState = {
    categories: [],
    priceRange: { min: null, max: null },
    colors: [],
    sizes: [],
    materials: [],
    availability: null,
    sortBy: 'featured',
    searchQuery: ''
  };
  
  // Reset UI elements
  resetFilterUI();
  
  // Apply empty filters
  applyFilters();
  
  // Show notification
  showNotification('All filters cleared', 'info');
}

/**
 * Reset filter UI to default state
 */
function resetFilterUI() {
  // Reset category checkboxes
  const categoryInputs = document.querySelectorAll('input[name="category"]');
  categoryInputs.forEach(input => { input.checked = false; });
  
  // Reset color options
  const colorOptions = document.querySelectorAll('.color-option');
  colorOptions.forEach(option => option.classList.remove('active'));
  
  // Reset size checkboxes
  const sizeInputs = document.querySelectorAll('input[name="size"]');
  sizeInputs.forEach(input => { input.checked = false; });
  
  // Reset price inputs
  const priceMinInput = document.getElementById('priceMin');
  const priceMaxInput = document.getElementById('priceMax');
  if (priceMinInput) priceMinInput.value = '';
  if (priceMaxInput) priceMaxInput.value = '';
  
  // Reset availability
  const availabilityInputs = document.querySelectorAll('input[name="availability"]');
  availabilityInputs.forEach(input => { input.checked = false; });
}

/**
 * Update active filters display
 */
function updateActiveFiltersDisplay() {
  const activeFiltersContainer = document.getElementById('activeFilters');
  if (!activeFiltersContainer) return;
  
  const activeFilters = [];
  
  // Add category filters
  filterState.categories.forEach(category => {
    const categoryOption = filterOptions.categories.find(c => c.value === category);
    if (categoryOption) {
      activeFilters.push({
        type: 'category',
        value: category,
        label: categoryOption.label
      });
    }
  });
  
  // Add price range filter
  if (filterState.priceRange.min !== null || filterState.priceRange.max !== null) {
    const min = filterState.priceRange.min || '0';
    const max = filterState.priceRange.max || '∞';
    activeFilters.push({
      type: 'price',
      value: 'price-range',
      label: `Price: $${min} - $${max}`
    });
  }
  
  // Add color filters
  filterState.colors.forEach(color => {
    const colorOption = filterOptions.colors.find(c => c.value === color);
    if (colorOption) {
      activeFilters.push({
        type: 'color',
        value: color,
        label: colorOption.label
      });
    }
  });
  
  // Add size filters
  filterState.sizes.forEach(size => {
    const sizeOption = filterOptions.sizes.find(s => s.value === size);
    if (sizeOption) {
      activeFilters.push({
        type: 'size',
        value: size,
        label: sizeOption.label
      });
    }
  });
  
  // Add availability filter
  if (filterState.availability) {
    activeFilters.push({
      type: 'availability',
      value: filterState.availability,
      label: filterState.availability === 'in-stock' ? 'In Stock' : 'All Items'
    });
  }
  
  // Add search query
  if (filterState.searchQuery) {
    activeFilters.push({
      type: 'search',
      value: filterState.searchQuery,
      label: `Search: "${filterState.searchQuery}"`
    });
  }
  
  // Render active filters
  if (activeFilters.length > 0) {
    const filtersHTML = activeFilters.map(filter => `
      <div class="filter-tag" data-filter-type="${filter.type}" data-filter-value="${filter.value}">
        <span class="filter-label">${filter.label}</span>
        <button class="filter-remove" onclick="removeFilter('${filter.type}', '${filter.value}')" aria-label="Remove ${filter.label} filter">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `).join('');
    
    activeFiltersContainer.innerHTML = `
      <div class="active-filters-header">
        <span class="active-filters-label">Active Filters:</span>
        <button class="clear-all-btn" onclick="clearAllFilters()">Clear All</button>
      </div>
      <div class="active-filters-list">
        ${filtersHTML}
      </div>
    `;
  } else {
    activeFiltersContainer.innerHTML = '';
  }
}

/**
 * Remove individual filter
 */
window.removeFilter = function(type, value) {
  switch (type) {
    case 'category':
      filterState.categories = filterState.categories.filter(c => c !== value);
      // Update UI
      const categoryInput = document.querySelector(`input[name="category"][value="${value}"]`);
      if (categoryInput) categoryInput.checked = false;
      break;
      
    case 'color':
      filterState.colors = filterState.colors.filter(c => c !== value);
      // Update UI
      const colorOption = document.querySelector(`.color-option[data-color="${value}"]`);
      if (colorOption) colorOption.classList.remove('active');
      break;
      
    case 'size':
      filterState.sizes = filterState.sizes.filter(s => s !== value);
      // Update UI
      const sizeInput = document.querySelector(`input[name="size"][value="${value}"]`);
      if (sizeInput) sizeInput.checked = false;
      break;
      
    case 'price':
      filterState.priceRange = { min: null, max: null };
      // Update UI
      const priceMinInput = document.getElementById('priceMin');
      const priceMaxInput = document.getElementById('priceMax');
      if (priceMinInput) priceMinInput.value = '';
      if (priceMaxInput) priceMaxInput.value = '';
      break;
      
    case 'availability':
      filterState.availability = null;
      // Update UI
      const availabilityInputs = document.querySelectorAll('input[name="availability"]');
      availabilityInputs.forEach(input => { input.checked = false; });
      break;
      
    case 'search':
      filterState.searchQuery = '';
      break;
  }
  
  applyFilters();
};

/**
 * URL and storage management
 */
function updateURLWithFilters() {
  const params = new URLSearchParams(window.location.search);
  
  // Update category parameter
  if (filterState.categories.length > 0) {
    params.set('category', filterState.categories.join(','));
  } else {
    params.delete('category');
  }
  
  // Update price parameters
  if (filterState.priceRange.min !== null) {
    params.set('price_min', filterState.priceRange.min.toString());
  } else {
    params.delete('price_min');
  }
  
  if (filterState.priceRange.max !== null) {
    params.set('price_max', filterState.priceRange.max.toString());
  } else {
    params.delete('price_max');
  }
  
  // Update color parameters
  if (filterState.colors.length > 0) {
    params.set('colors', filterState.colors.join(','));
  } else {
    params.delete('colors');
  }
  
  // Update size parameters
  if (filterState.sizes.length > 0) {
    params.set('sizes', filterState.sizes.join(','));
  } else {
    params.delete('sizes');
  }
  
  // Update search parameter
  if (filterState.searchQuery) {
    params.set('search', filterState.searchQuery);
  } else {
    params.delete('search');
  }
  
  // Update URL without page reload
  const newURL = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
  window.history.replaceState({}, '', newURL);
}

function loadFilterStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  
  // Load categories
  const categories = params.get('category');
  if (categories) {
    filterState.categories = categories.split(',');
  }
  
  // Load price range
  const priceMin = params.get('price_min');
  const priceMax = params.get('price_max');
  if (priceMin) filterState.priceRange.min = parseFloat(priceMin);
  if (priceMax) filterState.priceRange.max = parseFloat(priceMax);
  
  // Load colors
  const colors = params.get('colors');
  if (colors) {
    filterState.colors = colors.split(',');
  }
  
  // Load sizes
  const sizes = params.get('sizes');
  if (sizes) {
    filterState.sizes = sizes.split(',');
  }
  
  // Load search query
  const search = params.get('search');
  if (search) {
    filterState.searchQuery = search;
  }
  
  // Update UI to match loaded state
  updateUIFromFilterState();
}

function updateUIFromFilterState() {
  // Update category checkboxes
  filterState.categories.forEach(category => {
    const input = document.querySelector(`input[name="category"][value="${category}"]`);
    if (input) input.checked = true;
  });
  
  // Update price inputs
  const priceMinInput = document.getElementById('priceMin');
  const priceMaxInput = document.getElementById('priceMax');
  if (priceMinInput && filterState.priceRange.min !== null) {
    priceMinInput.value = filterState.priceRange.min;
  }
  if (priceMaxInput && filterState.priceRange.max !== null) {
    priceMaxInput.value = filterState.priceRange.max;
  }
  
  // Update color options
  filterState.colors.forEach(color => {
    const option = document.querySelector(`.color-option[data-color="${color}"]`);
    if (option) option.classList.add('active');
  });
  
  // Update size checkboxes
  filterState.sizes.forEach(size => {
    const input = document.querySelector(`input[name="size"][value="${size}"]`);
    if (input) input.checked = true;
  });
}

function saveFiltersToStorage() {
  try {
    localStorage.setItem('viet-silk-filters', JSON.stringify(filterState));
  } catch (error) {
    console.warn('Could not save filters to localStorage:', error);
  }
}

function loadSavedFilters() {
  try {
    const savedFilters = localStorage.getItem('viet-silk-filters');
    if (savedFilters) {
      const parsed = JSON.parse(savedFilters);
      // Only load saved filters if URL doesn't have filters
      const hasURLFilters = window.location.search.length > 1;
      if (!hasURLFilters) {
        filterState = { ...filterState, ...parsed };
        updateUIFromFilterState();
      }
    }
  } catch (error) {
    console.warn('Could not load saved filters:', error);
  }
}

/**
 * Utility functions
 */
function showNotification(message, type = 'info') {
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification(message, type);
  }
}

/**
 * Export filter state for use by other modules
 */
window.VietSilkFilters = {
  getFilterState: () => filterState,
  setFilterState: (newState) => {
    filterState = { ...filterState, ...newState };
    applyFilters();
  },
  clearAllFilters,
  removeFilter: window.removeFilter
};
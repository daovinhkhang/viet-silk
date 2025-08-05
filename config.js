/**
 * Viet Silk Vogue - Configuration File
 * Chứa tất cả các cấu hình quan trọng cho website
 */

// ===========================
// PAYPAL CONFIGURATION
// ===========================
window.PAYPAL_CONFIG = {
  clientId: 'AZqHIBQ3gMKxAgY0t-nfFF_CxyY4nYjYVoxfU8gYPHpOyN6v64PKyTSj0s7bxvPSocTR-6Dp4kDcBVFz',
  currency: 'USD',
  environment: 'sandbox', // Chuyển thành 'production' khi triển khai thật
  appName: 'Silk',
  
  // Thông tin người bán
  merchantInfo: {
    name: 'Viet Silk Vogue',
    email: 'silk@vietnsilkvogue.com',
    phone: '+1 (555) 123-4567'
  }
};

// ===========================
// EMAILJS CONFIGURATION
// ===========================
window.EMAILJS_CONFIG = {
  publicKey: 'jjnv vjxv cbnx yjni', // App Password Gmail được cung cấp
  serviceId: 'gmail', // Sử dụng Gmail service
  
  // Template IDs cho các loại email khác nhau
  templates: {
    orderConfirmation: 'order_confirmation',
    contactForm: 'contact_form',
    newsletter: 'newsletter_signup'
  },
  
  // Thông tin Gmail
  gmailInfo: {
    email: 'daovinhkhang08348@gmail.com',
    password: 'Khang0834684568',
    appPassword: 'jjnv vjxv cbnx yjni'
  }
};

// ===========================
// SITE CONFIGURATION
// ===========================
window.SITE_CONFIG = {
  name: 'Viet Silk Vogue',
  description: 'Premium Vietnamese Silk Scarves',
  url: 'https://vietnsilkvogue.netlify.app',
  
  // Thông tin liên hệ
  contact: {
    email: 'info@vietnsilkvogue.com',
    phone: '+1 (555) 123-4567',
    address: {
      street: '123 Silk Street',
      city: 'New York',
      state: 'NY',
      zip: '10001',
      country: 'United States'
    }
  },
  
  // Cài đặt thương mại điện tử
  ecommerce: {
    currency: 'USD',
    taxRate: 0.085, // 8.5% thuế
    freeShippingThreshold: 200.00,
    shippingRates: {
      standard: { cost: 15.00, days: '5-7' },
      express: { cost: 25.00, days: '2-3' },
      overnight: { cost: 35.00, days: '1' }
    }
  },
  
  // Chính sách
  policies: {
    returnDays: 30,
    warrantyYears: 1
  }
};

// ===========================
// NETLIFY CMS CONFIGURATION
// ===========================
window.CMS_CONFIG = {
  backend: {
    name: 'git-gateway',
    branch: 'main'
  },
  
  // Thư mục chứa media
  mediaFolder: 'assets/images/uploads',
  publicFolder: '/assets/images/uploads',
  
  // Cấu hình collections
  collections: ['products', 'blog', 'pages']
};

// ===========================
// ANALYTICS CONFIGURATION
// ===========================
window.ANALYTICS_CONFIG = {
  googleAnalytics: {
    trackingId: 'G-XXXXXXXXXX', // Thay bằng GA tracking ID thực
    enabled: true
  },
  
  // Facebook Pixel (tùy chọn)
  facebookPixel: {
    pixelId: 'XXXXXXXXXX',
    enabled: false
  }
};

// ===========================
// SOCIAL MEDIA LINKS
// ===========================
window.SOCIAL_CONFIG = {
  facebook: 'https://facebook.com/vietnsilkvogue',
  instagram: 'https://instagram.com/vietnsilkvogue',
  pinterest: 'https://pinterest.com/vietnsilkvogue',
  twitter: 'https://twitter.com/vietnsilkvogue'
};

// ===========================
// PRODUCT CATEGORIES
// ===========================
window.PRODUCT_CATEGORIES = {
  classic: {
    name: 'Classic Collection',
    description: 'Timeless designs with traditional Vietnamese motifs',
    image: '/assets/images/categories/classic.jpg'
  },
  modern: {
    name: 'Modern Collection',
    description: 'Contemporary patterns for the fashion-forward',
    image: '/assets/images/categories/modern.jpg'
  },
  limited: {
    name: 'Limited Edition',
    description: 'Exclusive pieces for discerning collectors',
    image: '/assets/images/categories/limited.jpg'
  }
};

// ===========================
// THÔNG BÁO NGƯỜI DÙNG
// ===========================
console.log('🎉 Viet Silk Vogue Configuration Loaded Successfully!');
console.log('📧 EmailJS Gmail:', window.EMAILJS_CONFIG.gmailInfo.email);
console.log('💳 PayPal Environment:', window.PAYPAL_CONFIG.environment);
console.log('🌐 Site URL:', window.SITE_CONFIG.url);

// ===========================
// KIỂM TRA CẤU HÌNH
// ===========================
function validateConfiguration() {
  const errors = [];
  
  // Kiểm tra PayPal
  if (!window.PAYPAL_CONFIG.clientId || window.PAYPAL_CONFIG.clientId === 'YOUR_CLIENT_ID') {
    errors.push('PayPal Client ID chưa được cấu hình');
  }
  
  // Kiểm tra EmailJS
  if (!window.EMAILJS_CONFIG.publicKey || window.EMAILJS_CONFIG.publicKey === 'YOUR_PUBLIC_KEY') {
    errors.push('EmailJS Public Key chưa được cấu hình');
  }
  
  // Hiển thị lỗi nếu có
  if (errors.length > 0) {
    console.warn('⚠️ Configuration Issues Found:');
    errors.forEach(error => console.warn(`- ${error}`));
  } else {
    console.log('✅ All configurations are properly set!');
  }
  
  return errors.length === 0;
}

// Chạy kiểm tra cấu hình
document.addEventListener('DOMContentLoaded', function() {
  validateConfiguration();
});

// Export cho sử dụng global
window.validateConfiguration = validateConfiguration;
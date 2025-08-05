# Viet Silk Vogue - Premium Vietnamese Silk Scarves

A professional e-commerce website for selling premium Vietnamese silk scarves, featuring a modern design inspired by ECCO's aesthetic, complete with Netlify CMS for content management, PayPal integration for payments, and EmailJS for order confirmations.

## 🌟 Features

### 🛍️ E-commerce Functionality
- **Product Catalog**: Browse products with filtering and sorting
- **Shopping Cart**: Add/remove items, quantity management
- **PayPal Integration**: Secure payment processing with provided credentials
- **Order Confirmation**: Email notifications via EmailJS
- **Responsive Design**: Mobile-first, professional layout

### 📱 User Experience
- **Modern Design**: Professional styling similar to ECCO website
- **American Style**: Clean, sophisticated English interface
- **Mobile Responsive**: Optimized for all device sizes
- **Fast Loading**: Optimized images and efficient code
- **Accessibility**: WCAG compliant design

### ⚙️ Content Management
- **Netlify CMS**: Full CRUD operations for products
- **GitHub Integration**: Content stored in repository
- **Image Management**: Upload and organize product images
- **Admin Interface**: User-friendly content editing
- **Draft System**: Preview before publishing

### 🔧 Technical Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Grid and Flexbox
- **CMS**: Netlify CMS for content management
- **Payment**: PayPal JS SDK
- **Email**: EmailJS for notifications
- **Hosting**: Netlify (recommended)

## 🚀 Quick Start

### Prerequisites
- Git
- A GitHub account
- Netlify account (for hosting and CMS)
- PayPal Developer account
- EmailJS account

### Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd viet_silk_vogue
   ```

2. **Deploy to Netlify**
   - Connect your GitHub repository to Netlify
   - Set build command: (leave empty for static site)
   - Set publish directory: `.` (root)
   - Deploy the site

3. **Configure Netlify CMS**
   - Enable Netlify Identity in your site settings
   - Enable Git Gateway in Identity settings
   - Invite yourself as an admin user
   - Access admin at `yoursite.netlify.app/admin`

4. **Set up PayPal Integration**
   - Update `assets/js/payment.js` with your PayPal credentials:
   ```javascript
   const PAYMENT_CONFIG = {
     paypal: {
       clientId: 'YOUR_PAYPAL_CLIENT_ID',
       currency: 'USD',
       environment: 'sandbox' // or 'production'
     }
   };
   ```

5. **Configure EmailJS**
   - Update email configuration in `assets/js/payment.js` and `assets/js/contact.js`:
   ```javascript
   const EMAILJS_CONFIG = {
     publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
     serviceId: 'YOUR_SERVICE_ID', 
     templateId: 'YOUR_TEMPLATE_ID'
   };
   ```

## 📁 Project Structure

```
viet_silk_vogue/
├── index.html                 # Homepage
├── products.html             # Product catalog
├── product-detail.html       # Individual product page
├── cart.html                 # Shopping cart
├── about.html                # About page
├── contact.html              # Contact page
├── admin/                    # Netlify CMS admin
│   ├── index.html
│   └── config.yml
├── assets/                   # Static assets
│   ├── css/                  # Stylesheets
│   │   ├── main.css         # Main styles
│   │   ├── responsive.css   # Responsive design
│   │   ├── products.css     # Product pages
│   │   ├── cart.css         # Cart styles
│   │   └── product-detail.css
│   ├── js/                   # JavaScript files
│   │   ├── main.js          # Core functionality
│   │   ├── products.js      # Product management
│   │   ├── cart.js          # Cart functionality
│   │   ├── payment.js       # Payment processing
│   │   ├── product-detail.js# Product detail page
│   │   └── contact.js       # Contact form
│   └── images/              # Image assets
├── _products/               # Product content (Netlify CMS)
├── _data/                   # Site configuration
│   ├── settings.yml
│   ├── homepage.yml
│   └── navigation.yml
├── netlify.toml             # Netlify configuration
└── README.md               # This file
```

## 🎨 Design Features

### Color Palette
- **Primary**: #2c3e50 (Dark blue-gray)
- **Secondary**: #c0392b (Deep red)
- **Accent**: #d4af37 (Gold)
- **Neutrals**: Various grays and whites

### Typography
- **Primary Font**: Inter (Clean, modern sans-serif)
- **Secondary Font**: Playfair Display (Elegant serif for headings)

### Components
- **Product Cards**: Hover effects, badges, quick actions
- **Navigation**: Sticky header with dropdown menus
- **Forms**: Professional styling with validation
- **Modals**: Success confirmations and interactions
- **Buttons**: Multiple styles and states

## 🛒 E-commerce Features

### Product Management
- **Categories**: Classic, Modern, Limited Edition
- **Filtering**: By category, price, color, size
- **Sorting**: Price, name, date, featured
- **Search**: Full-text product search
- **Pagination**: Load more functionality

### Shopping Cart
- **Add/Remove Items**: Full cart management
- **Quantity Control**: Increase/decrease quantities
- **Price Calculation**: Subtotal, tax, shipping
- **Persistence**: Cart saved in localStorage
- **Responsive**: Mobile-optimized cart

### Payment Processing
- **PayPal Integration**: Secure payment processing
- **Order Confirmation**: Email receipts
- **Error Handling**: User-friendly error messages
- **Security**: HTTPS and secure payment flow

## 📧 Email Configuration

### EmailJS Setup
1. Create EmailJS account
2. Set up email service (Gmail recommended)
3. Create email templates for:
   - Order confirmations
   - Contact form submissions
   - Newsletter subscriptions

### Gmail App Password
For Gmail integration, use the provided app password:
- Email: `daovinhkhang08348@gmail.com`
- App Password: `jjnv vjxv cbnx yjni`

## 🔒 Security Features

- **Content Security Policy**: Configured in netlify.toml
- **HTTPS Enforced**: Secure connections only
- **Form Validation**: Client and server-side validation
- **XSS Protection**: Input sanitization
- **CSRF Protection**: Form token validation

## 📈 Performance Optimizations

- **Lazy Loading**: Images loaded on demand
- **CSS Optimization**: Minified and optimized styles
- **JavaScript Bundling**: Efficient script loading
- **Image Optimization**: WebP support and compression
- **Caching**: Proper cache headers for static assets

## 🎯 SEO Features

- **Meta Tags**: Comprehensive meta information
- **Structured Data**: Schema.org markup
- **Sitemap**: Auto-generated sitemap
- **Robots.txt**: Search engine directives
- **Page Speed**: Optimized for Core Web Vitals

## 🌐 Browser Support

- **Chrome**: 80+
- **Firefox**: 75+
- **Safari**: 13+
- **Edge**: 80+
- **Mobile**: iOS Safari 13+, Chrome Mobile 80+

## 📱 Mobile Optimization

- **Responsive Design**: Mobile-first approach
- **Touch Interactions**: Optimized for touch devices
- **Performance**: Fast loading on mobile networks
- **User Experience**: Mobile-specific UI patterns

## 🔧 Development

### Local Development
1. Use a local server (VS Code Live Server, etc.)
2. Navigate to `http://localhost:3000`
3. For CMS testing, use Netlify Dev CLI

### Customization
- **Colors**: Update CSS custom properties in `main.css`
- **Fonts**: Change font imports in HTML head sections
- **Layout**: Modify CSS Grid and Flexbox layouts
- **Content**: Use Netlify CMS admin interface

## 🚀 Deployment

### Netlify Deployment
1. Connect GitHub repository
2. Configure build settings
3. Set environment variables
4. Enable Netlify Identity
5. Configure Git Gateway

### Environment Variables
Set in Netlify dashboard:
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `EMAILJS_PUBLIC_KEY`
- `EMAILJS_SERVICE_ID`
- `EMAILJS_TEMPLATE_ID`

## 📊 Analytics

### Google Analytics
- Configure tracking ID in `_data/settings.yml`
- Track e-commerce events
- Monitor conversion funnel

### Performance Monitoring
- Core Web Vitals tracking
- Error monitoring
- User behavior analytics

## 🐛 Troubleshooting

### Common Issues
1. **PayPal not loading**: Check client ID and network connection
2. **Images not showing**: Verify image paths and hosting
3. **CMS access denied**: Check Netlify Identity settings
4. **Email not sending**: Verify EmailJS configuration

### Debug Mode
Enable debug logging by adding `?debug=true` to URLs.

## 📄 License

This project is created for Viet Silk Vogue. All rights reserved.

## 👥 Credits

- **Design Inspiration**: ECCO website aesthetic
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (Inter, Playfair Display)
- **Payment**: PayPal JS SDK
- **Email**: EmailJS service
- **CMS**: Netlify CMS

## 📞 Support

For technical support or questions:
- **Email**: daovinhkhang08348@gmail.com
- **Documentation**: See inline code comments
- **Issues**: Create GitHub issues for bugs

---

**Viet Silk Vogue** - Premium Vietnamese Silk Scarves  
*Handcrafted Excellence • Modern Design • Authentic Heritage*
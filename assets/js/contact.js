/**
 * Viet Silk Vogue - Contact JavaScript
 * Handles contact form and EmailJS integration
 */

// Contact form configuration - Sử dụng từ config.js
const CONTACT_CONFIG = {
  emailjs: {
    serviceId: window.EMAILJS_CONFIG?.serviceId || 'gmail',
    templateId: window.EMAILJS_CONFIG?.templates?.contactForm || 'contact_form',
    publicKey: window.EMAILJS_CONFIG?.publicKey || 'jjnv vjxv cbnx yjni'
  }
};

// DOM elements
const contactElements = {
  contactForm: null,
  formSuccess: null,
  submitBtn: null,
  faqItems: null
};

/**
 * Initialize contact functionality
 */
document.addEventListener('DOMContentLoaded', function() {
  initializeContactElements();
  bindContactEvents();
  initializeFAQ();
  initializeEmailJS();
});

/**
 * Initialize DOM elements
 */
function initializeContactElements() {
  contactElements.contactForm = document.getElementById('contactForm');
  contactElements.formSuccess = document.getElementById('formSuccess');
  contactElements.submitBtn = document.getElementById('submitBtn');
  contactElements.faqItems = document.querySelectorAll('.faq-item');
}

/**
 * Initialize EmailJS
 */
function initializeEmailJS() {
  if (typeof emailjs !== 'undefined') {
    emailjs.init(CONTACT_CONFIG.emailjs.publicKey);
  }
}

/**
 * Bind contact events
 */
function bindContactEvents() {
  // Contact form submission
  if (contactElements.contactForm) {
    contactElements.contactForm.addEventListener('submit', handleContactFormSubmission);
  }
  
  // Send another message button
  const sendAnotherBtn = document.getElementById('sendAnother');
  if (sendAnotherBtn) {
    sendAnotherBtn.addEventListener('click', showContactForm);
  }
}

/**
 * Handle contact form submission
 */
async function handleContactFormSubmission(e) {
  e.preventDefault();
  
  // Get form data
  const formData = new FormData(e.target);
  const contactData = {
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    email: formData.get('email'),
    phone: formData.get('phone') || 'Not provided',
    subject: formData.get('subject'),
    message: formData.get('message'),
    newsletter: formData.get('newsletter') ? 'Yes' : 'No'
  };
  
  // Validate required fields
  if (!contactData.firstName || !contactData.lastName || !contactData.email || !contactData.subject || !contactData.message) {
    showNotification('Please fill in all required fields.', 'error');
    return;
  }
  
  // Show loading state
  showSubmitLoading();
  
  try {
    // Send email using EmailJS
    await sendContactEmail(contactData);
    
    // Show success state
    showFormSuccess();
    
    // Show notification
    showNotification('Message sent successfully! We\'ll get back to you within 24 hours.', 'success');
    
  } catch (error) {
    console.error('Contact form error:', error);
    showNotification('Failed to send message. Please try again or contact us directly.', 'error');
    hideSubmitLoading();
  }
}

/**
 * Send contact email using EmailJS
 */
async function sendContactEmail(contactData) {
  if (typeof emailjs === 'undefined') {
    throw new Error('EmailJS not available');
  }
  
  const templateParams = {
    from_name: `${contactData.firstName} ${contactData.lastName}`,
    from_email: contactData.email,
    phone: contactData.phone,
    subject: contactData.subject,
    message: contactData.message,
    newsletter_signup: contactData.newsletter,
    timestamp: new Date().toLocaleString(),
    to_name: 'Viet Silk Vogue Team',
    reply_to: contactData.email
  };
  
  const response = await emailjs.send(
    CONTACT_CONFIG.emailjs.serviceId,
    CONTACT_CONFIG.emailjs.templateId,
    templateParams
  );
  
  return response;
}

/**
 * FAQ functionality
 */
function initializeFAQ() {
  contactElements.faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    if (question) {
      question.addEventListener('click', function() {
        const isActive = item.classList.contains('active');
        
        // Close all other FAQ items
        contactElements.faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
          }
        });
        
        // Toggle current item
        item.classList.toggle('active', !isActive);
      });
    }
  });
}

/**
 * UI state management
 */
function showSubmitLoading() {
  if (contactElements.submitBtn) {
    const btnText = contactElements.submitBtn.querySelector('.btn-text');
    const btnLoading = contactElements.submitBtn.querySelector('.btn-loading');
    
    if (btnText) btnText.style.display = 'none';
    if (btnLoading) btnLoading.style.display = 'inline-flex';
    
    contactElements.submitBtn.disabled = true;
  }
}

function hideSubmitLoading() {
  if (contactElements.submitBtn) {
    const btnText = contactElements.submitBtn.querySelector('.btn-text');
    const btnLoading = contactElements.submitBtn.querySelector('.btn-loading');
    
    if (btnText) btnText.style.display = 'inline';
    if (btnLoading) btnLoading.style.display = 'none';
    
    contactElements.submitBtn.disabled = false;
  }
}

function showFormSuccess() {
  if (contactElements.contactForm) {
    contactElements.contactForm.style.display = 'none';
  }
  
  if (contactElements.formSuccess) {
    contactElements.formSuccess.style.display = 'block';
  }
}

function showContactForm() {
  if (contactElements.contactForm) {
    contactElements.contactForm.style.display = 'block';
    contactElements.contactForm.reset();
  }
  
  if (contactElements.formSuccess) {
    contactElements.formSuccess.style.display = 'none';
  }
  
  hideSubmitLoading();
}

/**
 * Notification function
 */
function showNotification(message, type = 'info') {
  if (window.VietSilkVogue && window.VietSilkVogue.showNotification) {
    window.VietSilkVogue.showNotification(message, type);
  } else {
    alert(message);
  }
}
// Registration data storage (in production, this would be handled by Supabase)
let registrations = JSON.parse(localStorage.getItem('gdg-registrations') || '[]');

// DOM Elements
const registrationSection = document.getElementById('registration-section');
const successSection = document.getElementById('success-section');
const registrationForm = document.getElementById('registration-form');
const loadingOverlay = document.getElementById('loading-overlay');
const toastContainer = document.getElementById('toast-container');

// Form Elements
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const yearSelect = document.getElementById('year');
const branchSelect = document.getElementById('branch');
const submitBtn = document.querySelector('.submit-btn');

// Admin Elements
const viewRegistrationsBtn = document.getElementById('view-registrations');
const downloadCsvBtn = document.getElementById('download-csv');
const downloadExcelBtn = document.getElementById('download-excel');
const registrationsTable = document.getElementById('registrations-table');
const registrationsTBody = document.getElementById('registrations-tbody');
const totalCountSpan = document.getElementById('total-count');
const registerAnotherBtn = document.getElementById('register-another');

// Validation Rules
const validationRules = {
  name: {
    required: true,
    minLength: 2,
    pattern: /^[a-zA-Z\s]+$/,
    message: 'Name must contain only letters and spaces (minimum 2 characters)'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address'
  },
  phone: {
    required: true,
    pattern: /^[6-9]\d{9}$/,
    message: 'Please enter a valid 10-digit Indian mobile number'
  },
  year: {
    required: true,
    message: 'Please select your year of study'
  },
  branch: {
    required: true,
    message: 'Please select your branch'
  }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  setupEventListeners();
  updateRegistrationsDisplay();
});

// Setup Event Listeners
function setupEventListeners() {
  // Form submission
  registrationForm.addEventListener('submit', handleFormSubmission);
  
  // Real-time validation
  nameInput.addEventListener('blur', () => validateField('name'));
  emailInput.addEventListener('blur', () => validateField('email'));
  phoneInput.addEventListener('blur', () => validateField('phone'));
  yearSelect.addEventListener('change', () => validateField('year'));
  branchSelect.addEventListener('change', () => validateField('branch'));
  
  // Admin actions
  viewRegistrationsBtn.addEventListener('click', toggleRegistrationsTable);
  downloadCsvBtn.addEventListener('click', downloadCSV);
  downloadExcelBtn.addEventListener('click', downloadExcel);
  registerAnotherBtn.addEventListener('click', resetForm);
}

// Form Validation
function validateField(fieldName) {
  const field = document.getElementById(fieldName);
  const errorElement = document.getElementById(`${fieldName}-error`);
  const rule = validationRules[fieldName];
  
  let isValid = true;
  let errorMessage = '';
  
  // Check if required
  if (rule.required && !field.value.trim()) {
    isValid = false;
    errorMessage = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
  }
  
  // Check pattern
  else if (field.value.trim() && rule.pattern && !rule.pattern.test(field.value.trim())) {
    isValid = false;
    errorMessage = rule.message;
  }
  
  // Check minimum length
  else if (field.value.trim() && rule.minLength && field.value.trim().length < rule.minLength) {
    isValid = false;
    errorMessage = rule.message;
  }
  
  // Update UI
  if (isValid) {
    field.classList.remove('error');
    errorElement.textContent = '';
  } else {
    field.classList.add('error');
    errorElement.textContent = errorMessage;
  }
  
  return isValid;
}

// Validate entire form
function validateForm() {
  const fields = ['name', 'email', 'phone', 'year', 'branch'];
  let isFormValid = true;
  
  fields.forEach(field => {
    if (!validateField(field)) {
      isFormValid = false;
    }
  });
  
  return isFormValid;
}

// Handle form submission
async function handleFormSubmission(event) {
  event.preventDefault();
  
  if (!validateForm()) {
    showToast('Please fix the errors and try again', 'error');
    return;
  }
  
  // Show loading state
  setLoadingState(true);
  
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Create registration object
    const registration = {
      id: Date.now().toString(),
      name: nameInput.value.trim(),
      email: emailInput.value.trim().toLowerCase(),
      phone: phoneInput.value.trim(),
      year: yearSelect.value,
      branch: branchSelect.value,
      registrationDate: new Date().toISOString()
    };
    
    // Check for duplicate email
    if (registrations.some(reg => reg.email === registration.email)) {
      throw new Error('This email is already registered for the event');
    }
    
    // Save registration
    await saveRegistration(registration);
    
    // Show success
    showSuccessMessage();
    showToast('Registration successful!', 'success');
    
  } catch (error) {
    showToast(error.message || 'Registration failed. Please try again.', 'error');
  } finally {
    setLoadingState(false);
  }
}

// Save registration (in production, this would be a Supabase API call)
async function saveRegistration(registration) {
  return new Promise((resolve, reject) => {
    try {
      registrations.push(registration);
      localStorage.setItem('gdg-registrations', JSON.stringify(registrations));
      updateRegistrationsDisplay();
      resolve(registration);
    } catch (error) {
      reject(new Error('Failed to save registration'));
    }
  });
}

// Show success message
function showSuccessMessage() {
  registrationSection.classList.add('hidden');
  successSection.classList.remove('hidden');
}

// Reset form
function resetForm() {
  registrationForm.reset();
  
  // Clear validation errors
  document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
  document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  
  // Show registration form
  successSection.classList.add('hidden');
  registrationSection.classList.remove('hidden');
}

// Set loading state
function setLoadingState(isLoading) {
  if (isLoading) {
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    loadingOverlay.classList.remove('hidden');
  } else {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
    loadingOverlay.classList.add('hidden');
  }
}

// Toggle registrations table
function toggleRegistrationsTable() {
  const isHidden = registrationsTable.classList.contains('hidden');
  
  if (isHidden) {
    registrationsTable.classList.remove('hidden');
    viewRegistrationsBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Registrations';
    populateRegistrationsTable();
  } else {
    registrationsTable.classList.add('hidden');
    viewRegistrationsBtn.innerHTML = '<i class="fas fa-users"></i> View Registrations';
  }
}

// Populate registrations table
function populateRegistrationsTable() {
  registrationsTBody.innerHTML = '';
  
  if (registrations.length === 0) {
    registrationsTBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
          No registrations found
        </td>
      </tr>
    `;
    return;
  }
  
  registrations.forEach(registration => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(registration.name)}</td>
      <td>${escapeHtml(registration.email)}</td>
      <td>${escapeHtml(registration.phone)}</td>
      <td>${escapeHtml(registration.year)}</td>
      <td>${escapeHtml(registration.branch)}</td>
      <td>${formatDate(registration.registrationDate)}</td>
    `;
    registrationsTBody.appendChild(row);
  });
}

// Update registrations display
function updateRegistrationsDisplay() {
  const count = registrations.length;
  totalCountSpan.textContent = `${count} registration${count !== 1 ? 's' : ''}`;
}

// Download CSV
function downloadCSV() {
  if (registrations.length === 0) {
    showToast('No registrations to download', 'error');
    return;
  }
  
  const headers = ['Name', 'Email', 'Phone', 'Year', 'Branch', 'Registration Date'];
  const csvContent = [
    headers.join(','),
    ...registrations.map(reg => [
      `"${reg.name}"`,
      `"${reg.email}"`,
      `"${reg.phone}"`,
      `"${reg.year}"`,
      `"${reg.branch}"`,
      `"${formatDate(reg.registrationDate)}"`
    ].join(','))
  ].join('\n');
  
  downloadFile(csvContent, 'gdg-aitr-registrations.csv', 'text/csv');
  showToast('CSV file downloaded successfully', 'success');
}

// Download Excel (CSV format with .xlsx extension for compatibility)
function downloadExcel() {
  if (registrations.length === 0) {
    showToast('No registrations to download', 'error');
    return;
  }
  
  // For a simple Excel format, we'll use CSV with Excel-compatible formatting
  const headers = ['Name', 'Email', 'Phone', 'Year', 'Branch', 'Registration Date'];
  const csvContent = [
    headers.join('\t'), // Use tabs for better Excel compatibility
    ...registrations.map(reg => [
      reg.name,
      reg.email,
      reg.phone,
      reg.year,
      reg.branch,
      formatDate(reg.registrationDate)
    ].join('\t'))
  ].join('\n');
  
  downloadFile(csvContent, 'gdg-aitr-registrations.xlsx', 'application/vnd.ms-excel');
  showToast('Excel file downloaded successfully', 'success');
}

// Download file helper
function downloadFile(content, filename, contentType) {
  const blob = new Blob([content], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

// API endpoint simulation (GET /api/registrations)
function getRegistrationsAPI() {
  return {
    success: true,
    data: registrations,
    total: registrations.length,
    message: 'Registrations retrieved successfully'
  };
}

// Expose API function to global scope for testing
window.getRegistrationsAPI = getRegistrationsAPI;

// Show toast notification
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? 'fas fa-check-circle' : 
               type === 'error' ? 'fas fa-exclamation-circle' : 
               'fas fa-info-circle';
  
  toast.innerHTML = `
    <i class="${icon}"></i>
    <span>${escapeHtml(message)}</span>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    toast.remove();
  }, 5000);
}

// Utility functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Console API for testing
console.log('GDG AITR Registration System loaded');
console.log('Test API: getRegistrationsAPI()');

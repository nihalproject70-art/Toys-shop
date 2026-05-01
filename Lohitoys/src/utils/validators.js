export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validatePhone = (phone) => {
  const re = /^[6-9]\d{9}$/;
  return re.test(phone);
};

export const validateRequired = (value) => {
  return value && value.trim().length > 0;
};

export const validatePrice = (price) => {
  return !isNaN(price) && parseFloat(price) > 0;
};

export const validateForm = (fields) => {
  const errors = {};
  
  Object.entries(fields).forEach(([key, { value, rules }]) => {
    for (const rule of rules) {
      if (rule === 'required' && !validateRequired(value)) {
        errors[key] = `${key.charAt(0).toUpperCase() + key.slice(1)} is required`;
        break;
      }
      if (rule === 'email' && !validateEmail(value)) {
        errors[key] = 'Invalid email address';
        break;
      }
      if (rule === 'password' && !validatePassword(value)) {
        errors[key] = 'Password must be at least 6 characters';
        break;
      }
      if (rule === 'phone' && value && !validatePhone(value)) {
        errors[key] = 'Invalid phone number';
        break;
      }
    }
  });

  return { isValid: Object.keys(errors).length === 0, errors };
};

export const ERROR_MESSAGES = {
  INVALID_EMAIL: "Please enter a valid email address",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
  PASSWORD_WEAK: "Password must contain at least one uppercase letter, one lowercase letter, and one number",
  PASSWORD_MISMATCH: "Passwords do not match",
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_EXISTS: "An account with this email already exists",
  NETWORK_ERROR: "Unable to connect. Please check your internet connection",
  SESSION_EXPIRED: "Your session has expired. Please sign in again",
  REQUIRED_FIELD: "This field is required"
};

export const validateEmail = (email) => {
  if (!email) return ERROR_MESSAGES.REQUIRED_FIELD;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return ERROR_MESSAGES.INVALID_EMAIL;
  }
  
  return null;
};

export const validatePassword = (password) => {
  if (!password) return ERROR_MESSAGES.REQUIRED_FIELD;
  
  if (password.length < 8) {
    return ERROR_MESSAGES.PASSWORD_TOO_SHORT;
  }
  
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  
  if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
    return ERROR_MESSAGES.PASSWORD_WEAK;
  }
  
  return null;
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return ERROR_MESSAGES.REQUIRED_FIELD;
  
  if (password !== confirmPassword) {
    return ERROR_MESSAGES.PASSWORD_MISMATCH;
  }
  
  return null;
};
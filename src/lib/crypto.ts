// Cryptographic utilities for MedSecure Hospital Management System
// Implements AES encryption, SHA-256 hashing, and Base64 encoding

// Generate a random salt for password hashing
export const generateSalt = (length: number = 16): string => {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

// Hash password with salt using SHA-256
export const hashWithSalt = async (password: string, salt: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Generate OTP code
export const generateOTP = (length: number = 6): string => {
  const digits = '0123456789';
  let otp = '';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) {
    otp += digits[array[i] % 10];
  }
  return otp;
};

// Base64 encoding
export const encodeBase64 = (str: string): string => {
  return btoa(unescape(encodeURIComponent(str)));
};

// Base64 decoding
export const decodeBase64 = (str: string): string => {
  return decodeURIComponent(escape(atob(str)));
};

// Generate a cryptographic key for AES encryption
export const generateAESKey = async (): Promise<CryptoKey> => {
  return await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
};

// Export key to string for storage
export const exportKey = async (key: CryptoKey): Promise<string> => {
  const exported = await crypto.subtle.exportKey('raw', key);
  return Array.from(new Uint8Array(exported))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

// Import key from string
export const importKey = async (keyString: string): Promise<CryptoKey> => {
  const keyData = new Uint8Array(
    keyString.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
  );
  return await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
};

// AES-GCM Encryption
export const encryptAES = async (plaintext: string, key: CryptoKey): Promise<string> => {
  const encoder = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  );
  
  // Combine IV and encrypted data
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  return Array.from(combined).map(b => b.toString(16).padStart(2, '0')).join('');
};

// AES-GCM Decryption
export const decryptAES = async (ciphertext: string, key: CryptoKey): Promise<string> => {
  const data = new Uint8Array(
    ciphertext.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
  );
  
  const iv = data.slice(0, 12);
  const encrypted = data.slice(12);
  
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encrypted
  );
  
  return new TextDecoder().decode(decrypted);
};

// Create digital signature using SHA-256 hash
export const createDigitalSignature = async (data: string, timestamp: string): Promise<string> => {
  const encoder = new TextEncoder();
  const combinedData = encoder.encode(data + timestamp);
  const hashBuffer = await crypto.subtle.digest('SHA-256', combinedData);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Verify digital signature
export const verifyDigitalSignature = async (
  data: string, 
  timestamp: string, 
  signature: string
): Promise<boolean> => {
  const expectedSignature = await createDigitalSignature(data, timestamp);
  return expectedSignature === signature;
};

// Password strength validation following NIST SP 800-63-2
export const validatePasswordStrength = (password: string): {
  valid: boolean;
  errors: string[];
  score: number;
} => {
  const errors: string[] = [];
  let score = 0;
  
  // Minimum length (NIST recommends 8+ characters)
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  } else {
    score += 1;
  }
  
  // Maximum length (NIST recommends supporting 64+)
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters');
  }
  
  // Check for uppercase
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  } else {
    score += 1;
  }
  
  // Check for lowercase
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  } else {
    score += 1;
  }
  
  // Check for numbers
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  } else {
    score += 1;
  }
  
  // Check for special characters
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  } else {
    score += 1;
  }
  
  return {
    valid: errors.length === 0,
    errors,
    score
  };
};

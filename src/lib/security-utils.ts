// File hash generation using Web Crypto API
export async function generateFileHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Get file content sample (first 1KB as base64)
export async function getFileContentSample(file: File): Promise<string> {
  const slice = file.slice(0, 1024);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary);
}

// Extract file metadata
export function getFileMetadata(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase() || '';
  return {
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || 'application/octet-stream',
    extension,
    lastModified: file.lastModified,
  };
}

// Known malicious file extensions
const DANGEROUS_EXTENSIONS = ['exe', 'bat', 'cmd', 'com', 'msi', 'scr', 'pif', 'vbs', 'js', 'jar', 'ps1'];
const SUSPICIOUS_EXTENSIONS = ['dll', 'sys', 'drv', 'reg', 'inf', 'lnk', 'hta', 'wsf'];

export function checkFileExtension(extension: string): { level: 'safe' | 'suspicious' | 'dangerous'; message: string } {
  if (DANGEROUS_EXTENSIONS.includes(extension)) {
    return { level: 'dangerous', message: `Executable file type (.${extension}) - High risk` };
  }
  if (SUSPICIOUS_EXTENSIONS.includes(extension)) {
    return { level: 'suspicious', message: `System file type (.${extension}) - Moderate risk` };
  }
  return { level: 'safe', message: 'File type appears safe' };
}

// URL analysis utilities
export function parseUrl(url: string) {
  try {
    const parsed = new URL(url);
    return {
      url,
      domain: parsed.hostname,
      protocol: parsed.protocol.replace(':', ''),
      path: parsed.pathname,
      valid: true,
    };
  } catch {
    return { url, domain: '', protocol: '', path: '', valid: false };
  }
}

// Known suspicious TLDs and patterns
const SUSPICIOUS_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.work', '.click'];
const PHISHING_KEYWORDS = ['login', 'signin', 'account', 'verify', 'secure', 'update', 'confirm', 'bank', 'paypal'];

export function quickUrlCheck(url: string): { issues: string[]; riskLevel: number } {
  const issues: string[] = [];
  let riskLevel = 0;

  const parsed = parseUrl(url);
  if (!parsed.valid) {
    return { issues: ['Invalid URL format'], riskLevel: 100 };
  }

  // Check protocol
  if (parsed.protocol !== 'https') {
    issues.push('Not using HTTPS');
    riskLevel += 20;
  }

  // Check TLD
  if (SUSPICIOUS_TLDS.some(tld => parsed.domain.endsWith(tld))) {
    issues.push('Suspicious top-level domain');
    riskLevel += 30;
  }

  // Check for IP address instead of domain
  if (/^\d+\.\d+\.\d+\.\d+$/.test(parsed.domain)) {
    issues.push('Uses IP address instead of domain name');
    riskLevel += 25;
  }

  // Check for phishing keywords
  const fullUrl = url.toLowerCase();
  const foundKeywords = PHISHING_KEYWORDS.filter(kw => fullUrl.includes(kw));
  if (foundKeywords.length > 0) {
    issues.push(`Contains sensitive keywords: ${foundKeywords.join(', ')}`);
    riskLevel += 15 * foundKeywords.length;
  }

  // Check for excessive subdomains
  const subdomains = parsed.domain.split('.').length - 2;
  if (subdomains > 2) {
    issues.push('Unusual number of subdomains');
    riskLevel += 15;
  }

  return { issues, riskLevel: Math.min(100, riskLevel) };
}

// Password strength analysis
export function analyzePassword(password: string) {
  const length = password.length;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSymbols = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  
  // Check for common patterns
  const commonPatterns = [
    /^123/, /abc/i, /password/i, /qwerty/i, /letmein/i,
    /(.)\1{2,}/, // Repeated characters
    /^[a-z]+$/i, // Only letters
    /^\d+$/, // Only numbers
  ];
  const hasCommonPatterns = commonPatterns.some(pattern => pattern.test(password));

  // Calculate entropy
  let charsetSize = 0;
  if (hasLowercase) charsetSize += 26;
  if (hasUppercase) charsetSize += 26;
  if (hasNumbers) charsetSize += 10;
  if (hasSymbols) charsetSize += 32;
  const entropy = Math.round(length * Math.log2(charsetSize || 1));

  return {
    length,
    hasLowercase,
    hasUppercase,
    hasNumbers,
    hasSymbols,
    hasCommonPatterns,
    entropy,
  };
}

// System vulnerability check
export function getSystemInfo() {
  const ua = navigator.userAgent;
  let browser = 'Unknown';
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';

  return {
    browser,
    platform: navigator.platform,
    cookiesEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack === '1',
    online: navigator.onLine,
    connectionType: (navigator as any).connection?.effectiveType || 'unknown',
    language: navigator.language,
  };
}

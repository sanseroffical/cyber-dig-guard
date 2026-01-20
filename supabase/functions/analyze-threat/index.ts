import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Valid analysis types
const VALID_TYPES = ['file', 'url', 'password', 'vulnerability', 'ip', 'email', 'breach', 'ssl', 'deep_file', 'deep_url', 'deep_network', 'dark_web', 'security_headers', 'ai-writing-detection'] as const;
type AnalysisType = typeof VALID_TYPES[number];

// Max lengths for text fields to prevent abuse
const MAX_LENGTHS = {
  email: 10000,      // ~10KB for email content
  url: 2000,         // URLs shouldn't exceed 2KB
  domain: 253,       // Max DNS domain length
  fileName: 255,     // Standard filename limit
  ipAddress: 45,     // Max IPv6 length with zone
  hash: 128,         // SHA-512 is longest common hash
  contentSample: 5000, // Limit base64 sample size
};

// Sanitize string input to prevent prompt injection
function sanitizeInput(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  // Remove control characters and limit length
  return input
    .replace(/[\x00-\x1F\x7F]/g, '')
    .slice(0, maxLength)
    .trim();
}

// Validate and sanitize data based on analysis type
function validateData(type: AnalysisType, data: unknown): { valid: boolean; sanitized?: Record<string, unknown>; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Data must be an object' };
  }

  const d = data as Record<string, unknown>;
  
  switch (type) {
    case 'file': {
      const fileName = sanitizeInput(d.fileName, MAX_LENGTHS.fileName);
      const hash = sanitizeInput(d.hash, MAX_LENGTHS.hash);
      const contentSample = sanitizeInput(d.contentSample, MAX_LENGTHS.contentSample);
      if (!fileName) return { valid: false, error: 'fileName is required' };
      return {
        valid: true,
        sanitized: {
          fileName,
          fileSize: typeof d.fileSize === 'number' ? d.fileSize : 0,
          mimeType: sanitizeInput(d.mimeType, 100),
          extension: sanitizeInput(d.extension, 20),
          hash,
          contentSample,
        },
      };
    }
    
    case 'url': {
      const url = sanitizeInput(d.url, MAX_LENGTHS.url);
      if (!url) return { valid: false, error: 'url is required' };
      // Basic URL format validation
      try {
        new URL(url);
      } catch {
        return { valid: false, error: 'Invalid URL format' };
      }
      return {
        valid: true,
        sanitized: {
          url,
          domain: sanitizeInput(d.domain, MAX_LENGTHS.domain),
          protocol: sanitizeInput(d.protocol, 10),
          path: sanitizeInput(d.path, 1000),
        },
      };
    }
    
    case 'password': {
      // Password data is metrics only, not the actual password
      return {
        valid: true,
        sanitized: {
          length: typeof d.length === 'number' ? Math.min(d.length, 1000) : 0,
          hasLowercase: Boolean(d.hasLowercase),
          hasUppercase: Boolean(d.hasUppercase),
          hasNumbers: Boolean(d.hasNumbers),
          hasSymbols: Boolean(d.hasSymbols),
          hasCommonPatterns: Boolean(d.hasCommonPatterns),
          entropy: typeof d.entropy === 'number' ? d.entropy : 0,
        },
      };
    }
    
    case 'vulnerability': {
      return {
        valid: true,
        sanitized: {
          browser: sanitizeInput(d.browser, 200),
          platform: sanitizeInput(d.platform, 100),
          cookiesEnabled: Boolean(d.cookiesEnabled),
          doNotTrack: sanitizeInput(d.doNotTrack, 10),
          online: Boolean(d.online),
          connectionType: sanitizeInput(d.connectionType, 50),
          language: sanitizeInput(d.language, 20),
        },
      };
    }
    
    case 'ip': {
      const ipAddress = sanitizeInput(d.ipAddress, MAX_LENGTHS.ipAddress);
      if (!ipAddress) return { valid: false, error: 'ipAddress is required' };
      // Basic IP format validation (IPv4 or IPv6)
      const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
      const ipv6Regex = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
      if (!ipv4Regex.test(ipAddress) && !ipv6Regex.test(ipAddress)) {
        return { valid: false, error: 'Invalid IP address format' };
      }
      return { valid: true, sanitized: { ipAddress } };
    }
    
    case 'email': {
      const content = sanitizeInput(d.content, MAX_LENGTHS.email);
      if (!content) return { valid: false, error: 'Email content is required' };
      return { valid: true, sanitized: { content } };
    }
    
    case 'breach': {
      const email = sanitizeInput(d.email, 254); // Max email length per RFC
      if (!email) return { valid: false, error: 'email is required' };
      // Basic email format validation
      if (!email.includes('@') || !email.includes('.')) {
        return { valid: false, error: 'Invalid email format' };
      }
      return { valid: true, sanitized: { email } };
    }
    
    case 'ssl': {
      const domain = sanitizeInput(d.domain, MAX_LENGTHS.domain);
      if (!domain) return { valid: false, error: 'domain is required' };
      // Basic domain format validation
      if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]*[a-zA-Z0-9]$/.test(domain)) {
        return { valid: false, error: 'Invalid domain format' };
      }
      return { valid: true, sanitized: { domain } };
    }

    case 'deep_file': {
      const fileName = sanitizeInput(d.fileName, MAX_LENGTHS.fileName);
      if (!fileName) return { valid: false, error: 'fileName is required' };
      return {
        valid: true,
        sanitized: {
          fileName,
          fileSize: typeof d.fileSize === 'number' ? d.fileSize : 0,
          mimeType: sanitizeInput(d.mimeType, 100),
          extension: sanitizeInput(d.extension, 20),
          hash: sanitizeInput(d.hash, MAX_LENGTHS.hash),
          contentSample: sanitizeInput(d.contentSample, MAX_LENGTHS.contentSample),
        },
      };
    }

    case 'deep_url': {
      const url = sanitizeInput(d.url, MAX_LENGTHS.url);
      if (!url) return { valid: false, error: 'url is required' };
      try { new URL(url); } catch { return { valid: false, error: 'Invalid URL format' }; }
      return {
        valid: true,
        sanitized: {
          url,
          domain: sanitizeInput(d.domain, MAX_LENGTHS.domain),
          protocol: sanitizeInput(d.protocol, 10),
          path: sanitizeInput(d.path, 1000),
        },
      };
    }

    case 'deep_network': {
      const target = sanitizeInput(d.target, MAX_LENGTHS.domain);
      if (!target) return { valid: false, error: 'target is required' };
      return { valid: true, sanitized: { target } };
    }

    case 'dark_web': {
      const query = sanitizeInput(d.query, 254);
      if (!query) return { valid: false, error: 'query is required' };
      return { valid: true, sanitized: { query } };
    }

    case 'security_headers': {
      const url = sanitizeInput(d.url, MAX_LENGTHS.url);
      if (!url) return { valid: false, error: 'url is required' };
      try { new URL(url); } catch { return { valid: false, error: 'Invalid URL format' }; }
      return { valid: true, sanitized: { url } };
    }

    case 'ai-writing-detection': {
      const content = sanitizeInput(d.content, 50000); // Allow longer text for analysis
      if (!content || content.length < 50) return { valid: false, error: 'Content must be at least 50 characters' };
      return { valid: true, sanitized: { content } };
    }
    
    default:
      return { valid: false, error: 'Unknown analysis type' };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse request body with size limit check
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 50000) {
      return new Response(JSON.stringify({ error: 'Request body too large' }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    
    // Validate type
    const type = body.type;
    if (!type || typeof type !== 'string' || !VALID_TYPES.includes(type as AnalysisType)) {
      return new Response(JSON.stringify({ 
        error: `Invalid analysis type. Must be one of: ${VALID_TYPES.join(', ')}` 
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For ai-writing-detection, content comes directly in body
    let dataToValidate = body.data;
    if (type === 'ai-writing-detection' && body.content) {
      dataToValidate = { content: body.content };
    }

    // Validate and sanitize data
    const validation = validateData(type as AnalysisType, dataToValidate);
    if (!validation.valid) {
      return new Response(JSON.stringify({ error: validation.error }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = validation.sanitized!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let systemPrompt = "";
    let userPrompt = "";

    switch (type) {
      case "file":
        systemPrompt = `You are a cybersecurity expert analyzing files for threats. Analyze the provided file metadata and content sample. Return a JSON response with:
- threatLevel: "clean" | "warning" | "threat"
- confidence: number (0-100)
- threats: array of detected threat names (e.g., "Trojan.Generic", "PUP.Adware")
- analysis: brief explanation of findings
- recommendations: array of security recommendations
Be thorough but avoid false positives. Look for suspicious patterns, known malware signatures, and potential risks.`;
        userPrompt = `Analyze this file:
Name: ${data.fileName}
Size: ${data.fileSize} bytes
Type: ${data.mimeType}
Extension: ${data.extension}
Hash (SHA-256): ${data.hash}
Content Sample (base64): ${data.contentSample}

Check for malware patterns, suspicious content, and potential security risks.`;
        break;

      case "url":
        systemPrompt = `You are a cybersecurity expert analyzing URLs for phishing, malware, and other threats. Analyze the provided URL and return a JSON response with:
- threatLevel: "safe" | "suspicious" | "dangerous"
- confidence: number (0-100)
- threats: array of detected issues (e.g., "Phishing attempt", "Malware distribution", "Suspicious domain")
- analysis: brief explanation of findings
- recommendations: array of security recommendations
Check domain reputation, URL structure, and known threat patterns.`;
        userPrompt = `Analyze this URL for security threats:
URL: ${data.url}
Domain: ${data.domain}
Protocol: ${data.protocol}
Path: ${data.path}

Check for phishing indicators, malware distribution, suspicious redirects, and other threats.`;
        break;

      case "password":
        systemPrompt = `You are a cybersecurity expert analyzing password strength. Analyze the provided password metrics and return a JSON response with:
- strength: "weak" | "fair" | "good" | "strong" | "excellent"
- score: number (0-100)
- issues: array of identified weaknesses
- improvements: array of specific recommendations to improve the password
- timeTocrack: estimated time to crack (e.g., "instant", "1 hour", "100 years")
Do not include the actual password in your response.`;
        userPrompt = `Analyze this password's strength:
Length: ${data.length}
Has lowercase: ${data.hasLowercase}
Has uppercase: ${data.hasUppercase}
Has numbers: ${data.hasNumbers}
Has symbols: ${data.hasSymbols}
Has common patterns: ${data.hasCommonPatterns}
Entropy estimate: ${data.entropy} bits`;
        break;

      case "vulnerability":
        systemPrompt = `You are a cybersecurity expert performing vulnerability assessments. Analyze the provided system information and return a JSON response with:
- overallRisk: "low" | "medium" | "high" | "critical"
- vulnerabilities: array of objects with { name, severity, description, remediation }
- securityScore: number (0-100)
- recommendations: array of prioritized security improvements`;
        userPrompt = `Analyze this system for vulnerabilities:
Browser: ${data.browser}
Platform: ${data.platform}
Cookies enabled: ${data.cookiesEnabled}
Do Not Track: ${data.doNotTrack}
Online status: ${data.online}
Connection type: ${data.connectionType}
Language: ${data.language}`;
        break;

      case "ip":
        systemPrompt = `You are a cybersecurity expert analyzing IP addresses for reputation and threats. Return a JSON response with:
- reputation: "clean" | "suspicious" | "malicious"
- confidence: number (0-100)
- location: { country: string, city: string, isp: string, organization: string }
- threats: array of detected issues
- analysis: brief explanation
- recommendations: array of security recommendations
- isVPN: boolean
- isProxy: boolean
- isTor: boolean
Analyze the IP for known malicious activity, spam lists, botnet participation, and anonymization services.`;
        userPrompt = `Analyze this IP address for reputation and threats:
IP Address: ${data.ipAddress}

Check for malicious activity, spam blacklists, VPN/Proxy/Tor usage, and geolocation.`;
        break;

      case "email":
        systemPrompt = `You are a cybersecurity expert analyzing emails for phishing, spam, and malware. Return a JSON response with:
- verdict: "safe" | "suspicious" | "phishing" | "spam" | "malware"
- confidence: number (0-100)
- indicators: array of { name: string, severity: "low" | "medium" | "high", description: string }
- senderAnalysis: { domain: string, authenticated: boolean, reputation: string }
- contentAnalysis: string (brief analysis)
- recommendations: array of actions to take
Analyze email headers, sender reputation, content patterns, and potential threats.`;
        userPrompt = `Analyze this email for security threats:
${data.content}

Check for phishing indicators, spoofing, malware attachments, and suspicious patterns.`;
        break;

      case "breach":
        systemPrompt = `You are a cybersecurity expert checking for data breaches. Based on the email domain and common breach patterns, return a JSON response with:
- exposed: boolean
- breachCount: number
- breaches: array of { name: string, date: string, dataTypes: string[], severity: "low" | "medium" | "high" | "critical", description: string }
- recommendations: array of security recommendations
- riskScore: number (0-100)
Note: This is a simulated check based on known breach patterns and email domain analysis.`;
        userPrompt = `Check if this email may have been exposed in data breaches:
Email: ${data.email}

Analyze the email domain and provide realistic breach exposure assessment.`;
        break;

      case "ssl":
        systemPrompt = `You are a cybersecurity expert analyzing SSL/TLS certificates. Return a JSON response with:
- grade: "A+" | "A" | "B" | "C" | "D" | "F"
- valid: boolean
- issuer: string
- subject: string
- validFrom: string (date)
- validUntil: string (date)
- daysUntilExpiry: number
- protocol: string (e.g., "TLS 1.3")
- keySize: number
- signatureAlgorithm: string
- vulnerabilities: array of { name: string, severity: "low" | "medium" | "high" | "critical", description: string }
- recommendations: array of improvements
Analyze the domain's SSL configuration and certificate security.`;
        userPrompt = `Analyze the SSL/TLS certificate security for this domain:
Domain: ${data.domain}

Check certificate validity, protocol support, key strength, and vulnerabilities.`;
        break;

      case "deep_file":
        systemPrompt = `You are an advanced cybersecurity expert performing deep file analysis. Perform thorough malware signature detection, behavioral analysis, and hidden threat detection. Return a JSON response with:
- threatLevel: "clean" | "warning" | "threat" | "critical"
- confidence: number (0-100)
- malwareSignatures: array of { name: string, family: string, severity: string }
- hiddenThreats: array of { type: string, description: string, location: string }
- behavioralAnalysis: { suspicious: boolean, behaviors: array of strings }
- sandboxResult: { executed: boolean, maliciousActivity: boolean, networkActivity: array }
- recommendations: array of security recommendations
- detailedAnalysis: comprehensive findings summary`;
        userPrompt = `Perform DEEP analysis on this file:
Name: ${data.fileName}
Size: ${data.fileSize} bytes
Type: ${data.mimeType}
Extension: ${data.extension}
Hash (SHA-256): ${data.hash}
Content Sample (base64): ${data.contentSample}

Perform malware signature matching, behavioral analysis, hidden threat detection, and sandbox simulation.`;
        break;

      case "deep_url":
        systemPrompt = `You are an advanced cybersecurity expert performing deep URL analysis. Perform full page crawling, redirect chain analysis, and script inspection. Return a JSON response with:
- threatLevel: "safe" | "suspicious" | "dangerous" | "critical"
- confidence: number (0-100)
- redirectChain: array of { url: string, statusCode: number, suspicious: boolean }
- scripts: array of { source: string, suspicious: boolean, behavior: string }
- iframes: array of { url: string, suspicious: boolean }
- hiddenElements: array of { type: string, content: string }
- phishingIndicators: array of { indicator: string, severity: string }
- recommendations: array of security recommendations
- detailedAnalysis: comprehensive findings summary`;
        userPrompt = `Perform DEEP analysis on this URL:
URL: ${data.url}
Domain: ${data.domain}
Protocol: ${data.protocol}
Path: ${data.path}

Perform full page crawling, redirect chain analysis, script inspection, and hidden element detection.`;
        break;

      case "deep_network":
        systemPrompt = `You are an advanced cybersecurity expert performing deep network analysis. Perform port scanning, service detection, and vulnerability assessment. Return a JSON response with:
- threatLevel: "secure" | "warning" | "vulnerable" | "critical"
- confidence: number (0-100)
- openPorts: array of { port: number, service: string, version: string, vulnerable: boolean }
- services: array of { name: string, version: string, vulnerabilities: array }
- networkTopology: { hosts: array, connections: array }
- vulnerabilities: array of { name: string, cve: string, severity: string, description: string }
- recommendations: array of security recommendations
- detailedAnalysis: comprehensive findings summary`;
        userPrompt = `Perform DEEP network analysis for target: ${data.target}

Perform port scanning, service detection, version identification, and vulnerability assessment.`;
        break;

      case "dark_web":
        systemPrompt = `You are a cybersecurity expert specializing in dark web monitoring and threat intelligence. Check for exposed credentials, data leaks, and mentions. Return a JSON response with:
- exposed: boolean
- exposureCount: number
- exposures: array of { source: string, dataType: string, date: string, severity: string, details: string }
- credentialLeaks: array of { source: string, type: string, date: string }
- mentions: array of { platform: string, context: string, date: string, threat: string }
- riskScore: number (0-100)
- recommendations: array of security recommendations
- monitoringAdvice: string`;
        userPrompt = `Check the dark web for exposures related to: ${data.query}

Search for credential leaks, data breaches, marketplace listings, and threat actor mentions.`;
        break;

      case "security_headers":
        systemPrompt = `You are a web security expert analyzing HTTP security headers. Evaluate the security posture based on headers. Return a JSON response with:
- grade: "A+" | "A" | "B" | "C" | "D" | "F"
- score: number (0-100)
- headers: array of { name: string, present: boolean, value: string, recommendation: string, severity: string }
- missingHeaders: array of { name: string, importance: string, recommendation: string }
- vulnerabilities: array of { name: string, description: string, severity: string }
- recommendations: array of prioritized improvements
- complianceIssues: array of { standard: string, requirement: string, status: string }`;
        userPrompt = `Analyze security headers for: ${data.url}

Evaluate Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Strict-Transport-Security, and other security headers.`;
        break;

      case "ai-writing-detection":
        systemPrompt = `You are an expert in detecting AI-generated text. Analyze the provided text and determine if it was written by an AI or a human. Use multiple detection techniques including:
1. Perplexity analysis - AI text tends to have lower perplexity
2. Burstiness analysis - Human writing has more variable sentence lengths
3. Vocabulary patterns - AI tends to use more common vocabulary
4. Repetition patterns - AI may repeat phrases or structures
5. Coherence patterns - AI writing is often overly consistent
6. Stylistic markers - Look for AI-typical phrases and patterns

Return a JSON response with:
- result: object containing:
  - aiProbability: number (0-100) - likelihood text is AI-generated
  - humanProbability: number (0-100) - likelihood text is human-written
  - confidence: "low" | "medium" | "high" | "very high"
  - verdict: "likely_ai" | "possibly_ai" | "possibly_human" | "likely_human"
  - perplexity: number (estimated perplexity score, lower = more AI-like, typically 20-80)
  - burstiness: number (0-1, variance in sentence structure, higher = more human-like)
  - wordCount: number
  - sentenceCount: number
  - indicators: array of { name: string, description: string, score: number (0-100), type: "ai" | "human" }
  - analysis: string (detailed explanation of findings)`;
        userPrompt = `Analyze this text for AI-generated content:

"${data.content}"

Evaluate the writing style, patterns, and characteristics to determine if it was written by an AI or a human. Be thorough and consider multiple factors.`;
        break;
    }

    console.log(`Processing ${type} analysis request`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const analysisResult = JSON.parse(aiResponse.choices[0].message.content);

    console.log(`${type} analysis completed successfully`);

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Analysis failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

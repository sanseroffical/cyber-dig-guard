import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, data } = await req.json();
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

      default:
        throw new Error("Invalid analysis type");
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

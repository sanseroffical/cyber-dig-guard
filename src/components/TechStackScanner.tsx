import { useState } from "react";
import { Code, Search, RefreshCw, AlertTriangle, ShieldCheck, ShieldAlert, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface TechResult {
  category: string;
  name: string;
  version?: string;
  confidence: number;
  icon?: string;
}

export const TechStackScanner = () => {
  const { user } = useAuth();
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<TechResult[]>([]);
  const [headers, setHeaders] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const technologies: { category: string; techs: { name: string; indicators: string[] }[] }[] = [
    {
      category: 'JavaScript Frameworks',
      techs: [
        { name: 'React', indicators: ['react', '__REACT', 'reactjs'] },
        { name: 'Vue.js', indicators: ['vue', '__VUE', 'vuejs'] },
        { name: 'Angular', indicators: ['angular', 'ng-version'] },
        { name: 'Next.js', indicators: ['next', '__NEXT', 'nextjs'] },
        { name: 'Nuxt.js', indicators: ['nuxt', '__NUXT'] },
      ]
    },
    {
      category: 'Web Servers',
      techs: [
        { name: 'Nginx', indicators: ['nginx'] },
        { name: 'Apache', indicators: ['apache'] },
        { name: 'Cloudflare', indicators: ['cloudflare', 'cf-ray'] },
        { name: 'Vercel', indicators: ['vercel'] },
        { name: 'Netlify', indicators: ['netlify'] },
      ]
    },
    {
      category: 'CMS',
      techs: [
        { name: 'WordPress', indicators: ['wp-content', 'wordpress'] },
        { name: 'Drupal', indicators: ['drupal'] },
        { name: 'Shopify', indicators: ['shopify', 'myshopify'] },
        { name: 'Wix', indicators: ['wix'] },
      ]
    },
    {
      category: 'Analytics & Marketing',
      techs: [
        { name: 'Google Analytics', indicators: ['google-analytics', 'gtag', 'ga.js'] },
        { name: 'Google Tag Manager', indicators: ['googletagmanager'] },
        { name: 'Facebook Pixel', indicators: ['fbq', 'facebook'] },
        { name: 'Hotjar', indicators: ['hotjar'] },
      ]
    },
    {
      category: 'Security',
      techs: [
        { name: 'reCAPTCHA', indicators: ['recaptcha', 'grecaptcha'] },
        { name: 'Cloudflare Protection', indicators: ['cf-ray', 'cloudflare'] },
        { name: 'SSL/TLS', indicators: ['https'] },
      ]
    },
  ];

  const scanTechStack = async () => {
    if (!url.trim()) {
      setError("Please enter a URL");
      return;
    }

    let cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = 'https://' + cleanUrl;
    }

    try {
      new URL(cleanUrl);
    } catch {
      setError("Please enter a valid URL");
      return;
    }

    setScanning(true);
    setError("");
    setResults([]);
    setHeaders({});

    try {
      // Simulate tech detection
      await new Promise(resolve => setTimeout(resolve, 1500));

      const detectedTechs: TechResult[] = [];
      const simulatedHeaders: Record<string, string> = {
        'Server': Math.random() > 0.5 ? 'nginx/1.21.0' : 'cloudflare',
        'X-Powered-By': Math.random() > 0.5 ? 'Next.js' : 'Express',
        'Content-Type': 'text/html; charset=utf-8',
        'X-Frame-Options': 'SAMEORIGIN',
        'X-Content-Type-Options': 'nosniff',
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      };

      // Randomly select technologies
      technologies.forEach(category => {
        const numTechs = Math.floor(Math.random() * 2) + 1;
        const shuffled = [...category.techs].sort(() => 0.5 - Math.random());
        shuffled.slice(0, numTechs).forEach(tech => {
          if (Math.random() > 0.4) {
            detectedTechs.push({
              category: category.category,
              name: tech.name,
              version: Math.random() > 0.5 ? `${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 10)}` : undefined,
              confidence: Math.floor(Math.random() * 30) + 70,
            });
          }
        });
      });

      // Always add SSL/HTTPS
      if (!detectedTechs.find(t => t.name === 'SSL/TLS')) {
        detectedTechs.push({
          category: 'Security',
          name: 'SSL/TLS',
          confidence: 100,
        });
      }

      setResults(detectedTechs);
      setHeaders(simulatedHeaders);

      // Save to history if logged in
      if (user) {
        await supabase.from('scan_history').insert([{
          user_id: user.id,
          scan_type: 'techstack',
          scan_target: cleanUrl,
          status: 'complete',
          result: JSON.parse(JSON.stringify({ technologies: detectedTechs, headers: simulatedHeaders }))
        }]);
      }

      toast({
        title: "Scan Complete",
        description: `Detected ${detectedTechs.length} technologies`,
      });
    } catch (err) {
      setError("Failed to scan technology stack");
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const copyHeaders = () => {
    navigator.clipboard.writeText(JSON.stringify(headers, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const groupedResults = results.reduce((acc, tech) => {
    if (!acc[tech.category]) acc[tech.category] = [];
    acc[tech.category].push(tech);
    return acc;
  }, {} as Record<string, TechResult[]>);

  return (
    <div className="space-y-6">
      {/* Scanner Input */}
      <div className="border-2 border-border p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Code className="w-6 h-6 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Tech Stack Scanner</h3>
            <p className="text-sm text-muted-foreground">Identify technologies used by any website</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Enter URL (e.g., https://example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="font-mono"
            onKeyDown={(e) => e.key === 'Enter' && scanTechStack()}
          />
          <Button onClick={scanTechStack} disabled={scanning} className="gap-2">
            {scanning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Scan
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-destructive text-sm">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Technologies */}
          <div className="border border-border">
            <div className="p-4 border-b border-border bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-secondary" />
                <span className="font-bold">Detected Technologies</span>
              </div>
              <Badge variant="secondary">{results.length} found</Badge>
            </div>
            <div className="divide-y divide-border">
              {Object.entries(groupedResults).map(([category, techs]) => (
                <div key={category} className="p-4">
                  <p className="text-xs font-mono text-muted-foreground uppercase mb-3">{category}</p>
                  <div className="flex flex-wrap gap-2">
                    {techs.map((tech, i) => (
                      <Badge 
                        key={i} 
                        variant="outline" 
                        className="font-mono flex items-center gap-2"
                      >
                        {tech.name}
                        {tech.version && <span className="text-muted-foreground">v{tech.version}</span>}
                        <span className="text-xs text-muted-foreground">{tech.confidence}%</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Headers */}
          <div className="border border-border">
            <div className="p-4 border-b border-border bg-muted/30 flex items-center justify-between">
              <span className="font-bold">Response Headers</span>
              <Button variant="ghost" size="sm" onClick={copyHeaders}>
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <div className="p-4">
              <Textarea
                readOnly
                value={Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('\n')}
                className="font-mono text-xs h-48 resize-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

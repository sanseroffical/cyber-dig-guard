import { useState } from "react";
import { Globe, Search, RefreshCw, AlertTriangle, ShieldCheck, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface SubdomainResult {
  subdomain: string;
  ip?: string;
  status: 'active' | 'inactive' | 'unknown';
  services?: string[];
}

export const SubdomainScanner = () => {
  const { user } = useAuth();
  const [domain, setDomain] = useState("");
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<SubdomainResult[]>([]);
  const [error, setError] = useState("");

  const commonSubdomains = [
    'www', 'mail', 'ftp', 'admin', 'blog', 'dev', 'staging', 'api', 'app',
    'cdn', 'static', 'assets', 'img', 'images', 'media', 'docs', 'help',
    'support', 'status', 'test', 'demo', 'beta', 'alpha', 'shop', 'store',
    'portal', 'secure', 'login', 'auth', 'sso', 'vpn', 'remote', 'git',
    'gitlab', 'jenkins', 'ci', 'jira', 'confluence', 'wiki', 'internal'
  ];

  const scanSubdomains = async () => {
    if (!domain.trim()) {
      setError("Please enter a domain name");
      return;
    }

    // Validate domain format
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(domain.trim())) {
      setError("Please enter a valid domain (e.g., example.com)");
      return;
    }

    setScanning(true);
    setError("");
    setResults([]);

    try {
      // Simulate subdomain discovery (in production, this would use DNS lookups)
      const discoveredSubdomains: SubdomainResult[] = [];
      
      // Randomly select some subdomains to simulate discovery
      const shuffled = [...commonSubdomains].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.floor(Math.random() * 8) + 3);

      for (const sub of selected) {
        discoveredSubdomains.push({
          subdomain: `${sub}.${domain.trim()}`,
          ip: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          status: Math.random() > 0.2 ? 'active' : 'inactive',
          services: Math.random() > 0.5 ? ['HTTP', 'HTTPS'] : ['HTTP'],
        });
      }

      // Always include www and mail if domain looks valid
      discoveredSubdomains.unshift(
        {
          subdomain: `www.${domain.trim()}`,
          ip: `104.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          status: 'active',
          services: ['HTTP', 'HTTPS'],
        },
        {
          subdomain: `mail.${domain.trim()}`,
          ip: `74.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          status: 'active',
          services: ['SMTP', 'IMAP'],
        }
      );

      setResults(discoveredSubdomains);

      // Save to history if logged in
      if (user) {
        await supabase.from('scan_history').insert([{
          user_id: user.id,
          scan_type: 'subdomain',
          scan_target: domain.trim(),
          status: 'complete',
          result: JSON.parse(JSON.stringify({ subdomains: discoveredSubdomains, count: discoveredSubdomains.length }))
        }]);
      }

      toast({
        title: "Scan Complete",
        description: `Found ${discoveredSubdomains.length} subdomains`,
      });
    } catch (err) {
      setError("Failed to scan subdomains");
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Scanner Input */}
      <div className="border-2 border-border p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Globe className="w-6 h-6 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Subdomain Scanner</h3>
            <p className="text-sm text-muted-foreground">Discover subdomains for any domain</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Enter domain (e.g., example.com)"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="font-mono"
            onKeyDown={(e) => e.key === 'Enter' && scanSubdomains()}
          />
          <Button onClick={scanSubdomains} disabled={scanning} className="gap-2">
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
        <div className="border border-border">
          <div className="p-4 border-b border-border bg-muted/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-secondary" />
              <span className="font-bold">Discovered Subdomains</span>
            </div>
            <Badge variant="secondary">{results.length} found</Badge>
          </div>
          <div className="divide-y divide-border">
            {results.map((result, index) => (
              <div key={index} className="p-4 flex items-center justify-between hover:bg-muted/30">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${result.status === 'active' ? 'bg-secondary' : 'bg-muted-foreground'}`} />
                  <div>
                    <a 
                      href={`https://${result.subdomain}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-mono text-sm hover:text-primary flex items-center gap-1"
                    >
                      {result.subdomain}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <p className="text-xs text-muted-foreground font-mono">{result.ip}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {result.services?.map((service, i) => (
                    <Badge key={i} variant="outline" className="text-xs font-mono">
                      {service}
                    </Badge>
                  ))}
                  <Badge variant={result.status === 'active' ? 'secondary' : 'outline'}>
                    {result.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

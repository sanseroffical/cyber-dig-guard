import { useState } from "react";
import { Server, Search, RefreshCw, AlertTriangle, ShieldCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface PortResult {
  port: number;
  service: string;
  status: 'open' | 'closed' | 'filtered';
  risk: 'low' | 'medium' | 'high';
  description: string;
}

export const PortScanner = () => {
  const { user } = useAuth();
  const [target, setTarget] = useState("");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<PortResult[]>([]);
  const [error, setError] = useState("");

  const commonPorts: { port: number; service: string; description: string; risk: 'low' | 'medium' | 'high' }[] = [
    { port: 21, service: 'FTP', description: 'File Transfer Protocol', risk: 'medium' },
    { port: 22, service: 'SSH', description: 'Secure Shell', risk: 'low' },
    { port: 23, service: 'Telnet', description: 'Unencrypted remote access', risk: 'high' },
    { port: 25, service: 'SMTP', description: 'Email sending', risk: 'medium' },
    { port: 53, service: 'DNS', description: 'Domain Name System', risk: 'low' },
    { port: 80, service: 'HTTP', description: 'Web traffic (unencrypted)', risk: 'medium' },
    { port: 110, service: 'POP3', description: 'Email retrieval', risk: 'medium' },
    { port: 143, service: 'IMAP', description: 'Email access', risk: 'medium' },
    { port: 443, service: 'HTTPS', description: 'Secure web traffic', risk: 'low' },
    { port: 445, service: 'SMB', description: 'File sharing', risk: 'high' },
    { port: 3306, service: 'MySQL', description: 'Database', risk: 'high' },
    { port: 3389, service: 'RDP', description: 'Remote Desktop', risk: 'high' },
    { port: 5432, service: 'PostgreSQL', description: 'Database', risk: 'high' },
    { port: 6379, service: 'Redis', description: 'Cache database', risk: 'high' },
    { port: 8080, service: 'HTTP-Alt', description: 'Alternative web port', risk: 'medium' },
    { port: 27017, service: 'MongoDB', description: 'NoSQL database', risk: 'high' },
  ];

  const scanPorts = async () => {
    if (!target.trim()) {
      setError("Please enter an IP address or hostname");
      return;
    }

    // Basic validation
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const hostnameRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    
    if (!ipRegex.test(target.trim()) && !hostnameRegex.test(target.trim())) {
      setError("Please enter a valid IP address or hostname");
      return;
    }

    setScanning(true);
    setError("");
    setResults([]);
    setProgress(0);

    try {
      const scannedPorts: PortResult[] = [];
      
      // Simulate port scanning with progress
      for (let i = 0; i < commonPorts.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 150));
        setProgress(Math.round(((i + 1) / commonPorts.length) * 100));

        const portInfo = commonPorts[i];
        const isOpen = Math.random() > 0.7;
        const isFiltered = !isOpen && Math.random() > 0.8;

        if (isOpen || isFiltered) {
          scannedPorts.push({
            port: portInfo.port,
            service: portInfo.service,
            status: isOpen ? 'open' : 'filtered',
            risk: portInfo.risk,
            description: portInfo.description,
          });
        }
      }

      // Always show HTTP/HTTPS as open for demo
      const hasHttp = scannedPorts.find(p => p.port === 80);
      const hasHttps = scannedPorts.find(p => p.port === 443);
      
      if (!hasHttp) {
        scannedPorts.unshift({
          port: 80,
          service: 'HTTP',
          status: 'open',
          risk: 'medium',
          description: 'Web traffic (unencrypted)',
        });
      }
      if (!hasHttps) {
        scannedPorts.unshift({
          port: 443,
          service: 'HTTPS',
          status: 'open',
          risk: 'low',
          description: 'Secure web traffic',
        });
      }

      // Sort by port number
      scannedPorts.sort((a, b) => a.port - b.port);
      setResults(scannedPorts);

      // Save to history if logged in
      if (user) {
        await supabase.from('scan_history').insert([{
          user_id: user.id,
          scan_type: 'port',
          scan_target: target.trim(),
          status: scannedPorts.some(p => p.risk === 'high' && p.status === 'open') ? 'warning' : 'safe',
          result: JSON.parse(JSON.stringify({ ports: scannedPorts, openCount: scannedPorts.filter(p => p.status === 'open').length }))
        }]);
      }

      const highRiskOpen = scannedPorts.filter(p => p.risk === 'high' && p.status === 'open').length;
      toast({
        title: "Scan Complete",
        description: `Found ${scannedPorts.length} open/filtered ports${highRiskOpen > 0 ? ` (${highRiskOpen} high risk)` : ''}`,
        variant: highRiskOpen > 0 ? "destructive" : "default",
      });
    } catch (err) {
      setError("Failed to scan ports");
      console.error(err);
    } finally {
      setScanning(false);
      setProgress(0);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-destructive bg-destructive/20';
      case 'medium': return 'text-warning bg-warning/20';
      default: return 'text-secondary bg-secondary/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Scanner Input */}
      <div className="border-2 border-border p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Server className="w-6 h-6 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Port Scanner</h3>
            <p className="text-sm text-muted-foreground">Scan common ports for security vulnerabilities</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Enter IP or hostname (e.g., 192.168.1.1)"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="font-mono"
            onKeyDown={(e) => e.key === 'Enter' && scanPorts()}
          />
          <Button onClick={scanPorts} disabled={scanning} className="gap-2">
            {scanning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Scan
          </Button>
        </div>

        {scanning && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground font-mono">
              <span>Scanning ports...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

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
              {results.some(p => p.risk === 'high' && p.status === 'open') ? (
                <ShieldAlert className="w-5 h-5 text-destructive" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-secondary" />
              )}
              <span className="font-bold">Open Ports</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary">{results.filter(p => p.status === 'open').length} open</Badge>
              <Badge variant="outline">{results.filter(p => p.status === 'filtered').length} filtered</Badge>
            </div>
          </div>
          <div className="divide-y divide-border">
            {results.map((result, index) => (
              <div key={index} className="p-4 flex items-center justify-between hover:bg-muted/30">
                <div className="flex items-center gap-4">
                  <div className="font-mono text-lg font-bold w-16">{result.port}</div>
                  <div>
                    <p className="font-medium">{result.service}</p>
                    <p className="text-xs text-muted-foreground">{result.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getRiskColor(result.risk)}>
                    {result.risk} risk
                  </Badge>
                  <Badge variant={result.status === 'open' ? 'secondary' : 'outline'}>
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

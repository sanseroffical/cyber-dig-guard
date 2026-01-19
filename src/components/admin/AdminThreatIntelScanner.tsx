import { useState } from "react";
import { Radar, RefreshCw, Globe, Shield, AlertTriangle, Zap, Eye, Server, Bug, Skull, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface ThreatIndicator {
  id: string;
  type: 'ip' | 'domain' | 'hash' | 'vulnerability' | 'attack';
  value: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  description: string;
  source: string;
  firstSeen: Date;
  lastSeen: Date;
}

interface ThreatStats {
  totalIndicators: number;
  criticalThreats: number;
  newThreatsLast24h: number;
  activeAttackVectors: number;
}

export const AdminThreatIntelScanner = () => {
  const { logSecurityEvent } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [threats, setThreats] = useState<ThreatIndicator[]>([]);
  const [stats, setStats] = useState<ThreatStats | null>(null);
  const [lastScan, setLastScan] = useState<Date | null>(null);

  // Simulated threat intelligence data
  const generateThreats = (): ThreatIndicator[] => {
    const threatTemplates = [
      { type: 'ip', category: 'C2 Server', source: 'Internal Analysis' },
      { type: 'domain', category: 'Phishing', source: 'Threat Feed' },
      { type: 'hash', category: 'Malware', source: 'Sandbox Analysis' },
      { type: 'vulnerability', category: 'CVE', source: 'NVD' },
      { type: 'attack', category: 'Brute Force', source: 'Log Analysis' },
      { type: 'ip', category: 'Scanner', source: 'Honeypot' },
      { type: 'domain', category: 'Malware Distribution', source: 'Threat Intel' },
      { type: 'attack', category: 'SQL Injection', source: 'WAF Logs' },
    ] as const;

    const ipBases = ['192.168', '10.0', '172.16', '203.0', '198.51'];
    const domains = ['malware-cdn', 'phish-site', 'attack-vector', 'c2-server', 'exploit-kit'];
    const tlds = ['.xyz', '.tk', '.top', '.cc', '.ru'];
    const severities: ('low' | 'medium' | 'high' | 'critical')[] = ['low', 'medium', 'high', 'critical'];

    return Array.from({ length: Math.floor(Math.random() * 8) + 5 }, (_, i) => {
      const template = threatTemplates[Math.floor(Math.random() * threatTemplates.length)];
      let value = '';

      switch (template.type) {
        case 'ip':
          value = `${ipBases[Math.floor(Math.random() * ipBases.length)]}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
          break;
        case 'domain':
          value = `${domains[Math.floor(Math.random() * domains.length)]}${Math.floor(Math.random() * 999)}${tlds[Math.floor(Math.random() * tlds.length)]}`;
          break;
        case 'hash':
          value = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
          break;
        case 'vulnerability':
          value = `CVE-2024-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
          break;
        case 'attack':
          value = `Attack Pattern #${Math.floor(Math.random() * 1000)}`;
          break;
      }

      return {
        id: `threat-${i}`,
        type: template.type,
        value,
        severity: severities[Math.floor(Math.random() * severities.length)],
        category: template.category,
        description: `${template.category} indicator detected from ${template.source}`,
        source: template.source,
        firstSeen: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        lastSeen: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
      };
    });
  };

  const runThreatScan = async () => {
    setScanning(true);
    setProgress(0);
    setThreats([]);
    setStats(null);

    try {
      // Simulate progressive scanning
      const phases = ['Querying threat feeds...', 'Analyzing indicators...', 'Correlating data...', 'Generating report...'];
      
      for (let i = 0; i < phases.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 600));
        setProgress(Math.round(((i + 1) / phases.length) * 100));
      }

      const generatedThreats = generateThreats();
      generatedThreats.sort((a, b) => {
        const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return severityOrder[a.severity] - severityOrder[b.severity];
      });

      setThreats(generatedThreats);
      setStats({
        totalIndicators: generatedThreats.length,
        criticalThreats: generatedThreats.filter(t => t.severity === 'critical').length,
        newThreatsLast24h: generatedThreats.filter(t => 
          t.firstSeen > new Date(Date.now() - 24 * 60 * 60 * 1000)
        ).length,
        activeAttackVectors: generatedThreats.filter(t => t.type === 'attack').length,
      });

      setLastScan(new Date());
      await logSecurityEvent('admin_threat_intel_scan', `Threat intelligence scan: ${generatedThreats.length} indicators`);

      toast({
        title: "Threat Intelligence Scan Complete",
        description: `Found ${generatedThreats.length} threat indicators`,
        variant: generatedThreats.some(t => t.severity === 'critical') ? "destructive" : "default",
      });
    } catch (error) {
      console.error('Threat scan error:', error);
      toast({ title: "Scan Failed", description: "Could not complete threat scan", variant: "destructive" });
    } finally {
      setScanning(false);
      setProgress(0);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'ip': return <Server className="h-4 w-4" />;
      case 'domain': return <Globe className="h-4 w-4" />;
      case 'hash': return <Bug className="h-4 w-4" />;
      case 'vulnerability': return <Target className="h-4 w-4" />;
      case 'attack': return <Skull className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical': return <Badge variant="destructive" className="animate-pulse">CRITICAL</Badge>;
      case 'high': return <Badge variant="destructive">HIGH</Badge>;
      case 'medium': return <Badge className="bg-warning text-warning-foreground">MEDIUM</Badge>;
      default: return <Badge variant="secondary">LOW</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar className="h-5 w-5 text-primary" />
              <span className="font-mono">Threat Intelligence Scanner</span>
            </div>
            <Button onClick={runThreatScan} disabled={scanning} size="sm">
              {scanning ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {scanning ? 'Scanning...' : 'Scan Threats'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {scanning && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground font-mono">
                <span>Gathering threat intelligence...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}

          {lastScan && (
            <p className="text-xs text-muted-foreground">
              Last scan: {lastScan.toLocaleString()}
            </p>
          )}

          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 border border-border text-center">
                <div className="text-2xl font-bold font-mono text-primary">
                  {stats.totalIndicators}
                </div>
                <div className="text-xs text-muted-foreground">Total Indicators</div>
              </div>
              <div className="p-4 border border-destructive/50 bg-destructive/10 text-center">
                <div className="text-2xl font-bold font-mono text-destructive">
                  {stats.criticalThreats}
                </div>
                <div className="text-xs text-muted-foreground">Critical Threats</div>
              </div>
              <div className="p-4 border border-warning/50 bg-warning/10 text-center">
                <div className="text-2xl font-bold font-mono text-warning">
                  {stats.newThreatsLast24h}
                </div>
                <div className="text-xs text-muted-foreground">New (24h)</div>
              </div>
              <div className="p-4 border border-border text-center">
                <div className="text-2xl font-bold font-mono">
                  {stats.activeAttackVectors}
                </div>
                <div className="text-xs text-muted-foreground">Attack Vectors</div>
              </div>
            </div>
          )}

          {threats.length > 0 && (
            <div className="border border-border">
              <div className="p-3 bg-muted/30 border-b border-border flex items-center gap-2">
                <Zap className="h-4 w-4" />
                <span className="font-mono font-bold text-sm">Threat Indicators</span>
              </div>
              <ScrollArea className="h-80">
                <div className="divide-y divide-border">
                  {threats.map((threat) => (
                    <div key={threat.id} className="p-4 hover:bg-muted/20">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 p-2 rounded-lg bg-muted">
                            {getTypeIcon(threat.type)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs uppercase">{threat.type}</Badge>
                              <span className="text-xs text-muted-foreground">{threat.category}</span>
                            </div>
                            <p className="font-mono text-sm mt-1 break-all">{threat.value}</p>
                            <p className="text-xs text-muted-foreground mt-1">{threat.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span>Source: {threat.source}</span>
                              <span>First seen: {threat.firstSeen.toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        {getSeverityBadge(threat.severity)}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {!scanning && threats.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Radar className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Run a scan to gather threat intelligence</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

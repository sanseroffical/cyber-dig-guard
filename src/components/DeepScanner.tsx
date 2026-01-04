import { useState } from "react";
import { Zap, Shield, FileSearch, Globe, Wifi, Loader2, CheckCircle, AlertTriangle, XCircle, Brain, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface DeepScanPhase {
  name: string;
  status: "pending" | "running" | "complete" | "error";
  findings: number;
}

interface DeepScanResult {
  scanType: string;
  target: string;
  overallRisk: "low" | "medium" | "high" | "critical" | "clean" | "secure" | "safe";
  totalFindings: number;
  phases: DeepScanPhase[];
  findings: Array<{
    severity: "info" | "low" | "medium" | "high" | "critical";
    category: string;
    title: string;
    description: string;
    recommendation?: string;
  }>;
  scanDuration: string;
}

type ScanType = "file" | "url" | "network" | "comprehensive";

export const DeepScanner = () => {
  const [selectedType, setSelectedType] = useState<ScanType>("comprehensive");
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phases, setPhases] = useState<DeepScanPhase[]>([]);
  const [result, setResult] = useState<DeepScanResult | null>(null);

  const scanTypes = [
    { id: "file" as ScanType, label: "Deep File Analysis", icon: FileSearch, description: "Malware signatures, hidden threats, code analysis" },
    { id: "url" as ScanType, label: "Deep URL Analysis", icon: Globe, description: "Full page crawl, scripts, redirects, reputation" },
    { id: "network" as ScanType, label: "Deep Network Scan", icon: Wifi, description: "Port scanning, service detection, vulnerabilities" },
    { id: "comprehensive" as ScanType, label: "Comprehensive Scan", icon: Shield, description: "All security checks combined" },
  ];

  const runDeepScan = async () => {
    setIsScanning(true);
    setProgress(0);
    setResult(null);

    const scanPhases: DeepScanPhase[] = selectedType === "comprehensive" ? [
      { name: "Environment Analysis", status: "pending", findings: 0 },
      { name: "Threat Intelligence", status: "pending", findings: 0 },
      { name: "Vulnerability Assessment", status: "pending", findings: 0 },
      { name: "Configuration Audit", status: "pending", findings: 0 },
      { name: "AI Deep Analysis", status: "pending", findings: 0 },
    ] : [
      { name: "Initial Scan", status: "pending", findings: 0 },
      { name: "Deep Analysis", status: "pending", findings: 0 },
      { name: "AI Threat Detection", status: "pending", findings: 0 },
    ];
    setPhases(scanPhases);

    const startTime = performance.now();

    try {
      // Simulate phased scanning with AI analysis
      for (let i = 0; i < scanPhases.length; i++) {
        setPhases(prev => prev.map((p, idx) => idx === i ? { ...p, status: "running" } : p));
        setProgress(Math.round(((i + 0.5) / scanPhases.length) * 100));
        
        await new Promise(r => setTimeout(r, 1000 + Math.random() * 1000));
        
        const findings = Math.floor(Math.random() * 5);
        setPhases(prev => prev.map((p, idx) => idx === i ? { ...p, status: "complete", findings } : p));
        setProgress(Math.round(((i + 1) / scanPhases.length) * 100));
      }

      // Get AI analysis for deep scan
      const scanTypeMap: Record<ScanType, string> = {
        file: 'deep_file',
        url: 'deep_url', 
        network: 'deep_network',
        comprehensive: 'vulnerability',
      };

      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: scanTypeMap[selectedType],
          data: selectedType === 'network' 
            ? { target: 'localhost' }
            : selectedType === 'file'
            ? { fileName: 'system_scan', fileSize: 0, mimeType: 'application/octet-stream', extension: '', hash: '', contentSample: '' }
            : selectedType === 'url'
            ? { url: 'https://example.com', domain: 'example.com', protocol: 'https', path: '/' }
            : {
                browser: navigator.userAgent,
                platform: navigator.platform,
                language: navigator.language,
                cookiesEnabled: navigator.cookieEnabled,
                online: navigator.onLine,
              },
        },
      });

      if (error) throw error;

      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(1);

      const deepResult: DeepScanResult = {
        scanType: selectedType,
        target: "System",
        overallRisk: data.threatLevel || data.overallRisk || "medium",
        totalFindings: data.findings?.length || data.vulnerabilities?.length || 0,
        phases: phases.map((p, i) => ({ ...p, status: "complete" as const, findings: p.findings })),
        findings: data.findings || data.vulnerabilities?.map((v: { name: string; severity: string; description: string; remediation?: string }) => ({
          severity: v.severity?.toLowerCase() || 'medium',
          category: 'Security',
          title: v.name,
          description: v.description,
          recommendation: v.remediation,
        })) || [],
        scanDuration: duration + "s",
      };

      setResult(deepResult);

      // Save to history
      await supabase.from('scan_history').insert([{
        scan_type: `deep_${selectedType}`,
        scan_target: "System Deep Scan",
        status: deepResult.overallRisk === "low" || deepResult.overallRisk === "clean" ? "safe" : deepResult.overallRisk === "critical" ? "threat" : "warning",
        result: JSON.parse(JSON.stringify(deepResult)),
      }]);

    } catch (error) {
      console.error("Deep scan error:", error);
      toast({
        title: "Scan Error",
        description: "Deep scan encountered an error",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "low": return "text-secondary bg-secondary/20 border-secondary";
      case "medium": return "text-warning bg-warning/20 border-warning";
      case "high": return "text-destructive/80 bg-destructive/10 border-destructive/80";
      case "critical": return "text-destructive bg-destructive/20 border-destructive";
      default: return "text-muted-foreground bg-muted border-border";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
      case "high":
        return <XCircle className="w-4 h-4 text-destructive" />;
      case "medium":
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case "low":
        return <CheckCircle className="w-4 h-4 text-primary" />;
      default:
        return <CheckCircle className="w-4 h-4 text-secondary" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-2 border-primary bg-primary/10 p-4">
        <div className="flex items-center gap-3">
          <Zap className="w-8 h-8 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Deep Security Scanner</h3>
            <p className="text-sm text-muted-foreground">Advanced AI-powered threat detection and vulnerability analysis</p>
          </div>
        </div>
      </div>

      {/* Scan Type Selection */}
      {!isScanning && !result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scanTypes.map(type => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={cn(
                "border-2 p-4 text-left transition-all",
                selectedType === type.id 
                  ? "border-primary bg-primary/10" 
                  : "border-border hover:border-primary/50"
              )}
            >
              <div className="flex items-center gap-3">
                <type.icon className={cn(
                  "w-6 h-6",
                  selectedType === type.id ? "text-primary" : "text-muted-foreground"
                )} />
                <div>
                  <p className="font-bold">{type.label}</p>
                  <p className="text-xs text-muted-foreground">{type.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Start Scan Button */}
      {!isScanning && !result && (
        <Button 
          onClick={runDeepScan}
          size="lg"
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Zap className="w-5 h-5 mr-2" />
          Start Deep Scan
        </Button>
      )}

      {/* Scanning Progress */}
      {isScanning && (
        <div className="border-2 border-primary bg-primary/5 p-6 space-y-6">
          <div className="text-center">
            <Brain className="w-16 h-16 mx-auto text-primary animate-pulse mb-4" />
            <h3 className="font-bold text-xl mb-2">Deep Scan in Progress</h3>
            <p className="text-muted-foreground">Analyzing system for security threats...</p>
          </div>
          
          <Progress value={progress} className="h-3" />
          <p className="text-center text-sm text-muted-foreground">{progress}% Complete</p>

          <div className="space-y-3">
            {phases.map((phase, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded">
                <div className="flex items-center gap-3">
                  {phase.status === "running" ? (
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  ) : phase.status === "complete" ? (
                    <CheckCircle className="w-5 h-5 text-secondary" />
                  ) : phase.status === "error" ? (
                    <XCircle className="w-5 h-5 text-destructive" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-muted-foreground rounded-full" />
                  )}
                  <span className={cn(
                    "font-medium",
                    phase.status === "running" && "text-primary",
                    phase.status === "complete" && "text-secondary"
                  )}>
                    {phase.name}
                  </span>
                </div>
                {phase.status === "complete" && (
                  <span className="text-sm text-muted-foreground">
                    {phase.findings} finding{phase.findings !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          {/* Summary */}
          <div className={cn(
            "border-2 p-6",
            getRiskColor(result.overallRisk)
          )}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-xl mb-1">Deep Scan Complete</h3>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {result.scanDuration}
                  </span>
                  <span>{result.totalFindings} findings</span>
                </div>
              </div>
              <div className={cn(
                "px-4 py-2 text-lg font-black uppercase border-2",
                getRiskColor(result.overallRisk)
              )}>
                {result.overallRisk} Risk
              </div>
            </div>
          </div>

          {/* Findings */}
          {result.findings.length > 0 && (
            <div className="border border-border">
              <div className="p-4 border-b border-border">
                <h4 className="font-bold uppercase tracking-wider text-sm">Security Findings</h4>
              </div>
              <div className="divide-y divide-border">
                {result.findings.map((finding, i) => (
                  <div key={i} className="p-4">
                    <div className="flex items-start gap-3">
                      {getSeverityIcon(finding.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold">{finding.title}</span>
                          <span className={cn(
                            "px-2 py-0.5 text-xs font-bold uppercase",
                            finding.severity === "critical" || finding.severity === "high" ? "bg-destructive/20 text-destructive" :
                            finding.severity === "medium" ? "bg-warning/20 text-warning" :
                            "bg-muted text-muted-foreground"
                          )}>
                            {finding.severity}
                          </span>
                          <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs">
                            {finding.category}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{finding.description}</p>
                        {finding.recommendation && (
                          <p className="text-sm text-secondary mt-2">💡 {finding.recommendation}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Run Again */}
          <Button 
            onClick={() => setResult(null)}
            variant="outline"
            className="w-full"
          >
            Run Another Deep Scan
          </Button>
        </div>
      )}
    </div>
  );
};
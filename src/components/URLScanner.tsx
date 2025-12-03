import { useState } from "react";
import { Globe, ShieldCheck, ShieldAlert, ShieldX, Loader2, ExternalLink, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { parseUrl, quickUrlCheck } from "@/lib/security-utils";
import { toast } from "@/hooks/use-toast";

interface URLResult {
  url: string;
  domain: string;
  status: "safe" | "suspicious" | "dangerous";
  threats: string[];
  analysis?: string;
  recommendations?: string[];
  confidence?: number;
}

export const URLScanner = () => {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<URLResult | null>(null);

  const scanUrl = async () => {
    if (!url.trim()) {
      toast({ title: "Enter a URL", description: "Please enter a URL to scan", variant: "destructive" });
      return;
    }

    const parsed = parseUrl(url.startsWith('http') ? url : `https://${url}`);
    if (!parsed.valid) {
      toast({ title: "Invalid URL", description: "Please enter a valid URL", variant: "destructive" });
      return;
    }

    setIsScanning(true);
    setResult(null);

    try {
      // Quick local check first
      const quickCheck = quickUrlCheck(parsed.url);

      // AI analysis
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: 'url',
          data: parsed,
        },
      });

      if (error) throw error;

      // Combine results
      const allThreats = [...quickCheck.issues, ...(data.threats || [])];
      let status: "safe" | "suspicious" | "dangerous" = "safe";
      
      if (data.threatLevel === "dangerous" || quickCheck.riskLevel >= 70) {
        status = "dangerous";
      } else if (data.threatLevel === "suspicious" || quickCheck.riskLevel >= 30) {
        status = "suspicious";
      }

      setResult({
        url: parsed.url,
        domain: parsed.domain,
        status,
        threats: [...new Set(allThreats)],
        analysis: data.analysis,
        recommendations: data.recommendations,
        confidence: data.confidence,
      });
    } catch (error) {
      console.error("URL scan error:", error);
      
      // Fallback to quick check only
      const quickCheck = quickUrlCheck(parsed.url);
      setResult({
        url: parsed.url,
        domain: parsed.domain,
        status: quickCheck.riskLevel >= 70 ? "dangerous" : quickCheck.riskLevel >= 30 ? "suspicious" : "safe",
        threats: quickCheck.issues,
        analysis: "AI analysis unavailable. Basic check completed.",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const getStatusIcon = () => {
    if (!result) return null;
    switch (result.status) {
      case "safe":
        return <ShieldCheck className="w-12 h-12 text-secondary" />;
      case "suspicious":
        return <ShieldAlert className="w-12 h-12 text-warning" />;
      case "dangerous":
        return <ShieldX className="w-12 h-12 text-destructive" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Enter URL to scan (e.g., example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && scanUrl()}
              className="pl-10 font-mono bg-muted border-border focus:border-primary"
              disabled={isScanning}
            />
          </div>
          <Button 
            onClick={scanUrl} 
            disabled={isScanning}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isScanning ? <Loader2 className="w-4 h-4 animate-spin" /> : "Scan"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Check URLs for phishing, malware, and other security threats
        </p>
      </div>

      {/* Result */}
      {result && (
        <div className={cn(
          "border-2 p-6 animate-in fade-in slide-in-from-bottom-4",
          result.status === "safe" && "border-secondary bg-secondary/10",
          result.status === "suspicious" && "border-warning bg-warning/10",
          result.status === "dangerous" && "border-destructive bg-destructive/10"
        )}>
          <div className="flex items-start gap-4">
            {getStatusIcon()}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-lg font-bold truncate">{result.domain}</h3>
                <a 
                  href={result.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="flex items-center gap-4">
                <div className={cn(
                  "inline-block px-3 py-1 text-sm font-bold uppercase tracking-wider",
                  result.status === "safe" && "bg-secondary text-secondary-foreground",
                  result.status === "suspicious" && "bg-warning text-warning-foreground",
                  result.status === "dangerous" && "bg-destructive text-destructive-foreground"
                )}>
                  {result.status === "safe" ? "Safe" : result.status === "suspicious" ? "Suspicious" : "Dangerous"}
                </div>
                {result.confidence && (
                  <span className="text-sm text-muted-foreground">
                    Confidence: <span className="text-primary font-mono">{result.confidence}%</span>
                  </span>
                )}
              </div>

              {result.analysis && (
                <p className="text-sm">{result.analysis}</p>
              )}

              {result.threats.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Issues Found:</p>
                  {result.threats.map((threat, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-destructive">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{threat}</span>
                    </div>
                  ))}
                </div>
              )}

              {result.recommendations && result.recommendations.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Recommendations:</p>
                  {result.recommendations.map((rec, i) => (
                    <p key={i} className="text-sm text-secondary">• {rec}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent Scans Placeholder */}
      <div className="border border-border p-4">
        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Quick Check</h4>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {["HTTPS", "Domain Age", "SSL Valid"].map((item) => (
            <div key={item} className="bg-muted p-2 text-center">
              <span className="text-muted-foreground">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

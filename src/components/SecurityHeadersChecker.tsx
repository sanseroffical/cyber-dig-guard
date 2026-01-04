import { useState } from "react";
import { Shield, Globe, Loader2, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface HeaderCheck {
  header: string;
  present: boolean;
  value?: string;
  grade: "A" | "B" | "C" | "D" | "F";
  recommendation?: string;
}

interface HeadersResult {
  url: string;
  overallGrade: "A" | "B" | "C" | "D" | "F";
  score: number;
  headers: HeaderCheck[];
  missingCritical: string[];
  recommendations: string[];
}

export const SecurityHeadersChecker = () => {
  const [url, setUrl] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<HeadersResult | null>(null);

  const checkHeaders = async () => {
    if (!url.trim()) {
      toast({ title: "Enter URL", description: "Please enter a URL to check", variant: "destructive" });
      return;
    }

    setIsChecking(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: 'security_headers',
          data: { url: url.startsWith('http') ? url : `https://${url}` },
        },
      });

      if (error) throw error;

      setResult({
        url: url.trim(),
        overallGrade: data.grade || "C",
        score: data.score || 50,
        headers: data.headers?.map((h: { name: string; present: boolean; value?: string; recommendation?: string; severity?: string }) => ({
          header: h.name,
          present: h.present,
          value: h.value,
          grade: h.present ? (h.severity === 'low' ? 'A' : h.severity === 'medium' ? 'B' : 'C') : 'F',
          recommendation: h.recommendation,
        })) || [],
        missingCritical: data.missingHeaders?.map((h: { name: string }) => h.name) || [],
        recommendations: data.recommendations || [],
      });

      // Save to history
      await supabase.from('scan_history').insert([{
        scan_type: 'security_headers',
        scan_target: url.trim(),
        status: data.grade === "A" || data.grade === "A+" || data.grade === "B" ? "safe" : "warning",
        result: JSON.parse(JSON.stringify(data)),
      }]);

    } catch (error) {
      console.error("Headers check error:", error);
      toast({
        title: "Check Failed",
        description: "Unable to analyze security headers",
        variant: "destructive",
      });
    } finally {
      setIsChecking(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A": return "text-secondary bg-secondary/20";
      case "B": return "text-primary bg-primary/20";
      case "C": return "text-warning bg-warning/20";
      case "D": return "text-destructive/80 bg-destructive/10";
      case "F": return "text-destructive bg-destructive/20";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getGradeIcon = (grade: string) => {
    switch (grade) {
      case "A":
      case "B":
        return <CheckCircle className="w-4 h-4" />;
      case "C":
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <XCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-2 border-primary/50 bg-primary/5 p-4">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Security Headers Checker</h3>
            <p className="text-sm text-muted-foreground">Analyze HTTP security headers and CSP configuration</p>
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Enter website URL (e.g., example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkHeaders()}
              className="pl-10 font-mono bg-muted border-border focus:border-primary"
              disabled={isChecking}
            />
          </div>
          <Button 
            onClick={checkHeaders} 
            disabled={isChecking}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : "Analyze"}
          </Button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
          {/* Overall Grade */}
          <div className={cn(
            "border-2 p-6 text-center",
            result.overallGrade === "A" || result.overallGrade === "B" ? "border-secondary bg-secondary/10" :
            result.overallGrade === "C" ? "border-warning bg-warning/10" :
            "border-destructive bg-destructive/10"
          )}>
            <div className={cn(
              "inline-flex items-center justify-center w-20 h-20 text-4xl font-black rounded-full mb-4",
              getGradeColor(result.overallGrade)
            )}>
              {result.overallGrade}
            </div>
            <p className="font-mono text-lg">Security Score: {result.score}/100</p>
            <p className="text-sm text-muted-foreground mt-2">{result.url}</p>
          </div>

          {/* Missing Critical Headers */}
          {result.missingCritical.length > 0 && (
            <div className="border-2 border-destructive bg-destructive/10 p-4">
              <div className="flex items-center gap-2 mb-3">
                <XCircle className="w-5 h-5 text-destructive" />
                <h4 className="font-bold text-destructive">Missing Critical Headers</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.missingCritical.map((header, i) => (
                  <span key={i} className="px-3 py-1 bg-destructive/20 text-destructive text-sm font-mono">
                    {header}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Headers List */}
          <div className="border border-border">
            <div className="p-4 border-b border-border">
              <h4 className="font-bold uppercase tracking-wider text-sm">Header Analysis</h4>
            </div>
            <div className="divide-y divide-border">
              {result.headers.map((header, i) => (
                <div key={i} className="p-4 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-1.5 rounded",
                      header.present ? "bg-secondary/20 text-secondary" : "bg-destructive/20 text-destructive"
                    )}>
                      {header.present ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-mono font-bold">{header.header}</p>
                      {header.value && (
                        <p className="text-xs text-muted-foreground font-mono mt-1 break-all max-w-md">
                          {header.value.length > 100 ? header.value.substring(0, 100) + "..." : header.value}
                        </p>
                      )}
                      {header.recommendation && (
                        <p className="text-xs text-warning mt-1 flex items-center gap-1">
                          <Info className="w-3 h-3" />
                          {header.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={cn(
                    "px-2 py-1 text-xs font-bold rounded flex items-center gap-1",
                    getGradeColor(header.grade)
                  )}>
                    {getGradeIcon(header.grade)}
                    {header.grade}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <div className="border border-border p-4">
              <h4 className="font-bold uppercase tracking-wider text-sm mb-3">Recommendations</h4>
              <div className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <p key={i} className="text-sm text-secondary">• {rec}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
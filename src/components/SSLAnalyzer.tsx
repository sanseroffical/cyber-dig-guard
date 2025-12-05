import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Lock, Shield, AlertTriangle, Loader2, CheckCircle, XCircle, Calendar, Key } from "lucide-react";

interface SSLAnalysisResult {
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  valid: boolean;
  issuer: string;
  subject: string;
  validFrom: string;
  validUntil: string;
  daysUntilExpiry: number;
  protocol: string;
  keySize: number;
  signatureAlgorithm: string;
  vulnerabilities: {
    name: string;
    severity: "low" | "medium" | "high" | "critical";
    description: string;
  }[];
  recommendations: string[];
}

export function SSLAnalyzer() {
  const [domain, setDomain] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SSLAnalysisResult | null>(null);

  const cleanDomain = (input: string): string => {
    let cleaned = input.trim().toLowerCase();
    cleaned = cleaned.replace(/^https?:\/\//, "");
    cleaned = cleaned.replace(/\/.*$/, "");
    return cleaned;
  };

  const analyzeSSL = async () => {
    if (!domain.trim()) {
      toast.error("Please enter a domain name");
      return;
    }

    const cleanedDomain = cleanDomain(domain);
    if (!cleanedDomain || cleanedDomain.length < 3) {
      toast.error("Please enter a valid domain name");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-threat", {
        body: { type: "ssl", data: { domain: cleanedDomain } },
      });

      if (error) throw error;
      setResult(data);
      toast.success("SSL analysis complete!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A+":
      case "A": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "B": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "C": return "bg-orange-500/20 text-orange-400 border-orange-500/50";
      default: return "bg-red-500/20 text-red-400 border-red-500/50";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "text-green-400";
      case "medium": return "text-yellow-400";
      case "high": return "text-orange-400";
      case "critical": return "text-red-400";
      default: return "text-muted-foreground";
    }
  };

  const getExpiryColor = (days: number) => {
    if (days < 0) return "text-red-500";
    if (days < 30) return "text-red-400";
    if (days < 90) return "text-yellow-400";
    return "text-green-400";
  };

  return (
    <Card className="border-2 border-border">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-mono">
          <Lock className="h-5 w-5 text-primary" />
          SSL/TLS CERTIFICATE ANALYZER
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-mono">
            Analyze website SSL/TLS certificate security
          </p>
          <Input
            type="text"
            placeholder="Enter domain (e.g., example.com)"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="font-mono"
          />
        </div>

        <Button
          onClick={analyzeSSL}
          disabled={isAnalyzing}
          className="w-full font-mono"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ANALYZING CERTIFICATE...
            </>
          ) : (
            <>
              <Shield className="h-4 w-4 mr-2" />
              ANALYZE SSL
            </>
          )}
        </Button>

        {result && (
          <div className="space-y-4 pt-4 border-t border-border">
            {/* Grade & Validity */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className={`${getGradeColor(result.grade)} text-lg font-mono px-3 py-1`}>
                  {result.grade}
                </Badge>
                {result.valid ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Valid
                  </Badge>
                ) : (
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/50">
                    <XCircle className="h-3 w-3 mr-1" />
                    Invalid
                  </Badge>
                )}
              </div>
            </div>

            {/* Certificate Details */}
            <div className="bg-muted/50 p-3 rounded space-y-2">
              <p className="text-sm font-mono text-primary">CERTIFICATE DETAILS</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Issuer:</span>
                <span className="font-mono truncate">{result.issuer}</span>
                <span className="text-muted-foreground">Subject:</span>
                <span className="font-mono truncate">{result.subject}</span>
                <span className="text-muted-foreground">Protocol:</span>
                <span className="font-mono">{result.protocol}</span>
                <span className="text-muted-foreground">Key Size:</span>
                <span className="font-mono">{result.keySize} bits</span>
                <span className="text-muted-foreground">Algorithm:</span>
                <span className="font-mono truncate">{result.signatureAlgorithm}</span>
              </div>
            </div>

            {/* Validity Period */}
            <div className="bg-muted/50 p-3 rounded space-y-2">
              <p className="text-sm font-mono text-primary flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                VALIDITY PERIOD
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Valid From:</span>
                <span className="font-mono">{result.validFrom}</span>
                <span className="text-muted-foreground">Valid Until:</span>
                <span className="font-mono">{result.validUntil}</span>
                <span className="text-muted-foreground">Days Until Expiry:</span>
                <span className={`font-mono font-bold ${getExpiryColor(result.daysUntilExpiry)}`}>
                  {result.daysUntilExpiry < 0 ? "EXPIRED" : `${result.daysUntilExpiry} days`}
                </span>
              </div>
            </div>

            {/* Vulnerabilities */}
            {result.vulnerabilities.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-mono text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  VULNERABILITIES ({result.vulnerabilities.length})
                </p>
                <div className="space-y-2">
                  {result.vulnerabilities.map((vuln, i) => (
                    <div key={i} className="bg-muted/30 p-2 rounded">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm">{vuln.name}</span>
                        <Badge variant="outline" className={getSeverityColor(vuln.severity)}>
                          {vuln.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {vuln.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {result.recommendations.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-mono text-primary">RECOMMENDATIONS</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="pl-4">• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

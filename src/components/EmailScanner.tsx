import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mail, Shield, AlertTriangle, Loader2, CheckCircle, XCircle } from "lucide-react";

interface EmailAnalysisResult {
  verdict: "safe" | "suspicious" | "phishing" | "spam" | "malware";
  confidence: number;
  indicators: {
    name: string;
    severity: "low" | "medium" | "high";
    description: string;
  }[];
  senderAnalysis: {
    domain: string;
    authenticated: boolean;
    reputation: string;
  };
  contentAnalysis: string;
  recommendations: string[];
}

export function EmailScanner() {
  const [emailContent, setEmailContent] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);

  const analyzeEmail = async () => {
    if (!emailContent.trim()) {
      toast.error("Please paste email headers or content");
      return;
    }

    if (emailContent.trim().length < 50) {
      toast.error("Please provide more email content for analysis");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-threat", {
        body: { type: "email", data: { content: emailContent.trim() } },
      });

      if (error) throw error;
      setResult(data);
      toast.success("Email analysis complete!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case "safe": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "suspicious": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "spam": return "bg-orange-500/20 text-orange-400 border-orange-500/50";
      case "phishing": return "bg-red-500/20 text-red-400 border-red-500/50";
      case "malware": return "bg-red-600/20 text-red-500 border-red-600/50";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "text-green-400";
      case "medium": return "text-yellow-400";
      case "high": return "text-red-400";
      default: return "text-muted-foreground";
    }
  };

  return (
    <Card className="border-2 border-border">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-mono">
          <Mail className="h-5 w-5 text-primary" />
          EMAIL SECURITY SCANNER
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-mono">
            Paste email headers or full content for phishing/malware analysis
          </p>
          <Textarea
            placeholder={`Paste email content here...

Example:
From: sender@example.com
To: recipient@example.com
Subject: Important Security Update
Date: Mon, 1 Jan 2024 12:00:00 +0000

Email body content...`}
            value={emailContent}
            onChange={(e) => setEmailContent(e.target.value)}
            className="font-mono text-sm h-40"
          />
        </div>

        <Button
          onClick={analyzeEmail}
          disabled={isAnalyzing}
          className="w-full font-mono"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              SCANNING EMAIL...
            </>
          ) : (
            <>
              <Shield className="h-4 w-4 mr-2" />
              SCAN EMAIL
            </>
          )}
        </Button>

        {result && (
          <div className="space-y-4 pt-4 border-t border-border">
            {/* Verdict */}
            <div className="flex items-center justify-between">
              <Badge className={`${getVerdictColor(result.verdict)} uppercase font-mono text-sm px-3`}>
                {result.verdict}
              </Badge>
              <span className="text-sm font-mono text-muted-foreground">
                {result.confidence}% confidence
              </span>
            </div>

            {/* Sender Analysis */}
            <div className="bg-muted/50 p-3 rounded space-y-2">
              <p className="text-sm font-mono text-primary">SENDER ANALYSIS</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Domain:</span>
                <span className="font-mono">{result.senderAnalysis.domain}</span>
                <span className="text-muted-foreground">Authentication:</span>
                <span className="flex items-center gap-1">
                  {result.senderAnalysis.authenticated ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400" />
                  )}
                  {result.senderAnalysis.authenticated ? "Verified" : "Failed"}
                </span>
                <span className="text-muted-foreground">Reputation:</span>
                <span className="font-mono">{result.senderAnalysis.reputation}</span>
              </div>
            </div>

            {/* Indicators */}
            {result.indicators.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-mono text-primary flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  THREAT INDICATORS ({result.indicators.length})
                </p>
                <div className="space-y-2">
                  {result.indicators.map((indicator, i) => (
                    <div key={i} className="bg-muted/30 p-2 rounded">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm">{indicator.name}</span>
                        <Badge variant="outline" className={getSeverityColor(indicator.severity)}>
                          {indicator.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {indicator.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Content Analysis */}
            <div className="space-y-2">
              <p className="text-sm font-mono text-primary">CONTENT ANALYSIS</p>
              <p className="text-sm text-muted-foreground">{result.contentAnalysis}</p>
            </div>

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

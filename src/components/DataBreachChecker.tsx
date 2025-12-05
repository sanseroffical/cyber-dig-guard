import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Database, Shield, AlertTriangle, Loader2, Lock, Calendar } from "lucide-react";

interface BreachResult {
  exposed: boolean;
  breachCount: number;
  breaches: {
    name: string;
    date: string;
    dataTypes: string[];
    severity: "low" | "medium" | "high" | "critical";
    description: string;
  }[];
  recommendations: string[];
  riskScore: number;
}

export function DataBreachChecker() {
  const [email, setEmail] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<BreachResult | null>(null);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const checkBreach = async () => {
    if (!email.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    if (!validateEmail(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsChecking(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-threat", {
        body: { type: "breach", data: { email: email.trim() } },
      });

      if (error) throw error;
      setResult(data);
      toast.success("Breach check complete!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Check failed");
    } finally {
      setIsChecking(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "medium": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "high": return "bg-orange-500/20 text-orange-400 border-orange-500/50";
      case "critical": return "bg-red-500/20 text-red-400 border-red-500/50";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getRiskColor = (score: number) => {
    if (score < 25) return "text-green-400";
    if (score < 50) return "text-yellow-400";
    if (score < 75) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <Card className="border-2 border-border">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-mono">
          <Database className="h-5 w-5 text-primary" />
          DATA BREACH CHECKER
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-mono">
            Check if your email has been exposed in known data breaches
          </p>
          <Input
            type="email"
            placeholder="Enter email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="font-mono"
          />
        </div>

        <Button
          onClick={checkBreach}
          disabled={isChecking}
          className="w-full font-mono"
        >
          {isChecking ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              CHECKING BREACHES...
            </>
          ) : (
            <>
              <Shield className="h-4 w-4 mr-2" />
              CHECK FOR BREACHES
            </>
          )}
        </Button>

        {result && (
          <div className="space-y-4 pt-4 border-t border-border">
            {/* Status */}
            <div className="flex items-center justify-between">
              {result.exposed ? (
                <Badge className="bg-red-500/20 text-red-400 border-red-500/50 uppercase font-mono">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  EXPOSED IN {result.breachCount} BREACH{result.breachCount > 1 ? "ES" : ""}
                </Badge>
              ) : (
                <Badge className="bg-green-500/20 text-green-400 border-green-500/50 uppercase font-mono">
                  <Lock className="h-3 w-3 mr-1" />
                  NO BREACHES FOUND
                </Badge>
              )}
              <span className={`text-lg font-mono font-bold ${getRiskColor(result.riskScore)}`}>
                Risk: {result.riskScore}%
              </span>
            </div>

            {/* Breaches */}
            {result.breaches.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-mono text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  KNOWN BREACHES
                </p>
                {result.breaches.map((breach, i) => (
                  <div key={i} className="bg-muted/50 p-3 rounded space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold">{breach.name}</span>
                      <Badge className={getSeverityColor(breach.severity)}>
                        {breach.severity}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {breach.date}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {breach.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {breach.dataTypes.map((type, j) => (
                        <Badge key={j} variant="outline" className="text-xs">
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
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

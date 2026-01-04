import { useState } from "react";
import { Eye, EyeOff, ShieldCheck, ShieldX, Loader2, AlertTriangle, Search, Globe, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface BreachResult {
  email: string;
  found: boolean;
  breaches: Array<{
    name: string;
    date: string;
    dataTypes: string[];
    severity: "low" | "medium" | "high" | "critical";
  }>;
  recommendations: string[];
  darkWebMentions: number;
  lastChecked: string;
}

export const DarkWebMonitor = () => {
  const [email, setEmail] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<BreachResult | null>(null);
  const [showEmail, setShowEmail] = useState(false);

  const checkDarkWeb = async () => {
    if (!email.trim()) {
      toast({ title: "Enter Email", description: "Please enter an email address to check", variant: "destructive" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({ title: "Invalid Email", description: "Please enter a valid email address", variant: "destructive" });
      return;
    }

    setIsScanning(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: 'dark_web',
          data: { query: email.trim() },
        },
      });

      if (error) throw error;

      setResult({
        email: email.trim(),
        found: data.exposed || false,
        breaches: data.exposures || [],
        recommendations: data.recommendations || [],
        darkWebMentions: data.mentions?.length || 0,
        lastChecked: new Date().toISOString(),
      });

      // Save to history
      await supabase.from('scan_history').insert([{
        scan_type: 'dark_web',
        scan_target: email.trim().replace(/(.{3}).*(@.*)/, '$1***$2'),
        status: data.exposed ? 'breach' : 'safe',
        result: JSON.parse(JSON.stringify(data)),
      }]);

    } catch (error) {
      console.error("Dark web check error:", error);
      toast({
        title: "Check Failed",
        description: "Unable to complete dark web check. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-destructive text-destructive-foreground";
      case "high": return "bg-destructive/80 text-destructive-foreground";
      case "medium": return "bg-warning text-warning-foreground";
      case "low": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const maskEmail = (email: string) => {
    return email.replace(/(.{3}).*(@.*)/, '$1***$2');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-2 border-destructive/50 bg-destructive/5 p-4">
        <div className="flex items-center gap-3">
          <Eye className="w-8 h-8 text-destructive" />
          <div>
            <h3 className="font-bold text-lg">Dark Web Monitoring</h3>
            <p className="text-sm text-muted-foreground">Check if your credentials have been exposed in data breaches</p>
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type={showEmail ? "text" : "password"}
              placeholder="Enter email address to check"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkDarkWeb()}
              className="pl-10 pr-10 font-mono bg-muted border-border focus:border-primary"
              disabled={isScanning}
            />
            <button
              type="button"
              onClick={() => setShowEmail(!showEmail)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showEmail ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <Button 
            onClick={checkDarkWeb} 
            disabled={isScanning}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isScanning ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          We search dark web databases, breach compilations, and underground forums
        </p>
      </div>

      {/* Scanning Animation */}
      {isScanning && (
        <div className="border-2 border-primary/50 bg-primary/5 p-6 text-center">
          <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin mb-4" />
          <p className="font-mono text-primary">Scanning dark web databases...</p>
          <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <span className="animate-pulse">• Breach databases</span>
            <span className="animate-pulse delay-100">• Paste sites</span>
            <span className="animate-pulse delay-200">• Forums</span>
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className={cn(
          "border-2 p-6 animate-in fade-in slide-in-from-bottom-4",
          result.found ? "border-destructive bg-destructive/10" : "border-secondary bg-secondary/10"
        )}>
          <div className="flex items-start gap-4">
            {result.found ? (
              <ShieldX className="w-12 h-12 text-destructive" />
            ) : (
              <ShieldCheck className="w-12 h-12 text-secondary" />
            )}
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="font-bold text-lg">
                  {showEmail ? result.email : maskEmail(result.email)}
                </h3>
                <div className={cn(
                  "inline-block px-3 py-1 mt-2 text-sm font-bold uppercase tracking-wider",
                  result.found ? "bg-destructive text-destructive-foreground" : "bg-secondary text-secondary-foreground"
                )}>
                  {result.found ? `Found in ${result.breaches.length} Breach${result.breaches.length > 1 ? 'es' : ''}` : "No Breaches Found"}
                </div>
              </div>

              {/* Dark Web Mentions */}
              {result.darkWebMentions > 0 && (
                <div className="bg-destructive/20 p-3 rounded flex items-center gap-3">
                  <Globe className="w-5 h-5 text-destructive" />
                  <div>
                    <p className="font-bold text-destructive">Dark Web Mentions: {result.darkWebMentions}</p>
                    <p className="text-xs text-muted-foreground">Your credentials may be actively traded</p>
                  </div>
                </div>
              )}

              {/* Breaches List */}
              {result.breaches.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Breaches Found:</p>
                  {result.breaches.map((breach, i) => (
                    <div key={i} className="bg-muted/50 p-3 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold">{breach.name}</span>
                        <span className={cn("px-2 py-0.5 text-xs font-bold uppercase", getSeverityColor(breach.severity))}>
                          {breach.severity}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">Date: {breach.date}</p>
                      <div className="flex flex-wrap gap-1">
                        {breach.dataTypes.map((type, j) => (
                          <span key={j} className="px-2 py-0.5 bg-muted text-xs text-muted-foreground rounded">
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recommendations */}
              {result.recommendations.length > 0 && (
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

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border border-border p-4 text-center">
          <Database className="w-6 h-6 mx-auto mb-2 text-destructive" />
          <p className="text-xs text-muted-foreground uppercase">Databases</p>
          <p className="font-mono text-xl font-bold text-primary">12B+</p>
        </div>
        <div className="border border-border p-4 text-center">
          <Globe className="w-6 h-6 mx-auto mb-2 text-warning" />
          <p className="text-xs text-muted-foreground uppercase">Breaches</p>
          <p className="font-mono text-xl font-bold text-primary">700+</p>
        </div>
        <div className="border border-border p-4 text-center">
          <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-secondary" />
          <p className="text-xs text-muted-foreground uppercase">Updated</p>
          <p className="font-mono text-xl font-bold text-primary">Daily</p>
        </div>
      </div>
    </div>
  );
};
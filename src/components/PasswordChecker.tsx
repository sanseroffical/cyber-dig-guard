import { useState } from "react";
import { Key, Eye, EyeOff, ShieldCheck, ShieldAlert, ShieldX, Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { analyzePassword } from "@/lib/security-utils";
import { toast } from "@/hooks/use-toast";

interface PasswordResult {
  strength: "weak" | "fair" | "good" | "strong" | "excellent";
  score: number;
  issues: string[];
  improvements: string[];
  timeToCrack?: string;
}

export const PasswordChecker = () => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PasswordResult | null>(null);

  const checkPassword = async () => {
    if (!password) {
      toast({ title: "Enter a password", description: "Please enter a password to check", variant: "destructive" });
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const metrics = analyzePassword(password);

      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: 'password',
          data: metrics,
        },
      });

      if (error) throw error;

      setResult({
        strength: data.strength,
        score: data.score,
        issues: data.issues || [],
        improvements: data.improvements || [],
        timeToCrack: data.timeToCrack || data.timeTocrack,
      });
    } catch (error) {
      console.error("Password check error:", error);
      
      // Fallback to local analysis
      const metrics = analyzePassword(password);
      let score = 0;
      const issues: string[] = [];
      
      if (metrics.length >= 12) score += 25;
      else if (metrics.length >= 8) score += 15;
      else issues.push("Password is too short");
      
      if (metrics.hasLowercase) score += 15;
      else issues.push("Add lowercase letters");
      
      if (metrics.hasUppercase) score += 15;
      else issues.push("Add uppercase letters");
      
      if (metrics.hasNumbers) score += 15;
      else issues.push("Add numbers");
      
      if (metrics.hasSymbols) score += 20;
      else issues.push("Add special characters");
      
      if (metrics.hasCommonPatterns) {
        score -= 20;
        issues.push("Contains common patterns");
      }

      const strength = score >= 80 ? "excellent" : score >= 60 ? "strong" : score >= 40 ? "good" : score >= 20 ? "fair" : "weak";

      setResult({
        strength,
        score: Math.max(0, Math.min(100, score)),
        issues,
        improvements: issues.map(i => `Fix: ${i}`),
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStrengthColor = () => {
    if (!result) return "bg-muted";
    switch (result.strength) {
      case "weak": return "bg-destructive";
      case "fair": return "bg-warning";
      case "good": return "bg-primary";
      case "strong": return "bg-secondary";
      case "excellent": return "bg-secondary";
    }
  };

  const getStrengthIcon = () => {
    if (!result) return null;
    switch (result.strength) {
      case "weak":
        return <ShieldX className="w-12 h-12 text-destructive" />;
      case "fair":
        return <ShieldAlert className="w-12 h-12 text-warning" />;
      default:
        return <ShieldCheck className="w-12 h-12 text-secondary" />;
    }
  };

  // Real-time strength indicator
  const metrics = password ? analyzePassword(password) : null;
  const quickScore = metrics ? (
    (metrics.length >= 8 ? 20 : 0) +
    (metrics.hasLowercase ? 15 : 0) +
    (metrics.hasUppercase ? 20 : 0) +
    (metrics.hasNumbers ? 20 : 0) +
    (metrics.hasSymbols ? 25 : 0) -
    (metrics.hasCommonPatterns ? 30 : 0)
  ) : 0;

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter password to check"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkPassword()}
              className="pl-10 pr-10 font-mono bg-muted border-border focus:border-primary"
              disabled={isAnalyzing}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <Button 
            onClick={checkPassword} 
            disabled={isAnalyzing}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}
          </Button>
        </div>

        {/* Real-time strength bar */}
        {password && (
          <div className="space-y-2">
            <Progress value={Math.max(0, Math.min(100, quickScore))} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Weak</span>
              <span>Strong</span>
            </div>
          </div>
        )}

        {/* Quick metrics */}
        {metrics && (
          <div className="grid grid-cols-5 gap-2 text-xs">
            {[
              { label: "Length", ok: metrics.length >= 8 },
              { label: "Lowercase", ok: metrics.hasLowercase },
              { label: "Uppercase", ok: metrics.hasUppercase },
              { label: "Numbers", ok: metrics.hasNumbers },
              { label: "Symbols", ok: metrics.hasSymbols },
            ].map((item) => (
              <div key={item.label} className={cn(
                "p-2 text-center border",
                item.ok ? "border-secondary bg-secondary/10 text-secondary" : "border-border text-muted-foreground"
              )}>
                {item.ok ? <CheckCircle className="w-3 h-3 mx-auto mb-1" /> : <div className="w-3 h-3 mx-auto mb-1 border border-current rounded-full" />}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div className={cn(
          "border-2 p-6 animate-in fade-in slide-in-from-bottom-4",
          result.strength === "weak" && "border-destructive bg-destructive/10",
          result.strength === "fair" && "border-warning bg-warning/10",
          (result.strength === "good" || result.strength === "strong" || result.strength === "excellent") && "border-secondary bg-secondary/10"
        )}>
          <div className="flex items-start gap-4">
            {getStrengthIcon()}
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <div className={cn(
                  "inline-block px-3 py-1 text-sm font-bold uppercase tracking-wider",
                  getStrengthColor(),
                  "text-primary-foreground"
                )}>
                  {result.strength}
                </div>
                <span className="font-mono text-2xl font-bold text-primary">{result.score}/100</span>
              </div>

              {result.timeToCrack && (
                <p className="text-sm">
                  Estimated crack time: <span className="font-mono text-primary">{result.timeToCrack}</span>
                </p>
              )}

              {result.issues.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Issues:</p>
                  {result.issues.map((issue, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-destructive">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              )}

              {result.improvements.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Improvements:</p>
                  {result.improvements.map((imp, i) => (
                    <p key={i} className="text-sm text-secondary">• {imp}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="border border-border p-4">
        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Password Tips</h4>
        <ul className="space-y-1 text-xs text-muted-foreground">
          <li>• Use at least 12 characters</li>
          <li>• Mix uppercase, lowercase, numbers, and symbols</li>
          <li>• Avoid common words and patterns</li>
          <li>• Use a unique password for each account</li>
        </ul>
      </div>
    </div>
  );
};

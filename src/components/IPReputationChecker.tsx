import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Globe, MapPin, Shield, AlertTriangle, Loader2, Search, Server } from "lucide-react";

interface IPAnalysisResult {
  reputation: "clean" | "suspicious" | "malicious";
  confidence: number;
  location: {
    country: string;
    city: string;
    isp: string;
    organization: string;
  };
  threats: string[];
  analysis: string;
  recommendations: string[];
  isVPN: boolean;
  isProxy: boolean;
  isTor: boolean;
}

export function IPReputationChecker() {
  const [ipAddress, setIpAddress] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<IPAnalysisResult | null>(null);
  const [myIP, setMyIP] = useState<string | null>(null);

  const fetchMyIP = async () => {
    try {
      const response = await fetch("https://api.ipify.org?format=json");
      const data = await response.json();
      setMyIP(data.ip);
      setIpAddress(data.ip);
      toast.success("Your IP address detected!");
    } catch {
      toast.error("Failed to detect your IP address");
    }
  };

  const validateIP = (ip: string): boolean => {
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    return ipv4Regex.test(ip) || ipv6Regex.test(ip);
  };

  const analyzeIP = async () => {
    if (!ipAddress.trim()) {
      toast.error("Please enter an IP address");
      return;
    }

    if (!validateIP(ipAddress.trim())) {
      toast.error("Please enter a valid IP address");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-threat", {
        body: { type: "ip", data: { ipAddress: ipAddress.trim() } },
      });

      if (error) throw error;
      setResult(data);
      toast.success("IP analysis complete!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getReputationColor = (reputation: string) => {
    switch (reputation) {
      case "clean": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "suspicious": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "malicious": return "bg-red-500/20 text-red-400 border-red-500/50";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="border-2 border-border">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-mono">
          <Globe className="h-5 w-5 text-primary" />
          IP REPUTATION CHECK
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Enter IP address (e.g., 8.8.8.8)"
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
            className="font-mono"
          />
          <Button variant="outline" onClick={fetchMyIP} className="shrink-0">
            <Search className="h-4 w-4 mr-1" />
            My IP
          </Button>
        </div>

        <Button
          onClick={analyzeIP}
          disabled={isAnalyzing}
          className="w-full font-mono"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ANALYZING...
            </>
          ) : (
            <>
              <Shield className="h-4 w-4 mr-2" />
              CHECK REPUTATION
            </>
          )}
        </Button>

        {result && (
          <div className="space-y-4 pt-4 border-t border-border">
            {/* Reputation Badge */}
            <div className="flex items-center justify-between">
              <Badge className={`${getReputationColor(result.reputation)} uppercase font-mono`}>
                {result.reputation}
              </Badge>
              <span className="text-sm font-mono text-muted-foreground">
                {result.confidence}% confidence
              </span>
            </div>

            {/* Location Info */}
            <div className="bg-muted/50 p-3 rounded space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="font-mono">
                  {result.location.city}, {result.location.country}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Server className="h-4 w-4 text-primary" />
                <span className="font-mono text-muted-foreground">
                  {result.location.isp} • {result.location.organization}
                </span>
              </div>
            </div>

            {/* Proxy/VPN Detection */}
            <div className="flex gap-2 flex-wrap">
              <Badge variant={result.isVPN ? "destructive" : "outline"}>
                VPN: {result.isVPN ? "Detected" : "No"}
              </Badge>
              <Badge variant={result.isProxy ? "destructive" : "outline"}>
                Proxy: {result.isProxy ? "Detected" : "No"}
              </Badge>
              <Badge variant={result.isTor ? "destructive" : "outline"}>
                Tor: {result.isTor ? "Detected" : "No"}
              </Badge>
            </div>

            {/* Threats */}
            {result.threats.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-mono text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  THREATS DETECTED
                </p>
                <div className="space-y-1">
                  {result.threats.map((threat, i) => (
                    <p key={i} className="text-sm text-muted-foreground font-mono pl-5">
                      • {threat}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Analysis */}
            <div className="space-y-2">
              <p className="text-sm font-mono text-primary">ANALYSIS</p>
              <p className="text-sm text-muted-foreground">{result.analysis}</p>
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

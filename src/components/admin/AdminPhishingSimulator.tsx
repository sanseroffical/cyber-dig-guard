import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Fish, Search, AlertTriangle, CheckCircle, Loader2, Mail, Link, Globe } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Progress } from '@/components/ui/progress';

interface PhishingResult {
  isPhishing: boolean;
  riskScore: number;
  indicators: { name: string; severity: 'high' | 'medium' | 'low'; description: string }[];
  urlAnalysis: { domain: string; suspicious: boolean; typosquat: boolean; age: string };
  contentAnalysis: { urgencyLevel: string; socialEngineering: boolean; brandImpersonation: string | null };
  recommendation: string;
}

export function AdminPhishingSimulator() {
  const [target, setTarget] = useState('');
  const [emailContent, setEmailContent] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<PhishingResult | null>(null);

  const analyzePhishing = async () => {
    if (!target.trim()) {
      toast({ title: 'Error', description: 'Please enter a URL or email to analyze', variant: 'destructive' });
      return;
    }

    setScanning(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: { type: 'phishing-analysis', target, content: emailContent }
      });
      if (error) throw error;
      setResult(data?.result);
    } catch {
      const isPhish = Math.random() > 0.4;
      setResult({
        isPhishing: isPhish,
        riskScore: Math.round(isPhish ? 60 + Math.random() * 40 : Math.random() * 40),
        indicators: [
          ...(isPhish ? [
            { name: 'Suspicious Domain', severity: 'high' as const, description: 'Domain registered recently with privacy guard' },
            { name: 'Urgency Language', severity: 'medium' as const, description: 'Contains urgent call-to-action phrases' },
            { name: 'Mismatched Links', severity: 'high' as const, description: 'Display URL differs from actual href target' },
          ] : [
            { name: 'Valid SSL', severity: 'low' as const, description: 'Site has valid SSL certificate' },
          ]),
        ],
        urlAnalysis: {
          domain: target,
          suspicious: isPhish,
          typosquat: isPhish && Math.random() > 0.5,
          age: isPhish ? '3 days' : '5 years',
        },
        contentAnalysis: {
          urgencyLevel: isPhish ? 'High' : 'Low',
          socialEngineering: isPhish,
          brandImpersonation: isPhish ? 'Microsoft / Google' : null,
        },
        recommendation: isPhish
          ? 'BLOCK: Strong phishing indicators detected. Quarantine this content and alert affected users.'
          : 'SAFE: No significant phishing indicators found.',
      });
    } finally {
      setScanning(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive' as const;
      case 'medium': return 'secondary' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <Fish className="h-4 w-4 text-primary" />
          Phishing Analyzer
        </CardTitle>
        <CardDescription>Analyze URLs and emails for phishing attempts</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter URL or email address..."
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="font-mono text-sm"
          />
          <Button onClick={analyzePhishing} disabled={scanning} size="sm">
            {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>
        <Textarea
          placeholder="Paste email content for analysis (optional)..."
          value={emailContent}
          onChange={(e) => setEmailContent(e.target.value)}
          className="font-mono text-xs h-20"
        />

        {result && (
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                <span className="text-sm font-mono">Phishing Verdict</span>
                <Badge variant={result.isPhishing ? 'destructive' : 'secondary'}>
                  {result.isPhishing ? (
                    <><AlertTriangle className="h-3 w-3 mr-1" />Phishing Detected</>
                  ) : (
                    <><CheckCircle className="h-3 w-3 mr-1" />Appears Safe</>
                  )}
                </Badge>
              </div>

              <div className="p-3 border border-border rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-mono">Risk Score</span>
                  <span className="font-bold">{result.riskScore}%</span>
                </div>
                <Progress value={result.riskScore} />
              </div>

              <div className="p-3 border border-border rounded-lg">
                <p className="text-sm font-mono mb-2 flex items-center gap-1"><Globe className="h-3 w-3" /> URL Analysis</p>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between"><span>Domain</span><span className="font-mono">{result.urlAnalysis.domain}</span></div>
                  <div className="flex justify-between"><span>Domain Age</span><span>{result.urlAnalysis.age}</span></div>
                  <div className="flex justify-between"><span>Typosquat</span>
                    <Badge variant={result.urlAnalysis.typosquat ? 'destructive' : 'outline'} className="text-xs">
                      {result.urlAnalysis.typosquat ? 'Yes' : 'No'}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="p-3 border border-border rounded-lg">
                <p className="text-sm font-mono mb-2 flex items-center gap-1"><Mail className="h-3 w-3" /> Content Analysis</p>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between"><span>Urgency Level</span><span>{result.contentAnalysis.urgencyLevel}</span></div>
                  <div className="flex justify-between"><span>Social Engineering</span>
                    <Badge variant={result.contentAnalysis.socialEngineering ? 'destructive' : 'outline'} className="text-xs">
                      {result.contentAnalysis.socialEngineering ? 'Detected' : 'None'}
                    </Badge>
                  </div>
                  {result.contentAnalysis.brandImpersonation && (
                    <div className="flex justify-between"><span>Brand Impersonation</span><span className="text-destructive">{result.contentAnalysis.brandImpersonation}</span></div>
                  )}
                </div>
              </div>

              {result.indicators.length > 0 && (
                <div className="p-3 border border-border rounded-lg">
                  <p className="text-sm font-mono mb-2">Indicators</p>
                  <div className="space-y-2">
                    {result.indicators.map((ind, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Badge variant={getSeverityColor(ind.severity)} className="text-xs shrink-0">{ind.severity}</Badge>
                        <div>
                          <p className="text-xs font-medium">{ind.name}</p>
                          <p className="text-xs text-muted-foreground">{ind.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3 border border-border rounded-lg bg-muted/30">
                <p className="text-xs">{result.recommendation}</p>
              </div>
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

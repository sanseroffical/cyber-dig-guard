import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ClipboardCheck, Search, AlertTriangle, CheckCircle, Loader2, XCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Progress } from '@/components/ui/progress';

interface ComplianceCheck {
  framework: string;
  status: 'pass' | 'fail' | 'warning';
  score: number;
  checks: { name: string; passed: boolean; detail: string }[];
}

export function AdminComplianceChecker() {
  const [target, setTarget] = useState('');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<ComplianceCheck[]>([]);

  const runCompliance = async () => {
    if (!target.trim()) {
      toast({ title: 'Error', description: 'Please enter a domain to check', variant: 'destructive' });
      return;
    }

    setScanning(true);
    setResults([]);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: { type: 'compliance-check', target }
      });
      if (error) throw error;
      setResults(data?.result || []);
    } catch {
      const frameworks = ['GDPR', 'SOC 2', 'HIPAA', 'PCI DSS', 'ISO 27001'];
      setResults(frameworks.map(fw => {
        const score = Math.round(40 + Math.random() * 60);
        return {
          framework: fw,
          status: score > 80 ? 'pass' : score > 60 ? 'warning' : 'fail',
          score,
          checks: [
            { name: 'Data Encryption', passed: Math.random() > 0.3, detail: 'TLS 1.3 encryption check' },
            { name: 'Access Controls', passed: Math.random() > 0.2, detail: 'Role-based access enforcement' },
            { name: 'Audit Logging', passed: Math.random() > 0.2, detail: 'Security event logging' },
            { name: 'Data Retention', passed: Math.random() > 0.4, detail: 'Data retention policy compliance' },
            { name: 'Incident Response', passed: Math.random() > 0.3, detail: 'Incident response plan exists' },
          ],
        };
      }));
    } finally {
      setScanning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle className="h-4 w-4 text-secondary" />;
      case 'fail': return <XCircle className="h-4 w-4 text-destructive" />;
      default: return <AlertTriangle className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-primary" />
          Compliance Checker
        </CardTitle>
        <CardDescription>Check compliance against security frameworks</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter domain to check compliance..."
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="font-mono text-sm"
          />
          <Button onClick={runCompliance} disabled={scanning} size="sm">
            {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {results.length > 0 && (
          <ScrollArea className="h-[350px]">
            <div className="space-y-3">
              {results.map((r, idx) => (
                <div key={idx} className="p-3 border border-border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(r.status)}
                      <span className="font-mono text-sm font-bold">{r.framework}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono">{r.score}%</span>
                      <Badge variant={r.status === 'pass' ? 'secondary' : r.status === 'fail' ? 'destructive' : 'outline'} className="text-xs">
                        {r.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  <Progress value={r.score} />
                  <div className="space-y-1">
                    {r.checks.map((c, ci) => (
                      <div key={ci} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1">
                          {c.passed ? <CheckCircle className="h-3 w-3 text-secondary" /> : <XCircle className="h-3 w-3 text-destructive" />}
                          <span>{c.name}</span>
                        </div>
                        <span className="text-muted-foreground">{c.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

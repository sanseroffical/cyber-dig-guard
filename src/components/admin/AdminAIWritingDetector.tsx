import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Brain, FileText, RefreshCw, AlertTriangle, CheckCircle, Sparkles, Zap, BarChart3 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface DetectionResult {
  aiProbability: number;
  humanProbability: number;
  confidence: string;
  indicators: {
    name: string;
    description: string;
    score: number;
    type: 'ai' | 'human';
  }[];
  analysis: string;
  verdict: 'likely_ai' | 'possibly_ai' | 'possibly_human' | 'likely_human';
  perplexity: number;
  burstiness: number;
  wordCount: number;
  sentenceCount: number;
}

export function AdminAIWritingDetector() {
  const [text, setText] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);

  const analyzeText = async () => {
    if (!text.trim() || text.trim().length < 50) {
      toast({
        title: 'Text Too Short',
        description: 'Please enter at least 50 characters for accurate detection',
        variant: 'destructive',
      });
      return;
    }

    setScanning(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: 'ai-writing-detection',
          content: text,
        },
      });

      if (error) throw error;

      setResult(data.result);
      toast({
        title: 'Analysis Complete',
        description: `AI probability: ${data.result.aiProbability}%`,
      });
    } catch (error) {
      console.error('AI detection error:', error);
      toast({
        title: 'Analysis Failed',
        description: 'Failed to analyze text. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setScanning(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case 'likely_ai':
        return 'text-destructive';
      case 'possibly_ai':
        return 'text-warning';
      case 'possibly_human':
        return 'text-primary';
      case 'likely_human':
        return 'text-secondary';
      default:
        return 'text-muted-foreground';
    }
  };

  const getVerdictBadge = (verdict: string) => {
    switch (verdict) {
      case 'likely_ai':
        return <Badge variant="destructive"><Bot className="h-3 w-3 mr-1" />Likely AI-Generated</Badge>;
      case 'possibly_ai':
        return <Badge className="bg-warning text-warning-foreground"><Bot className="h-3 w-3 mr-1" />Possibly AI-Generated</Badge>;
      case 'possibly_human':
        return <Badge variant="secondary"><Brain className="h-3 w-3 mr-1" />Possibly Human</Badge>;
      case 'likely_human':
        return <Badge variant="outline" className="border-secondary text-secondary"><Brain className="h-3 w-3 mr-1" />Likely Human</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="font-mono flex items-center gap-2 text-sm">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Writing Detection
        </CardTitle>
        <CardDescription>Detect AI-generated content using advanced analysis</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Textarea
            placeholder="Paste text to analyze for AI-generated content (minimum 50 characters)..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[150px] font-mono text-sm"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">
              {text.length} characters • {text.trim().split(/\s+/).filter(Boolean).length} words
            </span>
            <Button onClick={analyzeText} disabled={scanning || text.length < 50} size="sm">
              {scanning ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Detect AI
                </>
              )}
            </Button>
          </div>
        </div>

        {result && (
          <div className="space-y-4 pt-4 border-t border-border">
            {/* Verdict */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-mono">VERDICT</p>
                {getVerdictBadge(result.verdict)}
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground font-mono">CONFIDENCE</p>
                <Badge variant="outline">{result.confidence}</Badge>
              </div>
            </div>

            {/* Probability Bars */}
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono flex items-center gap-1">
                    <Bot className="h-3 w-3" />
                    AI Probability
                  </span>
                  <span className="text-xs font-mono font-bold">{result.aiProbability}%</span>
                </div>
                <Progress value={result.aiProbability} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono flex items-center gap-1">
                    <Brain className="h-3 w-3" />
                    Human Probability
                  </span>
                  <span className="text-xs font-mono font-bold">{result.humanProbability}%</span>
                </div>
                <Progress value={result.humanProbability} className="h-2" />
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="p-3 border border-border bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground font-mono">Perplexity</p>
                <p className="text-lg font-bold font-mono">{result.perplexity.toFixed(1)}</p>
              </div>
              <div className="p-3 border border-border bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground font-mono">Burstiness</p>
                <p className="text-lg font-bold font-mono">{result.burstiness.toFixed(2)}</p>
              </div>
              <div className="p-3 border border-border bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground font-mono">Words</p>
                <p className="text-lg font-bold font-mono">{result.wordCount}</p>
              </div>
              <div className="p-3 border border-border bg-muted/30 text-center">
                <p className="text-xs text-muted-foreground font-mono">Sentences</p>
                <p className="text-lg font-bold font-mono">{result.sentenceCount}</p>
              </div>
            </div>

            {/* Indicators */}
            <div>
              <p className="text-xs text-muted-foreground font-mono mb-2 flex items-center gap-1">
                <BarChart3 className="h-3 w-3" />
                DETECTION INDICATORS
              </p>
              <ScrollArea className="h-[150px]">
                <div className="space-y-2">
                  {result.indicators.map((indicator, index) => (
                    <div
                      key={index}
                      className={`p-2 border rounded-lg ${
                        indicator.type === 'ai'
                          ? 'border-destructive/30 bg-destructive/5'
                          : 'border-secondary/30 bg-secondary/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium flex items-center gap-2">
                          {indicator.type === 'ai' ? (
                            <AlertTriangle className="h-3 w-3 text-destructive" />
                          ) : (
                            <CheckCircle className="h-3 w-3 text-secondary" />
                          )}
                          {indicator.name}
                        </span>
                        <Badge variant={indicator.type === 'ai' ? 'destructive' : 'secondary'} className="text-xs">
                          {indicator.score}%
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{indicator.description}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Analysis */}
            <div className="p-3 border border-border bg-muted/30">
              <p className="text-xs text-muted-foreground font-mono mb-2 flex items-center gap-1">
                <FileText className="h-3 w-3" />
                AI ANALYSIS
              </p>
              <p className="text-sm">{result.analysis}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

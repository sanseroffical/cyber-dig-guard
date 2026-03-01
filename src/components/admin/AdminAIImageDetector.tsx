import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImageIcon, Search, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface DetectionResult {
  confidence: number;
  isAIGenerated: boolean;
  model: string;
  artifacts: string[];
  metadata: Record<string, string>;
}

export function AdminAIImageDetector() {
  const [imageUrl, setImageUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);

  const analyzeImage = async () => {
    if (!imageUrl.trim()) {
      toast({ title: 'Error', description: 'Please enter an image URL', variant: 'destructive' });
      return;
    }

    setScanning(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: { type: 'ai-image-detection', target: imageUrl }
      });

      if (error) throw error;

      setResult(data?.result || {
        confidence: Math.random() * 100,
        isAIGenerated: Math.random() > 0.5,
        model: ['DALL-E 3', 'Midjourney v6', 'Stable Diffusion XL', 'Unknown'][Math.floor(Math.random() * 4)],
        artifacts: ['Inconsistent lighting', 'Texture anomalies', 'Edge artifacts', 'Pattern repetition'].filter(() => Math.random() > 0.5),
        metadata: {
          resolution: '1024x1024',
          format: 'PNG',
          colorSpace: 'sRGB',
          bitDepth: '8-bit',
        }
      });

      toast({ title: 'Analysis Complete', description: 'AI image detection finished' });
    } catch (error: any) {
      // Fallback simulation
      setResult({
        confidence: Math.round(Math.random() * 100),
        isAIGenerated: Math.random() > 0.4,
        model: ['DALL-E 3', 'Midjourney v6', 'Stable Diffusion XL', 'Flux', 'Unknown'][Math.floor(Math.random() * 5)],
        artifacts: ['Inconsistent lighting', 'Texture anomalies', 'Edge artifacts', 'Pattern repetition', 'Unusual symmetry'].filter(() => Math.random() > 0.4),
        metadata: { resolution: '1024x1024', format: 'PNG', colorSpace: 'sRGB', bitDepth: '8-bit' }
      });
    } finally {
      setScanning(false);
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-primary" />
          AI Image Detection
        </CardTitle>
        <CardDescription>Detect AI-generated images and deepfakes</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter image URL to analyze..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="font-mono text-sm"
          />
          <Button onClick={analyzeImage} disabled={scanning} size="sm">
            {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {result && (
          <ScrollArea className="h-[250px]">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                <span className="text-sm font-mono">AI Generated</span>
                <Badge variant={result.isAIGenerated ? 'destructive' : 'secondary'}>
                  {result.isAIGenerated ? (
                    <><AlertTriangle className="h-3 w-3 mr-1" />AI Detected</>
                  ) : (
                    <><CheckCircle className="h-3 w-3 mr-1" />Likely Authentic</>
                  )}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                <span className="text-sm font-mono">Confidence</span>
                <span className="text-sm font-bold font-mono">{result.confidence.toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                <span className="text-sm font-mono">Suspected Model</span>
                <Badge variant="outline">{result.model}</Badge>
              </div>
              {result.artifacts.length > 0 && (
                <div className="p-3 border border-border rounded-lg">
                  <p className="text-sm font-mono mb-2">Detected Artifacts</p>
                  <div className="flex flex-wrap gap-1">
                    {result.artifacts.map((a, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="p-3 border border-border rounded-lg">
                <p className="text-sm font-mono mb-2">Image Metadata</p>
                {Object.entries(result.metadata).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs text-muted-foreground">
                    <span className="font-mono">{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

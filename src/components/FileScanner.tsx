import { useState, useCallback } from "react";
import { Upload, FileWarning, Shield, ShieldCheck, ShieldX, Loader2, Hash, FileCode, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { generateFileHash, getFileContentSample, getFileMetadata, checkFileExtension } from "@/lib/security-utils";
import { toast } from "@/hooks/use-toast";

interface ScanResult {
  fileName: string;
  fileSize: string;
  status: "clean" | "threat" | "warning";
  threats: string[];
  scanTime: string;
  hash: string;
  analysis?: string;
  recommendations?: string[];
  confidence?: number;
}

interface ScanPhase {
  name: string;
  icon: React.ReactNode;
  status: "pending" | "running" | "complete";
}

export const FileScanner = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [phases, setPhases] = useState<ScanPhase[]>([]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const updatePhase = (index: number, status: ScanPhase["status"]) => {
    setPhases(prev => prev.map((p, i) => i === index ? { ...p, status } : p));
  };

  const performScan = useCallback(async (file: File) => {
    setIsScanning(true);
    setProgress(0);
    setCurrentFile(file.name);
    setScanResult(null);

    const scanPhases: ScanPhase[] = [
      { name: "Metadata Analysis", icon: <FileCode className="w-4 h-4" />, status: "pending" },
      { name: "Hash Generation", icon: <Hash className="w-4 h-4" />, status: "pending" },
      { name: "AI Threat Analysis", icon: <Brain className="w-4 h-4" />, status: "pending" },
    ];
    setPhases(scanPhases);

    const startTime = performance.now();

    try {
      // Phase 1: Metadata Analysis
      updatePhase(0, "running");
      setProgress(10);
      const metadata = getFileMetadata(file);
      const extensionCheck = checkFileExtension(metadata.extension);
      await new Promise(r => setTimeout(r, 500));
      updatePhase(0, "complete");
      setProgress(25);

      // Phase 2: Hash Generation
      updatePhase(1, "running");
      setProgress(35);
      const hash = await generateFileHash(file);
      const contentSample = await getFileContentSample(file);
      updatePhase(1, "complete");
      setProgress(50);

      // Phase 3: AI Analysis
      updatePhase(2, "running");
      setProgress(60);

      const { data, error } = await supabase.functions.invoke('analyze-threat', {
        body: {
          type: 'file',
          data: {
            ...metadata,
            hash,
            contentSample,
          },
        },
      });

      if (error) throw error;

      updatePhase(2, "complete");
      setProgress(100);

      const endTime = performance.now();
      const scanTime = ((endTime - startTime) / 1000).toFixed(2);

      // Map AI response to scan result
      let status: "clean" | "threat" | "warning" = "clean";
      if (data.threatLevel === "threat" || extensionCheck.level === "dangerous") {
        status = "threat";
      } else if (data.threatLevel === "warning" || extensionCheck.level === "suspicious") {
        status = "warning";
      }

      const threats = [...(data.threats || [])];
      if (extensionCheck.level !== "safe") {
        threats.unshift(extensionCheck.message);
      }

      setScanResult({
        fileName: file.name,
        fileSize: formatFileSize(file.size),
        status,
        threats,
        scanTime: scanTime + "s",
        hash,
        analysis: data.analysis,
        recommendations: data.recommendations,
        confidence: data.confidence,
      });

    } catch (error) {
      console.error("Scan error:", error);
      toast({
        title: "Scan Error",
        description: error instanceof Error ? error.message : "Failed to analyze file",
        variant: "destructive",
      });
      
      // Fallback to basic analysis
      const metadata = getFileMetadata(file);
      const extensionCheck = checkFileExtension(metadata.extension);
      const hash = await generateFileHash(file);
      const endTime = performance.now();
      
      setScanResult({
        fileName: file.name,
        fileSize: formatFileSize(file.size),
        status: extensionCheck.level === "dangerous" ? "threat" : extensionCheck.level === "suspicious" ? "warning" : "clean",
        threats: extensionCheck.level !== "safe" ? [extensionCheck.message] : [],
        scanTime: ((endTime - startTime) / 1000).toFixed(2) + "s",
        hash,
        analysis: "AI analysis unavailable. Basic scan completed.",
      });
    } finally {
      setIsScanning(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) performScan(file);
  }, [performScan]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) performScan(file);
  }, [performScan]);

  const getStatusIcon = () => {
    if (!scanResult) return null;
    switch (scanResult.status) {
      case "clean":
        return <ShieldCheck className="w-16 h-16 text-secondary" />;
      case "threat":
        return <ShieldX className="w-16 h-16 text-destructive" />;
      case "warning":
        return <FileWarning className="w-16 h-16 text-warning" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed p-12 text-center transition-all duration-300",
          isDragging 
            ? "border-primary bg-primary/10 shadow-[var(--glow-primary)]" 
            : "border-border hover:border-primary/50 hover:bg-muted/50",
          isScanning && "pointer-events-none"
        )}
      >
        <input
          type="file"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isScanning}
        />
        
        <div className="flex flex-col items-center gap-4">
          {isScanning ? (
            <>
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-lg font-mono text-primary">Analyzing {currentFile}...</p>
              <Progress value={progress} className="w-64 h-2" />
              <div className="flex flex-col gap-2 mt-4">
                {phases.map((phase, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    {phase.status === "running" ? (
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    ) : phase.status === "complete" ? (
                      <ShieldCheck className="w-4 h-4 text-secondary" />
                    ) : (
                      <div className="w-4 h-4 border border-muted-foreground rounded-full" />
                    )}
                    <span className={cn(
                      "font-mono",
                      phase.status === "running" && "text-primary",
                      phase.status === "complete" && "text-secondary",
                      phase.status === "pending" && "text-muted-foreground"
                    )}>
                      {phase.name}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <Upload className="w-12 h-12 text-primary" />
              <p className="text-lg font-medium text-foreground">Drop file here or click to upload</p>
              <p className="text-sm text-muted-foreground">AI-powered threat detection • All file types</p>
            </>
          )}
        </div>
      </div>

      {/* Scan Result */}
      {scanResult && (
        <div className={cn(
          "border-2 p-6 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4",
          scanResult.status === "clean" && "border-secondary bg-secondary/10",
          scanResult.status === "threat" && "border-destructive bg-destructive/10",
          scanResult.status === "warning" && "border-warning bg-warning/10"
        )}>
          <div className="flex items-start gap-6">
            {getStatusIcon()}
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-mono">{scanResult.fileName}</h3>
                <span className="text-sm text-muted-foreground font-mono">{scanResult.fileSize}</span>
              </div>
              
              <div className="flex items-center gap-4">
                <div className={cn(
                  "inline-block px-3 py-1 text-sm font-bold uppercase tracking-wider",
                  scanResult.status === "clean" && "bg-secondary text-secondary-foreground",
                  scanResult.status === "threat" && "bg-destructive text-destructive-foreground",
                  scanResult.status === "warning" && "bg-warning text-warning-foreground"
                )}>
                  {scanResult.status === "clean" ? "No Threats Detected" : 
                   scanResult.status === "threat" ? "Threats Found" : "Potential Risk"}
                </div>
                {scanResult.confidence && (
                  <span className="text-sm text-muted-foreground">
                    Confidence: <span className="text-primary font-mono">{scanResult.confidence}%</span>
                  </span>
                )}
              </div>

              {/* File Hash */}
              <div className="bg-muted/50 p-3 rounded">
                <p className="text-xs text-muted-foreground mb-1">SHA-256 Hash</p>
                <p className="font-mono text-xs text-primary break-all">{scanResult.hash}</p>
              </div>

              {/* Analysis */}
              {scanResult.analysis && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Analysis:</p>
                  <p className="text-sm">{scanResult.analysis}</p>
                </div>
              )}

              {/* Threats */}
              {scanResult.threats.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Detected Issues:</p>
                  {scanResult.threats.map((threat, i) => (
                    <p key={i} className="font-mono text-sm text-destructive">• {threat}</p>
                  ))}
                </div>
              )}

              {/* Recommendations */}
              {scanResult.recommendations && scanResult.recommendations.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Recommendations:</p>
                  {scanResult.recommendations.map((rec, i) => (
                    <p key={i} className="text-sm text-secondary">• {rec}</p>
                  ))}
                </div>
              )}

              <p className="text-sm text-muted-foreground">
                Scan completed in <span className="font-mono text-primary">{scanResult.scanTime}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button variant="outline" className="flex-1 border-primary text-primary hover:bg-primary hover:text-primary-foreground">
          <Shield className="w-4 h-4 mr-2" />
          Deep Scan
        </Button>
        <Button variant="outline" className="flex-1 border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground">
          <FileWarning className="w-4 h-4 mr-2" />
          Quarantine
        </Button>
      </div>
    </div>
  );
};

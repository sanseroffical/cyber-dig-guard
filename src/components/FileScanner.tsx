import { useState, useCallback } from "react";
import { Upload, FileWarning, Shield, ShieldCheck, ShieldX, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ScanResult {
  fileName: string;
  fileSize: string;
  status: "clean" | "threat" | "warning";
  threats: string[];
  scanTime: string;
}

export const FileScanner = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [currentFile, setCurrentFile] = useState<string | null>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const simulateScan = useCallback((file: File) => {
    setIsScanning(true);
    setProgress(0);
    setCurrentFile(file.name);
    setScanResult(null);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      
      // Simulate random result
      const random = Math.random();
      const status = random > 0.7 ? "threat" : random > 0.5 ? "warning" : "clean";
      
      const threats = status === "threat" 
        ? ["Trojan.GenericKD.46542", "Suspicious.CloudExe"] 
        : status === "warning" 
        ? ["PUP.Optional.Bundler"] 
        : [];

      setTimeout(() => {
        setIsScanning(false);
        setScanResult({
          fileName: file.name,
          fileSize: formatFileSize(file.size),
          status,
          threats,
          scanTime: (1.2 + Math.random() * 2).toFixed(2) + "s",
        });
      }, 500);
    }, 2500);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) simulateScan(file);
  }, [simulateScan]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) simulateScan(file);
  }, [simulateScan]);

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
          isScanning && "pointer-events-none opacity-50"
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
              <p className="text-lg font-mono text-primary">Scanning {currentFile}...</p>
              <Progress value={progress} className="w-64 h-2" />
              <p className="text-sm text-muted-foreground font-mono">{Math.min(100, Math.round(progress))}%</p>
            </>
          ) : (
            <>
              <Upload className="w-12 h-12 text-primary" />
              <p className="text-lg font-medium text-foreground">Drop file here or click to upload</p>
              <p className="text-sm text-muted-foreground">Supports all file types up to 100MB</p>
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
              
              <div className={cn(
                "inline-block px-3 py-1 text-sm font-bold uppercase tracking-wider",
                scanResult.status === "clean" && "bg-secondary text-secondary-foreground",
                scanResult.status === "threat" && "bg-destructive text-destructive-foreground",
                scanResult.status === "warning" && "bg-warning text-warning-foreground"
              )}>
                {scanResult.status === "clean" ? "No Threats Detected" : 
                 scanResult.status === "threat" ? "Threats Found" : "Potential Risk"}
              </div>

              {scanResult.threats.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Detected:</p>
                  {scanResult.threats.map((threat, i) => (
                    <p key={i} className="font-mono text-sm text-destructive">{threat}</p>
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

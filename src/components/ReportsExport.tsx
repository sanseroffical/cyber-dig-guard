import { useState, useEffect } from "react";
import { 
  FileText, Download, FileJson, Table, Shield, Clock, 
  Activity, RefreshCw, CheckCircle, AlertTriangle, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  exportToJSON, 
  exportToCSV, 
  exportSecurityReportPDF,
  exportScanResultPDF 
} from "@/lib/export-utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ScanRecord {
  id: string;
  scan_type: string;
  scan_target: string;
  status: string;
  result: Record<string, unknown>;
  created_at: string;
}

interface AuditLogEntry {
  id: string;
  event_type: string;
  event_description: string | null;
  user_agent: string | null;
  created_at: string;
  metadata: unknown;
}

export function ReportsExport() {
  const { user } = useAuth();
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [scansResult, logsResult] = await Promise.all([
        supabase
          .from('scan_history')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('security_audit_log')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      if (scansResult.data) {
        setScanHistory(scansResult.data as ScanRecord[]);
      }
      if (logsResult.data) {
        setAuditLogs(logsResult.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load data for export",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSecuritySummary = () => {
    const totalScans = scanHistory.length;
    const threatsDetected = scanHistory.filter(s => 
      ['threat', 'dangerous', 'breach', 'malicious'].includes(s.status)
    ).length;
    const cleanScans = scanHistory.filter(s => 
      ['clean', 'safe', 'secure'].includes(s.status)
    ).length;
    const warningScans = scanHistory.filter(s => 
      ['warning', 'suspicious', 'weak'].includes(s.status)
    ).length;

    return { totalScans, threatsDetected, cleanScans, warningScans };
  };

  const handleExportFullReportPDF = () => {
    const summary = getSecuritySummary();
    exportSecurityReportPDF({
      title: 'Comprehensive Security Report',
      generatedAt: format(new Date(), 'MMMM d, yyyy HH:mm:ss'),
      userEmail: user?.email || undefined,
      scanHistory,
      auditLogs,
      securitySummary: summary,
    });
    toast({ title: "Exported", description: "Full security report exported as PDF" });
  };

  const handleExportScansJSON = () => {
    exportToJSON(scanHistory, 'scan-history');
    toast({ title: "Exported", description: "Scan history exported as JSON" });
  };

  const handleExportScansCSV = () => {
    const headers = ["Date", "Type", "Target", "Status"];
    const rows = scanHistory.map(s => [
      format(new Date(s.created_at), 'yyyy-MM-dd HH:mm:ss'),
      s.scan_type,
      s.scan_target,
      s.status,
    ]);
    exportToCSV(headers, rows, 'scan-history');
    toast({ title: "Exported", description: "Scan history exported as CSV" });
  };

  const handleExportAuditJSON = () => {
    exportToJSON(auditLogs, 'audit-log');
    toast({ title: "Exported", description: "Audit log exported as JSON" });
  };

  const handleExportAuditCSV = () => {
    const headers = ["Date", "Event Type", "Description"];
    const rows = auditLogs.map(l => [
      format(new Date(l.created_at), 'yyyy-MM-dd HH:mm:ss'),
      l.event_type,
      l.event_description || '',
    ]);
    exportToCSV(headers, rows, 'audit-log');
    toast({ title: "Exported", description: "Audit log exported as CSV" });
  };

  const handleExportScanDetailPDF = (scan: ScanRecord) => {
    exportScanResultPDF(scan);
    toast({ title: "Exported", description: "Scan result exported as PDF" });
  };

  const summary = getSecuritySummary();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-mono">Total Scans</p>
                <p className="text-2xl font-bold">{summary.totalScans}</p>
              </div>
              <Activity className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 border-destructive/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-mono">Threats</p>
                <p className="text-2xl font-bold text-destructive">{summary.threatsDetected}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 border-secondary/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-mono">Clean</p>
                <p className="text-2xl font-bold text-secondary">{summary.cleanScans}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 border-warning/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-mono">Warnings</p>
                <p className="text-2xl font-bold text-warning">{summary.warningScans}</p>
              </div>
              <Shield className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Actions */}
      <Card className="border-2 border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-mono flex items-center gap-2">
                <Download className="h-5 w-5 text-primary" />
                Export Reports
              </CardTitle>
              <CardDescription>Generate and download security reports in various formats</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="full">
            <TabsList className="grid grid-cols-3 gap-1 h-auto p-1 bg-muted/50">
              <TabsTrigger value="full" className="text-xs font-mono py-2">Full Report</TabsTrigger>
              <TabsTrigger value="scans" className="text-xs font-mono py-2">Scan History</TabsTrigger>
              <TabsTrigger value="audit" className="text-xs font-mono py-2">Audit Log</TabsTrigger>
            </TabsList>

            <TabsContent value="full" className="space-y-4 pt-4">
              <div className="p-4 border border-primary/30 bg-primary/5 rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-mono font-semibold flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Comprehensive Security Report
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Complete PDF report with security summary, scan history, and audit logs
                    </p>
                  </div>
                  <Button onClick={handleExportFullReportPDF} disabled={loading}>
                    <Download className="h-4 w-4 mr-2" />
                    Export PDF
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="scans" className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-mono font-semibold flex items-center gap-2">
                        <FileJson className="h-4 w-4" />
                        JSON Export
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Full scan data with results
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleExportScansJSON}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-mono font-semibold flex items-center gap-2">
                        <Table className="h-4 w-4" />
                        CSV Export
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Spreadsheet-friendly format
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleExportScansCSV}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Recent Scans with Individual Export */}
              <div className="space-y-2">
                <h4 className="font-mono text-sm font-semibold">Recent Scans (Export Individual)</h4>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {scanHistory.slice(0, 10).map((scan) => (
                    <div 
                      key={scan.id} 
                      className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/30"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono text-xs">
                          {scan.scan_type}
                        </Badge>
                        <span className="text-sm font-mono truncate max-w-[200px]">
                          {scan.scan_target}
                        </span>
                        <Badge 
                          variant={scan.status === 'clean' || scan.status === 'safe' ? 'default' : 'destructive'}
                          className="text-xs"
                        >
                          {scan.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(scan.created_at), 'MMM d, HH:mm')}
                        </span>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedScan(scan)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="font-mono">Scan Result Details</DialogTitle>
                              <DialogDescription>
                                {scan.scan_type.toUpperCase()} scan of {scan.scan_target}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 max-h-96 overflow-y-auto">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Status:</span>
                                  <Badge className="ml-2">{scan.status}</Badge>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Date:</span>
                                  <span className="ml-2 font-mono">
                                    {format(new Date(scan.created_at), 'MMM d, yyyy HH:mm')}
                                  </span>
                                </div>
                              </div>
                              <div className="p-3 bg-muted rounded-lg">
                                <pre className="text-xs overflow-x-auto whitespace-pre-wrap">
                                  {JSON.stringify(scan.result, null, 2)}
                                </pre>
                              </div>
                              <Button onClick={() => handleExportScanDetailPDF(scan)} className="w-full">
                                <Download className="h-4 w-4 mr-2" />
                                Export as PDF
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleExportScanDetailPDF(scan)}
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="audit" className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-mono font-semibold flex items-center gap-2">
                        <FileJson className="h-4 w-4" />
                        JSON Export
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Complete audit log data
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleExportAuditJSON}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-mono font-semibold flex items-center gap-2">
                        <Table className="h-4 w-4" />
                        CSV Export
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Spreadsheet-friendly format
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleExportAuditCSV}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Audit Log Preview */}
              <div className="space-y-2">
                <h4 className="font-mono text-sm font-semibold">Recent Security Events</h4>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {auditLogs.slice(0, 10).map((log) => (
                    <div 
                      key={log.id} 
                      className="flex items-center justify-between p-3 border border-border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-mono capitalize">
                            {log.event_type.replace(/_/g, ' ')}
                          </p>
                          {log.event_description && (
                            <p className="text-xs text-muted-foreground">{log.event_description}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">
                        {format(new Date(log.created_at), 'MMM d, HH:mm')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

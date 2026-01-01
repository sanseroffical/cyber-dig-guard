import { useState, useEffect } from "react";
import { History, Trash2, Download, FileText, RefreshCw, ShieldCheck, ShieldX, ShieldAlert, Filter, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ScanRecord {
  id: string;
  scan_type: string;
  scan_target: string;
  status: string;
  result: Record<string, unknown>;
  created_at: string;
}

export const ScanHistory = () => {
  const [records, setRecords] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const fetchHistory = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('scan_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (filter !== "all") {
        query = query.eq('scan_type', filter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setRecords((data as ScanRecord[]) || []);
    } catch (error) {
      console.error("Failed to fetch history:", error);
      toast({
        title: "Error",
        description: "Failed to load scan history",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [filter]);

  const deleteRecord = async (id: string) => {
    try {
      const { error } = await supabase
        .from('scan_history')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      setRecords(prev => prev.filter(r => r.id !== id));
      toast({ title: "Deleted", description: "Scan record removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete record", variant: "destructive" });
    }
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scan-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "History exported as JSON" });
  };

  const exportToCSV = () => {
    const headers = ["Date", "Type", "Target", "Status"];
    const rows = records.map(r => [
      new Date(r.created_at).toLocaleString(),
      r.scan_type,
      r.scan_target,
      r.status,
    ]);
    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scan-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "History exported as CSV" });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "clean":
      case "safe":
        return <ShieldCheck className="w-4 h-4 text-secondary" />;
      case "threat":
      case "dangerous":
      case "breach":
        return <ShieldX className="w-4 h-4 text-destructive" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-warning" />;
    }
  };

  const getScanTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      file: "File Scan",
      url: "URL Scan",
      password: "Password",
      ip: "IP Check",
      email: "Email Scan",
      breach: "Breach Check",
      ssl: "SSL Analysis",
      vulnerability: "Vuln Scan",
      darkweb: "Dark Web",
      deep_file: "Deep File",
      deep_url: "Deep URL",
      deep_network: "Deep Network",
    };
    return labels[type] || type;
  };

  const scanTypes = ["all", "file", "url", "password", "ip", "email", "breach", "ssl", "vulnerability", "darkweb"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <History className="w-6 h-6 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Scan History</h3>
            <p className="text-sm text-muted-foreground">{records.length} records</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                {filter === "all" ? "All Types" : getScanTypeLabel(filter)}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {scanTypes.map(type => (
                <DropdownMenuItem key={type} onClick={() => setFilter(type)}>
                  {type === "all" ? "All Types" : getScanTypeLabel(type)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={fetchHistory}>
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={exportToJSON}>
                <FileText className="w-4 h-4 mr-2" />
                Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportToCSV}>
                <FileText className="w-4 h-4 mr-2" />
                Export as CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Records List */}
      <div className="border border-border divide-y divide-border">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw className="w-8 h-8 mx-auto text-primary animate-spin mb-2" />
            <p className="text-muted-foreground">Loading history...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center">
            <History className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No scan history yet</p>
            <p className="text-xs text-muted-foreground">Scan results will appear here</p>
          </div>
        ) : (
          records.map((record) => (
            <div key={record.id} className="p-4 flex items-center justify-between hover:bg-muted/50">
              <div className="flex items-center gap-4">
                {getStatusIcon(record.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold uppercase">
                      {getScanTypeLabel(record.scan_type)}
                    </span>
                    <span className="font-mono text-sm truncate max-w-[300px]">
                      {record.scan_target}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(record.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn(
                  "px-2 py-0.5 text-xs font-bold uppercase",
                  record.status === "clean" || record.status === "safe" ? "bg-secondary/20 text-secondary" :
                  record.status === "threat" || record.status === "dangerous" || record.status === "breach" ? "bg-destructive/20 text-destructive" :
                  "bg-warning/20 text-warning"
                )}>
                  {record.status}
                </span>
                <Button variant="ghost" size="sm" onClick={() => deleteRecord(record.id)}>
                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
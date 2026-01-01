import { useState, useEffect } from "react";
import { Clock, Plus, Trash2, Play, Pause, Settings2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ScheduledScan {
  id: string;
  name: string;
  scan_type: string;
  target: string;
  schedule: string;
  enabled: boolean;
  last_run: string | null;
  next_run: string | null;
  created_at: string;
}

export const ScheduledScans = () => {
  const [scans, setScans] = useState<ScheduledScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newScan, setNewScan] = useState({
    name: "",
    scan_type: "url",
    target: "",
    schedule: "daily",
  });

  const fetchScans = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('scheduled_scans')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScans((data as ScheduledScan[]) || []);
    } catch (error) {
      console.error("Failed to fetch scheduled scans:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const createScheduledScan = async () => {
    if (!newScan.name || !newScan.target) {
      toast({ title: "Required Fields", description: "Please fill in all fields", variant: "destructive" });
      return;
    }

    try {
      const nextRun = calculateNextRun(newScan.schedule);
      
      const { error } = await supabase
        .from('scheduled_scans')
        .insert({
          name: newScan.name,
          scan_type: newScan.scan_type,
          target: newScan.target,
          schedule: newScan.schedule,
          enabled: true,
          next_run: nextRun,
        });

      if (error) throw error;
      
      toast({ title: "Created", description: "Scheduled scan created successfully" });
      setDialogOpen(false);
      setNewScan({ name: "", scan_type: "url", target: "", schedule: "daily" });
      fetchScans();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create scheduled scan", variant: "destructive" });
    }
  };

  const toggleScan = async (id: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('scheduled_scans')
        .update({ enabled })
        .eq('id', id);

      if (error) throw error;
      setScans(prev => prev.map(s => s.id === id ? { ...s, enabled } : s));
    } catch (error) {
      toast({ title: "Error", description: "Failed to update scan", variant: "destructive" });
    }
  };

  const deleteScan = async (id: string) => {
    try {
      const { error } = await supabase
        .from('scheduled_scans')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setScans(prev => prev.filter(s => s.id !== id));
      toast({ title: "Deleted", description: "Scheduled scan removed" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete scan", variant: "destructive" });
    }
  };

  const calculateNextRun = (schedule: string) => {
    const now = new Date();
    switch (schedule) {
      case "hourly":
        return new Date(now.getTime() + 60 * 60 * 1000).toISOString();
      case "daily":
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
      case "weekly":
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      case "monthly":
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    }
  };

  const getScheduleLabel = (schedule: string) => {
    const labels: Record<string, string> = {
      hourly: "Every Hour",
      daily: "Every Day",
      weekly: "Every Week",
      monthly: "Every Month",
    };
    return labels[schedule] || schedule;
  };

  const getScanTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      url: "URL Scan",
      ip: "IP Check",
      ssl: "SSL Analysis",
      vulnerability: "Vulnerability Scan",
      breach: "Breach Check",
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Clock className="w-6 h-6 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Scheduled Scans</h3>
            <p className="text-sm text-muted-foreground">Automate your security checks</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchScans}>
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" />
                New Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Scheduled Scan</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Name</label>
                  <Input
                    placeholder="e.g., Daily Website Check"
                    value={newScan.name}
                    onChange={(e) => setNewScan(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Scan Type</label>
                  <Select value={newScan.scan_type} onValueChange={(v) => setNewScan(prev => ({ ...prev, scan_type: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="url">URL Scan</SelectItem>
                      <SelectItem value="ip">IP Check</SelectItem>
                      <SelectItem value="ssl">SSL Analysis</SelectItem>
                      <SelectItem value="vulnerability">Vulnerability Scan</SelectItem>
                      <SelectItem value="breach">Breach Check</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Target</label>
                  <Input
                    placeholder="e.g., example.com"
                    value={newScan.target}
                    onChange={(e) => setNewScan(prev => ({ ...prev, target: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Schedule</label>
                  <Select value={newScan.schedule} onValueChange={(v) => setNewScan(prev => ({ ...prev, schedule: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Every Hour</SelectItem>
                      <SelectItem value="daily">Every Day</SelectItem>
                      <SelectItem value="weekly">Every Week</SelectItem>
                      <SelectItem value="monthly">Every Month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={createScheduledScan} className="w-full">
                  Create Schedule
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Info Banner */}
      <div className="border-2 border-primary/30 bg-primary/5 p-4">
        <div className="flex items-center gap-3">
          <Settings2 className="w-5 h-5 text-primary" />
          <div>
            <p className="text-sm font-medium">Automated Security Monitoring</p>
            <p className="text-xs text-muted-foreground">
              Scheduled scans run automatically and results are saved to your history
            </p>
          </div>
        </div>
      </div>

      {/* Scans List */}
      <div className="border border-border divide-y divide-border">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw className="w-8 h-8 mx-auto text-primary animate-spin mb-2" />
            <p className="text-muted-foreground">Loading schedules...</p>
          </div>
        ) : scans.length === 0 ? (
          <div className="p-8 text-center">
            <Clock className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No scheduled scans</p>
            <p className="text-xs text-muted-foreground">Create your first automated scan above</p>
          </div>
        ) : (
          scans.map((scan) => (
            <div key={scan.id} className="p-4 flex items-center justify-between hover:bg-muted/50">
              <div className="flex items-center gap-4">
                {scan.enabled ? (
                  <Play className="w-5 h-5 text-secondary" />
                ) : (
                  <Pause className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{scan.name}</span>
                    <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold uppercase">
                      {getScanTypeLabel(scan.scan_type)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 space-x-2">
                    <span>Target: <span className="font-mono">{scan.target}</span></span>
                    <span>•</span>
                    <span>{getScheduleLabel(scan.schedule)}</span>
                    {scan.next_run && (
                      <>
                        <span>•</span>
                        <span>Next: {new Date(scan.next_run).toLocaleString()}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  checked={scan.enabled}
                  onCheckedChange={(checked) => toggleScan(scan.id, checked)}
                />
                <Button variant="ghost" size="sm" onClick={() => deleteScan(scan.id)}>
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
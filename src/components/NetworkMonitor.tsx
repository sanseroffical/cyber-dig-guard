import { useState, useEffect } from "react";
import { Wifi, WifiOff, Globe, Server, Activity, Shield, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ConnectionInfo {
  online: boolean;
  type: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface NetworkRequest {
  id: number;
  url: string;
  method: string;
  status: "pending" | "success" | "error";
  duration?: number;
  timestamp: Date;
}

export const NetworkMonitor = () => {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo>({
    online: navigator.onLine,
    type: 'unknown',
  });
  const [requests, setRequests] = useState<NetworkRequest[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    // Get connection info
    const connection = (navigator as any).connection;
    if (connection) {
      setConnectionInfo({
        online: navigator.onLine,
        type: connection.effectiveType || 'unknown',
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData,
      });

      const handleChange = () => {
        setConnectionInfo({
          online: navigator.onLine,
          type: connection.effectiveType || 'unknown',
          downlink: connection.downlink,
          rtt: connection.rtt,
          saveData: connection.saveData,
        });
      };

      connection.addEventListener('change', handleChange);
      return () => connection.removeEventListener('change', handleChange);
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => setConnectionInfo(prev => ({ ...prev, online: true }));
    const handleOffline = () => setConnectionInfo(prev => ({ ...prev, online: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Simulate network activity monitoring
  useEffect(() => {
    if (!isMonitoring) return;

    const endpoints = [
      { url: 'api.security.check', method: 'GET' },
      { url: 'cdn.assets.load', method: 'GET' },
      { url: 'auth.token.refresh', method: 'POST' },
      { url: 'analytics.events', method: 'POST' },
      { url: 'db.query.execute', method: 'POST' },
    ];

    const interval = setInterval(() => {
      const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
      const newRequest: NetworkRequest = {
        id: Date.now(),
        url: endpoint.url,
        method: endpoint.method,
        status: 'pending',
        timestamp: new Date(),
      };

      setRequests(prev => [newRequest, ...prev].slice(0, 10));

      // Simulate completion
      setTimeout(() => {
        setRequests(prev => prev.map(r => 
          r.id === newRequest.id 
            ? { ...r, status: Math.random() > 0.1 ? 'success' : 'error', duration: Math.floor(Math.random() * 500) + 50 }
            : r
        ));
      }, Math.random() * 1000 + 200);
    }, 3000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const getSpeedClass = () => {
    if (!connectionInfo.downlink) return 'text-muted-foreground';
    if (connectionInfo.downlink >= 10) return 'text-secondary';
    if (connectionInfo.downlink >= 5) return 'text-primary';
    return 'text-warning';
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <div className={cn(
        "border-2 p-6",
        connectionInfo.online ? "border-secondary bg-secondary/10" : "border-destructive bg-destructive/10"
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {connectionInfo.online ? (
              <Wifi className="w-10 h-10 text-secondary" />
            ) : (
              <WifiOff className="w-10 h-10 text-destructive" />
            )}
            <div>
              <h3 className="text-lg font-bold">{connectionInfo.online ? "Connected" : "Offline"}</h3>
              <p className="text-sm text-muted-foreground font-mono">
                {connectionInfo.type.toUpperCase()} Connection
              </p>
            </div>
          </div>
          <div className="text-right">
            {connectionInfo.downlink && (
              <p className={cn("font-mono text-2xl font-bold", getSpeedClass())}>
                {connectionInfo.downlink} Mbps
              </p>
            )}
            {connectionInfo.rtt && (
              <p className="text-sm text-muted-foreground">
                Latency: <span className="font-mono">{connectionInfo.rtt}ms</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Network Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border border-border p-4 text-center">
          <Globe className="w-6 h-6 mx-auto mb-2 text-primary" />
          <p className="text-xs text-muted-foreground uppercase">DNS Queries</p>
          <p className="font-mono text-xl font-bold text-primary">247</p>
        </div>
        <div className="border border-border p-4 text-center">
          <Server className="w-6 h-6 mx-auto mb-2 text-secondary" />
          <p className="text-xs text-muted-foreground uppercase">Active Connections</p>
          <p className="font-mono text-xl font-bold text-secondary">12</p>
        </div>
        <div className="border border-border p-4 text-center">
          <Shield className="w-6 h-6 mx-auto mb-2 text-warning" />
          <p className="text-xs text-muted-foreground uppercase">Blocked</p>
          <p className="font-mono text-xl font-bold text-warning">3</p>
        </div>
      </div>

      {/* Network Activity */}
      <div className="border border-border">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <h4 className="text-sm font-bold uppercase tracking-wider">Network Activity</h4>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={cn(isMonitoring && "text-secondary")}
          >
            <RefreshCw className={cn("w-4 h-4", isMonitoring && "animate-spin")} />
          </Button>
        </div>
        <div className="divide-y divide-border max-h-64 overflow-y-auto">
          {requests.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground text-center">No activity recorded</p>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="p-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "px-2 py-0.5 text-xs font-bold",
                    req.method === 'GET' ? "bg-primary/20 text-primary" : "bg-secondary/20 text-secondary"
                  )}>
                    {req.method}
                  </span>
                  <span className="font-mono text-muted-foreground">{req.url}</span>
                </div>
                <div className="flex items-center gap-2">
                  {req.status === 'pending' ? (
                    <div className="w-2 h-2 bg-warning rounded-full animate-pulse" />
                  ) : req.status === 'success' ? (
                    <div className="w-2 h-2 bg-secondary rounded-full" />
                  ) : (
                    <AlertTriangle className="w-3 h-3 text-destructive" />
                  )}
                  {req.duration && (
                    <span className="font-mono text-xs text-muted-foreground">{req.duration}ms</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Security Status */}
      <div className="border border-border p-4">
        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Connection Security</h4>
        <div className="space-y-2">
          {[
            { label: "HTTPS Enabled", status: true },
            { label: "Firewall Active", status: true },
            { label: "VPN Connected", status: false },
            { label: "DNS over HTTPS", status: true },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{item.label}</span>
              <span className={cn(
                "font-mono text-xs",
                item.status ? "text-secondary" : "text-muted-foreground"
              )}>
                {item.status ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

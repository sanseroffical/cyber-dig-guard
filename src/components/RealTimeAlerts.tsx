import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, AlertTriangle, Shield, Info, X, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";

interface Alert {
  id: string;
  type: "threat" | "warning" | "info" | "success";
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

const ALERT_TEMPLATES = [
  { type: "threat" as const, title: "Malware Detected", message: "Trojan.Generic found in uploaded file" },
  { type: "threat" as const, title: "Phishing Attempt", message: "Suspicious URL blocked from accessing system" },
  { type: "warning" as const, title: "Weak Password", message: "User password strength below recommended threshold" },
  { type: "warning" as const, title: "SSL Certificate", message: "Certificate expiring in 7 days for domain" },
  { type: "info" as const, title: "Scan Complete", message: "System vulnerability scan completed successfully" },
  { type: "info" as const, title: "Database Updated", message: "Threat signatures updated to latest version" },
  { type: "success" as const, title: "Threat Neutralized", message: "Malicious file quarantined successfully" },
  { type: "success" as const, title: "Connection Secured", message: "VPN tunnel established with encryption" },
];

export function RealTimeAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Generate initial alerts
    const initialAlerts: Alert[] = [];
    for (let i = 0; i < 3; i++) {
      const template = ALERT_TEMPLATES[Math.floor(Math.random() * ALERT_TEMPLATES.length)];
      initialAlerts.push({
        id: `initial-${i}`,
        ...template,
        timestamp: new Date(Date.now() - Math.random() * 3600000),
        read: Math.random() > 0.5,
      });
    }
    setAlerts(initialAlerts);
    setUnreadCount(initialAlerts.filter(a => !a.read).length);

    // Simulate real-time alerts
    const interval = setInterval(() => {
      const template = ALERT_TEMPLATES[Math.floor(Math.random() * ALERT_TEMPLATES.length)];
      const newAlert: Alert = {
        id: `alert-${Date.now()}`,
        ...template,
        timestamp: new Date(),
        read: false,
      };

      setAlerts(prev => [newAlert, ...prev].slice(0, 20));
      setUnreadCount(prev => prev + 1);

      if (soundEnabled && (template.type === "threat" || template.type === "warning")) {
        toast[template.type === "threat" ? "error" : "warning"](template.title, {
          description: template.message,
        });
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [soundEnabled]);

  const markAsRead = (id: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === id ? { ...alert, read: true } : alert
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const clearAll = () => {
    setAlerts([]);
    setUnreadCount(0);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "threat": return <AlertTriangle className="h-4 w-4 text-red-400" />;
      case "warning": return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
      case "info": return <Info className="h-4 w-4 text-blue-400" />;
      case "success": return <Shield className="h-4 w-4 text-green-400" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getAlertBorder = (type: string) => {
    switch (type) {
      case "threat": return "border-l-red-500";
      case "warning": return "border-l-yellow-500";
      case "info": return "border-l-blue-500";
      case "success": return "border-l-green-500";
      default: return "border-l-muted";
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  return (
    <Card className="border-2 border-border">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-mono flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            REAL-TIME ALERTS
            {unreadCount > 0 && (
              <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="h-8 w-8 p-0"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="h-8 text-xs font-mono"
            >
              Clear All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-2">
            {alerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-mono">No alerts</p>
              </div>
            ) : (
              alerts.map(alert => (
                <div
                  key={alert.id}
                  className={`p-3 rounded border-l-4 ${getAlertBorder(alert.type)} bg-muted/30 ${
                    !alert.read ? "bg-muted/50" : ""
                  }`}
                  onClick={() => markAsRead(alert.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      {getAlertIcon(alert.type)}
                      <div>
                        <p className="text-sm font-mono font-semibold">
                          {alert.title}
                          {!alert.read && (
                            <span className="ml-2 inline-block w-2 h-2 bg-primary rounded-full" />
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{alert.message}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono shrink-0">
                      {formatTime(alert.timestamp)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Bell, AlertTriangle, Shield, LogOut, Key, RefreshCw, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format, subHours } from 'date-fns';

interface SecurityAlert {
  id: string;
  type: 'failed_login' | 'role_change' | 'data_purge' | 'mass_scan' | 'new_admin';
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  timestamp: string;
}

export function ModeratorSecurityAlerts() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const since = subHours(new Date(), 24);
      const { data: logs } = await supabase
        .from('security_audit_log')
        .select('*')
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: false })
        .limit(50);

      const alertsList: SecurityAlert[] = [];
      (logs || []).forEach(log => {
        if (log.event_type.includes('purge') || log.event_type.includes('cleared')) {
          alertsList.push({
            id: log.id,
            type: 'data_purge',
            message: log.event_description || `Data purge: ${log.event_type}`,
            severity: 'critical',
            timestamp: log.created_at,
          });
        } else if (log.event_type.includes('promoted') || log.event_type.includes('admin')) {
          alertsList.push({
            id: log.id,
            type: 'new_admin',
            message: log.event_description || `Admin action: ${log.event_type}`,
            severity: 'high',
            timestamp: log.created_at,
          });
        } else if (log.event_type.includes('role')) {
          alertsList.push({
            id: log.id,
            type: 'role_change',
            message: log.event_description || `Role change: ${log.event_type}`,
            severity: 'medium',
            timestamp: log.created_at,
          });
        } else if (log.event_type === 'login' && log.event_description?.includes('failed')) {
          alertsList.push({
            id: log.id,
            type: 'failed_login',
            message: log.event_description || 'Failed login attempt',
            severity: 'medium',
            timestamp: log.created_at,
          });
        }
      });

      setAlerts(alertsList);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'failed_login': return <LogOut className="h-4 w-4" />;
      case 'role_change': return <Key className="h-4 w-4" />;
      case 'data_purge': return <AlertTriangle className="h-4 w-4" />;
      case 'new_admin': return <Shield className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive' as const;
      case 'high': return 'destructive' as const;
      case 'medium': return 'secondary' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          Security Alerts (24h)
          {alerts.length > 0 && (
            <Badge variant="destructive" className="text-xs">{alerts.length}</Badge>
          )}
        </CardTitle>
        <CardDescription>Critical security events requiring attention</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={fetchAlerts} disabled={loading} variant="outline" size="sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>

        {alerts.length > 0 ? (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {alerts.map((alert) => (
                <div key={alert.id} className="p-3 border border-border rounded-lg hover:bg-muted/30">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      {getAlertIcon(alert.type)}
                      <div>
                        <p className="text-sm">{alert.message}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {format(new Date(alert.timestamp), 'MMM d, HH:mm:ss')}
                        </p>
                      </div>
                    </div>
                    <Badge variant={getSeverityVariant(alert.severity)} className="text-xs">
                      {alert.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="text-center py-6 text-muted-foreground text-sm flex flex-col items-center gap-2">
            <CheckCircle className="h-8 w-8 text-secondary" />
            No security alerts in the last 24 hours
          </div>
        )}
      </CardContent>
    </Card>
  );
}

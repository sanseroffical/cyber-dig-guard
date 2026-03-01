import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Flag, AlertTriangle, Clock, User, Eye, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format, subHours, subDays } from 'date-fns';
import { toast } from '@/hooks/use-toast';

interface SuspiciousActivity {
  userId: string;
  email: string;
  reason: string;
  severity: 'high' | 'medium' | 'low';
  timestamp: string;
  details: string;
}

export function ModeratorUserFlags() {
  const [loading, setLoading] = useState(false);
  const [flags, setFlags] = useState<SuspiciousActivity[]>([]);

  const scanForSuspicious = async () => {
    setLoading(true);
    try {
      // Fetch recent login history for anomaly detection
      const { data: logins } = await supabase
        .from('login_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      const { data: profiles } = await supabase
        .from('profiles')
        .select('*');

      const { data: auditLogs } = await supabase
        .from('security_audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      const flagsList: SuspiciousActivity[] = [];
      const profileMap = new Map((profiles || []).map(p => [p.id, p]));

      // Detect multiple failed logins
      const failedByUser: Record<string, number> = {};
      (logins || []).forEach(l => {
        if (l.login_status === 'failed') {
          failedByUser[l.user_id] = (failedByUser[l.user_id] || 0) + 1;
        }
      });

      Object.entries(failedByUser).forEach(([userId, count]) => {
        if (count >= 3) {
          const profile = profileMap.get(userId);
          flagsList.push({
            userId,
            email: profile?.email || 'Unknown',
            reason: 'Multiple Failed Logins',
            severity: count >= 5 ? 'high' : 'medium',
            timestamp: new Date().toISOString(),
            details: `${count} failed login attempts detected`,
          });
        }
      });

      // Detect rapid scan activity
      const scansByUser: Record<string, number> = {};
      const recentScans = (auditLogs || []).filter(l =>
        l.event_type.includes('scan') && new Date(l.created_at) > subHours(new Date(), 1)
      );
      recentScans.forEach(s => {
        if (s.user_id) scansByUser[s.user_id] = (scansByUser[s.user_id] || 0) + 1;
      });

      Object.entries(scansByUser).forEach(([userId, count]) => {
        if (count >= 10) {
          const profile = profileMap.get(userId);
          flagsList.push({
            userId,
            email: profile?.email || 'Unknown',
            reason: 'Excessive Scan Activity',
            severity: count >= 20 ? 'high' : 'medium',
            timestamp: new Date().toISOString(),
            details: `${count} scans in the last hour`,
          });
        }
      });

      // Detect new accounts with immediate high activity
      const recentUsers = (profiles || []).filter(p =>
        new Date(p.created_at) > subDays(new Date(), 1)
      );
      recentUsers.forEach(user => {
        const userScans = (auditLogs || []).filter(l => l.user_id === user.id && l.event_type.includes('scan')).length;
        if (userScans >= 5) {
          flagsList.push({
            userId: user.id,
            email: user.email || 'Unknown',
            reason: 'New Account High Activity',
            severity: 'medium',
            timestamp: user.created_at,
            details: `New account with ${userScans} scans within first day`,
          });
        }
      });

      setFlags(flagsList);
      toast({ title: 'Scan Complete', description: `Found ${flagsList.length} flagged activities` });
    } catch (error) {
      console.error('Failed to scan for suspicious activity:', error);
      toast({ title: 'Error', description: 'Failed to scan for suspicious activity', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <Flag className="h-4 w-4 text-primary" />
          Suspicious Activity Monitor
        </CardTitle>
        <CardDescription>Detect and flag suspicious user behavior patterns</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={scanForSuspicious} disabled={loading} variant="outline" size="sm">
          {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
          Scan for Suspicious Activity
        </Button>

        {flags.length > 0 && (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {flags.map((flag, i) => (
                <div key={i} className="p-3 border border-border rounded-lg hover:bg-muted/30">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className={`h-4 w-4 mt-0.5 ${flag.severity === 'high' ? 'text-destructive' : 'text-primary'}`} />
                      <div>
                        <p className="text-sm font-medium">{flag.reason}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <User className="h-3 w-3" /> {flag.email}
                        </p>
                        <p className="text-xs text-muted-foreground">{flag.details}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={flag.severity === 'high' ? 'destructive' : flag.severity === 'medium' ? 'secondary' : 'outline'} className="text-xs">
                        {flag.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(flag.timestamp), 'HH:mm')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {flags.length === 0 && !loading && (
          <div className="text-center py-6 text-muted-foreground text-sm">
            Click scan to check for suspicious user activity
          </div>
        )}
      </CardContent>
    </Card>
  );
}

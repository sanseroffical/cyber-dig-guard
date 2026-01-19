import { useState, useEffect } from "react";
import { Users, RefreshCw, AlertTriangle, Shield, Activity, MapPin, Clock, Eye, Ban, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format, subHours, subDays } from "date-fns";

interface SuspiciousActivity {
  id: string;
  userId: string;
  userEmail: string;
  type: 'failed_logins' | 'unusual_location' | 'rapid_requests' | 'off_hours' | 'privilege_escalation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  metadata: Record<string, unknown>;
}

interface UserRiskProfile {
  userId: string;
  email: string;
  riskScore: number;
  totalLogins: number;
  failedLogins: number;
  lastActivity: Date | null;
  flags: string[];
}

export const AdminUserActivityScanner = () => {
  const { logSecurityEvent } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [suspiciousActivities, setSuspiciousActivities] = useState<SuspiciousActivity[]>([]);
  const [userRisks, setUserRisks] = useState<UserRiskProfile[]>([]);
  const [lastScan, setLastScan] = useState<Date | null>(null);

  const analyzeActivity = async () => {
    setScanning(true);
    setProgress(0);
    setSuspiciousActivities([]);
    setUserRisks([]);

    try {
      setProgress(10);

      // Fetch login history
      const { data: logins } = await supabase
        .from('login_history')
        .select('*')
        .gte('created_at', subDays(new Date(), 7).toISOString())
        .order('created_at', { ascending: false });

      setProgress(30);

      // Fetch profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*');

      setProgress(50);

      // Fetch audit logs
      const { data: auditLogs } = await supabase
        .from('security_audit_log')
        .select('*')
        .gte('created_at', subDays(new Date(), 7).toISOString());

      setProgress(70);

      const activities: SuspiciousActivity[] = [];
      const risks: UserRiskProfile[] = [];

      // Analyze each user
      const userMap = new Map(profiles?.map(p => [p.id, p.email]) || []);

      // Group logins by user
      const loginsByUser = (logins || []).reduce((acc, login) => {
        if (!acc[login.user_id]) acc[login.user_id] = [];
        acc[login.user_id].push(login);
        return acc;
      }, {} as Record<string, any[]>);

      for (const [userId, userLogins] of Object.entries(loginsByUser)) {
        const email = userMap.get(userId) || 'Unknown';
        const failedLogins = userLogins.filter((l: any) => l.login_status === 'failed');
        const flags: string[] = [];
        let riskScore = 0;

        // Check for multiple failed logins
        if (failedLogins.length >= 5) {
          riskScore += 30;
          flags.push('Multiple failed logins');
          activities.push({
            id: `${userId}-failed`,
            userId,
            userEmail: email,
            type: 'failed_logins',
            severity: failedLogins.length >= 10 ? 'critical' : 'high',
            description: `${failedLogins.length} failed login attempts in past 7 days`,
            timestamp: new Date(failedLogins[0].created_at),
            metadata: { count: failedLogins.length },
          });
        }

        // Check for unusual locations (multiple different locations)
        const locations = new Set(userLogins.map((l: any) => l.location).filter(Boolean));
        if (locations.size >= 3) {
          riskScore += 20;
          flags.push('Multiple login locations');
          activities.push({
            id: `${userId}-location`,
            userId,
            userEmail: email,
            type: 'unusual_location',
            severity: 'medium',
            description: `Logins from ${locations.size} different locations`,
            timestamp: new Date(),
            metadata: { locations: Array.from(locations) },
          });
        }

        // Check for off-hours activity (simplified check)
        const offHoursLogins = userLogins.filter((l: any) => {
          const hour = new Date(l.created_at).getHours();
          return hour < 6 || hour > 22;
        });
        if (offHoursLogins.length >= 3) {
          riskScore += 10;
          flags.push('Off-hours activity');
        }

        risks.push({
          userId,
          email,
          riskScore: Math.min(100, riskScore),
          totalLogins: userLogins.length,
          failedLogins: failedLogins.length,
          lastActivity: userLogins.length > 0 ? new Date(userLogins[0].created_at) : null,
          flags,
        });
      }

      setProgress(90);

      // Sort by risk score
      risks.sort((a, b) => b.riskScore - a.riskScore);
      activities.sort((a, b) => {
        const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return severityOrder[a.severity] - severityOrder[b.severity];
      });

      setSuspiciousActivities(activities);
      setUserRisks(risks);
      setLastScan(new Date());
      setProgress(100);

      await logSecurityEvent('admin_activity_scan', `User activity scan completed: ${activities.length} issues found`);

      toast({
        title: "Activity Scan Complete",
        description: `Found ${activities.length} suspicious activities`,
        variant: activities.some(a => a.severity === 'critical') ? "destructive" : "default",
      });
    } catch (error) {
      console.error('Activity scan error:', error);
      toast({ title: "Scan Failed", description: "Could not complete activity analysis", variant: "destructive" });
    } finally {
      setScanning(false);
      setProgress(0);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical': return <Badge variant="destructive" className="animate-pulse">CRITICAL</Badge>;
      case 'high': return <Badge variant="destructive">HIGH</Badge>;
      case 'medium': return <Badge className="bg-warning text-warning-foreground">MEDIUM</Badge>;
      default: return <Badge variant="secondary">LOW</Badge>;
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 70) return 'text-destructive';
    if (score >= 40) return 'text-warning';
    return 'text-secondary';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'failed_logins': return <Ban className="h-4 w-4" />;
      case 'unusual_location': return <MapPin className="h-4 w-4" />;
      case 'rapid_requests': return <Activity className="h-4 w-4" />;
      case 'off_hours': return <Clock className="h-4 w-4" />;
      case 'privilege_escalation': return <Shield className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <span className="font-mono">User Activity Scanner</span>
            </div>
            <Button onClick={analyzeActivity} disabled={scanning} size="sm">
              {scanning ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {scanning ? 'Analyzing...' : 'Scan Activity'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {scanning && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground font-mono">
                <span>Analyzing user activity patterns...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}

          {lastScan && (
            <p className="text-xs text-muted-foreground">
              Last scan: {lastScan.toLocaleString()}
            </p>
          )}

          {suspiciousActivities.length > 0 && (
            <div className="space-y-4">
              {/* Suspicious Activities */}
              <div className="border border-border">
                <div className="p-3 bg-destructive/10 border-b border-border flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <span className="font-mono font-bold text-sm">Suspicious Activities ({suspiciousActivities.length})</span>
                </div>
                <ScrollArea className="h-64">
                  <div className="divide-y divide-border">
                    {suspiciousActivities.map((activity) => (
                      <div key={activity.id} className="p-3 hover:bg-muted/20">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {getTypeIcon(activity.type)}
                            <div>
                              <p className="font-medium text-sm">{activity.description}</p>
                              <p className="text-xs text-muted-foreground font-mono">{activity.userEmail}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(activity.timestamp, 'MMM d, HH:mm')}
                              </p>
                            </div>
                          </div>
                          {getSeverityBadge(activity.severity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}

          {/* User Risk Profiles */}
          {userRisks.length > 0 && (
            <div className="border border-border">
              <div className="p-3 bg-muted/30 border-b border-border flex items-center gap-2">
                <UserX className="h-4 w-4" />
                <span className="font-mono font-bold text-sm">User Risk Assessment</span>
              </div>
              <ScrollArea className="h-64">
                <div className="divide-y divide-border">
                  {userRisks.filter(r => r.riskScore > 0).map((risk) => (
                    <div key={risk.userId} className="p-3 hover:bg-muted/20 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{risk.email}</p>
                        <div className="flex gap-2 mt-1">
                          {risk.flags.map((flag, i) => (
                            <Badge key={i} variant="outline" className="text-xs">{flag}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-xl font-bold font-mono ${getRiskColor(risk.riskScore)}`}>
                          {risk.riskScore}
                        </div>
                        <div className="text-xs text-muted-foreground">risk score</div>
                      </div>
                    </div>
                  ))}
                  {userRisks.filter(r => r.riskScore > 0).length === 0 && (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      No high-risk users detected
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {!scanning && suspiciousActivities.length === 0 && userRisks.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Run a scan to analyze user activity patterns</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

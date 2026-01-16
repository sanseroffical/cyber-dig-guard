import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, Key, Smartphone, Clock, LogOut, AlertTriangle, 
  CheckCircle, Monitor, Globe, RefreshCw, Info, User, Trash2, History, Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { PasswordChange } from '@/components/PasswordChange';
import { AccountDeletion } from '@/components/AccountDeletion';
import { LoginHistory } from '@/components/LoginHistory';
import { SecurityScore } from '@/components/SecurityScore';

interface AuditLogEntry {
  id: string;
  event_type: string;
  event_description: string | null;
  user_agent: string | null;
  created_at: string;
  metadata: unknown;
}

interface SessionInfo {
  id: string;
  created_at: string;
  updated_at: string;
  user_agent: string;
  ip: string;
}

export function SecurityDashboard() {
  const { user, signOut, logSecurityEvent } = useAuth();
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) {
      fetchAuditLogs();
      logSecurityEvent('security_dashboard_viewed', 'User viewed security dashboard');
    }
  }, [user]);

  const fetchAuditLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('security_audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setAuditLogs(data || []);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutAllDevices = async () => {
    await logSecurityEvent('sign_out_all_devices', 'User signed out from all devices');
    await supabase.auth.signOut({ scope: 'global' });
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'login':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'logout':
        return <LogOut className="h-4 w-4 text-muted-foreground" />;
      case 'password_reset':
        return <Key className="h-4 w-4 text-warning" />;
      case 'failed_login':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return <Monitor className="h-4 w-4 text-primary" />;
    }
  };

  const parseUserAgent = (ua: string | null) => {
    if (!ua) return { browser: 'Unknown', os: 'Unknown' };
    
    let browser = 'Unknown';
    let os = 'Unknown';

    if (ua.includes('Chrome')) browser = 'Chrome';
    else if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Safari')) browser = 'Safari';
    else if (ua.includes('Edge')) browser = 'Edge';

    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac')) os = 'macOS';
    else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iOS')) os = 'iOS';

    return { browser, os };
  };

  return (
    <div className="space-y-6">
      {/* Security Score at the top */}
      <SecurityScore />
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-3 md:grid-cols-7 gap-1 h-auto p-1 bg-muted/50">
          <TabsTrigger value="overview" className="text-xs font-mono py-2">Overview</TabsTrigger>
          <TabsTrigger value="sessions" className="text-xs font-mono py-2">Sessions</TabsTrigger>
          <TabsTrigger value="login-history" className="text-xs font-mono py-2">Login History</TabsTrigger>
          <TabsTrigger value="audit" className="text-xs font-mono py-2">Audit Log</TabsTrigger>
          <TabsTrigger value="password" className="text-xs font-mono py-2">Password</TabsTrigger>
          <TabsTrigger value="2fa" className="text-xs font-mono py-2">2FA</TabsTrigger>
          <TabsTrigger value="account" className="text-xs font-mono py-2 text-destructive">Account</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-2 border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  Account Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Email</span>
                  <span className="text-sm font-mono">{user?.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last sign in</span>
                  <span className="text-sm font-mono">
                    {user?.last_sign_in_at 
                      ? format(new Date(user.last_sign_in_at), 'MMM d, yyyy HH:mm')
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Account created</span>
                  <span className="text-sm font-mono">
                    {user?.created_at 
                      ? format(new Date(user.created_at), 'MMM d, yyyy')
                      : 'N/A'}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  Rate Limiting
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Alert className="border-primary/30 bg-primary/5">
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    Your account is protected by automatic rate limiting. After 5 failed login 
                    attempts, your account will be temporarily locked for 15 minutes.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>

          <Card className="border-2 border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Clock className="h-4 w-4 text-secondary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-4 text-muted-foreground">Loading...</div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">No activity recorded</div>
              ) : (
                <div className="space-y-2">
                  {auditLogs.slice(0, 5).map((log) => {
                    const { browser, os } = parseUserAgent(log.user_agent);
                    return (
                      <div key={log.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                        <div className="flex items-center gap-3">
                          {getEventIcon(log.event_type)}
                          <div>
                            <p className="text-sm font-mono capitalize">{log.event_type.replace(/_/g, ' ')}</p>
                            <p className="text-xs text-muted-foreground">{browser} on {os}</p>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono">
                          {format(new Date(log.created_at), 'MMM d, HH:mm')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions */}
        <TabsContent value="sessions" className="space-y-4">
          <Card className="border-2 border-border">
            <CardHeader>
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Monitor className="h-4 w-4 text-primary" />
                Active Sessions
              </CardTitle>
              <CardDescription>Manage your active login sessions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border-2 border-success/30 bg-success/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Monitor className="h-5 w-5 text-success" />
                    <div>
                      <p className="text-sm font-mono">Current Session</p>
                      <p className="text-xs text-muted-foreground">
                        {parseUserAgent(navigator.userAgent).browser} on {parseUserAgent(navigator.userAgent).os}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-success text-success">Active</Badge>
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-3">
                <Button
                  variant="outline"
                  onClick={signOut}
                  className="w-full font-mono"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleSignOutAllDevices}
                  className="w-full font-mono"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sign Out All Devices
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log */}
        <TabsContent value="audit" className="space-y-4">
          <Card className="border-2 border-border">
            <CardHeader>
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Clock className="h-4 w-4 text-secondary" />
                Security Audit Log
              </CardTitle>
              <CardDescription>Complete history of security events on your account</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading audit logs...</div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No security events recorded</div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {auditLogs.map((log) => {
                    const { browser, os } = parseUserAgent(log.user_agent);
                    return (
                      <div key={log.id} className="p-3 border border-border rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {getEventIcon(log.event_type)}
                            <div>
                              <p className="text-sm font-mono capitalize">{log.event_type.replace(/_/g, ' ')}</p>
                              {log.event_description && (
                                <p className="text-xs text-muted-foreground mt-1">{log.event_description}</p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">
                                {browser} • {os}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                            {format(new Date(log.created_at), 'MMM d, yyyy HH:mm')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Login History */}
        <TabsContent value="login-history" className="space-y-4">
          <LoginHistory />
        </TabsContent>

        {/* Password */}
        <TabsContent value="password" className="space-y-4">
          <PasswordChange />
        </TabsContent>

        {/* 2FA */}
        <TabsContent value="2fa" className="space-y-4">
          <Card className="border-2 border-border">
            <CardHeader>
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-primary" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription>Add an extra layer of security to your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className="border-warning/30 bg-warning/5">
                <Info className="h-4 w-4 text-warning" />
                <AlertDescription className="text-sm">
                  Two-factor authentication provides additional security by requiring a second 
                  verification step when signing in.
                </AlertDescription>
              </Alert>

              <div className="space-y-4 p-4 border border-border rounded-lg">
                <h4 className="font-mono text-sm font-semibold">How to enable 2FA:</h4>
                <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                  <li>Download an authenticator app (Google Authenticator, Authy, or 1Password)</li>
                  <li>Go to your Supabase project's Authentication settings</li>
                  <li>Enable MFA in the Auth Providers section</li>
                  <li>Scan the QR code with your authenticator app</li>
                  <li>Enter the 6-digit code to verify</li>
                </ol>
              </div>

              <div className="p-4 border border-primary/30 bg-primary/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <Key className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-mono">Recovery Codes</p>
                    <p className="text-xs text-muted-foreground">
                      Save backup codes in case you lose access to your authenticator
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Deletion */}
        <TabsContent value="account" className="space-y-4">
          <AccountDeletion />
        </TabsContent>
      </Tabs>
    </div>
  );
}

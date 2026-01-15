import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  History, 
  Monitor, 
  Smartphone, 
  Tablet, 
  Globe, 
  ShieldCheck, 
  ShieldAlert,
  RefreshCw,
  MapPin
} from 'lucide-react';
import { format } from 'date-fns';

interface LoginRecord {
  id: string;
  user_id: string;
  ip_address: string | null;
  user_agent: string | null;
  device_info: Record<string, unknown>;
  location: string | null;
  login_status: string;
  created_at: string;
}

export function LoginHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<LoginRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('login_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setHistory((data as LoginRecord[]) || []);
    } catch (error) {
      console.error('Failed to fetch login history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const parseUserAgent = (ua: string | null) => {
    if (!ua) return { browser: 'Unknown', os: 'Unknown', device: 'desktop' };
    
    let browser = 'Unknown';
    let os = 'Unknown';
    let device = 'desktop';

    // Browser detection
    if (ua.includes('Chrome')) browser = 'Chrome';
    else if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Safari')) browser = 'Safari';
    else if (ua.includes('Edge')) browser = 'Edge';
    else if (ua.includes('Opera')) browser = 'Opera';

    // OS detection
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac')) os = 'macOS';
    else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

    // Device type
    if (ua.includes('Mobile') || ua.includes('Android')) device = 'mobile';
    else if (ua.includes('Tablet') || ua.includes('iPad')) device = 'tablet';

    return { browser, os, device };
  };

  const getDeviceIcon = (device: string) => {
    switch (device) {
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'tablet': return <Tablet className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 font-mono">
            <History className="h-5 w-5 text-primary" />
            Login History
          </CardTitle>
          <CardDescription>
            Recent sign-in activity for your account
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={fetchHistory} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No login history found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((record) => {
              const { browser, os, device } = parseUserAgent(record.user_agent);
              const isSuccess = record.login_status === 'success';
              
              return (
                <div 
                  key={record.id} 
                  className="flex items-start justify-between p-3 border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 ${isSuccess ? 'bg-secondary/20' : 'bg-destructive/20'}`}>
                      {isSuccess ? (
                        <ShieldCheck className="h-4 w-4 text-secondary" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {getDeviceIcon(device)}
                        <span className="font-mono text-sm">{browser} on {os}</span>
                        <Badge 
                          variant={isSuccess ? 'secondary' : 'destructive'}
                          className="text-xs"
                        >
                          {record.login_status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {record.ip_address && (
                          <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {record.ip_address}
                          </span>
                        )}
                        {record.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {record.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground font-mono">
                      {format(new Date(record.created_at), 'MMM d, yyyy')}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {format(new Date(record.created_at), 'HH:mm:ss')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

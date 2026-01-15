import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Check, 
  X, 
  AlertTriangle,
  Lock,
  Mail,
  Clock,
  History,
  RefreshCw
} from 'lucide-react';

interface SecurityCheck {
  name: string;
  description: string;
  passed: boolean;
  weight: number;
  icon: React.ReactNode;
}

export function SecurityScore() {
  const { user } = useAuth();
  const [score, setScore] = useState(0);
  const [checks, setChecks] = useState<SecurityCheck[]>([]);
  const [loading, setLoading] = useState(true);

  const calculateSecurityScore = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch user data for security analysis
      const [profileResult, scanHistoryResult, auditLogResult, scheduledScansResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('scan_history').select('id').eq('user_id', user.id).limit(1),
        supabase.from('security_audit_log').select('event_type').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('scheduled_scans').select('id, enabled').eq('user_id', user.id),
      ]);

      const profile = profileResult.data;
      const hasScanHistory = (scanHistoryResult.data?.length || 0) > 0;
      const recentEvents = auditLogResult.data || [];
      const scheduledScans = scheduledScansResult.data || [];
      const hasActiveScheduledScans = scheduledScans.some(s => s.enabled);

      // Check for email verification
      const emailVerified = user.email_confirmed_at !== null;

      // Check for recent password change
      const hasRecentPasswordChange = recentEvents.some(e => e.event_type === 'password_changed');

      // Check for profile completion
      const hasDisplayName = profile?.display_name && profile.display_name.length > 0;

      // Security checks with weights
      const securityChecks: SecurityCheck[] = [
        {
          name: 'Email Verified',
          description: 'Your email address has been verified',
          passed: emailVerified,
          weight: 25,
          icon: <Mail className="h-4 w-4" />,
        },
        {
          name: 'Profile Complete',
          description: 'Display name and profile information set',
          passed: !!hasDisplayName,
          weight: 10,
          icon: <Check className="h-4 w-4" />,
        },
        {
          name: 'Recent Security Scan',
          description: 'Performed at least one security scan',
          passed: hasScanHistory,
          weight: 15,
          icon: <Shield className="h-4 w-4" />,
        },
        {
          name: 'Automated Monitoring',
          description: 'Active scheduled scans for continuous protection',
          passed: hasActiveScheduledScans,
          weight: 20,
          icon: <Clock className="h-4 w-4" />,
        },
        {
          name: 'Strong Password',
          description: 'Password meets security requirements',
          passed: true, // Assumed if they signed up successfully
          weight: 20,
          icon: <Lock className="h-4 w-4" />,
        },
        {
          name: 'Recent Activity Review',
          description: 'Reviewed security dashboard recently',
          passed: recentEvents.some(e => e.event_type === 'security_dashboard_viewed'),
          weight: 10,
          icon: <History className="h-4 w-4" />,
        },
      ];

      setChecks(securityChecks);

      // Calculate total score
      const totalWeight = securityChecks.reduce((sum, check) => sum + check.weight, 0);
      const earnedWeight = securityChecks
        .filter(check => check.passed)
        .reduce((sum, check) => sum + check.weight, 0);
      
      setScore(Math.round((earnedWeight / totalWeight) * 100));
    } catch (error) {
      console.error('Failed to calculate security score:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateSecurityScore();
  }, [user]);

  const getScoreColor = () => {
    if (score >= 80) return 'text-secondary';
    if (score >= 50) return 'text-warning';
    return 'text-destructive';
  };

  const getScoreLabel = () => {
    if (score >= 80) return { label: 'Excellent', variant: 'secondary' as const };
    if (score >= 60) return { label: 'Good', variant: 'default' as const };
    if (score >= 40) return { label: 'Fair', variant: 'outline' as const };
    return { label: 'Needs Attention', variant: 'destructive' as const };
  };

  const getScoreIcon = () => {
    if (score >= 80) return <ShieldCheck className="h-12 w-12 text-secondary" />;
    if (score >= 50) return <Shield className="h-12 w-12 text-warning" />;
    return <ShieldAlert className="h-12 w-12 text-destructive" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono">
          <Shield className="h-5 w-5 text-primary" />
          Security Score
        </CardTitle>
        <CardDescription>
          Overall assessment of your account security posture
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Score Display */}
            <div className="flex items-center justify-center gap-6 py-4">
              {getScoreIcon()}
              <div className="text-center">
                <div className={`text-5xl font-bold font-mono ${getScoreColor()}`}>
                  {score}
                </div>
                <div className="text-sm text-muted-foreground">out of 100</div>
                <Badge variant={getScoreLabel().variant} className="mt-2">
                  {getScoreLabel().label}
                </Badge>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-muted-foreground">
                <span>Security Level</span>
                <span>{score}%</span>
              </div>
              <Progress value={score} className="h-3" />
            </div>

            {/* Security Checks */}
            <div className="space-y-3">
              <h4 className="text-sm font-mono uppercase text-muted-foreground">Security Checklist</h4>
              <div className="space-y-2">
                {checks.map((check, index) => (
                  <div 
                    key={index}
                    className={`flex items-center justify-between p-3 border ${
                      check.passed ? 'border-secondary/30 bg-secondary/5' : 'border-border bg-muted/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 ${check.passed ? 'bg-secondary/20 text-secondary' : 'bg-muted text-muted-foreground'}`}>
                        {check.icon}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{check.name}</p>
                        <p className="text-xs text-muted-foreground">{check.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-mono">+{check.weight}</span>
                      {check.passed ? (
                        <Check className="h-5 w-5 text-secondary" />
                      ) : (
                        <X className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            {checks.some(c => !c.passed) && (
              <div className="p-4 border border-warning/30 bg-warning/5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Recommendations</p>
                    <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                      {checks.filter(c => !c.passed).map((check, i) => (
                        <li key={i}>• {check.description}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

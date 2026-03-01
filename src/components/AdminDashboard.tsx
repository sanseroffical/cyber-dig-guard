import { useState, useEffect } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { 
  Shield, 
  Users, 
  Activity, 
  Database, 
  RefreshCw, 
  Search,
  ShieldCheck,
  ShieldAlert,
  Crown,
  User,
  Trash2,
  Plus,
  Clock,
  FileText,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  LogOut,
  Key,
  Monitor,
  Ban,
  UserX,
  History,
  TrendingUp,
  TrendingDown,
  Scan,
  Download,
  Zap,
  ServerCrash,
  UserCog,
  Radar
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { AdminInfraScanner } from './admin/AdminInfraScanner';
import { AdminUserActivityScanner } from './admin/AdminUserActivityScanner';
import { AdminDatabaseScanner } from './admin/AdminDatabaseScanner';
import { AdminThreatIntelScanner } from './admin/AdminThreatIntelScanner';
import { AdminAIWritingDetector } from './admin/AdminAIWritingDetector';
import { AdminAIImageDetector } from './admin/AdminAIImageDetector';
import { AdminDeepfakeDetector } from './admin/AdminDeepfakeDetector';
import { AdminPhishingSimulator } from './admin/AdminPhishingSimulator';
import { AdminComplianceChecker } from './admin/AdminComplianceChecker';

interface UserProfile {
  id: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'user';
  created_at: string;
}

interface AuditLogEntry {
  id: string;
  user_id: string | null;
  event_type: string;
  event_description: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  metadata: unknown;
}

interface LoginHistoryEntry {
  id: string;
  user_id: string;
  ip_address: string | null;
  user_agent: string | null;
  location: string | null;
  login_status: string;
  created_at: string;
}

interface ScanHistoryEntry {
  id: string;
  user_id: string | null;
  scan_type: string;
  scan_target: string;
  status: string;
  created_at: string;
}

interface SystemStats {
  totalUsers: number;
  totalScans: number;
  totalScheduledScans: number;
  totalAuditLogs: number;
  totalLoginHistory: number;
  newUsersToday: number;
  scansToday: number;
  failedLoginsToday: number;
}

interface DailyStats {
  date: string;
  users: number;
  scans: number;
  logins: number;
}

export function AdminDashboard() {
  const { isAdmin, loading: roleLoading } = useAdmin();
  const { logSecurityEvent } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userRoles, setUserRoles] = useState<Record<string, UserRole[]>>({});
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>([]);
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    totalScans: 0,
    totalScheduledScans: 0,
    totalAuditLogs: 0,
    totalLoginHistory: 0,
    newUsersToday: 0,
    scansToday: 0,
    failedLoginsToday: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [logFilter, setLogFilter] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const today = startOfDay(new Date());
      const todayEnd = endOfDay(new Date());

      // Fetch all users (admin can see all due to RLS policy)
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      // Fetch all roles
      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('*');

      // Fetch audit logs (all users - admin has access)
      const { data: auditData } = await supabase
        .from('security_audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      // Fetch login history (all users - admin has access)
      const { data: loginData } = await supabase
        .from('login_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      // Fetch scan history (all users - admin has access)
      const { data: scanData } = await supabase
        .from('scan_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      // Fetch counts
      const [scansCount, scheduledCount, auditCount, loginCount] = await Promise.all([
        supabase.from('scan_history').select('id', { count: 'exact', head: true }),
        supabase.from('scheduled_scans').select('id', { count: 'exact', head: true }),
        supabase.from('security_audit_log').select('id', { count: 'exact', head: true }),
        supabase.from('login_history').select('id', { count: 'exact', head: true }),
      ]);

      // Calculate today's stats
      const newUsersToday = (profilesData || []).filter(p => 
        new Date(p.created_at) >= today && new Date(p.created_at) <= todayEnd
      ).length;

      const scansToday = (scanData || []).filter(s => 
        new Date(s.created_at) >= today && new Date(s.created_at) <= todayEnd
      ).length;

      const failedLoginsToday = (loginData || []).filter(l => 
        l.login_status === 'failed' && 
        new Date(l.created_at) >= today && new Date(l.created_at) <= todayEnd
      ).length;

      setUsers((profilesData as UserProfile[]) || []);
      setAuditLogs((auditData as AuditLogEntry[]) || []);
      setLoginHistory((loginData as LoginHistoryEntry[]) || []);
      setScanHistory((scanData as ScanHistoryEntry[]) || []);
      
      // Group roles by user_id
      const rolesMap: Record<string, UserRole[]> = {};
      ((rolesData as UserRole[]) || []).forEach(role => {
        if (!rolesMap[role.user_id]) rolesMap[role.user_id] = [];
        rolesMap[role.user_id].push(role);
      });
      setUserRoles(rolesMap);

      setStats({
        totalUsers: (profilesData?.length) || 0,
        totalScans: scansCount.count || 0,
        totalScheduledScans: scheduledCount.count || 0,
        totalAuditLogs: auditCount.count || 0,
        totalLoginHistory: loginCount.count || 0,
        newUsersToday,
        scansToday,
        failedLoginsToday,
      });

      await logSecurityEvent('admin_dashboard_viewed', 'Admin accessed the admin dashboard');
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && !roleLoading) {
      fetchData();
    }
  }, [isAdmin, roleLoading]);

  const assignRole = async (userId: string, role: 'admin' | 'moderator' | 'user') => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role });

      if (error) throw error;
      
      await logSecurityEvent('role_assigned', `Assigned ${role} role to user ${userId}`);
      toast({ title: 'Role Assigned', description: `${role} role has been assigned` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const removeRole = async (roleId: string, userId: string, roleName: string) => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('id', roleId);

      if (error) throw error;
      
      await logSecurityEvent('role_removed', `Removed ${roleName} role from user ${userId}`);
      toast({ title: 'Role Removed', description: `${roleName} role has been removed` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const deleteUserScans = async (userId: string, userEmail: string) => {
    try {
      const { error } = await supabase
        .from('scan_history')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
      
      await logSecurityEvent('user_scans_deleted', `Deleted all scans for user ${userEmail}`);
      toast({ title: 'Scans Deleted', description: `All scans for ${userEmail} have been deleted` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const deleteUserScheduledScans = async (userId: string, userEmail: string) => {
    try {
      const { error } = await supabase
        .from('scheduled_scans')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
      
      await logSecurityEvent('user_scheduled_scans_deleted', `Deleted all scheduled scans for user ${userEmail}`);
      toast({ title: 'Scheduled Scans Deleted', description: `All scheduled scans for ${userEmail} have been deleted` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const revokeAllUserRoles = async (userId: string, userEmail: string) => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
      
      await logSecurityEvent('user_roles_revoked', `Revoked all roles for user ${userEmail}`);
      toast({ title: 'Roles Revoked', description: `All roles for ${userEmail} have been revoked` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const purgeUserData = async (userId: string, userEmail: string) => {
    try {
      // Delete scans, scheduled scans, and revoke roles
      await Promise.all([
        supabase.from('scan_history').delete().eq('user_id', userId),
        supabase.from('scheduled_scans').delete().eq('user_id', userId),
        supabase.from('user_roles').delete().eq('user_id', userId),
      ]);
      
      await logSecurityEvent('user_data_purged', `Purged all data for user ${userEmail}`);
      toast({ title: 'User Data Purged', description: `All data for ${userEmail} has been deleted` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const clearAllScanHistory = async () => {
    try {
      const { error } = await supabase.from('scan_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) throw error;
      
      await logSecurityEvent('all_scans_cleared', 'Cleared all scan history from system');
      toast({ title: 'Scan History Cleared', description: 'All scan records have been deleted' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const clearAllLoginHistory = async () => {
    try {
      const { error } = await supabase.from('login_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) throw error;
      
      await logSecurityEvent('all_logins_cleared', 'Cleared all login history from system');
      toast({ title: 'Login History Cleared', description: 'All login records have been deleted' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const clearAllAuditLogs = async () => {
    try {
      const { error } = await supabase.from('security_audit_log').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) throw error;
      
      toast({ title: 'Audit Logs Cleared', description: 'All audit logs have been deleted' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const promoteToAdmin = async (userId: string, userEmail: string) => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role: 'admin' });

      if (error) throw error;
      
      await logSecurityEvent('user_promoted_admin', `Promoted ${userEmail} to admin`);
      toast({ title: 'User Promoted', description: `${userEmail} is now an admin` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const exportAuditLogs = () => {
    const data = auditLogs.map(log => ({
      timestamp: log.created_at,
      event_type: log.event_type,
      description: log.event_description,
      user: getUserEmail(log.user_id),
      ip_address: log.ip_address,
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: 'Exported', description: 'Audit logs downloaded' });
  };

  const exportAllUsers = () => {
    const data = users.map(user => ({
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      created_at: user.created_at,
      roles: (userRoles[user.id] || []).map(r => r.role),
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    logSecurityEvent('users_exported', 'Exported all users data');
    toast({ title: 'Exported', description: 'Users data downloaded' });
  };

  const exportLoginHistory = () => {
    const data = loginHistory.map(login => ({
      user: getUserEmail(login.user_id),
      ip_address: login.ip_address,
      location: login.location,
      status: login.login_status,
      timestamp: login.created_at,
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `login-history-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: 'Exported', description: 'Login history downloaded' });
  };

  const exportScanHistory = () => {
    const data = scanHistory.map(scan => ({
      user: getUserEmail(scan.user_id),
      type: scan.scan_type,
      target: scan.scan_target,
      status: scan.status,
      timestamp: scan.created_at,
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scan-history-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: 'Exported', description: 'Scan history downloaded' });
  };

  const revokeAllModeratorRoles = async () => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('role', 'moderator');

      if (error) throw error;
      
      await logSecurityEvent('all_moderator_roles_revoked', 'Revoked all moderator roles from system');
      toast({ title: 'Moderators Revoked', description: 'All moderator roles have been removed' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const clearAllScheduledScans = async () => {
    try {
      const { error } = await supabase.from('scheduled_scans').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) throw error;
      
      await logSecurityEvent('all_scheduled_scans_cleared', 'Cleared all scheduled scans from system');
      toast({ title: 'Scheduled Scans Cleared', description: 'All scheduled scans have been deleted' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const demoteAllAdmins = async () => {
    try {
      // Get current user's admin role to exclude
      const { data: currentUserRoles } = await supabase
        .from('user_roles')
        .select('id')
        .eq('user_id', users.find(u => u.email)?.id || '')
        .eq('role', 'admin');

      const excludeIds = (currentUserRoles || []).map(r => r.id);
      
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('role', 'admin')
        .not('id', 'in', `(${excludeIds.join(',')})`);

      if (error) throw error;
      
      await logSecurityEvent('other_admins_demoted', 'Demoted all other admin users');
      toast({ title: 'Admins Demoted', description: 'All other admin roles have been removed' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const generateSecurityReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      summary: {
        total_users: stats.totalUsers,
        total_scans: stats.totalScans,
        scheduled_scans: stats.totalScheduledScans,
        audit_events: stats.totalAuditLogs,
        login_attempts: stats.totalLoginHistory,
        new_users_today: stats.newUsersToday,
        scans_today: stats.scansToday,
        failed_logins_today: stats.failedLoginsToday,
      },
      role_distribution: {
        admins: Object.values(userRoles).filter(roles => roles.some(r => r.role === 'admin')).length,
        moderators: Object.values(userRoles).filter(roles => roles.some(r => r.role === 'moderator')).length,
        regular_users: users.length - Object.values(userRoles).filter(roles => roles.some(r => r.role === 'admin' || r.role === 'moderator')).length,
      },
      recent_events: auditLogs.slice(0, 20).map(log => ({
        event: log.event_type,
        user: getUserEmail(log.user_id),
        time: log.created_at,
      })),
      recent_failed_logins: loginHistory.filter(l => l.login_status === 'failed').slice(0, 10).map(l => ({
        user: getUserEmail(l.user_id),
        ip: l.ip_address,
        time: l.created_at,
      })),
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-report-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    logSecurityEvent('security_report_generated', 'Generated comprehensive security report');
    toast({ title: 'Report Generated', description: 'Security report downloaded' });
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAuditLogs = auditLogs.filter(log => {
    if (logFilter === 'all') return true;
    return log.event_type === logFilter;
  });

  const uniqueEventTypes = [...new Set(auditLogs.map(log => log.event_type))];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="h-3 w-3" />;
      case 'moderator': return <ShieldCheck className="h-3 w-3" />;
      default: return <User className="h-3 w-3" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive' as const;
      case 'moderator': return 'secondary' as const;
      default: return 'outline' as const;
    }
  };

  const getEventIcon = (eventType: string) => {
    if (eventType.includes('login')) return <LogOut className="h-4 w-4" />;
    if (eventType.includes('password')) return <Key className="h-4 w-4" />;
    if (eventType.includes('role')) return <Crown className="h-4 w-4" />;
    if (eventType.includes('admin')) return <Shield className="h-4 w-4" />;
    if (eventType.includes('scan')) return <Scan className="h-4 w-4" />;
    if (eventType.includes('delete')) return <Trash2 className="h-4 w-4" />;
    return <Activity className="h-4 w-4" />;
  };

  const getStatusBadge = (status: string) => {
    if (status === 'success' || status === 'safe' || status === 'complete') {
      return <Badge variant="secondary" className="text-xs"><CheckCircle className="h-3 w-3 mr-1" />{status}</Badge>;
    }
    if (status === 'failed' || status === 'danger') {
      return <Badge variant="destructive" className="text-xs"><AlertTriangle className="h-3 w-3 mr-1" />{status}</Badge>;
    }
    if (status === 'warning') {
      return <Badge className="bg-warning text-warning-foreground text-xs"><AlertTriangle className="h-3 w-3 mr-1" />{status}</Badge>;
    }
    return <Badge variant="outline" className="text-xs">{status}</Badge>;
  };

  const getUserEmail = (userId: string | null) => {
    if (!userId) return 'Anonymous';
    const user = users.find(u => u.id === userId);
    return user?.email || userId.slice(0, 8) + '...';
  };

  if (roleLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="border-2 border-dashed border-destructive/30 p-12 text-center">
        <ShieldAlert className="h-12 w-12 mx-auto text-destructive mb-4" />
        <h3 className="text-xl font-bold font-mono mb-2">Access Denied</h3>
        <p className="text-muted-foreground">You do not have admin privileges to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 md:grid-cols-7 w-full">
          <TabsTrigger value="overview" className="font-mono text-xs">
            <BarChart3 className="h-4 w-4 mr-1 hidden md:inline" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="font-mono text-xs">
            <Users className="h-4 w-4 mr-1 hidden md:inline" />
            Users
          </TabsTrigger>
          <TabsTrigger value="logs" className="font-mono text-xs">
            <FileText className="h-4 w-4 mr-1 hidden md:inline" />
            Logs
          </TabsTrigger>
          <TabsTrigger value="logins" className="font-mono text-xs">
            <History className="h-4 w-4 mr-1 hidden md:inline" />
            Logins
          </TabsTrigger>
          <TabsTrigger value="scans" className="font-mono text-xs">
            <Scan className="h-4 w-4 mr-1 hidden md:inline" />
            Scans
          </TabsTrigger>
          <TabsTrigger value="admin-tools" className="font-mono text-xs">
            <Radar className="h-4 w-4 mr-1 hidden md:inline" />
            Admin Tools
          </TabsTrigger>
          <TabsTrigger value="system" className="font-mono text-xs">
            <Database className="h-4 w-4 mr-1 hidden md:inline" />
            System
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalUsers}</div>
                {stats.newUsersToday > 0 && (
                  <p className="text-xs text-secondary flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3" />
                    +{stats.newUsersToday} today
                  </p>
                )}
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                  <Scan className="h-4 w-4" />
                  Total Scans
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalScans}</div>
                {stats.scansToday > 0 && (
                  <p className="text-xs text-secondary flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3" />
                    +{stats.scansToday} today
                  </p>
                )}
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Scheduled Scans
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalScheduledScans}</div>
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Failed Logins
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.failedLoginsToday}</div>
                <p className="text-xs text-muted-foreground mt-1">today</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats Row */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono">Audit Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono">{stats.totalAuditLogs}</div>
                <p className="text-xs text-muted-foreground">security events logged</p>
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono">Login Records</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono">{stats.totalLoginHistory}</div>
                <p className="text-xs text-muted-foreground">login attempts tracked</p>
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono">Active Admins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono">
                  {Object.values(userRoles).filter(roles => roles.some(r => r.role === 'admin')).length}
                </div>
                <p className="text-xs text-muted-foreground">users with admin role</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getEventIcon(log.event_type)}
                      <div>
                        <p className="text-sm font-mono capitalize">{log.event_type.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-muted-foreground">{getUserEmail(log.user_id)}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      {format(new Date(log.created_at), 'MMM d, HH:mm')}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 font-mono"
              />
            </div>
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          <Card className="border-2">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-mono">User</TableHead>
                    <TableHead className="font-mono">Roles</TableHead>
                    <TableHead className="font-mono">Joined</TableHead>
                    <TableHead className="font-mono text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{user.display_name || 'No name'}</p>
                          <p className="text-xs text-muted-foreground font-mono">{user.email}</p>
                          <p className="text-xs text-muted-foreground font-mono opacity-50">{user.id.slice(0, 8)}...</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(userRoles[user.id] || []).map((role) => (
                            <Badge 
                              key={role.id} 
                              variant={getRoleBadgeVariant(role.role)}
                              className="text-xs flex items-center gap-1"
                            >
                              {getRoleIcon(role.role)}
                              {role.role}
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <button className="ml-1 hover:text-destructive">
                                    <Trash2 className="h-2 w-2" />
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Remove Role?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Remove {role.role} role from {user.email}?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => removeRole(role.id, user.id, role.role)}>
                                      Remove
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </Badge>
                          ))}
                          {(!userRoles[user.id] || userRoles[user.id].length === 0) && (
                            <Badge variant="outline" className="text-xs text-muted-foreground">
                              No roles
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {format(new Date(user.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Select onValueChange={(role) => assignRole(user.id, role as any)}>
                            <SelectTrigger className="w-28">
                              <Plus className="h-3 w-3 mr-1" />
                              <SelectValue placeholder="Role" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="moderator">Moderator</SelectItem>
                              <SelectItem value="user">User</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          {/* Admin Actions Dropdown */}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                                <Ban className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Admin Actions for {user.email}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Choose an action to perform on this user's account.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="space-y-2 py-4">
                                {!(userRoles[user.id] || []).some(r => r.role === 'admin') && (
                                  <Button
                                    variant="outline"
                                    className="w-full justify-start text-primary border-primary/30"
                                    onClick={() => {
                                      promoteToAdmin(user.id, user.email || '');
                                    }}
                                  >
                                    <Crown className="h-4 w-4 mr-2" />
                                    Promote to Admin
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  className="w-full justify-start"
                                  onClick={() => {
                                    deleteUserScans(user.id, user.email || '');
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete All Scans
                                </Button>
                                <Button
                                  variant="outline"
                                  className="w-full justify-start"
                                  onClick={() => {
                                    deleteUserScheduledScans(user.id, user.email || '');
                                  }}
                                >
                                  <Clock className="h-4 w-4 mr-2" />
                                  Delete Scheduled Scans
                                </Button>
                                <Button
                                  variant="outline"
                                  className="w-full justify-start"
                                  onClick={() => {
                                    revokeAllUserRoles(user.id, user.email || '');
                                  }}
                                >
                                  <UserX className="h-4 w-4 mr-2" />
                                  Revoke All Roles
                                </Button>
                                <Button
                                  variant="destructive"
                                  className="w-full justify-start"
                                  onClick={() => {
                                    purgeUserData(user.id, user.email || '');
                                  }}
                                >
                                  <ServerCrash className="h-4 w-4 mr-2" />
                                  Purge All User Data
                                </Button>
                              </div>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Close</AlertDialogCancel>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          <div className="flex items-center gap-4">
            <Select value={logFilter} onValueChange={setLogFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by event" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                {uniqueEventTypes.map(type => (
                  <SelectItem key={type} value={type}>{type.replace(/_/g, ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Badge variant="secondary">{filteredAuditLogs.length} events</Badge>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Security Audit Log
              </CardTitle>
              <CardDescription>All security events across the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-2">
                  {filteredAuditLogs.map((log) => (
                    <div key={log.id} className="p-3 border border-border rounded-lg hover:bg-muted/30">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getEventIcon(log.event_type)}
                          <div>
                            <p className="text-sm font-mono capitalize">{log.event_type.replace(/_/g, ' ')}</p>
                            <p className="text-xs text-muted-foreground">{getUserEmail(log.user_id)}</p>
                            {log.event_description && (
                              <p className="text-xs text-muted-foreground mt-1">{log.event_description}</p>
                            )}
                            {log.ip_address && (
                              <p className="text-xs text-muted-foreground font-mono">IP: {log.ip_address}</p>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                          {format(new Date(log.created_at), 'MMM d, HH:mm:ss')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Login History Tab */}
        <TabsContent value="logins" className="space-y-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Badge variant="secondary">{loginHistory.length} logins</Badge>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <History className="h-4 w-4" />
                Login History
              </CardTitle>
              <CardDescription>All user login attempts</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-mono">User</TableHead>
                      <TableHead className="font-mono">Status</TableHead>
                      <TableHead className="font-mono">IP Address</TableHead>
                      <TableHead className="font-mono">Location</TableHead>
                      <TableHead className="font-mono">Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loginHistory.map((login) => (
                      <TableRow key={login.id}>
                        <TableCell className="font-mono text-xs">
                          {getUserEmail(login.user_id)}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(login.login_status)}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {login.ip_address || 'N/A'}
                        </TableCell>
                        <TableCell className="text-xs">
                          {login.location || 'Unknown'}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {format(new Date(login.created_at), 'MMM d, HH:mm')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scan History Tab */}
        <TabsContent value="scans" className="space-y-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Badge variant="secondary">{scanHistory.length} scans</Badge>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <Scan className="h-4 w-4" />
                All Scan History
              </CardTitle>
              <CardDescription>Security scans across all users</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-mono">User</TableHead>
                      <TableHead className="font-mono">Type</TableHead>
                      <TableHead className="font-mono">Target</TableHead>
                      <TableHead className="font-mono">Status</TableHead>
                      <TableHead className="font-mono">Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scanHistory.map((scan) => (
                      <TableRow key={scan.id}>
                        <TableCell className="font-mono text-xs">
                          {getUserEmail(scan.user_id)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-xs">
                            {scan.scan_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs max-w-[200px] truncate">
                          {scan.scan_target}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(scan.status)}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {format(new Date(scan.created_at), 'MMM d, HH:mm')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Admin Tools Tab - Admin-Only Scanners */}
        <TabsContent value="admin-tools" className="space-y-6">
          <div className="grid gap-6">
            {/* AI Detection Tools */}
            <h3 className="text-lg font-bold font-mono flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              AI Detection Suite
            </h3>
            <AdminAIWritingDetector />
            <div className="grid lg:grid-cols-2 gap-6">
              <AdminAIImageDetector />
              <AdminDeepfakeDetector />
            </div>

            {/* Security Analysis Tools */}
            <h3 className="text-lg font-bold font-mono flex items-center gap-2 mt-4">
              <Shield className="h-5 w-5 text-primary" />
              Security Analysis
            </h3>
            <div className="grid lg:grid-cols-2 gap-6">
              <AdminPhishingSimulator />
              <AdminComplianceChecker />
            </div>

            {/* Infrastructure Tools */}
            <h3 className="text-lg font-bold font-mono flex items-center gap-2 mt-4">
              <Monitor className="h-5 w-5 text-primary" />
              Infrastructure & Intelligence
            </h3>
            <div className="grid lg:grid-cols-2 gap-6">
              <AdminInfraScanner />
              <AdminDatabaseScanner />
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <AdminUserActivityScanner />
              <AdminThreatIntelScanner />
            </div>
          </div>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-4">
          {/* Admin Powers Section */}
          <Card className="border-2 border-destructive/30">
            <CardHeader>
              <CardTitle className="font-mono flex items-center gap-2 text-destructive">
                <Zap className="h-5 w-5" />
                Admin Powers
              </CardTitle>
              <CardDescription>Dangerous actions - use with caution</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="justify-start border-destructive/30 hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4 mr-2 text-destructive" />
                      Clear All Scan History
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Scan History?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete ALL scan records from the system. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={clearAllScanHistory} className="bg-destructive hover:bg-destructive/90">
                        Delete All Scans
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="justify-start border-destructive/30 hover:bg-destructive/10">
                      <History className="h-4 w-4 mr-2 text-destructive" />
                      Clear All Login History
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Login History?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete ALL login records from the system. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={clearAllLoginHistory} className="bg-destructive hover:bg-destructive/90">
                        Delete All Logins
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="justify-start border-destructive/30 hover:bg-destructive/10">
                      <FileText className="h-4 w-4 mr-2 text-destructive" />
                      Clear All Audit Logs
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Audit Logs?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete ALL security audit logs from the system. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={clearAllAuditLogs} className="bg-destructive hover:bg-destructive/90">
                        Delete All Logs
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="justify-start border-destructive/30 hover:bg-destructive/10">
                      <Clock className="h-4 w-4 mr-2 text-destructive" />
                      Clear All Scheduled Scans
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Scheduled Scans?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete ALL scheduled scans from the system. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={clearAllScheduledScans} className="bg-destructive hover:bg-destructive/90">
                        Delete All Scheduled
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="justify-start border-destructive/30 hover:bg-destructive/10">
                      <UserX className="h-4 w-4 mr-2 text-destructive" />
                      Revoke All Moderators
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Revoke All Moderator Roles?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will remove the moderator role from ALL users. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={revokeAllModeratorRoles} className="bg-destructive hover:bg-destructive/90">
                        Revoke All Moderators
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="justify-start border-destructive/30 hover:bg-destructive/10">
                      <Crown className="h-4 w-4 mr-2 text-destructive" />
                      Demote Other Admins
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Demote All Other Admins?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will remove the admin role from all other admin users, keeping only your admin privileges. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={demoteAllAdmins} className="bg-destructive hover:bg-destructive/90">
                        Demote Other Admins
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button variant="outline" className="justify-start" onClick={exportAuditLogs}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Audit Logs
                </Button>

                <Button variant="outline" className="justify-start" onClick={exportAllUsers}>
                  <Download className="h-4 w-4 mr-2" />
                  Export All Users
                </Button>

                <Button variant="outline" className="justify-start" onClick={exportLoginHistory}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Login History
                </Button>

                <Button variant="outline" className="justify-start" onClick={exportScanHistory}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Scan History
                </Button>

                <Button variant="outline" className="justify-start border-primary/30 hover:bg-primary/10" onClick={generateSecurityReport}>
                  <BarChart3 className="h-4 w-4 mr-2 text-primary" />
                  Generate Security Report
                </Button>

                <Button variant="outline" className="justify-start" onClick={fetchData} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh All Data
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="font-mono flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Information
              </CardTitle>
              <CardDescription>Database and system status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 border border-border bg-muted/30">
                  <p className="text-xs text-muted-foreground font-mono">DATABASE STATUS</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-2 w-2 bg-secondary rounded-full animate-pulse" />
                    <span className="font-mono text-sm text-secondary">Connected</span>
                  </div>
                </div>
                <div className="p-4 border border-border bg-muted/30">
                  <p className="text-xs text-muted-foreground font-mono">RLS STATUS</p>
                  <div className="flex items-center gap-2 mt-2">
                    <ShieldCheck className="h-4 w-4 text-secondary" />
                    <span className="font-mono text-sm text-secondary">Enabled</span>
                  </div>
                </div>
                <div className="p-4 border border-border bg-muted/30">
                  <p className="text-xs text-muted-foreground font-mono">AUTH PROVIDER</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Key className="h-4 w-4 text-primary" />
                    <span className="font-mono text-sm">Supabase Auth</span>
                  </div>
                </div>
                <div className="p-4 border border-border bg-muted/30">
                  <p className="text-xs text-muted-foreground font-mono">EDGE FUNCTIONS</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Activity className="h-4 w-4 text-secondary" />
                    <span className="font-mono text-sm text-secondary">Active</span>
                  </div>
                </div>
              </div>
              <div className="p-4 border border-border bg-muted/30">
                <p className="text-xs text-muted-foreground font-mono mb-2">DATABASE TABLES</p>
                <div className="flex flex-wrap gap-2">
                  {['profiles', 'user_roles', 'scan_history', 'scheduled_scans', 'security_audit_log', 'login_history'].map(table => (
                    <Badge key={table} variant="outline" className="font-mono text-xs">
                      {table}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="p-4 border border-border bg-muted/30">
                <p className="text-xs text-muted-foreground font-mono mb-2">ADMIN CAPABILITIES</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>View all users</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Manage user roles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>View all audit logs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>View all login history</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>View all scan history</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Delete user data</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Revoke user roles</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Purge all histories</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Export all data</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Promote to admin</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Demote other admins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Revoke all moderators</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Generate security report</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>AI writing detection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>AI image detection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Deepfake detection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Phishing analysis</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Compliance checker</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary" />
                    <span>Admin-only scanners</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

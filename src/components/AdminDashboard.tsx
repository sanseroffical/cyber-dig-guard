import { useState, useEffect } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Plus
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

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

interface SystemStats {
  totalUsers: number;
  totalScans: number;
  totalScheduledScans: number;
  totalAuditLogs: number;
}

export function AdminDashboard() {
  const { isAdmin, loading: roleLoading } = useAdmin();
  const { logSecurityEvent } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userRoles, setUserRoles] = useState<Record<string, UserRole[]>>({});
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    totalScans: 0,
    totalScheduledScans: 0,
    totalAuditLogs: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all users (admin can see all due to RLS policy)
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      // Fetch all roles
      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('*');

      // Fetch stats
      const [scansCount, scheduledCount, auditCount] = await Promise.all([
        supabase.from('scan_history').select('id', { count: 'exact', head: true }),
        supabase.from('scheduled_scans').select('id', { count: 'exact', head: true }),
        supabase.from('security_audit_log').select('id', { count: 'exact', head: true }),
      ]);

      setUsers((profilesData as UserProfile[]) || []);
      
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

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="overview" className="font-mono text-xs">
            <Activity className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users" className="font-mono text-xs">
            <Users className="h-4 w-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="system" className="font-mono text-xs">
            <Database className="h-4 w-4 mr-2" />
            System
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground">Total Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalUsers}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground">Total Scans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalScans}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground">Scheduled Scans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalScheduledScans}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground">Audit Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-mono">{stats.totalAuditLogs}</div>
              </CardContent>
            </Card>
          </div>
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

          <Card>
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
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {format(new Date(user.created_at), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Select onValueChange={(role) => assignRole(user.id, role as any)}>
                          <SelectTrigger className="w-32">
                            <Plus className="h-3 w-3 mr-1" />
                            <SelectValue placeholder="Add role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="moderator">Moderator</SelectItem>
                            <SelectItem value="user">User</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-mono flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Information
              </CardTitle>
              <CardDescription>Database and system status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
              </div>
              <div className="p-4 border border-border bg-muted/30">
                <p className="text-xs text-muted-foreground font-mono mb-2">TABLES</p>
                <div className="flex flex-wrap gap-2">
                  {['profiles', 'user_roles', 'scan_history', 'scheduled_scans', 'security_audit_log', 'login_history'].map(table => (
                    <Badge key={table} variant="outline" className="font-mono text-xs">
                      {table}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Trash2, AlertTriangle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function AccountDeletion() {
  const { user, signOut, logSecurityEvent } = useAuth();
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const confirmPhrase = 'DELETE MY ACCOUNT';
  const isConfirmed = confirmText === confirmPhrase;

  const handleDelete = async () => {
    if (!isConfirmed || !user) return;

    setLoading(true);
    setError('');

    try {
      // Log the deletion event before deleting
      await logSecurityEvent('account_deletion_initiated', 'User initiated account deletion');

      // Delete user data from all tables
      await Promise.all([
        supabase.from('scan_history').delete().eq('user_id', user.id),
        supabase.from('scheduled_scans').delete().eq('user_id', user.id),
        supabase.from('security_audit_log').delete().eq('user_id', user.id),
        supabase.from('login_history').delete().eq('user_id', user.id),
        supabase.from('user_roles').delete().eq('user_id', user.id),
        supabase.from('profiles').delete().eq('id', user.id),
      ]);

      toast({
        title: 'Account Deleted',
        description: 'Your account and all associated data have been removed.',
      });

      // Sign out the user
      await signOut();
    } catch (err: any) {
      setError(err.message || 'Failed to delete account');
      setLoading(false);
    }
  };

  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-destructive">
          <Trash2 className="h-5 w-5" />
          Delete Account
        </CardTitle>
        <CardDescription>
          Permanently delete your account and all associated data. This action cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Alert className="border-destructive/50 bg-destructive/10">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-destructive">
            <strong>Warning:</strong> This will permanently delete:
            <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
              <li>Your profile and account settings</li>
              <li>All scan history and results</li>
              <li>Scheduled scans and automation</li>
              <li>Security audit logs</li>
              <li>Login history</li>
            </ul>
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="confirm-delete" className="text-sm">
            Type <span className="font-mono font-bold text-destructive">{confirmPhrase}</span> to confirm
          </Label>
          <Input
            id="confirm-delete"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="font-mono"
            placeholder={confirmPhrase}
          />
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              className="w-full font-mono"
              disabled={!isConfirmed || loading}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {loading ? 'Deleting...' : 'Delete My Account'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Final Confirmation
              </AlertDialogTitle>
              <AlertDialogDescription>
                Are you absolutely sure you want to delete your account? This action is 
                <strong className="text-destructive"> permanent and irreversible</strong>.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Yes, Delete Everything
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

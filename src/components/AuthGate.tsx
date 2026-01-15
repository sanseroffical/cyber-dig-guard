import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Lock, LogIn, Shield } from 'lucide-react';

interface AuthGateProps {
  children: ReactNode;
  featureName?: string;
  description?: string;
}

export function AuthGate({ children, featureName = "this feature", description }: AuthGateProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center space-y-4">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-sm text-muted-foreground font-mono">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="border-2 border-dashed border-border p-8 md:p-12">
        <div className="text-center space-y-6 max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 border-2 border-primary/20">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-bold font-mono uppercase tracking-wider">
              Authentication Required
            </h3>
            <p className="text-muted-foreground">
              Sign in to access {featureName}
            </p>
            {description && (
              <p className="text-sm text-muted-foreground mt-2">
                {description}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/auth">
              <Button className="font-mono gap-2">
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button variant="outline" className="font-mono gap-2">
                <Shield className="h-4 w-4" />
                Create Account
              </Button>
            </Link>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground font-mono">
              <Shield className="h-3 w-3" />
              <span>Secure • Encrypted • Private</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

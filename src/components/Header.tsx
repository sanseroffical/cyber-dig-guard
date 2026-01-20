import { Shield, Bell, Crown, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/UserMenu";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Header = () => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isModerator, setIsModerator] = useState(false);

  useEffect(() => {
    const checkRoles = async () => {
      if (!user) {
        setIsAdmin(false);
        setIsModerator(false);
        return;
      }
      
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);
      
      const roles = (data || []).map(r => r.role);
      setIsAdmin(roles.includes('admin'));
      setIsModerator(roles.includes('moderator'));
    };
    checkRoles();
  }, [user]);

  return (
    <header className="border-b-2 border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="p-2 border-2 border-primary bg-primary/10">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              <span className="text-primary">CYBER</span>SCAN
            </h1>
            <p className="text-xs text-muted-foreground font-mono">SECURITY SUITE v2.0</p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 border border-secondary/50 bg-secondary/10">
            <div className="w-2 h-2 bg-secondary animate-pulse" />
            <span className="text-xs font-mono text-secondary">PROTECTED</span>
          </div>
          
          {isAdmin && (
            <Link to="/admin">
              <Button variant="outline" size="sm" className="text-primary border-primary/50 hover:bg-primary/10">
                <Crown className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Admin</span>
              </Button>
            </Link>
          )}
          
          {isModerator && !isAdmin && (
            <Link to="/moderator">
              <Button variant="outline" size="sm" className="text-secondary border-secondary/50 hover:bg-secondary/10">
                <ShieldCheck className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Moderator</span>
              </Button>
            </Link>
          )}
          
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
            <Bell className="w-5 h-5" />
          </Button>
          
          <UserMenu />
        </div>
      </div>
    </header>
  );
};

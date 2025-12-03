import { Shield, Bug, AlertTriangle, Activity, TrendingUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: string;
  variant?: "primary" | "secondary" | "destructive" | "warning";
}

const StatCard = ({ icon, label, value, trend, variant = "primary" }: StatCardProps) => {
  const variantStyles = {
    primary: "border-primary/30 hover:border-primary hover:shadow-[var(--glow-primary)]",
    secondary: "border-secondary/30 hover:border-secondary hover:shadow-[var(--glow-secondary)]",
    destructive: "border-destructive/30 hover:border-destructive",
    warning: "border-warning/30 hover:border-warning",
  };

  const iconColors = {
    primary: "text-primary",
    secondary: "text-secondary",
    destructive: "text-destructive",
    warning: "text-warning",
  };

  return (
    <div className={cn(
      "border-2 bg-card p-6 transition-all duration-300",
      variantStyles[variant]
    )}>
      <div className="flex items-start justify-between">
        <div className={cn("p-2 border", iconColors[variant])}>
          {icon}
        </div>
        {trend && (
          <span className="flex items-center gap-1 text-xs font-mono text-secondary">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold font-mono">{value}</p>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
      </div>
    </div>
  );
};

export const SecurityStats = () => {
  const stats = [
    { icon: <Shield className="w-5 h-5" />, label: "Files Scanned", value: "2,847", trend: "+12%", variant: "primary" as const },
    { icon: <Bug className="w-5 h-5" />, label: "Threats Blocked", value: "23", variant: "destructive" as const },
    { icon: <AlertTriangle className="w-5 h-5" />, label: "Warnings", value: "7", variant: "warning" as const },
    { icon: <Activity className="w-5 h-5" />, label: "System Health", value: "98%", trend: "+2%", variant: "secondary" as const },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <StatCard key={i} {...stat} />
      ))}
    </div>
  );
};

export const RecentActivity = () => {
  const activities = [
    { time: "2 min ago", action: "File scanned", file: "report.pdf", status: "clean" },
    { time: "15 min ago", action: "Threat blocked", file: "setup.exe", status: "threat" },
    { time: "1 hour ago", action: "Deep scan completed", file: "System", status: "clean" },
    { time: "3 hours ago", action: "Suspicious file quarantined", file: "plugin.dll", status: "warning" },
    { time: "5 hours ago", action: "File scanned", file: "image.png", status: "clean" },
  ];

  return (
    <div className="border-2 border-border bg-card">
      <div className="border-b-2 border-border p-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-primary" />
        <h3 className="font-bold uppercase tracking-wider">Recent Activity</h3>
      </div>
      <div className="divide-y-2 divide-border">
        {activities.map((activity, i) => (
          <div key={i} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-2 h-2",
                activity.status === "clean" && "bg-secondary",
                activity.status === "threat" && "bg-destructive",
                activity.status === "warning" && "bg-warning"
              )} />
              <div>
                <p className="font-medium">{activity.action}</p>
                <p className="text-sm text-muted-foreground font-mono">{activity.file}</p>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

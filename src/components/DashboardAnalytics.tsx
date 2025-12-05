import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { Shield, AlertTriangle, Activity, TrendingUp, Clock, Target } from "lucide-react";

interface ScanStats {
  totalScans: number;
  threatsDetected: number;
  cleanFiles: number;
  urlsChecked: number;
  passwordsAnalyzed: number;
}

const COLORS = ["hsl(var(--primary))", "hsl(var(--destructive))", "hsl(var(--secondary))", "hsl(var(--accent))"];

export function DashboardAnalytics() {
  const [stats, setStats] = useState<ScanStats>({
    totalScans: 0,
    threatsDetected: 0,
    cleanFiles: 0,
    urlsChecked: 0,
    passwordsAnalyzed: 0,
  });

  const [activityData, setActivityData] = useState<{ time: string; scans: number }[]>([]);
  const [threatData, setThreatData] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    // Simulate loading analytics data
    const loadStats = () => {
      setStats({
        totalScans: Math.floor(Math.random() * 500) + 100,
        threatsDetected: Math.floor(Math.random() * 50),
        cleanFiles: Math.floor(Math.random() * 400) + 50,
        urlsChecked: Math.floor(Math.random() * 200) + 20,
        passwordsAnalyzed: Math.floor(Math.random() * 100) + 10,
      });

      // Generate activity data for last 7 days
      const activity = [];
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      for (let i = 0; i < 7; i++) {
        activity.push({
          time: days[i],
          scans: Math.floor(Math.random() * 50) + 5,
        });
      }
      setActivityData(activity);

      // Threat distribution
      setThreatData([
        { name: "Malware", value: Math.floor(Math.random() * 20) + 5 },
        { name: "Phishing", value: Math.floor(Math.random() * 15) + 3 },
        { name: "Suspicious", value: Math.floor(Math.random() * 25) + 10 },
        { name: "Clean", value: Math.floor(Math.random() * 100) + 50 },
      ]);
    };

    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const protectionScore = Math.round(
    ((stats.cleanFiles / (stats.totalScans || 1)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-muted-foreground">TOTAL SCANS</p>
                <p className="text-2xl font-bold font-mono text-primary">{stats.totalScans}</p>
              </div>
              <Shield className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-muted-foreground">THREATS BLOCKED</p>
                <p className="text-2xl font-bold font-mono text-destructive">{stats.threatsDetected}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-muted-foreground">URLS CHECKED</p>
                <p className="text-2xl font-bold font-mono text-secondary">{stats.urlsChecked}</p>
              </div>
              <Activity className="h-8 w-8 text-secondary/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-muted-foreground">PROTECTION</p>
                <p className="text-2xl font-bold font-mono text-green-400">{protectionScore}%</p>
              </div>
              <Target className="h-8 w-8 text-green-400/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <Card className="border-2 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              SCAN ACTIVITY (7 DAYS)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "2px solid hsl(var(--border))",
                      borderRadius: "4px",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))" }}
                  />
                  <Bar dataKey="scans" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Threat Distribution */}
        <Card className="border-2 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              SCAN RESULTS DISTRIBUTION
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={threatData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {threatData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "2px solid hsl(var(--border))",
                      borderRadius: "4px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Protection Score */}
      <Card className="border-2 border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-mono flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            OVERALL PROTECTION SCORE
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground font-mono">Security Level</span>
              <span className={`font-mono font-bold ${
                protectionScore >= 80 ? "text-green-400" :
                protectionScore >= 60 ? "text-yellow-400" :
                "text-red-400"
              }`}>
                {protectionScore >= 80 ? "EXCELLENT" :
                 protectionScore >= 60 ? "GOOD" :
                 protectionScore >= 40 ? "MODERATE" : "NEEDS ATTENTION"}
              </span>
            </div>
            <Progress value={protectionScore} className="h-3" />
            <div className="grid grid-cols-3 gap-4 text-center pt-2">
              <div>
                <p className="text-xs text-muted-foreground font-mono">Files Scanned</p>
                <p className="text-lg font-bold font-mono">{stats.totalScans}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-mono">Clean Rate</p>
                <p className="text-lg font-bold font-mono text-green-400">{protectionScore}%</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-mono">Threats Blocked</p>
                <p className="text-lg font-bold font-mono text-destructive">{stats.threatsDetected}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

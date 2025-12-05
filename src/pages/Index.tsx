import { useState } from "react";
import { Header } from "@/components/Header";
import { FileScanner } from "@/components/FileScanner";
import { SecurityStats, RecentActivity } from "@/components/SecurityStats";
import { ThreatMap } from "@/components/ThreatMap";
import { URLScanner } from "@/components/URLScanner";
import { PasswordChecker } from "@/components/PasswordChecker";
import { NetworkMonitor } from "@/components/NetworkMonitor";
import { VulnerabilityScanner } from "@/components/VulnerabilityScanner";
import { IPReputationChecker } from "@/components/IPReputationChecker";
import { EmailScanner } from "@/components/EmailScanner";
import { DataBreachChecker } from "@/components/DataBreachChecker";
import { SSLAnalyzer } from "@/components/SSLAnalyzer";
import { DashboardAnalytics } from "@/components/DashboardAnalytics";
import { RealTimeAlerts } from "@/components/RealTimeAlerts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, FileSearch, Link, Key, Wifi, Bug, Globe, Mail, 
  Database, Lock, LayoutDashboard, Bell 
} from "lucide-react";

const Index = () => {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <section className="text-center space-y-4 py-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            <span className="text-primary">Advanced</span> Cybersecurity Suite
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Military-grade security tools powered by AI. Protect your digital assets from 
            malware, phishing, data breaches, and zero-day exploits in real-time.
          </p>
        </section>

        {/* Stats */}
        <SecurityStats />

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-1 h-auto p-1 bg-muted/50">
            <TabsTrigger value="dashboard" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden md:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="file" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <FileSearch className="h-4 w-4" />
              <span className="hidden md:inline">Files</span>
            </TabsTrigger>
            <TabsTrigger value="url" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Link className="h-4 w-4" />
              <span className="hidden md:inline">URLs</span>
            </TabsTrigger>
            <TabsTrigger value="password" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Key className="h-4 w-4" />
              <span className="hidden md:inline">Password</span>
            </TabsTrigger>
            <TabsTrigger value="ip" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Globe className="h-4 w-4" />
              <span className="hidden md:inline">IP Check</span>
            </TabsTrigger>
            <TabsTrigger value="email" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Mail className="h-4 w-4" />
              <span className="hidden md:inline">Email</span>
            </TabsTrigger>
            <TabsTrigger value="breach" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Database className="h-4 w-4" />
              <span className="hidden md:inline">Breach</span>
            </TabsTrigger>
            <TabsTrigger value="ssl" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Lock className="h-4 w-4" />
              <span className="hidden md:inline">SSL</span>
            </TabsTrigger>
            <TabsTrigger value="network" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Wifi className="h-4 w-4" />
              <span className="hidden md:inline">Network</span>
            </TabsTrigger>
            <TabsTrigger value="vuln" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Bug className="h-4 w-4" />
              <span className="hidden md:inline">Vulns</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Bell className="h-4 w-4" />
              <span className="hidden md:inline">Alerts</span>
            </TabsTrigger>
            <TabsTrigger value="monitor" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Shield className="h-4 w-4" />
              <span className="hidden md:inline">Monitor</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            <DashboardAnalytics />
            <div className="grid lg:grid-cols-2 gap-6">
              <RealTimeAlerts />
              <ThreatMap />
            </div>
          </TabsContent>

          {/* File Scanner */}
          <TabsContent value="file">
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">File Scanner</h2>
                </div>
                <FileScanner />
              </div>
              <RecentActivity />
            </div>
          </TabsContent>

          {/* URL Scanner */}
          <TabsContent value="url">
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">URL Scanner</h2>
                </div>
                <URLScanner />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-secondary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">SSL Analyzer</h2>
                </div>
                <SSLAnalyzer />
              </div>
            </div>
          </TabsContent>

          {/* Password Checker */}
          <TabsContent value="password">
            <div className="max-w-2xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Password Security</h2>
              </div>
              <PasswordChecker />
            </div>
          </TabsContent>

          {/* IP Reputation */}
          <TabsContent value="ip">
            <div className="max-w-2xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">IP Reputation Check</h2>
              </div>
              <IPReputationChecker />
            </div>
          </TabsContent>

          {/* Email Scanner */}
          <TabsContent value="email">
            <div className="max-w-2xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Email Security Scanner</h2>
              </div>
              <EmailScanner />
            </div>
          </TabsContent>

          {/* Data Breach Checker */}
          <TabsContent value="breach">
            <div className="max-w-2xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-destructive" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Data Breach Checker</h2>
              </div>
              <DataBreachChecker />
            </div>
          </TabsContent>

          {/* SSL Analyzer */}
          <TabsContent value="ssl">
            <div className="max-w-2xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">SSL/TLS Certificate Analyzer</h2>
              </div>
              <SSLAnalyzer />
            </div>
          </TabsContent>

          {/* Network Monitor */}
          <TabsContent value="network">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Network Monitor</h2>
              </div>
              <NetworkMonitor />
            </div>
          </TabsContent>

          {/* Vulnerability Scanner */}
          <TabsContent value="vuln">
            <div className="max-w-2xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-destructive" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Vulnerability Scanner</h2>
              </div>
              <VulnerabilityScanner />
            </div>
          </TabsContent>

          {/* Alerts */}
          <TabsContent value="alerts">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Real-Time Alerts</h2>
              </div>
              <RealTimeAlerts />
            </div>
          </TabsContent>

          {/* Live Monitor */}
          <TabsContent value="monitor">
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-secondary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Threat Map</h2>
                </div>
                <ThreatMap />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Alerts</h2>
                </div>
                <RealTimeAlerts />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="border-t-2 border-border pt-8 pb-4 text-center">
          <p className="text-xs text-muted-foreground font-mono">
            CYBERSCAN SECURITY SUITE • ENCRYPTED CONNECTION • ALL SYSTEMS OPERATIONAL
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;

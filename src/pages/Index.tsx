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
import { DeepScanner } from "@/components/DeepScanner";
import { DarkWebMonitor } from "@/components/DarkWebMonitor";
import { ScanHistory } from "@/components/ScanHistory";
import { ScheduledScans } from "@/components/ScheduledScans";
import { SecurityHeadersChecker } from "@/components/SecurityHeadersChecker";
import { ReportsExport } from "@/components/ReportsExport";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, FileSearch, Link, Key, Wifi, Bug, Globe, Mail, 
  Database, Lock, LayoutDashboard, Bell, Scan, Eye, History, Clock, ShieldCheck, FileText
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
          <TabsList className="grid grid-cols-5 md:grid-cols-10 gap-1 h-auto p-1 bg-muted/50">
            <TabsTrigger value="dashboard" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden md:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="deep" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Scan className="h-4 w-4" />
              <span className="hidden md:inline">Deep Scan</span>
            </TabsTrigger>
            <TabsTrigger value="darkweb" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Eye className="h-4 w-4" />
              <span className="hidden md:inline">Dark Web</span>
            </TabsTrigger>
            <TabsTrigger value="scanners" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Shield className="h-4 w-4" />
              <span className="hidden md:inline">Scanners</span>
            </TabsTrigger>
            <TabsTrigger value="network" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Wifi className="h-4 w-4" />
              <span className="hidden md:inline">Network</span>
            </TabsTrigger>
            <TabsTrigger value="headers" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden md:inline">Headers</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <History className="h-4 w-4" />
              <span className="hidden md:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Clock className="h-4 w-4" />
              <span className="hidden md:inline">Scheduled</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <FileText className="h-4 w-4" />
              <span className="hidden md:inline">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Bell className="h-4 w-4" />
              <span className="hidden md:inline">Alerts</span>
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

          {/* Deep Scanner */}
          <TabsContent value="deep">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Deep Scanner</h2>
              </div>
              <DeepScanner />
            </div>
          </TabsContent>

          {/* Dark Web Monitor */}
          <TabsContent value="darkweb">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-destructive" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Dark Web Monitor</h2>
              </div>
              <DarkWebMonitor />
            </div>
          </TabsContent>

          {/* All Scanners */}
          <TabsContent value="scanners" className="space-y-8">
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">File Scanner</h2>
                </div>
                <FileScanner />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">URL Scanner</h2>
                </div>
                <URLScanner />
              </div>
            </div>
            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-secondary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Password</h2>
                </div>
                <PasswordChecker />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-secondary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">IP Reputation</h2>
                </div>
                <IPReputationChecker />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-secondary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">SSL Analyzer</h2>
                </div>
                <SSLAnalyzer />
              </div>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-destructive" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Email Scanner</h2>
                </div>
                <EmailScanner />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-destructive" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Data Breach</h2>
                </div>
                <DataBreachChecker />
              </div>
            </div>
            <div>
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-destructive" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Vulnerability Scanner</h2>
              </div>
              <VulnerabilityScanner />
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

          {/* Security Headers */}
          <TabsContent value="headers">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Security Headers Checker</h2>
              </div>
              <SecurityHeadersChecker />
            </div>
          </TabsContent>

          {/* Scan History */}
          <TabsContent value="history">
            <div className="max-w-6xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-secondary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Scan History</h2>
              </div>
              <ScanHistory />
            </div>
          </TabsContent>

          {/* Scheduled Scans */}
          <TabsContent value="scheduled">
            <div className="max-w-6xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-secondary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Scheduled Scans</h2>
              </div>
              <ScheduledScans />
            </div>
          </TabsContent>

          {/* Reports & Export */}
          <TabsContent value="reports">
            <div className="max-w-6xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Reports & Export</h2>
              </div>
              <ReportsExport />
            </div>
          </TabsContent>

          {/* Alerts */}
          <TabsContent value="alerts">
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Real-Time Alerts</h2>
                </div>
                <RealTimeAlerts />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-secondary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Threat Map</h2>
                </div>
                <ThreatMap />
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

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
import { SubdomainScanner } from "@/components/SubdomainScanner";
import { PortScanner } from "@/components/PortScanner";
import { TechStackScanner } from "@/components/TechStackScanner";
import { AuthGate } from "@/components/AuthGate";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, FileSearch, Link, Key, Wifi, Bug, Globe, Mail, 
  Database, Lock, LayoutDashboard, Bell, Scan, Eye, History, Clock, ShieldCheck, FileText, Server, Code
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
            <TabsTrigger value="deep" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <Scan className="h-4 w-4" />
              <span className="hidden md:inline">Deep Scan</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="darkweb" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <Eye className="h-4 w-4" />
              <span className="hidden md:inline">Dark Web</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="scanners" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <Shield className="h-4 w-4" />
              <span className="hidden md:inline">Scanners</span>
            </TabsTrigger>
            <TabsTrigger value="network" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <Wifi className="h-4 w-4" />
              <span className="hidden md:inline">Network</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="headers" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono">
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden md:inline">Headers</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <History className="h-4 w-4" />
              <span className="hidden md:inline">History</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <Clock className="h-4 w-4" />
              <span className="hidden md:inline">Scheduled</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <FileText className="h-4 w-4" />
              <span className="hidden md:inline">Reports</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex flex-col items-center gap-1 py-2 px-1 text-xs font-mono relative">
              <Bell className="h-4 w-4" />
              <span className="hidden md:inline">Alerts</span>
              <Lock className="absolute -top-1 -right-1 h-3 w-3 text-primary" />
            </TabsTrigger>
          </TabsList>

          {/* Dashboard - Public */}
          <TabsContent value="dashboard" className="space-y-6">
            <DashboardAnalytics />
            <div className="grid lg:grid-cols-2 gap-6">
              <RealTimeAlerts />
              <ThreatMap />
            </div>
          </TabsContent>

          {/* Deep Scanner - Protected */}
          <TabsContent value="deep">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Deep Scanner</h2>
              </div>
              <AuthGate 
                featureName="Deep Scanner" 
                description="Perform comprehensive deep scans on files, URLs, and network endpoints with advanced threat detection."
              >
                <DeepScanner />
              </AuthGate>
            </div>
          </TabsContent>

          {/* Dark Web Monitor - Protected */}
          <TabsContent value="darkweb">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-destructive" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Dark Web Monitor</h2>
              </div>
              <AuthGate 
                featureName="Dark Web Monitor" 
                description="Monitor the dark web for leaked credentials, exposed data, and threats targeting your digital identity."
              >
                <DarkWebMonitor />
              </AuthGate>
            </div>
          </TabsContent>

          {/* All Scanners - Public */}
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
            <div className="grid lg:grid-cols-3 gap-6">
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Subdomain</h2>
                </div>
                <SubdomainScanner />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Port Scanner</h2>
                </div>
                <PortScanner />
              </div>
              <div>
                <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary" />
                  <h2 className="text-lg font-bold uppercase tracking-wider">Tech Stack</h2>
                </div>
                <TechStackScanner />
              </div>
            </div>
          </TabsContent>

          {/* Network Monitor - Protected */}
          <TabsContent value="network">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Network Monitor</h2>
              </div>
              <AuthGate 
                featureName="Network Monitor" 
                description="Monitor network traffic, detect anomalies, and identify potential security threats in real-time."
              >
                <NetworkMonitor />
              </AuthGate>
            </div>
          </TabsContent>

          {/* Security Headers - Public */}
          <TabsContent value="headers">
            <div className="max-w-4xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Security Headers Checker</h2>
              </div>
              <SecurityHeadersChecker />
            </div>
          </TabsContent>

          {/* Scan History - Protected */}
          <TabsContent value="history">
            <div className="max-w-6xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-secondary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Scan History</h2>
              </div>
              <AuthGate 
                featureName="Scan History" 
                description="Access your complete scan history with filtering, export options, and detailed results."
              >
                <ScanHistory />
              </AuthGate>
            </div>
          </TabsContent>

          {/* Scheduled Scans - Protected */}
          <TabsContent value="scheduled">
            <div className="max-w-6xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-secondary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Scheduled Scans</h2>
              </div>
              <AuthGate 
                featureName="Scheduled Scans" 
                description="Automate your security scans with customizable schedules and recurring monitoring."
              >
                <ScheduledScans />
              </AuthGate>
            </div>
          </TabsContent>

          {/* Reports & Export - Protected */}
          <TabsContent value="reports">
            <div className="max-w-6xl mx-auto">
              <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
                <div className="w-4 h-4 bg-primary" />
                <h2 className="text-lg font-bold uppercase tracking-wider">Reports & Export</h2>
              </div>
              <AuthGate 
                featureName="Reports & Export" 
                description="Generate comprehensive security reports and export your data in PDF, JSON, or CSV formats."
              >
                <ReportsExport />
              </AuthGate>
            </div>
          </TabsContent>

          {/* Alerts - Protected */}
          <TabsContent value="alerts">
            <AuthGate 
              featureName="Real-Time Alerts" 
              description="Receive instant notifications about security threats and monitor the global threat landscape."
            >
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
            </AuthGate>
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

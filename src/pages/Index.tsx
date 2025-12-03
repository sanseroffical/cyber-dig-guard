import { Header } from "@/components/Header";
import { FileScanner } from "@/components/FileScanner";
import { SecurityStats, RecentActivity } from "@/components/SecurityStats";
import { ThreatMap } from "@/components/ThreatMap";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <section className="text-center space-y-4 py-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            <span className="text-primary">Advanced</span> Threat Detection
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Military-grade file scanning powered by AI. Protect your system from malware, 
            ransomware, and zero-day exploits in real-time.
          </p>
        </section>

        {/* Stats */}
        <SecurityStats />

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* File Scanner */}
          <section>
            <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
              <div className="w-4 h-4 bg-primary" />
              <h2 className="text-lg font-bold uppercase tracking-wider">File Scanner</h2>
            </div>
            <FileScanner />
          </section>

          {/* Threat Map */}
          <section>
            <div className="border-b-2 border-border pb-2 mb-6 flex items-center gap-2">
              <div className="w-4 h-4 bg-secondary" />
              <h2 className="text-lg font-bold uppercase tracking-wider">Live Monitoring</h2>
            </div>
            <ThreatMap />
          </section>
        </div>

        {/* Recent Activity */}
        <section>
          <RecentActivity />
        </section>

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

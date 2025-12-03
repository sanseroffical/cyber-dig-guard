import { Globe, Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface ThreatNode {
  id: number;
  x: number;
  y: number;
  type: "threat" | "blocked" | "scan";
}

export const ThreatMap = () => {
  const [nodes, setNodes] = useState<ThreatNode[]>([]);
  const [blockedCount, setBlockedCount] = useState(1247);

  useEffect(() => {
    // Generate initial nodes
    const initialNodes: ThreatNode[] = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      type: ["threat", "blocked", "scan"][Math.floor(Math.random() * 3)] as ThreatNode["type"],
    }));
    setNodes(initialNodes);

    // Animate nodes
    const interval = setInterval(() => {
      setNodes((prev) => {
        const newNodes = [...prev];
        const randomIndex = Math.floor(Math.random() * newNodes.length);
        newNodes[randomIndex] = {
          ...newNodes[randomIndex],
          x: Math.random() * 100,
          y: Math.random() * 100,
          type: ["threat", "blocked", "scan"][Math.floor(Math.random() * 3)] as ThreatNode["type"],
        };
        return newNodes;
      });
      
      if (Math.random() > 0.5) {
        setBlockedCount((prev) => prev + 1);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="border-2 border-border bg-card">
      <div className="border-b-2 border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" />
          <h3 className="font-bold uppercase tracking-wider">Global Threat Map</h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <Zap className="w-4 h-4 text-secondary" />
          <span className="text-secondary">{blockedCount.toLocaleString()}</span>
          <span className="text-muted-foreground">threats blocked today</span>
        </div>
      </div>
      
      <div className="relative h-48 bg-muted/30 overflow-hidden">
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-20">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`h-${i}`} className="absolute w-full h-px bg-primary/50" style={{ top: `${i * 10}%` }} />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`v-${i}`} className="absolute h-full w-px bg-primary/50" style={{ left: `${i * 10}%` }} />
          ))}
        </div>

        {/* Animated nodes */}
        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute transition-all duration-1000 ease-in-out"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <div className={`
              w-3 h-3 -translate-x-1/2 -translate-y-1/2
              ${node.type === "threat" ? "bg-destructive animate-ping" : ""}
              ${node.type === "blocked" ? "bg-secondary" : ""}
              ${node.type === "scan" ? "bg-primary" : ""}
            `} />
          </div>
        ))}

        {/* Center radar effect */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 border border-primary/30 animate-ping" style={{ animationDuration: "3s" }} />
          <div className="absolute w-24 h-24 border border-primary/20 animate-ping" style={{ animationDuration: "2s" }} />
          <div className="absolute w-16 h-16 border border-primary/10 animate-ping" style={{ animationDuration: "1.5s" }} />
        </div>
      </div>

      {/* Legend */}
      <div className="p-4 border-t-2 border-border flex gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-destructive" />
          <span className="text-muted-foreground">Active Threat</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-secondary" />
          <span className="text-muted-foreground">Blocked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-primary" />
          <span className="text-muted-foreground">Scanning</span>
        </div>
      </div>
    </div>
  );
};

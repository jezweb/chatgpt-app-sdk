import { useEffect, useState } from 'react';
import { ThemeProvider } from '@/client/components/ThemeProvider';

export default function App() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Test API health endpoint
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setHealth(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch health:', err);
        setLoading(false);
      });
  }, []);

  return (
    <ThemeProvider defaultTheme="system" storageKey="chatgpt-app-theme">
      <div className="min-h-screen bg-background text-foreground">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center space-y-8">
            {/* Header */}
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight">
                ChatGPT Portfolio App
              </h1>
              <p className="text-lg text-muted-foreground">
                MCP-powered portfolio with interactive widget rendering
              </p>
            </div>

            {/* Health Check Status */}
            <div className="rounded-lg border border-border bg-card p-6 space-y-4">
              <h2 className="text-xl font-semibold">System Status</h2>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : health ? (
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="font-medium">API Online</span>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Service: {health.service}</p>
                    <p>Version: {health.version}</p>
                    <p>Timestamp: {new Date(health.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <span className="font-medium">API Offline</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Failed to connect to server
                  </p>
                </div>
              )}
            </div>

            {/* Tech Stack */}
            <div className="rounded-lg border border-border bg-card p-6 space-y-4">
              <h2 className="text-xl font-semibold">Tech Stack</h2>
              <div className="flex flex-wrap gap-2 justify-center">
                {['React 19', 'Vite 7', 'Hono 4', 'Tailwind v4', 'Cloudflare Workers', 'D1', 'shadcn/ui'].map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* About This App */}
            <div className="rounded-lg border border-border bg-card p-6 space-y-4">
              <h2 className="text-xl font-semibold">About This App</h2>
              <div className="text-sm text-muted-foreground space-y-2 text-left">
                <p>
                  An MCP-powered portfolio showcasing ChatGPT integration capabilities.
                  Features an interactive React carousel widget that displays projects
                  directly within ChatGPT conversations.
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>MCP Server with JSON-RPC 2.0 protocol</li>
                  <li>Interactive portfolio widget rendering</li>
                  <li>Lead capture with D1 database</li>
                  <li>Edge-first architecture on Cloudflare Workers</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}

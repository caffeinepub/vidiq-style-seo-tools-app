import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import Header from '@/components/Header';
import SeoScoreAnalyzer from '@/components/SeoScoreAnalyzer';
import KeywordResearch from '@/components/KeywordResearch';
import CompetitorTracker from '@/components/CompetitorTracker';
import TrendingTopics from '@/components/TrendingTopics';
import BestTimeToPost from '@/components/BestTimeToPost';

type Tool = 'seo' | 'keywords' | 'competitors' | 'trending' | 'besttime';

function App() {
  const [activeTool, setActiveTool] = useState<Tool>('seo');

  const appId = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.hostname : 'tubeboost-seo'
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header activeTool={activeTool} onToolChange={setActiveTool} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 lg:px-8">
        {activeTool === 'seo' && <SeoScoreAnalyzer />}
        {activeTool === 'keywords' && <KeywordResearch />}
        {activeTool === 'competitors' && <CompetitorTracker />}
        {activeTool === 'trending' && <TrendingTopics />}
        {activeTool === 'besttime' && <BestTimeToPost />}
      </main>

      <footer className="border-t border-border bg-sidebar/80 py-5 px-4 text-center">
        <p className="text-sm text-muted-foreground flex items-center justify-center gap-1.5 flex-wrap">
          <span>© {new Date().getFullYear()} TubeBoost SEO. Built with</span>
          <Heart className="h-3.5 w-3.5 text-primary fill-primary" />
          <span>using</span>
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:text-accent/80 font-medium transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'oklch(0.22 0.012 260)',
            border: '1px solid oklch(0.28 0.012 260)',
            color: 'oklch(0.94 0.01 260)',
          },
        }}
      />
    </div>
  );
}

export default App;

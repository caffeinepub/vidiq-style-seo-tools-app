import React, { useState, useEffect } from 'react';
import { Plus, Loader2, TrendingUp, TrendingDown, Minus, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetTrendingTopics, useAddTrendingTopic } from '@/hooks/useQueries';
import { toast } from 'sonner';

const SEED_TOPICS: Array<{ topic: string; trendScore: number }> = [
  { topic: 'AI Tools for Creators', trendScore: 95 },
  { topic: 'YouTube Shorts Strategy', trendScore: 88 },
  { topic: 'Faceless YouTube Channels', trendScore: 82 },
  { topic: 'Podcast to YouTube', trendScore: 74 },
  { topic: 'YouTube Automation', trendScore: 71 },
  { topic: 'Long-form vs Short-form', trendScore: 65 },
  { topic: 'Thumbnail Design Tips', trendScore: 60 },
];

function getGrowthIndicator(score: number) {
  if (score >= 75) return { icon: TrendingUp, label: 'Rising', color: 'text-green-400' };
  if (score >= 45) return { icon: Minus, label: 'Stable', color: 'text-accent' };
  return { icon: TrendingDown, label: 'Declining', color: 'text-primary' };
}

function getScoreBarColor(score: number): string {
  if (score >= 75) return 'bg-green-400';
  if (score >= 45) return 'bg-accent';
  return 'bg-primary';
}

export default function TrendingTopics() {
  const [newTopic, setNewTopic] = useState('');
  const [seedsAdded, setSeedsAdded] = useState(false);

  const { data: backendTopics, isLoading } = useGetTrendingTopics();
  const { mutate: addTopic, isPending: isAdding } = useAddTrendingTopic();

  // Seed initial topics if backend is empty
  useEffect(() => {
    if (!backendTopics || backendTopics.length > 0 || seedsAdded) return;
    setSeedsAdded(true);
    SEED_TOPICS.forEach(({ topic, trendScore }) => {
      addTopic({ topic, trendScore: BigInt(trendScore) });
    });
  }, [backendTopics, seedsAdded, addTopic]);

  const handleAdd = () => {
    if (!newTopic.trim()) return;
    const score = Math.floor(Math.random() * 60) + 40;
    addTopic(
      { topic: newTopic.trim(), trendScore: BigInt(score) },
      {
        onSuccess: () => {
          setNewTopic('');
          toast.success(`"${newTopic}" added to trending topics!`);
        },
        onError: (err) => {
          const msg = err instanceof Error ? err.message : '';
          if (msg.includes('already exists')) {
            toast.error('This topic already exists.');
          } else {
            toast.error('Failed to add topic. Please try again.');
          }
        },
      }
    );
  };

  const displayTopics = backendTopics && backendTopics.length > 0
    ? [...backendTopics].sort((a, b) => Number(b[1]) - Number(a[1]))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Trending Topics</h2>
        <p className="text-muted-foreground mt-1">Discover what's hot in the YouTube creator space right now.</p>
      </div>

      {/* Add Topic */}
      <div className="bg-card rounded-xl border border-border p-6 card-glow">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Flame className="h-4 w-4 text-primary" />
          Add Custom Topic
        </h3>
        <div className="flex gap-3">
          <Input
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="e.g. YouTube Automation 2025"
            className="bg-surface-3 border-border focus:border-primary/50"
          />
          <Button
            onClick={handleAdd}
            disabled={isAdding || !newTopic.trim()}
            className="bg-primary hover:bg-brand-red-light text-primary-foreground font-semibold px-6 flex-shrink-0"
          >
            {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Topics Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl bg-surface-3" />
          ))}
        </div>
      ) : displayTopics.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayTopics.map(([topic, score], idx) => {
            const numScore = Number(score);
            const growth = getGrowthIndicator(numScore);
            const GrowthIcon = growth.icon;
            const isTop = idx < 3;

            return (
              <div
                key={topic}
                className={`bg-card rounded-xl border p-5 card-glow transition-colors hover:border-primary/30 ${
                  isTop ? 'border-primary/20' : 'border-border'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {isTop && <Flame className="h-4 w-4 text-primary flex-shrink-0" />}
                    <p className="font-semibold text-foreground text-sm leading-tight">{topic}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs flex-shrink-0 flex items-center gap-1 ${growth.color} border-current bg-current/10`}
                  >
                    <GrowthIcon className="h-3 w-3" />
                    {growth.label}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Trend Score</span>
                    <span className={`text-sm font-bold ${growth.color}`}>{numScore}</span>
                  </div>
                  <div className="h-2 bg-surface-4 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getScoreBarColor(numScore)}`}
                      style={{ width: `${numScore}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border p-12 flex flex-col items-center justify-center text-center">
          <div className="text-5xl mb-4">🔥</div>
          <h3 className="text-lg font-semibold text-foreground mb-2">Loading Trends...</h3>
          <p className="text-muted-foreground text-sm">Seeding trending topics for you.</p>
        </div>
      )}
    </div>
  );
}

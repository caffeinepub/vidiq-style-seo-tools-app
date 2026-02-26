import React, { useState } from 'react';
import { Search, Loader2, Bookmark, BookmarkCheck, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetAllKeywords, useSaveKeyword } from '@/hooks/useQueries';
import { toast } from 'sonner';

interface SuggestedKeyword {
  term: string;
  searchVolume: number;
  competition: 'Low' | 'Medium' | 'High';
  competitionScore: number;
}

const KEYWORD_EXPANSIONS: Record<string, string[]> = {
  default: ['tutorial', 'tips', 'how to', 'guide', 'best', 'top 10', 'review', 'for beginners', '2025', 'strategy'],
  youtube: ['youtube seo', 'youtube algorithm', 'youtube growth', 'youtube monetization', 'youtube shorts', 'youtube analytics'],
  video: ['video editing', 'video marketing', 'video production', 'video seo', 'video script'],
  seo: ['seo tips', 'seo strategy', 'on-page seo', 'seo tools', 'seo audit', 'local seo', 'technical seo'],
};

function generateSuggestions(seed: string): SuggestedKeyword[] {
  const lower = seed.toLowerCase();
  const expansions = KEYWORD_EXPANSIONS[lower] || KEYWORD_EXPANSIONS.default;
  const suggestions: SuggestedKeyword[] = [];

  // Seed itself
  suggestions.push({
    term: seed,
    searchVolume: Math.floor(Math.random() * 80000) + 20000,
    competition: 'High',
    competitionScore: Math.floor(Math.random() * 30) + 70,
  });

  // Expansions
  expansions.slice(0, 7).forEach((suffix) => {
    const vol = Math.floor(Math.random() * 50000) + 1000;
    const compScore = Math.floor(Math.random() * 100);
    const competition: 'Low' | 'Medium' | 'High' =
      compScore < 33 ? 'Low' : compScore < 66 ? 'Medium' : 'High';
    suggestions.push({
      term: `${seed} ${suffix}`,
      searchVolume: vol,
      competition,
      competitionScore: compScore,
    });
  });

  // Related variations
  const variations = [`best ${seed}`, `${seed} for beginners`, `${seed} 2025`, `${seed} tips`];
  variations.slice(0, 4).forEach((term) => {
    const vol = Math.floor(Math.random() * 30000) + 500;
    const compScore = Math.floor(Math.random() * 100);
    const competition: 'Low' | 'Medium' | 'High' =
      compScore < 33 ? 'Low' : compScore < 66 ? 'Medium' : 'High';
    suggestions.push({
      term,
      searchVolume: vol,
      competition,
      competitionScore: compScore,
    });
  });

  return suggestions.sort((a, b) => b.searchVolume - a.searchVolume);
}

function competitionColor(level: 'Low' | 'Medium' | 'High') {
  if (level === 'Low') return 'text-green-400 border-green-400/30 bg-green-400/10';
  if (level === 'Medium') return 'text-accent border-accent/30 bg-accent/10';
  return 'text-primary border-primary/30 bg-primary/10';
}

function formatVolume(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

export default function KeywordResearch() {
  const [seedKeyword, setSeedKeyword] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestedKeyword[]>([]);
  const [savedTerms, setSavedTerms] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: savedKeywords, isLoading: loadingSaved } = useGetAllKeywords();
  const { mutate: saveKeyword, isPending: isSaving } = useSaveKeyword();

  const handleSearch = () => {
    if (!seedKeyword.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setSuggestions(generateSuggestions(seedKeyword.trim()));
      setIsGenerating(false);
    }, 600);
  };

  const handleSave = (kw: SuggestedKeyword) => {
    saveKeyword(
      {
        term: kw.term,
        searchVolume: BigInt(kw.searchVolume),
        competitionScore: BigInt(kw.competitionScore),
      },
      {
        onSuccess: () => {
          setSavedTerms((prev) => new Set([...prev, kw.term]));
          toast.success(`"${kw.term}" saved to your keywords!`);
        },
        onError: () => {
          toast.error('Failed to save keyword. Please try again.');
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Keyword Research</h2>
        <p className="text-muted-foreground mt-1">Discover high-value keywords and save them for your content strategy.</p>
      </div>

      {/* Search Bar */}
      <div className="bg-card rounded-xl border border-border p-6 card-glow">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={seedKeyword}
              onChange={(e) => setSeedKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Enter a seed keyword (e.g. youtube seo)"
              className="bg-surface-3 border-border focus:border-primary/50 pl-9"
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={isGenerating || !seedKeyword.trim()}
            className="bg-primary hover:bg-brand-red-light text-primary-foreground font-semibold px-6"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Research'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Suggestions */}
        <div className="xl:col-span-2 space-y-3">
          {isGenerating ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl bg-surface-3" />
            ))
          ) : suggestions.length > 0 ? (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">
                  {suggestions.length} Keyword Suggestions
                </h3>
                <span className="text-xs text-muted-foreground">Sorted by search volume</span>
              </div>
              {suggestions.map((kw) => {
                const alreadySaved = savedTerms.has(kw.term) || (savedKeywords?.some((k) => k.term === kw.term) ?? false);
                return (
                  <div
                    key={kw.term}
                    className="bg-card rounded-xl border border-border p-4 flex items-center justify-between gap-4 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{kw.term}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {formatVolume(kw.searchVolume)}/mo
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-xs font-medium ${competitionColor(kw.competition)}`}
                        >
                          {kw.competition}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => !alreadySaved && handleSave(kw)}
                      disabled={alreadySaved || isSaving}
                      className={alreadySaved ? 'text-accent' : 'text-muted-foreground hover:text-accent'}
                    >
                      {alreadySaved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="bg-card rounded-xl border border-border p-12 flex flex-col items-center justify-center text-center">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Start Your Research</h3>
              <p className="text-muted-foreground text-sm">Enter a seed keyword above to generate related keyword suggestions.</p>
            </div>
          )}
        </div>

        {/* Saved Keywords */}
        <div className="bg-card rounded-xl border border-border p-5 card-glow h-fit">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <BookmarkCheck className="h-4 w-4 text-accent" />
            Saved Keywords
            {savedKeywords && (
              <Badge variant="secondary" className="ml-auto text-xs">
                {savedKeywords.length}
              </Badge>
            )}
          </h3>
          {loadingSaved ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg bg-surface-3" />
              ))}
            </div>
          ) : savedKeywords && savedKeywords.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {savedKeywords.map((kw) => {
                const compScore = Number(kw.competitionScore);
                const competition: 'Low' | 'Medium' | 'High' =
                  compScore < 33 ? 'Low' : compScore < 66 ? 'Medium' : 'High';
                return (
                  <div key={kw.term} className="bg-surface-3 rounded-lg p-3 border border-border">
                    <p className="text-sm font-medium text-foreground truncate">{kw.term}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">
                        {formatVolume(Number(kw.searchVolume))}/mo
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${competitionColor(competition)}`}
                      >
                        {competition}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Bookmark className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No saved keywords yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Save keywords from suggestions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

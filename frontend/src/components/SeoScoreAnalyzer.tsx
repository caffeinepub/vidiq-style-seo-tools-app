import React, { useState } from 'react';
import { Loader2, Target, FileText, Tag, Search, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useCalculateSeoScore } from '@/hooks/useQueries';

interface ScoreBreakdown {
  title: number;
  description: number;
  tags: number;
  keyword: number;
}

function computeLocalBreakdown(
  title: string,
  description: string,
  tags: string[],
  focusKeyword: string
): ScoreBreakdown {
  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const tagCount = tags.filter((t) => t.trim()).length;
  const hasKeyword = focusKeyword.trim().length > 0 && description.toLowerCase().includes(focusKeyword.toLowerCase());

  const titleScore = Math.min(100, titleLen >= 50 ? 100 : titleLen >= 30 ? 70 : titleLen >= 10 ? 40 : 10);
  const descScore = Math.min(100, descLen >= 300 ? 100 : descLen >= 150 ? 70 : descLen >= 50 ? 40 : 10);
  const tagsScore = Math.min(100, tagCount >= 10 ? 100 : tagCount >= 6 ? 70 : tagCount >= 3 ? 40 : tagCount > 0 ? 20 : 0);
  const keywordScore = hasKeyword ? 100 : 0;

  return { title: titleScore, description: descScore, tags: tagsScore, keyword: keywordScore };
}

function getTips(title: string, description: string, tags: string[], focusKeyword: string): string[] {
  const tips: string[] = [];
  if (title.trim().length < 30) tips.push('Make your title at least 30 characters for better SEO visibility.');
  if (title.trim().length > 70) tips.push('Your title is too long — keep it under 70 characters to avoid truncation.');
  if (description.trim().length < 150) tips.push('Lengthen your description to at least 150 characters for better ranking.');
  if (description.trim().length < 300) tips.push('Aim for 300+ characters in your description to maximize keyword coverage.');
  const tagCount = tags.filter((t) => t.trim()).length;
  if (tagCount < 5) tips.push('Add more tags — aim for at least 5–10 relevant tags.');
  if (tagCount > 15) tips.push('Too many tags can dilute relevance. Keep it under 15.');
  if (focusKeyword.trim() && !description.toLowerCase().includes(focusKeyword.toLowerCase())) {
    tips.push(`Include your focus keyword "${focusKeyword}" in the description.`);
  }
  if (!focusKeyword.trim()) tips.push('Set a focus keyword to optimize your content around a specific search term.');
  if (tips.length === 0) tips.push('Great job! Your video metadata is well-optimized.');
  return tips;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 50) return 'text-accent';
  return 'text-primary';
}

function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Needs Work';
}

export default function SeoScoreAnalyzer() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [result, setResult] = useState<{ score: number; breakdown: ScoreBreakdown } | null>(null);

  const { mutate: calculateScore, isPending } = useCalculateSeoScore();

  const handleAnalyze = () => {
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    const breakdown = computeLocalBreakdown(title, description, tags, focusKeyword);

    calculateScore(
      { title, description, tags, focusKeyword },
      {
        onSuccess: (backendScore) => {
          const score = Number(backendScore);
          setResult({ score, breakdown });
        },
        onError: () => {
          // Fallback to local computation
          const localScore = Math.round(
            (breakdown.title * 0.25 + breakdown.description * 0.3 + breakdown.tags * 0.25 + breakdown.keyword * 0.2)
          );
          setResult({ score: Math.min(100, localScore), breakdown });
        },
      }
    );
  };

  const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
  const tips = result ? getTips(title, description, tags, focusKeyword) : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Video SEO Analyzer</h2>
        <p className="text-muted-foreground mt-1">Analyze your video metadata and get an SEO score with actionable tips.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="bg-card rounded-xl border border-border p-6 card-glow space-y-5">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            Video Metadata
          </h3>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm text-muted-foreground">Video Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How to Grow on YouTube in 2025"
              className="bg-surface-3 border-border focus:border-primary/50"
            />
            <p className="text-xs text-muted-foreground">{title.length}/70 characters</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="focusKeyword" className="text-sm text-muted-foreground">Focus Keyword</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="focusKeyword"
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                placeholder="e.g. YouTube growth tips"
                className="bg-surface-3 border-border focus:border-primary/50 pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm text-muted-foreground">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter your video description..."
              rows={5}
              className="bg-surface-3 border-border focus:border-primary/50 resize-none"
            />
            <p className="text-xs text-muted-foreground">{description.length} characters</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags" className="text-sm text-muted-foreground">Tags (comma-separated)</Label>
            <Input
              id="tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="youtube, seo, growth, tutorial"
              className="bg-surface-3 border-border focus:border-primary/50"
            />
            <p className="text-xs text-muted-foreground">{tags.length} tags</p>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={isPending || !title.trim()}
            className="w-full bg-primary hover:bg-brand-red-light text-primary-foreground font-semibold"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Target className="h-4 w-4 mr-2" />
                Analyze SEO Score
              </>
            )}
          </Button>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {result ? (
            <>
              {/* Score Card */}
              <div className="bg-card rounded-xl border border-border p-6 card-glow text-center">
                <p className="text-sm text-muted-foreground mb-2 font-medium uppercase tracking-wider">SEO Score</p>
                <div className={`text-7xl font-extrabold mb-2 ${getScoreColor(result.score)}`}>
                  {result.score}
                </div>
                <Badge
                  variant="outline"
                  className={`text-sm font-semibold border-current ${getScoreColor(result.score)}`}
                >
                  {getScoreLabel(result.score)}
                </Badge>
                <div className="mt-4">
                  <Progress value={result.score} className="h-3 rounded-full" />
                </div>
              </div>

              {/* Breakdown */}
              <div className="bg-card rounded-xl border border-border p-6 card-glow space-y-4">
                <h3 className="font-semibold text-foreground">Score Breakdown</h3>
                {[
                  { label: 'Title Optimization', value: result.breakdown.title, icon: '📝' },
                  { label: 'Description Quality', value: result.breakdown.description, icon: '📄' },
                  { label: 'Tag Coverage', value: result.breakdown.tags, icon: '🏷️' },
                  { label: 'Keyword Usage', value: result.breakdown.keyword, icon: '🔑' },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <span>{item.icon}</span>
                        {item.label}
                      </span>
                      <span className={`font-semibold ${getScoreColor(item.value)}`}>{item.value}%</span>
                    </div>
                    <Progress value={item.value} className="h-2 rounded-full" />
                  </div>
                ))}
              </div>

              {/* Tips */}
              <div className="bg-card rounded-xl border border-border p-6 card-glow space-y-3">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-accent" />
                  Actionable Tips
                </h3>
                {tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    {tip.startsWith('Great') ? (
                      <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    )}
                    <span className="text-muted-foreground">{tip}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-card rounded-xl border border-border p-12 card-glow flex flex-col items-center justify-center text-center h-full min-h-[400px]">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                Fill in your video metadata on the left and click "Analyze SEO Score" to get your results.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

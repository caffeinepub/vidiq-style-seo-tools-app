import React, { useState } from 'react';
import { Plus, Trash2, ExternalLink, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetAllCompetitorChannels, useAddCompetitorChannel, useRemoveCompetitorChannel } from '@/hooks/useQueries';
import { toast } from 'sonner';

function getChannelInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  'bg-primary/20 text-primary',
  'bg-accent/20 text-accent',
  'bg-blue-500/20 text-blue-400',
  'bg-purple-500/20 text-purple-400',
  'bg-green-500/20 text-green-400',
];

export default function CompetitorTracker() {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [deletingName, setDeletingName] = useState<string | null>(null);

  const { data: competitors, isLoading } = useGetAllCompetitorChannels();
  const { mutate: addChannel, isPending: isAdding } = useAddCompetitorChannel();
  const { mutate: removeChannel } = useRemoveCompetitorChannel();

  const handleAdd = () => {
    if (!name.trim() || !url.trim()) return;
    const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
    addChannel(
      { name: name.trim(), url: formattedUrl },
      {
        onSuccess: () => {
          setName('');
          setUrl('');
          toast.success(`"${name}" added to competitors!`);
        },
        onError: () => {
          toast.error('Failed to add competitor. Please try again.');
        },
      }
    );
  };

  const handleDelete = (channelName: string) => {
    setDeletingName(channelName);
    removeChannel(channelName, {
      onSuccess: () => {
        setDeletingName(null);
        toast.success(`"${channelName}" removed from competitors.`);
      },
      onError: () => {
        setDeletingName(null);
        toast.error('Failed to remove competitor.');
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Competitor Tracker</h2>
        <p className="text-muted-foreground mt-1">Track your competitors' channels and monitor their growth.</p>
      </div>

      {/* Add Form */}
      <div className="bg-card rounded-xl border border-border p-6 card-glow">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" />
          Add Competitor Channel
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="channelName" className="text-sm text-muted-foreground">Channel Name</Label>
            <Input
              id="channelName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. MrBeast"
              className="bg-surface-3 border-border focus:border-primary/50"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="channelUrl" className="text-sm text-muted-foreground">Channel URL</Label>
            <Input
              id="channelUrl"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="e.g. youtube.com/@MrBeast"
              className="bg-surface-3 border-border focus:border-primary/50"
            />
          </div>
        </div>
        <Button
          onClick={handleAdd}
          disabled={isAdding || !name.trim() || !url.trim()}
          className="mt-4 bg-primary hover:bg-brand-red-light text-primary-foreground font-semibold"
        >
          {isAdding ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Add Competitor
            </>
          )}
        </Button>
      </div>

      {/* Competitors List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Users className="h-4 w-4 text-accent" />
            Tracked Channels
          </h3>
          {competitors && (
            <span className="text-sm text-muted-foreground">{competitors.length} channels</span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl bg-surface-3" />
            ))}
          </div>
        ) : competitors && competitors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {competitors.map((channel, idx) => (
              <div
                key={channel.name}
                className="bg-card rounded-xl border border-border p-5 card-glow hover:border-primary/30 transition-colors group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        AVATAR_COLORS[idx % AVATAR_COLORS.length]
                      }`}
                    >
                      {getChannelInitials(channel.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{channel.name}</p>
                      <a
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-muted-foreground hover:text-accent flex items-center gap-1 mt-0.5 truncate"
                      >
                        <ExternalLink className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{channel.url.replace(/^https?:\/\//, '')}</span>
                      </a>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(channel.name)}
                    disabled={deletingName === channel.name}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                  >
                    {deletingName === channel.name ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border p-12 flex flex-col items-center justify-center text-center">
            <div className="text-5xl mb-4">⚔️</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No Competitors Yet</h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Add competitor channels above to start tracking them and stay ahead of the competition.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

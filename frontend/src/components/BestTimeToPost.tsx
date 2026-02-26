import React from 'react';
import { Clock } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

// Simulated activity data: higher = better time to post
// Based on general YouTube audience activity patterns
function generateHeatmapData(): number[][] {
  const data: number[][] = [];
  for (let day = 0; day < 7; day++) {
    const row: number[] = [];
    for (let hour = 0; hour < 24; hour++) {
      let base = 0;
      // Weekday patterns
      if (day < 5) {
        if (hour >= 12 && hour <= 14) base = 60 + Math.random() * 20; // Lunch
        else if (hour >= 17 && hour <= 21) base = 75 + Math.random() * 25; // Evening peak
        else if (hour >= 8 && hour <= 11) base = 40 + Math.random() * 20; // Morning
        else if (hour >= 22 || hour <= 6) base = 10 + Math.random() * 15; // Night/early
        else base = 25 + Math.random() * 20;
      } else {
        // Weekend patterns
        if (hour >= 10 && hour <= 22) base = 65 + Math.random() * 30; // All day
        else if (hour >= 8 && hour <= 9) base = 45 + Math.random() * 20;
        else base = 15 + Math.random() * 20;
      }
      row.push(Math.min(100, Math.round(base)));
    }
    data.push(row);
  }
  return data;
}

const HEATMAP_DATA = generateHeatmapData();

function getCellStyle(value: number): string {
  if (value >= 85) return 'bg-green-400 opacity-90';
  if (value >= 70) return 'bg-green-500 opacity-75';
  if (value >= 55) return 'bg-accent opacity-70';
  if (value >= 40) return 'bg-accent opacity-50';
  if (value >= 25) return 'bg-surface-4 opacity-80';
  return 'bg-surface-3 opacity-60';
}

function formatHour(h: number): string {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  if (h < 12) return `${h}a`;
  return `${h - 12}p`;
}

const LEGEND_ITEMS = [
  { label: 'Peak', color: 'bg-green-400' },
  { label: 'High', color: 'bg-green-500 opacity-75' },
  { label: 'Medium', color: 'bg-accent opacity-70' },
  { label: 'Low', color: 'bg-accent opacity-50' },
  { label: 'Minimal', color: 'bg-surface-4' },
];

export default function BestTimeToPost() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Best Time to Post</h2>
        <p className="text-muted-foreground mt-1">
          Optimal upload windows based on YouTube audience activity patterns.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { day: 'Saturday', time: '2–4 PM', score: '95', emoji: '🏆' },
          { day: 'Sunday', time: '3–5 PM', score: '92', emoji: '🥈' },
          { day: 'Friday', time: '6–8 PM', score: '88', emoji: '🥉' },
          { day: 'Thursday', time: '7–9 PM', score: '84', emoji: '⭐' },
        ].map((item) => (
          <div key={item.day} className="bg-card rounded-xl border border-border p-4 card-glow text-center">
            <div className="text-2xl mb-1">{item.emoji}</div>
            <p className="font-bold text-foreground text-sm">{item.day}</p>
            <p className="text-xs text-muted-foreground">{item.time}</p>
            <p className="text-accent font-bold text-lg mt-1">{item.score}</p>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="bg-card rounded-xl border border-border p-6 card-glow overflow-x-auto">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-accent" />
          Weekly Activity Heatmap
        </h3>

        <div className="min-w-[600px]">
          {/* Hour labels */}
          <div className="flex mb-1 ml-10">
            {HOURS.filter((h) => h % 3 === 0).map((h) => (
              <div
                key={h}
                className="text-xs text-muted-foreground text-center"
                style={{ width: `${(3 / 24) * 100}%` }}
              >
                {formatHour(h)}
              </div>
            ))}
          </div>

          {/* Grid */}
          {DAYS.map((day, dayIdx) => (
            <div key={day} className="flex items-center mb-1 gap-1">
              <div className="w-9 text-xs text-muted-foreground text-right pr-2 flex-shrink-0">{day}</div>
              <div className="flex flex-1 gap-0.5">
                {HOURS.map((hour) => {
                  const value = HEATMAP_DATA[dayIdx][hour];
                  return (
                    <div
                      key={hour}
                      title={`${day} ${formatHour(hour)}: ${value}% activity`}
                      className={`flex-1 h-6 rounded-sm cursor-default transition-opacity hover:opacity-100 ${getCellStyle(value)}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 flex-wrap">
          <span className="text-xs text-muted-foreground">Activity:</span>
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <div className={`h-3 w-5 rounded-sm ${item.color}`} />
              <span className="text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-card rounded-xl border border-border p-6 card-glow">
        <h3 className="font-semibold text-foreground mb-4">📋 Posting Strategy Tips</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { tip: 'Post 2–3 hours before peak activity to allow indexing time.', icon: '⏱️' },
            { tip: 'Weekends see 30% higher engagement for entertainment content.', icon: '📈' },
            { tip: 'Thursday & Friday evenings are ideal for tutorial content.', icon: '🎓' },
            { tip: 'Avoid posting between 2–6 AM in your target audience timezone.', icon: '🌙' },
            { tip: 'Consistency matters more than perfect timing — stick to a schedule.', icon: '📅' },
            { tip: 'Shorts perform best during commute hours (7–9 AM, 5–7 PM).', icon: '📱' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 text-sm">
              <span className="text-base flex-shrink-0">{item.icon}</span>
              <span className="text-muted-foreground">{item.tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

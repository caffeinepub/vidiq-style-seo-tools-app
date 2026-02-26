import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Tool = 'seo' | 'keywords' | 'competitors' | 'trending' | 'besttime';

interface HeaderProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
}

const navItems: { id: Tool; label: string; emoji: string }[] = [
  { id: 'seo', label: 'SEO Analyzer', emoji: '🎯' },
  { id: 'keywords', label: 'Keywords', emoji: '🔍' },
  { id: 'competitors', label: 'Competitors', emoji: '⚔️' },
  { id: 'trending', label: 'Trending', emoji: '🔥' },
  { id: 'besttime', label: 'Best Time', emoji: '⏰' },
];

export default function Header({ activeTool, onToolChange }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-sidebar/95 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-3 lg:px-6">
        {/* Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <img
            src="/assets/generated/tuboost-logo.dim_256x256.png"
            alt="TubeBoost SEO"
            className="h-9 w-9 rounded-lg object-cover"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-gradient-red-gold font-extrabold text-lg tracking-tight">
              TubeBoost
            </span>
            <span className="text-muted-foreground text-[10px] font-medium tracking-widest uppercase">
              SEO Tools
            </span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onToolChange(item.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150 ${
                activeTool === item.id
                  ? 'bg-primary/20 text-primary border border-primary/30 glow-red'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              <span>{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-border bg-sidebar px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onToolChange(item.id);
                setMobileOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all duration-150 text-left ${
                activeTool === item.id
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              <span className="text-base">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}

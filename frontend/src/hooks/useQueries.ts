import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Keyword, CompetitorChannel } from '../backend';

// ─── Keywords ────────────────────────────────────────────────────────────────

export function useGetAllKeywords() {
  const { actor, isFetching } = useActor();
  return useQuery<Keyword[]>({
    queryKey: ['keywords'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllKeywords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveKeyword() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      term,
      searchVolume,
      competitionScore,
    }: {
      term: string;
      searchVolume: bigint;
      competitionScore: bigint;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveKeyword(term, searchVolume, competitionScore);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keywords'] });
    },
  });
}

// ─── Competitor Channels ──────────────────────────────────────────────────────

export function useGetAllCompetitorChannels() {
  const { actor, isFetching } = useActor();
  return useQuery<CompetitorChannel[]>({
    queryKey: ['competitors'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCompetitorChannels();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCompetitorChannel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, url }: { name: string; url: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addCompetitorChannel(name, url);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitors'] });
    },
  });
}

export function useRemoveCompetitorChannel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.removeCompetitorChannel(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitors'] });
    },
  });
}

// ─── Trending Topics ──────────────────────────────────────────────────────────

export function useGetTrendingTopics() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[string, bigint]>>({
    queryKey: ['trendingTopics'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTrendingTopics();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTrendingTopic() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ topic, trendScore }: { topic: string; trendScore: bigint }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addTrendingTopic(topic, trendScore);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trendingTopics'] });
    },
  });
}

// ─── SEO Score ────────────────────────────────────────────────────────────────

export function useCalculateSeoScore() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      tags,
      focusKeyword,
    }: {
      title: string;
      description: string;
      tags: string[];
      focusKeyword: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.calculateSeoScore(title, description, tags, focusKeyword);
    },
  });
}

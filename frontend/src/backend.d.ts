import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CompetitorChannel {
    url: string;
    name: string;
}
export interface Keyword {
    term: string;
    competitionScore: bigint;
    searchVolume: bigint;
}
export type Time = bigint;
export interface backendInterface {
    addCompetitorChannel(name: string, url: string): Promise<void>;
    addTrendingTopic(topic: string, trendScore: bigint): Promise<void>;
    calculateSeoScore(title: string, description: string, tags: Array<string>, focusKeyword: string): Promise<bigint>;
    getAllCompetitorChannels(): Promise<Array<CompetitorChannel>>;
    getAllKeywords(): Promise<Array<Keyword>>;
    getTimestamp(): Promise<Time>;
    getTrendingTopics(): Promise<Array<[string, bigint]>>;
    removeCompetitorChannel(name: string): Promise<void>;
    saveKeyword(term: string, searchVolume: bigint, competitionScore: bigint): Promise<void>;
}

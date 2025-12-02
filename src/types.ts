export interface Channel {
  id: number;
  name: string;
  transcript: string;
  isRecording: boolean;
  audioBlob?: Blob;
}

export interface DebateConfig {
  numberOfRounds: number;
  channels: Channel[];
  debateTopic: string;
}

export interface RoundData {
  roundNumber: number;
  channelTranscripts: Map<number, string>;
}

export interface DebateResult {
  winner: string;
  scores: { [channelName: string]: number };
  analysis: string;
}

export type AppState = 'setup' | 'debating' | 'results';


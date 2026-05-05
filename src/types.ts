/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum MatchStatus {
  PENDING = 'pending',
  LIVE = 'live',
  FINISHED = 'finished',
}

export enum GameMode {
  MATA_MATA = 'Mata-Mata',
  DUPLA = 'Dupla',
  SOBREVIVENCIA = 'Sobrevivência',
  GUERREIRO = 'Guerreiro',
  CAMPEONATO_MZ = 'Campeonato Moçambique'
}

export const ROUND_NAMES: Record<number, string> = {
  4: 'Oitavas',
  3: 'Quartas',
  2: 'Semifinal',
  1: 'Final'
};

export enum TournamentStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  FINISHED = 'finished',
}

export interface FriendRequest {
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'rejected';
  timestamp: number;
}

export interface UserProfile {
  id: string;
  name: string;
  bio?: string;
  avatar?: string;
  gameType?: 'bola-8' | 'bola-9' | 'snooker' | 'personalizado';
  playStyle?: 'agressivo' | 'tecnico' | 'equilibrado' | 'defensivo';
  preferredCue?: string;
  favoriteColor?: string;
  isHost: boolean; // Mesa de bilhar + Banca
  tableCount?: number;
  location?: string;
  wins: number;
  losses: number;
  friends: string[];
  friendRequests?: FriendRequest[];
  isOffline?: boolean;
}

export interface Player {
  id: string;
  name: string;
  avatar?: string;
  wins: number;
  losses: number;
}

export interface TournamentRequest {
  userId: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Match {
  id: string;
  tournamentId: string;
  player1Id: string;
  player2Id: string;
  score1: number;
  score2: number;
  status: MatchStatus;
  winnerId?: string;
  round: number;
  position: number;
  updatedAt: number;
  isFriendly?: boolean;
}

export interface Tournament {
  id: string;
  name: string;
  hostId: string;
  location: string;
  time: string;
  description: string;
  createdAt: number;
  status: TournamentStatus;
  gameMode: GameMode;
  participantIds: string[];
  requests: TournamentRequest[];
  matches: Match[];
  winnerId?: string;
}

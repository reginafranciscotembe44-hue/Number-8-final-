/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Tournament, UserProfile, Match } from './types';

const API_BASE = '/api';

export const apiService = {
  async getData() {
    const res = await fetch(`${API_BASE}/data`);
    return res.json();
  },

  async saveUser(user: UserProfile) {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    return res.json();
  },

  async saveTournament(tournament: Tournament) {
    const res = await fetch(`${API_BASE}/tournaments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournament)
    });
    return res.json();
  },

  async requestJoin(tournamentId: string, userId: string) {
    const res = await fetch(`${API_BASE}/tournaments/${tournamentId}/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    return res.json();
  }
};

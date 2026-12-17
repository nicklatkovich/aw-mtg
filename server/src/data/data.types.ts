import { DeckType, Format } from '@dtos';
import { ARCHETYPES } from './deck-archetypes';

export type DeckArchetype = keyof typeof ARCHETYPES;

export type DeckDesc = { archetype?: DeckArchetype; colors?: string; type?: DeckType; name?: string };
export type Deck = DeckArchetype | DeckDesc;

// null;win:2 - bye without 3 points (to prevent mocked bye to be counted as a drop,
// eg in case of 5 players each-vs-each)
export type Match = (
  | { players: [string, string]; winner: 0 | 1 | 2; pod?: null }
  | { players: [string, null]; winner: 1 | 2; pod?: null }
  | { pod: number; players: string[]; winner: number }
) & {
  record?: string;
  teamWinner?: number; // for team events, which team won the match
  notFinished?: boolean;
};

export type Standing = {
  rank: number;
  player: string | { display_name: string; id?: string }; // string is guid or melee username
  points: number;
  mp?: number;
  mw?: number;
  deck?: Deck;
  decks_by_round?: Array<null | Deck | number>;
  match_record?: string;
  game_record?: string;
  ignoreResults?: boolean; // true if this result should be ignored for ladder
  leaguePoints?: number; // only for leagues
  omw?: number;
  tgw?: number;
  ogw?: number;
  format?: Format; // only for trios
};

export type Tournament = {
  hidden?: boolean;
  id: number | string; // number = melee tournament id
  name?: string;
  format: Format;
  date: string;
  standings: Standing[];
  rounds?: Match[][];
  leagueProps?: {
    disable_4_0_extra_point?: boolean;
  };
  decks?: Array<DeckDesc & { key: number; rank: number; mp?: number; mw?: number }>;
  hide_decks?: boolean;
};

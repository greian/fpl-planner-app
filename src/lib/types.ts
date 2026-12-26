// Mirrors the server's responses (fpl-planner-server). Keep in step with its README.

export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Meta {
  dataUpdatedAt: string | null;
  runId: number | null;
  currentEvent: number | null;
  nextEvent: { id: number; name: string; deadline_time: string } | null;
  projectionHorizon: number;
}

export interface Team { id: number; name: string; short_name: string }

export interface PlayerRow {
  id: number; name: string; team: string; team_id: number; position: Position;
  price: number; status: string; news: string; selected_by_percent: number; form: number; total_points: number;
  projections: { event: number; xp: number }[]; xp_total: number;
}

export interface Entry {
  entryId: number; teamName: string; overallRank: number | null; totalPoints: number;
  event: number; bank: number;
  players: { id: number; purchasePrice: number; sellingPrice: number; nowCost: number }[];
  chipsUsed: { name: string; event: number }[];
  notes: string[];
}

export interface PlanPlayer {
  id: number; name: string; team: string; position: Position; price: number; sellingPrice?: number;
  xp: number; opponents: string[]; status: string; news?: string;
}

export interface PlanGameweek {
  event: number; deadline: string;
  freeTransfersAvailable: number; hits: number; bankAfter: number;
  transfersOut: PlanPlayer[]; transfersIn: PlanPlayer[];
  captain: PlanPlayer; viceCaptain: PlanPlayer;
  startingXI: PlanPlayer[]; bench: PlanPlayer[];
  expectedPoints: number;
}

export interface Plan {
  runId: number; dataUpdatedAt: string; firstEvent: number; events: number[];
  entry: { entryId: number; teamName: string; overallRank: number | null; squadFromEvent: number; bank: number } | null;
  status: string; solveMs: number; totalExpectedPoints: number;
  gameweeks: PlanGameweek[]; notes: string[]; cached: boolean;
}

export interface PlanRequest {
  entryId: number;
  freeTransfers: number;
  horizon: number;
  decay: number;
  locked: number[];
  banned: number[];
  teamLimits: { teamId: number; max: number }[];
  maxHits?: number;
  rollGws: number[];
  playerMultipliers: Record<string, number>;
}

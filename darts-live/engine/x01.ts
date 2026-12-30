// Règles X01. Fonctions pures : ni interface, ni réseau, ni stockage.

export type Dart = {
  sector: number; // 1 à 20, 25 pour le Bull, 0 pour une manquée
  mult: 0 | 1 | 2 | 3; // 0 pour une manquée
};

export type Rules = {
  start: number;
  doubleIn: boolean;
  doubleOut: boolean;
};

export type Turn = { player: number; darts: Dart[] };

// Le match ne stocke que les impacts bruts ; tout le reste se recalcule.
export type Match = { rules: Rules; players: string[]; turns: Turn[] };

export type TurnResult = {
  status: 'ongoing' | 'bust' | 'win';
  points: number; // points réellement retirés (0 si bust)
  remaining: number;
  opened: boolean; // l'entrée (double in) est faite
};

export type PlayerState = {
  remaining: number;
  opened: boolean;
  darts: number;
  points: number;
  best: number;
  count180: number;
  busts: number;
};

export const MISS: Dart = { sector: 0, mult: 0 };

export function isValidDart({ sector, mult }: Dart): boolean {
  if (sector === 0) return mult === 0;
  if (sector === 25) return mult === 1 || mult === 2;
  return Number.isInteger(sector) && sector >= 1 && sector <= 20 && [1, 2, 3].includes(mult);
}

export function dartValue(dart: Dart): number {
  return dart.sector * dart.mult;
}

export function dartLabel({ sector, mult }: Dart): string {
  if (mult === 0) return 'Manquée';
  if (sector === 25) return mult === 2 ? 'Double Bull' : 'Bull';
  return ['', 'S', 'D', 'T'][mult] + sector;
}

export function playTurn(remaining: number, opened: boolean, darts: Dart[], rules: Rules): TurnResult {
  if (darts.length > 3) throw new Error('Trois fléchettes maximum par volée');
  if (!darts.every(isValidDart)) throw new Error('Impact invalide');

  let left = remaining;
  let isOpen = opened;

  for (const [i, dart] of darts.entries()) {
    if (!isOpen && dart.mult === 2) isOpen = true;
    if (!isOpen) continue;

    left -= dartValue(dart);
    const win = left === 0 && (!rules.doubleOut || dart.mult === 2);
    const bust = !win && (left <= 0 || (rules.doubleOut && left === 1));

    if ((win || bust) && i < darts.length - 1) throw new Error('Impact saisi après la fin de la volée');
    if (win) return { status: 'win', points: remaining, remaining: 0, opened: true };
    if (bust) return { status: 'bust', points: 0, remaining, opened };
  }
  return { status: 'ongoing', points: remaining - left, remaining: left, opened: isOpen };
}

export function createMatch(players: string[], rules: Rules): Match {
  if (players.length === 0) throw new Error('Il faut au moins un joueur');
  return { rules, players, turns: [] };
}

export function matchState(match: Match) {
  const players: PlayerState[] = match.players.map(() => ({
    remaining: match.rules.start,
    opened: !match.rules.doubleIn,
    darts: 0,
    points: 0,
    best: 0,
    count180: 0,
    busts: 0,
  }));
  const results: TurnResult[] = [];
  let winner: number | null = null;

  for (const { player, darts } of match.turns) {
    const p = players[player];
    const result = playTurn(p.remaining, p.opened, darts, match.rules);
    results.push(result);
    p.remaining = result.remaining;
    p.opened = result.opened;
    p.points += result.points;
    p.darts += result.status === 'bust' ? 3 : darts.length; // un bust consomme toute la volée
    p.best = Math.max(p.best, result.points);
    if (result.points === 180) p.count180++;
    if (result.status === 'bust') p.busts++;
    if (result.status === 'win') winner = player;
  }
  return { players, results, winner, active: match.turns.length % match.players.length };
}

// Une volée se valide avec trois impacts, ou plus tôt en cas de bust ou de sortie.
export function canSubmit(match: Match, darts: Dart[]): boolean {
  const { players, active, winner } = matchState(match);
  if (winner !== null || darts.length === 0) return false;
  const p = players[active];
  return darts.length === 3 || playTurn(p.remaining, p.opened, darts, match.rules).status !== 'ongoing';
}

export function submitTurn(match: Match, player: number, darts: Dart[]): Match {
  const { active, winner } = matchState(match);
  if (winner !== null) throw new Error('La manche est terminée');
  if (player !== active) throw new Error("Ce n'est pas le tour de ce joueur");
  if (!canSubmit(match, darts)) throw new Error('Volée incomplète');
  return { ...match, turns: [...match.turns, { player, darts }] };
}

export function undoTurn(match: Match): Match {
  return { ...match, turns: match.turns.slice(0, -1) };
}

export function average(p: PlayerState): number {
  return p.darts ? (p.points / p.darts) * 3 : 0;
}

/**
 * Objectifs du jour : trois petites missions renouvelées à minuit (heure locale), payées en diamants, et un bonus quand
 * les trois sont remplies. Elles donnent une raison de revenir, sans rien retirer à qui les ignore : un objectif rempli
 * mais pas encore récolté est payé tout seul au changement de jour.
 */
import { Rng } from './rng';
import { tl } from '../i18n';

export type GoalKind = 'orders' | 'brews' | 'glasses' | 'upgrades' | 'event';
export interface Goal {
  kind: GoalKind;
  target: number;
  /** Valeur du compteur quand l'objectif a été donné. */
  base: number;
  /** Déjà annoncé au joueur. */
  told?: boolean;
  claimed?: boolean;
}
export interface DailyGoals {
  /** Jour local des objectifs (0 : aucun encore). */
  day: number;
  list: Goal[];
  /** Bonus des trois objectifs déjà versé. */
  bonus: boolean;
}

export const GOAL_GEMS = 2;
export const GOAL_BONUS_GEMS = 4;

/** Ce qu'il faut savoir de la partie pour choisir des objectifs faisables. */
export interface GoalContext {
  day: number;
  breweryLevel: number;
  barLevel: number;
  slots: number;
  /** Il reste quelque chose à améliorer. */
  canUpgrade: boolean;
  /** Au moins un événement du bar est débloqué. */
  hasEvent: boolean;
  counter: (k: GoalKind) => number;
}

const BREWS = [6, 20, 50, 120, 250];
const GLASSES = [15, 60, 200, 500, 1200];

/** Tire les objectifs du jour : toujours des commandes, et deux autres missions différentes. */
export function drawGoals(c: GoalContext): Goal[] {
  const rng = new Rng((c.day * 2654435761) >>> 0);
  rng.next();
  const goal = (kind: GoalKind, target: number): Goal => ({ kind, target, base: c.counter(kind) });
  const pool = [goal('brews', BREWS[c.breweryLevel - 1] ?? 6), goal('glasses', GLASSES[c.barLevel - 1] ?? 15)];
  if (c.canUpgrade) pool.push(goal('upgrades', c.breweryLevel <= 2 ? 2 : 1));
  if (c.hasEvent) pool.push(goal('event', 1));
  while (pool.length > 2) pool.splice(Math.floor(rng.next() * pool.length), 1);
  return [goal('orders', Math.min(5, c.slots)), ...pool];
}

export function goalText(g: Goal): string {
  const n = g.target;
  switch (g.kind) {
    case 'orders': return tl('Livre {0} commandes', n);
    case 'brews': return tl('Termine {0} brassins', n);
    case 'glasses': return tl('Sers {0} verres au bar', n);
    case 'upgrades': return n > 1 ? tl('Achète {0} améliorations', n) : tl('Achète une amélioration');
    case 'event': return tl('Organise un événement au bar');
  }
}

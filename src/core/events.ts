import type { StyleId } from './brewing/model';
/** Événements émis par le jeu, consommés par l'interface (toasts, haptique). */
export type GameEvent =
  | { type: 'batchDone'; beerId: number | null; bottles: number; kegs: number }
  | { type: 'stage'; batchId: number; stage: number }
  | { type: 'sale'; amount: number }
  | { type: 'clientAvailable'; id: string }
  | { type: 'order'; client: string }
  | { type: 'orderExpired'; client: string }
  | { type: 'trend'; id: string }
  | { type: 'upgraded'; station: string; level: number }
  | { type: 'breweryLevel'; level: number }
  | { type: 'batchRuined'; beerId: number }
  | { type: 'recipeFound'; style: StyleId }
  | { type: 'recipeUpgraded'; style: StyleId; level: number }
  | { type: 'autoSent'; client: string; amount: number }
  | { type: 'apprenticePlanned'; beerId: number }
  | { type: 'gems'; amount: number; why: 'order' | 'level' | 'purchase' | 'goal' }
  /** Un objectif du jour vient d'être rempli. */
  | { type: 'goalDone' };

type Listener = (e: GameEvent) => void;

export class EventBus {
  private listeners = new Set<Listener>();
  on(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(e: GameEvent): void {
    for (const fn of this.listeners) fn(e);
  }
}

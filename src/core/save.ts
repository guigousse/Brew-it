import { Game } from './game';

/**
 * Abstraction du stockage : fichier natif sur iOS, localStorage sur le web, mémoire dans les tests.
 * `read` rend null si rien n'a jamais été écrit, et échoue (exception) si la donnée existe mais ne se lit pas.
 */
export interface SaveStorage {
  read(key: string): Promise<string | null>;
  write(key: string, data: string): Promise<void>;
}

export class MemoryStorage implements SaveStorage {
  readonly data = new Map<string, string>();
  async read(key: string) {
    return this.data.get(key) ?? null;
  }
  async write(key: string, data: string) {
    this.data.set(key, data);
  }
}

/** La copie de secours est renouvelée au plus toutes les 5 minutes de jeu. */
const BACKUP_EVERY_MS = 5 * 60_000;

interface Loaded { game: Game; elapsedSeconds: number; /** La sauvegarde principale était illisible : on repart de la copie de secours. */ recovered?: boolean }

/**
 * Sauvegarde principale + copie de secours. Une sauvegarde illisible n'est jamais écrasée sans recours : on reprend la
 * copie de secours, et le fichier abîmé est mis de côté (« …-illisible »).
 *
 * « brewit-retour-1 » : retour à la version du 10 novembre, avec son propre emplacement (la partie de la version récente
 * reste intacte, dans « brewit-sim-1 »).
 */
export class SaveManager {
  private backupAt = -Infinity;
  private queue: Promise<void> = Promise.resolve();

  constructor(private storage: SaveStorage, private slot = 'brewit-retour-1') {}

  private get backupSlot() {
    return `${this.slot}-secours`;
  }

  /** `backup` : renouvelle aussi la copie de secours tout de suite (après un achat, qui ne doit jamais se perdre). */
  save(game: Game, now = Date.now(), backup = false): Promise<void> {
    const data = JSON.stringify({ savedAt: now, game: game.toJSON() });
    // une écriture à la fois : la sauvegarde automatique et celle de la mise en arrière-plan partagent les mêmes fichiers
    const job = this.queue.then(async () => {
      await this.storage.write(this.slot, data);
      if (backup || Math.abs(now - this.backupAt) >= BACKUP_EVERY_MS) {
        await this.storage.write(this.backupSlot, data);
        this.backupAt = now;
      }
    });
    this.queue = job.catch(() => {});
    return job;
  }

  async load(now = Date.now()): Promise<Loaded | null> {
    const main = await this.tryLoad(this.slot, now);
    if (main.game) return main.game;
    const backup = await this.tryLoad(this.backupSlot, now);
    const bad = main.raw ?? backup.raw;
    if (bad != null) await this.storage.write(`${this.slot}-illisible`, bad).catch(() => {});
    if (backup.game) return { ...backup.game, recovered: true };
    if (main.error || backup.error) throw main.error ?? backup.error;
    return null;
  }

  private async tryLoad(key: string, now: number): Promise<{ game?: Loaded; raw?: string; error?: unknown }> {
    let raw: string | null = null;
    try {
      // une erreur de lecture peut être passagère : on réessaie une fois avant de se rabattre sur la copie de secours
      raw = await this.storage.read(key).catch(() => new Promise<void>((r) => setTimeout(r, 200)).then(() => this.storage.read(key)));
      if (!raw) return {};
      const data = JSON.parse(raw) as { savedAt: number; game: unknown };
      return { game: { game: Game.fromJSON(data.game), elapsedSeconds: Math.max(0, (now - data.savedAt) / 1000) } };
    } catch (error) {
      return { raw: raw ?? undefined, error };
    }
  }
}

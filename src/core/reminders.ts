/**
 * Rappels (notifications locales) à programmer quand le joueur quitte l'app. Peu nombreux, toujours utiles, jamais la
 * nuit : la production finie, une commande prête qui va expirer, les objectifs du lendemain, puis un seul mot après 3 jours.
 */
import { MAX_OFFLINE_SECONDS, TUTO_DONE, type Game } from './game';
import { tl } from '../i18n';

export interface Reminder { id: number; at: number; title: string; body: string }
/** Tous les identifiants utilisés : on les annule au retour du joueur. */
export const REMINDER_IDS = [1, 2, 3, 4];

const MIN = 60_000;
const HOUR = 60 * MIN;
const QUIET_FROM = 22;
const QUIET_TO = 9;

const quiet = (at: number) => {
  const h = new Date(at).getHours();
  return h >= QUIET_FROM || h < QUIET_TO;
};
/** Prochaine heure `h:m` locale, `days` jours après l'instant donné. */
const atHour = (from: number, days: number, h: number, m = 0) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
/** Un rappel de nuit attend le matin. */
const daytime = (at: number) => (!quiet(at) ? at : atHour(at, new Date(at).getHours() >= QUIET_FROM ? 1 : 0, QUIET_TO));

export function planReminders(g: Game, now: number): Reminder[] {
  if (g.tips < TUTO_DONE) return [];
  const out: Reminder[] = [];
  // une commande livrable qui expire pendant l'absence (la brasserie ne vit que 8 h sans le joueur)
  if (!g.staffOn('courier')) {
    const o = [...g.readyOrders].sort((a, b) => a.expires - b.expires)[0];
    const left = o ? o.expires - g.time : Infinity;
    const at = now + left * 1000 - HOUR;
    if (o && left <= MAX_OFFLINE_SECONDS && at >= now + 15 * MIN && !quiet(at)) {
      out.push({ id: 2, at, title: tl('Commande bientôt perdue'), body: tl('{0} attend sa bière : plus qu\'une heure !', o.client) });
    }
  }
  if (!g.stopped) {
    const f = g.forecast(undefined, MAX_OFFLINE_SECONDS);
    const seconds = f.done ? f.total : MAX_OFFLINE_SECONDS;
    if (seconds >= 15 * 60) {
      out.push({
        id: 1, at: daytime(now + seconds * 1000), title: tl('Tes brassins sont prêts !'),
        body: f.done ? tl('Les cuves sont vides : viens récolter et relancer la production.') : tl('La brasserie a bien travaillé : viens récolter tes gains.'),
      });
    }
  }
  out.push({ id: 3, at: atHour(now, 1, 12, 30), title: tl('Objectifs du jour'), body: tl('3 nouveaux objectifs et des diamants t\'attendent.') });
  out.push({ id: 4, at: atHour(now, 3, 18, 30), title: tl('Gaston te garde une place au comptoir'), body: tl('Tes clients demandent quand revient ta bière.') });
  // deux rappels à moins d'une heure l'un de l'autre : le premier suffit
  out.sort((a, b) => a.at - b.at);
  return out.filter((r, i) => i === 0 || r.at - out[i - 1]!.at >= HOUR);
}

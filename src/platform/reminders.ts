import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { planReminders, REMINDER_IDS } from '../core/reminders';
import type { Game } from '../core/game';

/**
 * Rappels sur l'iPhone. La permission d'Apple ne se demande qu'une fois : le jeu pose d'abord la question lui-même,
 * au bon moment, et n'ouvre la fenêtre du système que si le joueur dit oui.
 */
const KEY = 'brewit-reminders';
const ASK_AGAIN_MS = 3 * 86_400_000;
const native = Capacitor.isNativePlatform();

const get = () => {
  try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; }
};
const put = (v: string) => {
  try { localStorage.setItem(KEY, v); } catch { /* stockage indisponible : on reposera la question */ }
};

export const remindersAvailable = () => native;
export const remindersOn = () => get() === 'on';
/** Faut-il proposer les rappels ? Jamais répondu, ou « Plus tard » il y a au moins 3 jours. */
export function shouldAskReminders(now = Date.now()): boolean {
  if (!native) return false;
  const v = get();
  return v === '' || (v.startsWith('later:') && now - Number(v.slice(6)) >= ASK_AGAIN_MS);
}
export const remindLater = () => put(`later:${Date.now()}`);

/** Demande la permission d'iOS. false : refusée (le joueur devra passer par les Réglages). */
export async function enableReminders(): Promise<boolean> {
  try {
    const ok = !native || (await LocalNotifications.requestPermissions()).display === 'granted';
    put(ok ? 'on' : 'off');
    return ok;
  } catch (e) {
    console.warn('rappels', e);
    return false;
  }
}

export async function clearReminders(): Promise<void> {
  if (!native) return;
  try {
    await LocalNotifications.cancel({ notifications: REMINDER_IDS.map((id) => ({ id })) });
    await LocalNotifications.removeAllDeliveredNotifications();
  } catch (e) {
    console.warn('rappels', e);
  }
}

export function disableReminders(): void {
  put('off');
  void clearReminders();
}

/** À la mise en arrière-plan : les rappels remplacent ceux d'avant (mêmes identifiants, annulés au retour). */
export async function scheduleReminders(game: Game): Promise<void> {
  if (!native || !remindersOn()) return;
  try {
    const notifications = planReminders(game, Date.now()).map((r) => ({ id: r.id, title: r.title, body: r.body, schedule: { at: new Date(r.at) } }));
    if (notifications.length) await LocalNotifications.schedule({ notifications });
  } catch (e) {
    console.warn('rappels', e);
  }
}

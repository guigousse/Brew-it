import { InAppReview } from '@capacitor-community/in-app-review';
import { Capacitor } from '@capacitor/core';

const KEY = 'brewit-review';
const GAP_MS = 120 * 86_400_000;

/** Demande d'avis d'Apple (3 par an au plus, c'est iOS qui décide de l'afficher) : seulement après un vrai succès. */
export function askReview(now = Date.now()): void {
  if (!Capacitor.isNativePlatform()) return;
  try {
    if (now - Number(localStorage.getItem(KEY) ?? 0) < GAP_MS) return;
    localStorage.setItem(KEY, String(now));
  } catch {
    return;
  }
  void InAppReview.requestReview().catch((e) => console.warn('avis', e));
}

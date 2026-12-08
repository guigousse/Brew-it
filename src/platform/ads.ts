import { Capacitor } from '@capacitor/core';
import { AdMob, AdmobConsentStatus, RewardAdPluginEvents } from '@capacitor-community/admob';
import { tl } from '../i18n';
/**
 * Pubs vidéo récompensées.
 *
 * Sur iPhone : AdMob (@capacitor-community/admob). Au lancement, le formulaire de consentement de Google (RGPD)
 * s'affiche si la loi l'exige, puis la demande d'autorisation de suivi d'Apple (ATT). Une pub est préchargée pour
 * partir tout de suite ; la suivante se charge dès que la précédente est fermée.
 * Dans le navigateur (développement) : une pub de TEST, un écran plein de 5 s.
 *
 * `showRewardedAd` vaut 'rewarded' si la pub a été regardée jusqu'au bout, 'closed' si elle a été fermée avant,
 * 'unavailable' s'il n'y a pas de pub (pas de réseau, pas de consentement, aucune pub en stock).
 */
export type AdResult = 'rewarded' | 'closed' | 'unavailable';

/**
 * Identifiants AdMob. Tant que les vrais ne sont pas renseignés, ce sont ceux de test de Google
 * (pubs factices, sans revenu) : à remplacer par ceux de l'app dans AdMob, ici et dans Info.plist (GADApplicationIdentifier).
 */
export const ADMOB = {
  rewardedId: 'ca-app-pub-3940256099942544/1712485313',
};
const TESTING = ADMOB.rewardedId.startsWith('ca-app-pub-3940256099942544/');

const native = Capacitor.isNativePlatform();
let ready: Promise<boolean> | null = null;
let loaded: Promise<boolean> | null = null;
let privacyForm = false;

/** Consentement, autorisation de suivi, puis démarrage d'AdMob (une seule fois). */
export function initAds(): Promise<boolean> {
  if (!native) return Promise.resolve(false);
  ready ??= (async () => {
    try {
      let info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm();
      privacyForm = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
      if (!info.canRequestAds) return false;
      try {
        const st = await AdMob.trackingAuthorizationStatus();
        if (st.status === 'notDetermined') await AdMob.requestTrackingAuthorization();
      } catch {
        // pas d'ATT (simulateur, ancienne version d'iOS) : on continue sans
      }
      await AdMob.initialize({ initializeForTesting: TESTING });
      preload();
      return true;
    } catch (e) {
      console.warn('AdMob', e);
      ready = null; // on réessaiera à la prochaine pub
      return false;
    }
  })();
  return ready;
}

/** Charge la prochaine pub à l'avance. */
function preload(): Promise<boolean> {
  loaded ??= AdMob.prepareRewardVideoAd({ adId: ADMOB.rewardedId, isTesting: TESTING }).then(() => true, (e) => {
    console.warn('AdMob : pas de pub', e);
    loaded = null;
    return false;
  });
  return loaded;
}

/** Le joueur peut revoir ses choix de confidentialité (exigé par le RGPD quand le formulaire s'applique). */
export const adPrivacyAvailable = () => native && privacyForm;
export async function showAdPrivacyOptions(): Promise<void> {
  if (native) await AdMob.showPrivacyOptionsForm();
}

let showing = false;

export async function showRewardedAd(): Promise<AdResult> {
  if (!native) return (await showTestAd()) ? 'rewarded' : 'closed';
  if (showing) return 'closed';
  if (!(await initAds())) return 'unavailable';
  if (!(await preload())) return 'unavailable';
  showing = true;
  try {
    return await new Promise<AdResult>((resolve) => {
      let earned = false;
      const handles: Promise<{ remove: () => Promise<void> }>[] = [];
      const done = (r: AdResult) => {
        for (const p of handles) void p.then((x) => x.remove());
        resolve(r);
      };
      handles.push(AdMob.addListener(RewardAdPluginEvents.Rewarded, () => (earned = true)));
      handles.push(AdMob.addListener(RewardAdPluginEvents.Dismissed, () => done(earned ? 'rewarded' : 'closed')));
      handles.push(AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => done('unavailable')));
      AdMob.showRewardVideoAd().catch(() => done(earned ? 'rewarded' : 'unavailable'));
    });
  } finally {
    showing = false;
    loaded = null;
    void preload(); // la suivante, pour plus tard
  }
}

const TEST_AD_SECONDS = 5;

/** Pub de test (navigateur, développement) : un écran plein de 5 s. */
function showTestAd(): Promise<boolean> {
  if (showing) return Promise.resolve(false);
  showing = true;
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'ad-test';
    const box = document.createElement('div');
    box.className = 'ad-test-box';
    const tag = document.createElement('div');
    tag.className = 'ad-test-tag';
    tag.textContent = tl('Publicité (test)');
    const count = document.createElement('div');
    count.className = 'ad-test-count';
    const close = document.createElement('button');
    close.className = 'btn ad-test-close';
    close.textContent = tl('Fermer sans récompense');
    box.append(tag, count, close);
    overlay.append(box);
    document.body.append(overlay);
    let left = TEST_AD_SECONDS;
    const finish = (ok: boolean) => {
      window.clearInterval(timer);
      overlay.remove();
      showing = false;
      resolve(ok);
    };
    const tick = () => {
      count.textContent = left > 0 ? String(left) : '✓';
      if (left <= 0) {
        close.textContent = tl('Récupérer la récompense');
        close.classList.add('primary');
        close.onclick = () => finish(true);
      }
      left--;
    };
    close.onclick = () => finish(false);
    tick();
    const timer = window.setInterval(() => {
      if (left < 0) return window.clearInterval(timer);
      tick();
    }, 1000);
  });
}

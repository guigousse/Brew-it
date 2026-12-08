/**
 * La visite d'accueil de Gaston : courte, et pensée pour donner envie de revenir.
 * 1. l'accueil ; 2. le premier brassin (il sort en quelques secondes) ; 3. la dégustation, et on baptise sa bière ;
 * 4. la première commande, livrée depuis l'ordinateur (de l'argent et un diamant) ; 5. on programme des brassins,
 * pour que la brasserie tourne même appli fermée ; 6. l'objectif suivant.
 *
 * Un doigt en pixel art montre l'élément dont parle Gaston, mis en surbrillance. Seul cet élément (et la bulle)
 * répond au doigt : des caches transparents couvrent le reste de l'écran. Sur une étape à « Suivant », seul le
 * bouton fait avancer. Une étape se cache quand une fiche ou une fenêtre s'ouvre, sauf celles qu'elle guide
 * (`sheets`, `modals`) : l'assistant « Brasser », la dégustation, l'étiquette et l'ordinateur sont guidés de l'intérieur.
 *
 * L'étape en cours est `game.tips` (sauvegardée) ; TUTO_DONE quand la visite est finie ou passée.
 */
import { TUTO_DONE, type Game } from '../core/game';
import { tl } from '../i18n';

export type TourView = 'office' | 'workshop' | 'storage' | 'bar' | 'shop';

/** Ce que le doigt peut montrer. */
export type TourTarget =
  | 'computer' | 'brewBtn' | 'bookBtn' | 'money' | 'taste' | 'trialGo' | 'tasteKeep' | 'labelCard'
  | 'pcOrders' | 'orderSend' | 'planAdd' | 'wizBeer' | 'wizBottle' | 'wizPlus' | 'wizGo' | 'wizBack' | `nav:${TourView}`;

/** L'assistant « Brasser » ouvert : son étape et le format choisi. */
export interface TourWiz { step: 'beer' | 'format' | 'count' | 'trial'; format: 'bottle' | 'keg'; count: number }

export interface TourHost {
  game(): Game;
  view(): TourView;
  goView(v: TourView): void;
  /** L'élément montré (ou plusieurs : la surbrillance les entoure tous). */
  target(t: TourTarget): HTMLElement | HTMLElement[] | null;
  /** La fiche ouverte (« brew », « station »…), ou null. */
  sheet(): string | null;
  /** La fenêtre ouverte (« taste », « label », « computer », « other »), ou null. */
  modal(): string | null;
  /** L'application ouverte sur l'ordinateur (null : le menu). */
  pcApp(): string | null;
  /** L'assistant de la fiche « Brasser » (null : la file des brassins). */
  wiz(): TourWiz | null;
  /** Ferme la fiche et la fenêtre ouvertes. */
  close(): void;
  /** Fin de la visite (finie ou passée). */
  finish(): void;
  /** Avatar de Gaston (canvas) à placer dans la bulle. */
  avatar(): HTMLCanvasElement;
  tap(): void;
}

interface Step {
  /** La pièce où se passe l'étape ; ailleurs, le doigt montre l'onglet pour y revenir. */
  view?: TourView;
  target?: TourTarget | TourTarget[] | ((g: Game, host: TourHost) => TourTarget | TourTarget[] | undefined);
  text: string | ((g: Game, host: TourHost) => string);
  /** Bouton pour avancer ; sans bouton, l'étape attend `done`. */
  next?: string;
  /** Ce que fait le bouton avant d'avancer. */
  action?: (g: Game, host: TourHost) => void;
  done?: (g: Game, host: TourHost) => boolean;
  /** Les fiches et fenêtres où l'étape reste affichée (ailleurs, elle attend qu'on les ferme). */
  sheets?: readonly string[];
  modals?: readonly string[];
  /** Gaston se tait (ni bulle ni doigt) : l'écran parle de lui-même ; seul l'élément montré reste touchable. */
  quiet?: (g: Game, host: TourHost) => boolean;
}

const ROOM_NAME: Record<TourView, string> = { office: tl('au bureau'), workshop: tl('à l\'atelier'), storage: tl('au stockage'), bar: tl('au bar'), shop: tl('au magasin') };

const brewed = (g: Game) => !!g.trial || g.batches.length > 0 || g.beers.length > 0;

/** Livrer la première commande : l'ordinateur, l'application Commandes, puis « Envoyer ». */
const orderTarget = (g: Game, h: TourHost): TourTarget | undefined => {
  g.tourLetter();
  if (h.modal() !== 'computer') return 'computer';
  if (!g.orders.length) return undefined;
  if (h.pcApp() !== 'orders') return 'pcOrders';
  return g.readyOrders.length ? 'orderSend' : undefined;
};
const orderText = (g: Game, h: TourHost): string => {
  if (!g.orders.length) return tl('Une lettre arrive… Les clients écrivent à l\'ordinateur du bureau.');
  if (h.modal() !== 'computer') return tl('Une lettre vient d\'arriver : un client veut ta bière ! Touche l\'ordinateur.');
  if (h.pcApp() !== 'orders') return tl('Ouvre « Commandes ».');
  if (!g.readyOrders.length) return tl('Tes bouteilles finissent d\'arriver au stockage… encore un instant.');
  return tl('Ta bière convient : touche « Envoyer ». Le client paie tout de suite.');
};

/** Programmer quelques brassins en bouteilles : l'assistant « Brasser », écran après écran. */
const QUEUE_BREWS = 3;
let queueArmed = false;
const queueTarget = (_: Game, h: TourHost): TourTarget | undefined => {
  if (h.sheet() !== 'brew') return 'brewBtn';
  const w = h.wiz();
  if (!w) return 'planAdd';
  if (w.step === 'beer') return 'wizBeer';
  if (w.step === 'format') return 'wizBottle';
  if (w.step === 'count' && w.format === 'bottle') {
    queueArmed = w.count >= QUEUE_BREWS;
    return queueArmed ? 'wizGo' : 'wizPlus';
  }
  queueArmed = false;
  return 'wizBack';
};
const queued = (_: Game, h: TourHost) => queueArmed && h.sheet() === 'brew' && !h.wiz();
const queueText = (_: Game, h: TourHost): string => {
  if (h.sheet() !== 'brew') return tl('Pour que ta brasserie tourne même appli fermée, programme des brassins. Touche « Brasser ».');
  const w = h.wiz();
  if (!w) return tl('Touche « + Programmer des brassins ».');
  if (w.step === 'beer') return tl('Choisis ta bière.');
  if (w.step === 'format') return tl('Choisis « Bouteilles » : c\'est ce que livrent tes commandes.');
  if (w.step === 'count' && w.format === 'bottle') {
    return w.count < QUEUE_BREWS ? tl('Touche « + » : on en programme {0} d\'un coup.', QUEUE_BREWS) : tl('Puis « Programmer ».');
  }
  return tl('Reviens en arrière et choisis « Bouteilles ».');
};

export const TOUR: readonly Step[] = [
  { view: 'office', text: tl('Bienvenue chez toi ! Moi c\'est Gaston, vieux maître brasseur. Cette brasserie est la tienne, et on va en faire la meilleure du pays ! Touche simplement ce que je te montre du doigt.'), next: tl('C\'est parti !') },
  { view: 'office', target: 'nav:workshop', text: tl('Allons à l\'atelier, là où naît la bière.'), done: (_, h) => h.view() === 'workshop' },
  {
    view: 'workshop', sheets: ['brew'], done: brewed,
    target: (_, h) => (h.sheet() === 'brew' ? 'trialGo' : 'brewBtn'),
    text: (_, h) => (h.sheet() === 'brew' ? tl('J\'ai réglé les machines pour ma blonde : touche « Brasser l\'essai ».') : tl('Ici, le grain passe de machine en machine jusqu\'à la bouteille. Lance ton premier brassin !')),
  },
  {
    view: 'workshop', modals: ['taste', 'label'], done: (g) => g.beers.length > 0,
    // l'éditeur d'étiquette affiche lui-même le conseil de Gaston : sa bulle ne le cache pas
    quiet: (_, h) => h.modal() === 'label',
    target: (g, h) => (h.modal() === 'taste' ? 'tasteKeep' : h.modal() === 'label' ? 'labelCard' : g.tastable ? 'taste' : undefined),
    text: (g, h) => (h.modal() === 'taste' ? tl('Le verdict du jury… euh, le mien ! Garde-la dans ta gamme.')
      : h.modal() === 'label' ? tl('Baptise ta bière : un nom, des couleurs, puis « Valider l\'étiquette ».')
      : g.tastable ? tl('Ta première bouteille est sortie : goûte-la !') : tl('Ta bière descend la chaîne… encore un instant.')),
  },
  { target: 'nav:office', text: (g) => { g.tourLetter(); return tl('Bravo ! Un client t\'a déjà écrit : allons au bureau.'); }, done: (_, h) => h.view() === 'office' },
  { view: 'office', target: orderTarget, text: orderText, modals: ['computer'], done: (g) => g.ordersDone > 0 },
  {
    modals: ['computer'], text: tl('Première commande livrée, et un diamant en pourboire ! Les commandes paient bien mieux que le grossiste : surveille ton ordinateur.'),
    next: tl('Suivant'), action: (_, h) => h.close(),
  },
  { target: 'nav:workshop', text: tl('Dernière chose : retournons à l\'atelier.'), done: (_, h) => h.view() === 'workshop' },
  { view: 'workshop', target: queueTarget, text: queueText, sheets: ['brew'], done: queued },
  {
    sheets: ['brew'], target: 'money',
    text: tl('Parfait ! Tes brassins partent tout seuls, même appli fermée : reviens récolter tes gains, et double-les avec une pub. Prochain objectif : améliorer tes machines (la flèche verte te prévient).'),
    next: tl('Suivant'), action: (_, h) => h.close(),
  },
  {
    view: 'workshop', target: 'bookBtn',
    text: tl('Dernier secret : mon carnet de recettes. Chaque nouveau style que tu découvres par un essai s\'y ajoute, et chaque amélioration rend toutes les bières de ce style meilleures. Bonne brasse !'),
    next: tl('À moi de jouer !'),
  },
];

/** Le doigt pixelisé (gant blanc, manchette bleue), pointé vers le haut : le bout de l'index est en (4, 0). */
const FINGER = [
  '...##.......',
  '..#ww#......',
  '..#ww#......',
  '..#ww#......',
  '..#ww###....',
  '..#ww#ww###.',
  '###ww#ww#ww#',
  '#ww#wwwww#w#',
  '#wwwwwwwwwws#',
  '#wwwwwwwwwss#',
  '.#wwwwwwwss#.',
  '..#wwwwwss#..',
  '..#cccccccc#.',
  '..##########.',
];
const FINGER_COLORS: Record<string, string> = { '#': '#1b1424', w: '#f6ecd6', s: '#c8bca4', c: '#3f88d4' };
const SCALE = 3;
/** Milieu du bout de l'index, en pixels du dessin. */
const TIP_X = 4;

/** Le rectangle qui entoure un ou plusieurs éléments visibles. */
function union(el: HTMLElement | HTMLElement[] | null): DOMRect | null {
  const rs = (Array.isArray(el) ? el : el ? [el] : []).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  if (!rs.length) return null;
  const l = Math.min(...rs.map((r) => r.left));
  const t = Math.min(...rs.map((r) => r.top));
  return new DOMRect(l, t, Math.max(...rs.map((r) => r.right)) - l, Math.max(...rs.map((r) => r.bottom)) - t);
}

function drawFinger(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const w = Math.max(...FINGER.map((r) => r.length));
  c.width = w;
  c.height = FINGER.length;
  const g = c.getContext('2d')!;
  FINGER.forEach((row, y) => [...row].forEach((ch, x) => {
    const col = FINGER_COLORS[ch];
    if (!col) return;
    g.fillStyle = col;
    g.fillRect(x, y, 1, 1);
  }));
  c.style.width = `${w * SCALE}px`;
  c.style.height = `${FINGER.length * SCALE}px`;
  return c;
}

export class Tour {
  private spot = document.createElement('div');
  private finger = document.createElement('div');
  private bubble = document.createElement('div');
  private text = document.createElement('p');
  private actions = document.createElement('div');
  /** Les caches autour de l'élément montré (haut, bas, gauche, droite) : le reste de l'écran ne répond pas. */
  private blocks = [0, 1, 2, 3].map(() => document.createElement('div'));
  private key = '';

  constructor(private host: TourHost, root: HTMLElement) {
    this.spot.className = 'tour-spot hidden';
    this.finger.className = 'tour-finger hidden';
    const inner = document.createElement('div');
    inner.className = 'tour-finger-tap';
    inner.append(drawFinger());
    this.finger.append(inner);
    this.bubble.className = 'tour-bubble hidden';
    const body = document.createElement('div');
    body.className = 'tour-body';
    const name = document.createElement('strong');
    name.className = 'tour-name';
    name.textContent = 'Gaston';
    this.text.className = 'tour-text';
    this.actions.className = 'tour-actions';
    body.append(name, this.text, this.actions);
    this.bubble.append(host.avatar(), body);
    for (const b of this.blocks) {
      b.className = 'tour-block hidden';
      // toucher ailleurs : Gaston rappelle d'un signe ce qu'il faut toucher
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.nudge();
      });
      b.addEventListener('click', (e) => e.stopPropagation());
    }
    root.append(...this.blocks, this.spot, this.finger, this.bubble);
  }

  private nudge(): void {
    for (const el of [this.bubble, this.finger]) {
      el.classList.remove('nudge');
      void el.offsetWidth; // relance l'animation
      el.classList.add('nudge');
    }
  }

  /** Les caches couvrent tout l'écran sauf `hole` (rien de touchable sans élément montré, hormis la bulle). */
  private block(hole: DOMRect | null): void {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const [top, bottom, left, right] = this.blocks as [HTMLDivElement, HTMLDivElement, HTMLDivElement, HTMLDivElement];
    const place = (el: HTMLDivElement, l: number, t: number, w: number, h: number) => {
      Object.assign(el.style, { left: `${l}px`, top: `${t}px`, width: `${Math.max(0, w)}px`, height: `${Math.max(0, h)}px` });
      el.classList.toggle('hidden', w <= 0 || h <= 0);
    };
    if (!hole) {
      place(top, 0, 0, W, H);
      for (const el of [bottom, left, right]) el.classList.add('hidden');
      return;
    }
    const l = Math.max(0, hole.left);
    const t = Math.max(0, hole.top);
    const r = Math.min(W, hole.right);
    const b = Math.min(H, hole.bottom);
    place(top, 0, 0, W, t);
    place(bottom, 0, b, W, H - b);
    place(left, 0, t, l, b - t);
    place(right, r, t, W - r, b - t);
  }

  get active(): boolean {
    return this.host.game().tips < TOUR.length;
  }

  private step(): Step | undefined {
    return TOUR[this.host.game().tips];
  }

  private next(): void {
    const g = this.host.game();
    g.tips = g.tips + 1 >= TOUR.length ? TUTO_DONE : g.tips + 1;
    this.key = '';
  }

  private advance(): void {
    const g = this.host.game();
    this.step()?.action?.(g, this.host);
    this.next();
    this.host.tap();
  }

  /** À chaque image : avance si l'étape est accomplie, puis place le doigt, la surbrillance et la bulle. */
  frame(): void {
    const g = this.host.game();
    // une partie arrêtée au milieu de l'ancienne visite, plus longue : elle est finie
    if (g.tips >= TOUR.length && g.tips < TUTO_DONE) this.host.finish();
    let s = this.step();
    // les étapes déjà accomplies passent toutes seules (une ancienne partie, un joueur en avance)
    for (let n = 0; s?.done && s.done(g, this.host) && n < 50; n++) {
      this.next();
      s = this.step();
    }
    if (!s) return this.hide();
    // une fiche ou une fenêtre ouverte : la visite attend qu'elle se ferme, sauf si l'étape s'y passe
    const modal = this.host.modal();
    const sheet = this.host.sheet();
    if (modal ? !s.modals?.includes(modal) : sheet && !s.sheets?.includes(sheet)) return this.hide();
    // le tout début : la visite commence au bureau
    if (g.tips === 0 && this.host.view() !== 'office' && this.key === '') this.host.goView('office');
    // hors de la pièce de l'étape : on montre l'onglet pour y revenir
    const away = s.view && this.host.view() !== s.view;
    const text = away ? tl('Reviens {0} pour continuer la visite.', ROOM_NAME[s.view!]) : typeof s.text === 'function' ? s.text(g, this.host) : s.text;
    const tid = away ? (`nav:${s.view}` as TourTarget) : typeof s.target === 'function' ? s.target(g, this.host) : s.target;
    const els = (Array.isArray(tid) ? tid : tid ? [tid] : []).flatMap((t) => {
      const e = this.host.target(t);
      return Array.isArray(e) ? e : e ? [e] : [];
    });
    const el = els.length ? els : null;
    const key = `${g.tips}|${text}|${away}`;
    if (key !== this.key) {
      this.key = key;
      // dans une fiche qui défile, l'élément montré vient à l'écran
      for (const e of els) if (e.closest('.sheet-body')) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      this.text.textContent = text;
      this.actions.replaceChildren();
      if (s.next && !away) {
        const b = document.createElement('button');
        b.className = 'btn primary small';
        b.textContent = s.next;
        b.onclick = () => this.advance();
        this.actions.append(b);
      }
      if (g.tips < TOUR.length - 1) {
        const skip = document.createElement('button');
        skip.className = 'tour-skip';
        skip.textContent = tl('Passer la visite');
        skip.onclick = () => {
          this.host.close();
          this.host.finish();
          this.hide();
        };
        this.actions.append(skip);
      }
    }
    const quiet = !!s.quiet?.(g, this.host);
    this.bubble.classList.toggle('hidden', quiet);
    const r = union(el);
    const visible = !!r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
    if (!visible) {
      this.block(null);
      this.spot.classList.add('hidden');
      this.finger.classList.add('hidden');
      this.bubble.classList.remove('low');
      return;
    }
    // la surbrillance : un cadre doré autour de l'élément, le reste de l'écran assombri
    const pad = 6;
    // une étape à « Suivant » montre sans laisser toucher ; une étape qui attend un geste laisse toucher l'élément
    this.block(s.next && !away ? null : new DOMRect(r.left - pad, r.top - pad, r.width + pad * 2, r.height + pad * 2));
    Object.assign(this.spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    this.spot.classList.remove('hidden');
    // le doigt : sous l'élément et pointé vers le haut ; au-dessus et pointé vers le bas s'il est en bas de l'écran
    const low = r.top + r.height / 2 > window.innerHeight * 0.62;
    const cx = r.left + r.width / 2;
    const fh = FINGER.length * SCALE;
    const y = low ? r.top + Math.min(10, r.height / 3) - fh : r.bottom - Math.min(10, r.height / 3);
    Object.assign(this.finger.style, { left: `${Math.round(cx - TIP_X * SCALE)}px`, top: `${Math.round(y)}px` });
    this.finger.classList.toggle('down', low);
    this.finger.classList.toggle('hidden', quiet);
    // la bulle ne cache pas ce qu'elle montre
    this.bubble.classList.toggle('low', r.top + r.height / 2 < window.innerHeight * 0.5);
  }

  hide(): void {
    for (const b of this.blocks) b.classList.add('hidden');
    this.spot.classList.add('hidden');
    this.finger.classList.add('hidden');
    this.bubble.classList.add('hidden');
  }
}

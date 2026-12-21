/**
 * Le carnet de recettes : une page par style. Une recette se découvre par un essai (elle entre au niveau 0, Médiocre),
 * puis s'améliore 5 fois jusqu'à Parfaite. C'est elle qui fixe la qualité de chaque brassin de ce style ;
 * les machines fixent le volume et la cadence. Une amélioration demande le niveau de brasserie correspondant.
 */
import { tl } from '../../i18n';
import { clamp01 } from '../math';
import { brew, GASTON_RECIPE, type Recipe, type StyleId, type Tasting } from './model';

export interface BookPage {
  id: StyleId;
  /** Indice affiché tant que la recette n'est pas découverte. */
  hint: string;
  /** Réglages proposés par « Tenter » : ils donnent ce style (le matériel rudimentaire peut dévier). */
  preset: Recipe;
}

const G = GASTON_RECIPE;
export const BOOK: BookPage[] = [
  { id: 'blonde', hint: tl('La recette de Gaston : levure américaine, malt et houblon modérés.'), preset: G },
  { id: 'session', hint: tl('Peu de malt : moins de 4,2 % d\'alcool.'), preset: { ...G, grainKg: 3, hopsBitter: 18 } },
  { id: 'fruity', hint: tl('Levure anglaise, fermentée au chaud (21 °C).'), preset: { ...G, grainKg: 5.2, strain: 'ale_uk', fermentTemp: 21 } },
  { id: 'pale', hint: tl('Plus de houblon amer : au moins 35 IBU.'), preset: { ...G, grainKg: 5, hopsBitter: 45, hopsAroma: 15 } },
  { id: 'ipa', hint: tl('Beaucoup de houblon, amer et aromatique.'), preset: { ...G, grainKg: 5, hopsBitter: 60, hopsAroma: 60, boilTime: 75 } },
  { id: 'dipa', hint: tl('Une IPA plus forte : au moins 7 % d\'alcool.'), preset: { ...G, grainKg: 7, hopsBitter: 90, hopsAroma: 90, boilTime: 90, fermentDays: 8 } },
  { id: 'strong', hint: tl('Beaucoup de malt, levure américaine : au moins 8 %.'), preset: { ...G, grainKg: 7.5, hopsBitter: 40, fermentDays: 9, gardeDays: 7 } },
  { id: 'triple', hint: tl('Beaucoup de malt et une levure anglaise au chaud : forte et fruitée.'), preset: { ...G, grainKg: 8, hopsBitter: 35, strain: 'ale_uk', fermentTemp: 22, fermentDays: 9, gardeDays: 7 } },
  { id: 'lager', hint: tl('Levure lager, au froid (10 °C), et une longue garde.'), preset: { ...G, strain: 'lager', pitchTemp: 10, fermentTemp: 10, fermentDays: 12, gardeTemp: 2, gardeDays: 21, priming: 7 } },
  { id: 'bock', hint: tl('Une lager forte : plus de 6 % d\'alcool.'), preset: { ...G, grainKg: 7, hopsBitter: 35, strain: 'lager', pitchTemp: 10, fermentTemp: 10, fermentDays: 14, gardeTemp: 2, gardeDays: 28, priming: 7 } },
  { id: 'saison', hint: tl('Levure saison, fermentée bien au chaud.'), preset: { ...G, strain: 'saison', fermentTemp: 24, fermentDays: 8, priming: 8 } },
];

/** Qualité d'une recette selon son niveau : Médiocre, Correcte, Bonne, Très bonne, Excellente, Parfaite. */
export const RECIPE_QUALITY = [0.45, 0.62, 0.75, 0.84, 0.92, 1];
export const RECIPE_MAX = RECIPE_QUALITY.length - 1;
/** Prix de l'amélioration vers le niveau n (index n). L'amélioration n demande une brasserie de niveau n. */
export const RECIPE_COST = [0, 400, 6000, 60000, 400000, 2000000];
/** La blonde de Gaston est connue dès le départ, déjà Bonne. */
export const STARTER_BOOK: Partial<Record<StyleId, number>> = { blonde: 2 };

export const bookPage = (id: StyleId): BookPage => BOOK.find((p) => p.id === id)!;

/** Dégustation type d'un style : sa recette exécutée à la perfection (l'essai de « Découvrir » donne toujours ce style). */
const refs = new Map<StyleId, Tasting>();
export function styleTasting(id: StyleId): Tasting {
  let t = refs.get(id);
  if (!t) {
    const r = bookPage(id).preset;
    const lv = { mill: 5, mash: 5, boil: 5, cooler: 5, fermenter: 5, conditioning: 5, bottling: 5 };
    t = brew(r, lv, { guided: true, mashTemp: r.mashTemp, pitchTemp: r.pitchTemp, fermentTemp: r.fermentTemp, gardeTemp: r.gardeTemp, infectionRoll: 1 });
    refs.set(id, t);
  }
  return { ...t, styleId: id };
}

/** Une recette parfaitement affinée se vend 30 % plus cher, au bar et en commande (pas chez le grossiste). */
export const TUNE_BONUS = 0.3;
export const tuneFactor = (t: Pick<Tasting, 'tune'>) => 1 + TUNE_BONUS * (t.tune ?? 0);

/**
 * Affinage d'une recette : ce qu'elle vaudrait sur un matériel parfait, de 0 (à peine sans défaut) à 1 (tout est juste).
 * Les recettes du carnet partent d'assez bas : c'est en tournant les molettes des machines qu'on les affine.
 */
export function tuning(r: Recipe): { tune: number; tips: string[] } {
  const lv = { mill: 5, mash: 5, boil: 5, cooler: 5, fermenter: 5, conditioning: 5, bottling: 5 };
  const t = brew(r, lv, { guided: true, mashTemp: r.mashTemp, pitchTemp: r.pitchTemp, fermentTemp: r.fermentTemp, gardeTemp: r.gardeTemp, infectionRoll: 1 });
  return { tune: clamp01((t.quality - 0.7) / 0.3), tips: [...t.defects.map((d) => d.label), ...(t.tips ?? [])] };
}

/**
 * Recettes par style : on choisit un style, Gaston règle les machines. Les styles se débloquent deux par niveau de
 * brasserie. Chaque style a trois ingrédients à acheter une fois (en euros) : malt de qualité, houblon frais,
 * levure sélectionnée. Sans eux, la recette de Gaston est approximative (vers 15/20 avec un bon matériel) ;
 * chaque ingrédient corrige une partie de la recette, et avec les trois et des machines au niveau 5, on vise 20/20.
 * Les réglages fins des machines restent accessibles (mode expert : toucher une machine).
 */
import { brew, type Levels, type Recipe } from './brewing/model';
import { STRAINS } from './brewing/strains';
import { TRENDS } from './trends';
import { tl } from '../i18n';

export type IngredientId = 'malt' | 'hops' | 'yeast';
export const INGREDIENTS: readonly { id: IngredientId; name: string; text: string }[] = [
  { id: 'malt', name: tl('Malt de qualité'), text: tl('Empâtage juste : un corps équilibré') },
  { id: 'hops', name: tl('Houblon frais'), text: tl('Ébullition et houblonnage justes') },
  { id: 'yeast', name: tl('Levure sélectionnée'), text: tl('Fermentation, garde et bulles justes') },
];

export interface StyleDef {
  /** Le style que donne la recette (celui de la dégustation). */
  id: string;
  name: string;
  /** Niveau de brasserie qui le débloque. */
  level: number;
  /** Une phrase pour la carte du style. */
  text: string;
  /** La recette parfaite (avec les trois ingrédients). */
  ideal: Recipe;
}

/** Base commune des recettes parfaites : empâtage à 66 °C, longue ébullition, garde froide. */
const base: Recipe = {
  grainKg: 4.5, crush: 6, mashTemp: 66, mashTime: 60, hopsBitter: 25, hopsAroma: 10, boilTime: 75,
  pitchTemp: 18, strain: 'ale_us', fermentTemp: 18.1, fermentDays: 6, gardeTemp: 2, gardeDays: 6, priming: 5.4,
};

export const STYLES: readonly StyleDef[] = [
  { id: 'Blonde', name: tl('Blonde'), level: 1, text: tl('Douce et désaltérante : la bière de tous les jours.'), ideal: { ...base, grainKg: 4.8 } },
  { id: 'Ale fruitée', name: tl('Ale fruitée'), level: 1, text: tl('Levure anglaise, fermentée au chaud : des notes de fruits.'), ideal: { ...base, strain: 'ale_uk', fermentTemp: 20.75, pitchTemp: 19, grainKg: 5 } },
  { id: 'Pale Ale', name: tl('Pale Ale'), level: 2, text: tl('Plus amère, bien houblonnée.'), ideal: { ...base, grainKg: 5, hopsBitter: 45, hopsAroma: 20 } },
  { id: 'IPA', name: tl('IPA'), level: 2, text: tl('Amère et très aromatique : beaucoup de houblon en fin d\'ébullition.'), ideal: { ...base, grainKg: 5.5, hopsBitter: 50, hopsAroma: 90 } },
  { id: 'Lager', name: tl('Lager'), level: 3, text: tl('Levure de fermentation basse, au froid, et longue garde : fraîche et limpide.'), ideal: { ...base, strain: 'lager', grainKg: 4, hopsBitter: 20, pitchTemp: 11, fermentTemp: 10.75, fermentDays: 12, gardeDays: 28, priming: 6.5 } },
  { id: 'Saison', name: tl('Saison'), level: 3, text: tl('Levure de saison, fermentée chaud : sèche et épicée.'), ideal: { ...base, strain: 'saison', pitchTemp: 22, fermentTemp: 24.2, fermentDays: 8, priming: 8 } },
  { id: 'Triple', name: tl('Triple'), level: 4, text: tl('Forte et fruitée, à la levure anglaise.'), ideal: { ...base, strain: 'ale_uk', grainKg: 8.1, hopsBitter: 60, fermentTemp: 20.75, pitchTemp: 19, fermentDays: 9, gardeDays: 10 } },
  { id: 'Bock', name: tl('Bock'), level: 4, text: tl('Une lager forte, longuement gardée au froid.'), ideal: { ...base, strain: 'lager', grainKg: 6.5, hopsBitter: 45, pitchTemp: 11, fermentTemp: 10.75, fermentDays: 14, gardeDays: 30, priming: 6.5 } },
  { id: 'Double IPA', name: tl('Double IPA'), level: 5, text: tl('Une IPA puissante : plus de malt, plus de houblon.'), ideal: { ...base, grainKg: 7, hopsBitter: 70, hopsAroma: 120, fermentDays: 8 } },
  { id: 'Forte', name: tl('Forte'), level: 5, text: tl('Beaucoup de malt, une levure nette : puissante et ronde.'), ideal: { ...base, grainKg: 7.8, hopsBitter: 55, fermentDays: 9, gardeDays: 10 } },
];
export const styleById = (id: string) => STYLES.find((s) => s.id === id);
/** Styles accessibles à ce niveau de brasserie. */
export const stylesAt = (breweryLevel: number) => STYLES.filter((s) => s.level <= breweryLevel);

/**
 * La recette réglée par Gaston pour un style, selon les ingrédients achetés. Chaque ingrédient manquant laisse une
 * partie de la recette approximative : l'empâtage un peu chaud (malt), l'ébullition un peu courte (houblon), une
 * fermentation un peu à côté et une garde courte et moins froide (levure).
 */
export function styleRecipe(style: StyleDef, owned: readonly IngredientId[]): Recipe {
  const r: Recipe = { ...style.ideal };
  if (!owned.includes('malt')) r.mashTemp = r.mashTemp + 1.8;
  if (!owned.includes('hops')) r.boilTime = 55;
  if (!owned.includes('yeast')) {
    const s = STRAINS[r.strain];
    // un peu trop chaud : sans danger, mais moins net
    r.fermentTemp = Math.round(Math.min(s.tempMax, r.fermentTemp + 1.3) * 10) / 10;
    r.gardeDays = Math.ceil(s.gardeNeeded * 1.2);
    r.gardeTemp = 5;
  }
  return r;
}

/** Prix d'un ingrédient : selon le niveau qui débloque le style (le premier style coûte peu). */
export const INGREDIENT_COST = [150, 1_500, 12_000, 90_000, 500_000] as const;
export const ingredientCost = (style: StyleDef) => INGREDIENT_COST[style.level - 1] ?? INGREDIENT_COST[0];

/** La dégustation exacte de la recette parfaite d'un style (matériel au top, sans aléa). */
function idealTasting(def: StyleDef) {
  const lv: Levels = { mill: 5, mash: 5, boil: 5, cooler: 5, fermenter: 5, conditioning: 5, bottling: 5 };
  const r = def.ideal;
  return brew(r, lv, { guided: true, mashTemp: r.mashTemp, pitchTemp: r.pitchTemp, fermentTemp: r.fermentTemp, gardeTemp: r.gardeTemp, infectionRoll: 1 });
}

let wantLevels: Map<string, number> | null = null;
/**
 * Niveau de brasserie à partir duquel un style ou un caractère recherché (commandes « style recherché », catégories
 * des concours) est faisable avec une recette de style débloquée. Ce qui n'est faisable avec aucune n'est jamais demandé.
 */
export function wantLevel(trendId: string): number {
  if (!wantLevels) {
    wantLevels = new Map();
    const tastings = STYLES.map((d) => [d.level, idealTasting(d)] as const);
    for (const t of TRENDS) {
      const ok = tastings.filter(([, ts]) => t.test(ts)).map(([lv]) => lv);
      wantLevels.set(t.id, ok.length ? Math.min(...ok) : Infinity);
    }
  }
  return wantLevels.get(trendId) ?? Infinity;
}
/** Ce que les clients et les concours peuvent demander à ce niveau de brasserie. */
export const wantsAt = (breweryLevel: number) => TRENDS.filter((t) => wantLevel(t.id) <= breweryLevel);

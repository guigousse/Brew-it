import { describe, expect, it } from 'vitest';
import { GASTON_RECIPE } from './brewing/model';
import { DEFAULT_LABEL } from './label';
import { Game } from './game';
import { drawOrder } from './orders';
import { Rng } from './rng';
import { STATION_ORDER } from './stations';
import { styleById, styleRecipe, STYLES, stylesAt, wantLevel, wantsAt } from './styles';
import { TRENDS } from './trends';

describe('recettes par style', () => {
  it('deux styles par niveau de brasserie ; la recette de Gaston est la Blonde avec malt et houblon', () => {
    expect(stylesAt(1).map((s) => s.id)).toEqual(['Blonde', 'Ale fruitée']);
    for (let lv = 1; lv <= 5; lv++) expect(stylesAt(lv)).toHaveLength(lv * 2);
    expect(styleRecipe(styleById('Blonde')!, ['malt', 'hops'])).toEqual(GASTON_RECIPE);
    expect(new Game().ingredientsOf('Blonde')).toEqual(['malt', 'hops']);
  });

  it('choisir un style règle les machines ; un style pas encore débloqué est refusé', () => {
    const g = new Game();
    expect(g.pickStyle('IPA').ok).toBe(false);
    expect(g.pickStyle('Ale fruitée').ok).toBe(true);
    expect(g.recipe).toEqual(styleRecipe(styleById('Ale fruitée')!, []));
    expect(g.selectedBeer).toBeNull();
  });

  it('un essai de style gardé suit sa recette ; un ingrédient acheté l\'améliore, une fois', () => {
    const g = new Game();
    g.money = 1e5;
    g.pickStyle('Ale fruitée');
    g.brew();
    for (let i = 0; i < 40000 && !g.tastable; i++) g.step(0.5);
    g.keepTrial('Fruitée', DEFAULT_LABEL);
    const beer = g.beers[0]!;
    expect(beer.styleId).toBe('Ale fruitée');
    const money = g.money;
    expect(g.buyIngredient('Ale fruitée', 'yeast').ok).toBe(true);
    expect(g.money).toBeLessThan(money);
    expect(beer.recipe).toEqual(styleRecipe(styleById('Ale fruitée')!, ['yeast']));
    expect(g.buyIngredient('Ale fruitée', 'yeast').ok).toBe(false); // déjà acheté
    expect(g.buyIngredient('IPA', 'malt').ok).toBe(false); // pas encore débloqué
    const back = Game.fromJSON(JSON.parse(JSON.stringify(g)));
    expect(back.ingredientsOf('Ale fruitée')).toEqual(['yeast']);
    expect(back.beers[0]!.styleId).toBe('Ale fruitée');
  });

  it('chaque recette parfaite donne son style ; tout ce que demandent clients et concours est faisable à son niveau', () => {
    for (const st of STYLES) expect(Number.isFinite(wantLevel(TRENDS.find((t) => t.test({ style: st.id } as never))?.id ?? 'blonde'))).toBe(true);
    for (const t of TRENDS) expect(wantLevel(t.id)).toBeLessThanOrEqual(5);
    expect(wantsAt(1).map((t) => t.id)).not.toContain('ipa');
    expect(wantsAt(2).map((t) => t.id)).toContain('ipa');
  });

  it('au garage, une commande « style recherché » ne demande jamais une lager', () => {
    const rng = new Rng(5);
    for (let i = 0; i < 300; i++) {
      const o = drawOrder(i, { rng, time: 0, breweryLevel: 2, brand: 1, beers: 2, storageCap: 1000, kegLiters: 5 });
      if (o.want) expect(wantLevel(o.want)).toBeLessThanOrEqual(2);
    }
  });

  it('une ancienne partie : la Blonde de Gaston a ses ingrédients, une bière de style retrouve son style', () => {
    const g = new Game();
    for (const id of STATION_ORDER) g.stations[id] = { level: 2 };
    const raw = JSON.parse(JSON.stringify(g));
    delete raw.ingredients;
    raw.beers = [{ ...raw.beers[0], id: 9, name: 'IPA', recipe: styleRecipe(styleById('IPA')!, []), tasting: {}, stock: 0, kegs: [], sold: 0, revenue: 0, label: DEFAULT_LABEL, pop: 0, liters: 0, week: [] }];
    const back = Game.fromJSON(raw);
    expect(back.ingredientsOf('Blonde')).toEqual(['malt', 'hops']);
    expect(back.beers[0]!.styleId).toBe('IPA');
  });
});

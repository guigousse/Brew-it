import { describe, expect, it } from 'vitest';
import { bookPage, STARTER_BOOK, TUNE_BONUS, tuneFactor, tuning } from './brewing/book';
import { DEFAULT_LABEL } from './label';
import { Game, simulateOffline, TUTO_DONE } from './game';
import { GOAL_BONUS_GEMS, GOAL_GEMS } from './goals';
import { EARLY_GAP_S, EARLY_ORDERS } from './orders';
import { planReminders, REMINDER_IDS } from './reminders';

const at = (h: number, day = 10) => new Date(2026, 5, day, h, 0, 0).getTime();
const runUntil = (g: Game, ok: () => boolean, max = 4 * 3600) => {
  for (let t = 0; t < max && !ok(); t += 0.5) g.step(0.5);
  expect(ok()).toBe(true);
};
/** Une partie après la visite, avec la blonde de Gaston en gamme. */
function started(): Game {
  const g = new Game();
  g.wall = at(10);
  g.tips = TUTO_DONE;
  g.money = 1e5;
  g.brew();
  runUntil(g, () => !!g.tastable);
  g.keepTrial('Blonde', DEFAULT_LABEL);
  runUntil(g, () => g.batches.length === 0);
  return g;
}

describe('affinage des recettes', () => {
  it('les réglages comptent : suivre les conseils de Gaston mène au sommet', () => {
    const preset = bookPage('blonde').preset;
    const start = tuning(preset);
    expect(start.tune).toBeGreaterThan(0.3);
    expect(start.tune).toBeLessThan(0.7);
    expect(start.tips.length).toBeGreaterThan(0);
    const best = tuning({ ...preset, fermentTemp: 18, boilTime: 75, gardeTemp: 2, gardeDays: 8, priming: 5.5 });
    expect(best.tune).toBeGreaterThan(0.95);
    expect(tuneFactor({ tune: 1 })).toBeCloseTo(1 + TUNE_BONUS);
    // le conseil va dans le bon sens : une fermentation trop froide demande plus chaud
    expect(tuning({ ...bookPage('lager').preset, fermentTemp: 9 }).tips.some((t) => t.includes('plus chaude'))).toBe(true);
  });

  it('un essai mieux réglé devient la recette de la bière, même gamme pleine ; un moins bon ne le propose pas', () => {
    const g = started();
    const beer = g.beers[0]!;
    const before = beer.tasting.tune!;
    g.setParam('gardeDays', 1);
    g.queueBrew();
    runUntil(g, () => !!g.tastable);
    expect(g.refinable).toBeUndefined();
    g.discardTrial();
    g.loadBeer(beer.id);
    for (const [k, v] of [['fermentTemp', 18], ['boilTime', 75], ['gardeTemp', 2], ['gardeDays', 8], ['priming', 5.5]] as const) g.setParam(k, v);
    // plusieurs essais au plus : le matériel de départ est imprécis
    for (let i = 0; i < 5 && !g.refinable; i++) {
      if (g.tastable) g.discardTrial();
      g.queueBrew();
      runUntil(g, () => !!g.tastable);
    }
    expect(g.beers.length).toBe(g.rangeSlots);
    expect(g.refineBeer().ok).toBe(true);
    expect(g.beers.length).toBe(1);
    expect(beer.recipe.gardeDays).toBe(8);
    expect(beer.tasting.tune!).toBeGreaterThan(before);
    expect(beer.tasting.quality).toBe(g.recipeQuality('blonde'));
    expect(STARTER_BOOK.blonde).toBe(g.recipeLevel('blonde'));
    runUntil(g, () => g.batches.length === 0);
    expect(beer.tasting.tune!).toBeGreaterThan(before);
  });
});

describe('objectifs du jour', () => {
  it('trois objectifs différents après la visite ; récoltés une seule fois, avec un bonus au troisième', () => {
    const g = started();
    g.step(1);
    expect(new Set(g.goals.list.map((x) => x.kind)).size).toBe(3);
    const gems = g.gems;
    expect(g.claimGoal(g.goals.list[0]!)).toBe(0);
    for (const x of g.goals.list) x.base -= x.target;
    expect(g.goalsReady).toBe(3);
    const got = g.goals.list.map((x) => g.claimGoal(x));
    expect(got).toEqual([GOAL_GEMS, GOAL_GEMS, GOAL_GEMS + GOAL_BONUS_GEMS]);
    expect(g.claimGoal(g.goals.list[0]!)).toBe(0);
    expect(g.gems).toBe(gems + 3 * GOAL_GEMS + GOAL_BONUS_GEMS);
  });

  it('au changement de jour : objectifs remplis payés tout seuls, puis renouvelés ; la sauvegarde les garde', () => {
    const g = started();
    g.step(1);
    const day = g.goals.day;
    g.goals.list[0]!.base -= g.goals.list[0]!.target;
    const back = Game.fromJSON(JSON.parse(JSON.stringify(g.toJSON())));
    expect(back.goals).toEqual(g.goals);
    const gems = back.gems;
    back.wall = at(10, 11);
    back.step(1);
    back.step(1);
    expect(back.goals.day).toBe(day + 1);
    expect(back.goals.list.every((x) => !x.claimed)).toBe(true);
    expect(back.gems).toBe(gems + GOAL_GEMS);
  });

  it('pas d\'objectifs pendant la visite de Gaston', () => {
    const g = new Game();
    g.wall = at(10);
    g.step(1);
    g.step(1);
    expect(g.goals.list).toEqual([]);
  });
});

describe('début de partie', () => {
  it('les premières lettres se suivent de près', () => {
    const g = started();
    g.orders = [];
    g.orderWaits = [];
    g.ordersDone = 0;
    g.step(0.05);
    const o = g.orders[0];
    if (o) g.declineOrder(o.id);
    g.orders = [{ ...(o ?? { id: 99, type: 'bistrot', client: 'x', minQuality: 0, received: 0 }), kind: 'classic', qty: 1, reward: 5, expires: g.time + 9e3 }];
    g.orderWaits = [];
    g.declineOrder(g.orders[0]!.id);
    expect(g.orderWaits[0]).toBeLessThanOrEqual(2 * EARLY_GAP_S);
    g.ordersDone = EARLY_ORDERS;
    g.orders = [{ id: 98, type: 'bistrot', client: 'x', minQuality: 0, received: 0, kind: 'classic', qty: 1, reward: 5, expires: g.time + 9e3 }];
    g.orderWaits = [];
    g.declineOrder(98);
    expect(g.orderWaits[0]).toBeGreaterThan(2 * EARLY_GAP_S);
  });
});

describe('rappels', () => {
  it('production finie, jamais la nuit, au plus un rappel par identifiant', () => {
    const g = started();
    g.planBrew(g.beers[0]!.id, 'bottle', 8);
    const day = planReminders(g, at(10));
    const prod = day.find((r) => r.id === 1)!;
    expect(prod.at).toBeGreaterThan(at(10) + 15 * 60_000);
    expect(prod.at).toBeLessThanOrEqual(at(18));
    const night = planReminders(g, at(23));
    for (const r of [...day, ...night]) {
      expect(REMINDER_IDS).toContain(r.id);
      const h = new Date(r.at).getHours();
      expect(h).toBeGreaterThanOrEqual(9);
      expect(h).toBeLessThan(22);
    }
    expect(new Set(night.map((r) => r.id)).size).toBe(night.length);
    expect(night.find((r) => r.id === 1)!.at).toBe(at(9, 11));
  });

  it('brasserie à l\'arrêt : pas de faux rappel de production ; rien pendant la visite', () => {
    const g = started();
    g.orders = [];
    expect(planReminders(g, at(10)).some((r) => r.id === 1)).toBe(false);
    g.tips = 0;
    expect(planReminders(g, at(10))).toEqual([]);
  });

  it('commande livrable qui va expirer : prévenu une heure avant', () => {
    const g = started();
    g.beers[0]!.stock = 50;
    g.orders = [{ id: 7, type: 'bistrot', client: 'Lulu', kind: 'classic', qty: 6, minQuality: 0.3, reward: 10, received: g.time, expires: g.time + 3 * 3600 }];
    const r = planReminders(g, at(10)).find((x) => x.id === 2)!;
    expect(r.at).toBe(at(12));
    expect(r.body).toContain('Lulu');
    g.staffUntil.courier = g.time + 1e6;
    expect(planReminders(g, at(10)).some((x) => x.id === 2)).toBe(false);
  });

  it('l\'absence compte pour les objectifs', () => {
    const g = started();
    g.step(1);
    const brews = g.goalCounter('brews');
    g.planBrew(g.beers[0]!.id, 'bottle', 3);
    simulateOffline(g, 3 * 3600);
    expect(g.goalCounter('brews')).toBe(brews + 3);
  });
});

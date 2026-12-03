/**
 * Recettes par style : le style obtenu et la qualité moyenne, selon les ingrédients et le niveau des machines.
 *   npx vite-node scripts/styles.ts
 */
import { brew, type Levels } from '../src/core/brewing/model';
import { executeAll } from '../src/core/brewing/execution';
import { Rng } from '../src/core/rng';
import { STYLES, styleRecipe, type IngredientId } from '../src/core/styles';

const N = Number(process.env.N ?? 400);
const rng = new Rng(7);
const rand = () => rng.next();
const combos: [string, IngredientId[]][] = [['aucun', []], ['malt', ['malt']], ['malt+houblon', ['malt', 'hops']], ['les 3', ['malt', 'hops', 'yeast']]];
for (const st of STYLES) {
  const line: string[] = [];
  for (const [name, own] of combos) {
    const r = styleRecipe(st, own);
    for (const lv of [3, 5]) {
      const levels = { mill: lv, mash: lv, boil: lv, cooler: lv, fermenter: lv, conditioning: lv, bottling: lv } as Levels;
      let q = 0, hit = 0;
      for (let i = 0; i < N; i++) {
        const t = brew(r, levels, executeAll(r, levels, rand));
        q += t.quality;
        if (t.style === st.id) hit++;
      }
      line.push(`${name}/n${lv} ${(q / N * 20).toFixed(1)}${hit < N * 0.95 ? ` (style ${Math.round(hit / N * 100)}%)` : ''}`);
    }
  }
  // exact, sans aléa
  const exact = brew(st.ideal, { mill: 5, mash: 5, boil: 5, cooler: 5, fermenter: 5, conditioning: 5, bottling: 5 }, { guided: true, mashTemp: st.ideal.mashTemp, pitchTemp: st.ideal.pitchTemp, fermentTemp: st.ideal.fermentTemp, gardeTemp: st.ideal.gardeTemp, infectionRoll: 1 });
  console.log(`${st.id.padEnd(12)} exact ${exact.style} ${(exact.quality * 20).toFixed(1)} abv ${exact.abv.toFixed(1)} ibu ${Math.round(exact.ibu)} ${exact.tips?.slice(0, 2).join(' | ') ?? ''}\n   ${line.join(' · ')}`);
}

import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { MemoryStorage, SaveManager } from './save';

const SLOT = 'brewit-retour-1';
const rich = (money: number) => Object.assign(new Game(), { money });

describe('sauvegarde', () => {
  it('sans sauvegarde : nouvelle partie', async () => {
    expect(await new SaveManager(new MemoryStorage()).load()).toBeNull();
  });

  it('sauvegarde principale illisible : reprend la copie de secours et garde le fichier abîmé', async () => {
    const st = new MemoryStorage();
    await new SaveManager(st).save(rich(4321), 1000);
    st.data.set(SLOT, '{"savedAt":1,"game":{"tronq');
    const r = await new SaveManager(st).load(2000);
    expect(r!.recovered).toBe(true);
    expect(r!.game.money).toBe(4321);
    expect(st.data.get(`${SLOT}-illisible`)).toContain('tronq');
  });

  it('sauvegarde principale disparue ou erreur de lecture : reprend la copie de secours', async () => {
    const st = new MemoryStorage();
    await new SaveManager(st).save(rich(99), 1000);
    st.data.delete(SLOT);
    expect((await new SaveManager(st).load())!.game.money).toBe(99);
    const read = st.read.bind(st);
    st.read = async (k) => { if (k === SLOT) throw new Error('disque'); return read(k); };
    expect((await new SaveManager(st).load())!.game.money).toBe(99);
  });

  it('la copie de secours se renouvelle toutes les 5 min, ou tout de suite après un achat', async () => {
    const st = new MemoryStorage();
    const m = new SaveManager(st);
    const saved = () => JSON.parse(st.data.get(`${SLOT}-secours`)!).game.money;
    await m.save(rich(1), 0);
    await m.save(rich(2), 60_000);
    expect(saved()).toBe(1);
    await m.save(rich(3), 61_000, true);
    expect(saved()).toBe(3);
    await m.save(rich(4), 400_000);
    expect(saved()).toBe(4);
  });
});

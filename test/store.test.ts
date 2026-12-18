import { describe, expect, it } from 'vitest';
import { AppError } from '../src/core/errors.js';
import { CLASSICS } from '../src/data/classics.js';
import { DEFAULT_TTL_MS, SessionStore, type SpinMode } from '../src/store/sessions.js';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

const alice = { tgId: 1, firstName: 'Алиса' };
const bob = { tgId: 2, firstName: 'Боб' };
const carol = { tgId: 3, firstName: 'Кэрол' };

function makeStore(opts: { ttlMs?: number; classicPool?: typeof CLASSICS } = {}) {
  let now = 1_700_000_000_000;
  const store = new SessionStore({
    now: () => now,
    rng: seededRng(42),
    ...(opts.ttlMs !== undefined ? { ttlMs: opts.ttlMs } : {}),
    ...(opts.classicPool ? { classicPool: opts.classicPool } : {}),
  });
  return { store, advance: (ms: number) => (now += ms) };
}

function expectAppError(fn: () => unknown, status: number, code: string) {
  try {
    fn();
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    const e = err as AppError;
    expect(e.status).toBe(status);
    expect(e.code).toBe(code);
    return;
  }
  throw new Error(`expected AppError ${code}`);
}

describe('SessionStore: participants & phases', () => {
  it('creates a session, joins idempotently and validates access', () => {
    const { store } = makeStore();
    const created = store.createSession(alice);
    expect(created.isCreator).toBe(true);
    expect(created.participants).toHaveLength(1);
    expect(created.phase).toBe('spinning');
    expect(created.mode).toBe('mix');

    const joined = store.joinSession(created.id, bob);
    expect(joined.participants.map((p) => p.firstName)).toEqual(['Алиса', 'Боб']);
    expect(joined.isCreator).toBe(false);
    expect(store.joinSession(created.id, bob).participants).toHaveLength(2);

    expect(store.joinSession(created.id, { tgId: 2, firstName: 'Бобр', username: 'bob' }).participants[1]).toMatchObject({
      firstName: 'Бобр',
      username: 'bob',
    });
    expectAppError(() => store.getState(created.id, 999), 403, 'NOT_PARTICIPANT');
    expectAppError(() => store.joinSession('nope-nope', bob), 404, 'SESSION_NOT_FOUND');
    expect(store.size).toBe(1);
  });

  it('spins in all modes and never duplicates the pool', () => {
    const drained = makeStore({ classicPool: CLASSICS.slice(0, 3) }).store;
    const d = drained.createSession(alice);
    drained.setMode(d.id, alice.tgId, 'classic');
    const keys = new Set<string>();
    for (let i = 0; i < 3; i++) {
      const r = drained.spin(d.id, alice.tgId);
      expect(r.cocktail.source).toBe('classic');
      expect(r.added).toBe(true);
      keys.add(r.key);
    }
    expect(keys.size).toBe(3);
    // Классика закончилась — рулетка не падает, а выдаёт сгенерированный коктейль.
    const extra = drained.spin(d.id, alice.tgId);
    expect(extra.cocktail.source).toBe('generated');
    expect(extra.poolSize).toBe(4);

    const { store } = makeStore({ classicPool: CLASSICS.slice(0, 200) });
    const s = store.createSession(alice);
    store.joinSession(s.id, bob);
    store.setMode(s.id, bob.tgId, 'classic');
    for (let i = 0; i < 4; i++) {
      const r = store.spin(s.id, alice.tgId);
      expect(r.cocktail.source).toBe('classic');
    }
    store.setMode(s.id, alice.tgId, 'generated');
    const g1 = store.spin(s.id, alice.tgId);
    const g2 = store.spin(s.id, bob.tgId);
    expect(g1.cocktail.source).toBe('generated');
    expect(g2.cocktail.source).toBe('generated');
    expect(g1.cocktail.name).not.toBe(g2.cocktail.name);

    store.setMode(s.id, alice.tgId, 'mix');
    const seen = new Map<string, 'classic' | 'generated'>();
    for (let i = 0; i < 20; i++) {
      const r = store.spin(s.id, alice.tgId);
      seen.set(r.key, r.cocktail.source);
    }
    expect(new Set(seen.values())).toEqual(new Set(['classic', 'generated']));
    // Все classic-ключи уникальны, generated-ключи тоже.
    expect(new Set(seen.keys()).size).toBe(seen.size);

    const state = store.getState(s.id, alice.tgId);
    expect(state.pool.length).toBe(4 + 2 + 20);
    expect(new Set(state.pool.map((p) => p.key)).size).toBe(state.pool.length);
    expectAppError(() => store.spin(s.id, 999), 403, 'NOT_PARTICIPANT');
  });

  it('blocks mode/spin/join once voting starts', () => {
    const { store } = makeStore();
    const s = store.createSession(alice);
    store.joinSession(s.id, bob);
    store.spin(s.id, alice.tgId);

    expectAppError(() => store.vote(s.id, alice.tgId, ['x']), 409, 'WRONG_PHASE');
    store.startVoting(s.id, bob.tgId);
    expectAppError(() => store.startVoting(s.id, alice.tgId), 409, 'WRONG_PHASE');
    expectAppError(() => store.spin(s.id, alice.tgId), 409, 'WRONG_PHASE');
    expectAppError(() => store.setMode(s.id, alice.tgId, 'classic' satisfies SpinMode), 409, 'WRONG_PHASE');
    expectAppError(() => store.joinSession(s.id, carol), 409, 'VOTING_STARTED');
    expectAppError(() => store.getState(s.id, carol.tgId), 403, 'NOT_PARTICIPANT');
  });

  it('requires a non-empty pool to start voting', () => {
    const { store } = makeStore();
    const s = store.createSession(alice);
    expectAppError(() => store.startVoting(s.id, alice.tgId), 409, 'EMPTY_POOL');
    expect(store.getState(s.id, alice.tgId).canStartVoting).toBe(false);
    store.spin(s.id, alice.tgId);
    expect(store.getState(s.id, alice.tgId).canStartVoting).toBe(true);
  });
});

describe('SessionStore: voting & results', () => {
  function setupVoting() {
    const { store, advance } = makeStore();
    const s = store.createSession(alice);
    store.joinSession(s.id, bob);
    store.joinSession(s.id, carol);
    advance(10);
    const a = store.spin(s.id, alice.tgId);
    advance(10);
    const b = store.spin(s.id, bob.tgId);
    advance(10);
    const c = store.spin(s.id, carol.tgId);
    advance(10);
    const d = store.spin(s.id, alice.tgId);
    store.startVoting(s.id, bob.tgId);
    return { store, id: s.id, keys: { a: a.key, b: b.key, c: c.key, d: d.key } };
  }

  it('snapshots voters, hides vote counts during voting, freezes late joiners', () => {
    const { store, id } = setupVoting();
    const state = store.getState(id, alice.tgId);
    expect(state.phase).toBe('voting');
    expect(state.votersCount).toBe(3);
    expect(state.votedCount).toBe(0);
    expect(state.pool.every((p) => p.votes === undefined)).toBe(true);
    expect(state.results).toBeUndefined();
    expect(state.canFinish).toBe(true);
    expect(store.getState(id, bob.tgId).canFinish).toBe(false);
    expectAppError(() => store.getState(id, 12345), 403, 'NOT_PARTICIPANT');
  });

  it('validates votes and enforces one immutable ballot', () => {
    const { store, id, keys } = setupVoting();
    expectAppError(() => store.vote(id, alice.tgId, []), 400, 'BAD_VOTE');
    expectAppError(() => store.vote(id, alice.tgId, [keys.a, keys.a]), 400, 'BAD_VOTE');
    expectAppError(() => store.vote(id, alice.tgId, ['nope']), 400, 'BAD_VOTE');
    expectAppError(() => store.vote(id, alice.tgId, ['k1', 'k2', 'k3', 'k4']), 400, 'BAD_VOTE');

    const s1 = store.vote(id, alice.tgId, [keys.a, keys.d]);
    expect(s1.myVote.sort()).toEqual([keys.a, keys.d].sort());
    expect(s1.votedCount).toBe(1);
    expect(s1.phase).toBe('voting');
    expectAppError(() => store.vote(id, alice.tgId, [keys.b]), 409, 'ALREADY_VOTED');

    // Голосовать можно за свои коктейли (Боб за свой b и за a).
    store.vote(id, bob.tgId, [keys.b, keys.a]);
    // Кэрол голосует последней — автозакрытие.
    const final = store.vote(id, carol.tgId, [keys.d, keys.a]);
    expect(final.phase).toBe('results');
    expect(final.votedCount).toBe(3);
    expect(final.finishedAt).toBeDefined();
    expectAppError(() => store.vote(id, 999, [keys.a]), 403, 'NOT_PARTICIPANT');
  });

  it('ranks results by votes with deterministic ties and stable ranks', () => {
    const { store, id, keys } = setupVoting();
    store.vote(id, alice.tgId, [keys.a, keys.d]);
    store.vote(id, bob.tgId, [keys.a, keys.b]);
    const final = store.vote(id, carol.tgId, [keys.a, keys.d]);
    const results = final.results!;
    // a: 3 голоса; d: 2 (добавлен раньше b); b: 1; c: 0.
    expect(results.map((r) => r.key)).toEqual([keys.a, keys.d, keys.b, keys.c]);
    expect(results.map((r) => r.votes)).toEqual([3, 2, 1, 0]);
    expect(results.map((r) => r.rank)).toEqual([1, 2, 3, 4]);
    expect(results[0]!.votedByMe).toBe(true);
    expect(results.find((r) => r.key === keys.c)!.votedByMe).toBe(false);
    expect(final.pool.find((p) => p.key === keys.a)!.votes).toBe(3);
    expect(store.getResults(id, carol.tgId).results).toHaveLength(4);
  });

  it('gives equal rank on ties and breaks ties by addedAt', () => {
    const { store, id, keys } = setupVoting();
    store.vote(id, alice.tgId, [keys.c]);
    store.vote(id, bob.tgId, [keys.c]);
    const final = store.vote(id, carol.tgId, [keys.b]);
    // c: 2; b: 1 (раньше a и d); a: 0 (раньше d); d: 0.
    expect(final.results!.map((r) => [r.key, r.votes, r.rank])).toEqual([
      [keys.c, 2, 1],
      [keys.b, 1, 2],
      [keys.a, 0, 3],
      [keys.d, 0, 3],
    ]);
  });

  it('lets only the creator finish early, and only during voting', () => {
    const { store, id, keys } = setupVoting();
    expectAppError(() => store.finish(id, bob.tgId), 403, 'NOT_CREATOR');
    expectAppError(() => store.finish(id, 777), 403, 'NOT_PARTICIPANT');
    store.vote(id, alice.tgId, [keys.a]);
    const finished = store.finish(id, alice.tgId);
    expect(finished.phase).toBe('results');
    expect(finished.results![0]!.votes).toBe(1);
    expectAppError(() => store.finish(id, alice.tgId), 409, 'WRONG_PHASE');
    expectAppError(() => store.joinSession(id, { tgId: 555, firstName: 'Поздний' }), 409, 'RESULTS_CLOSED');

    const { store: store2 } = makeStore();
    const s2 = store2.createSession(alice);
    store2.spin(s2.id, alice.tgId);
    expectAppError(() => store2.finish(s2.id, alice.tgId), 409, 'WRONG_PHASE');
    expectAppError(() => store2.getResults(s2.id, alice.tgId), 409, 'WRONG_PHASE');
  });

  it('does not auto-close while someone from the snapshot has not voted', () => {
    const { store, id, keys } = setupVoting();
    store.vote(id, alice.tgId, [keys.a]);
    const afterTwo = store.vote(id, bob.tgId, [keys.b]);
    expect(afterTwo.phase).toBe('voting');
    expect(afterTwo.votedCount).toBe(2);
    expect(afterTwo.pool.find((p) => p.key === keys.a)!.votes).toBeUndefined();
  });
});

describe('SessionStore: TTL', () => {
  it('expires sessions after TTL and cleanup removes them', () => {
    const { store, advance } = makeStore();
    const created = store.createSession(alice);
    advance(DEFAULT_TTL_MS + 1);
    expectAppError(() => store.getState(created.id, alice.tgId), 404, 'SESSION_NOT_FOUND');
    expect(store.size).toBe(0);

    const s2 = store.createSession(alice);
    const s3 = store.createSession(bob);
    advance(DEFAULT_TTL_MS - 10);
    store.getState(s3.id, bob.tgId); // трогаем — продлеваем TTL
    advance(20); // s2 прожила TTL+10, s3 — всего 20 мс после продления
    expect(store.cleanup()).toBe(1);
    expect(store.getState(s3.id, bob.tgId).id).toBe(s3.id);
    expectAppError(() => store.getState(s2.id, alice.tgId), 404, 'SESSION_NOT_FOUND');
  });
});

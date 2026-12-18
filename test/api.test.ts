import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createServerApp } from '../src/server.js';

const TOKEN = '123456:TEST_TOKEN_FOR_UNIT_TESTS';
const PUBLIC_URL = 'https://cocktails.example.test';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function signInitData(user: { id: number; first_name: string; username?: string }, opts: { authDate?: number; token?: string } = {}) {
  const params = new URLSearchParams({
    auth_date: String(opts.authDate ?? Math.floor(Date.now() / 1000)),
    query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
    user: JSON.stringify({ id: user.id, first_name: user.first_name, ...(user.username ? { username: user.username } : {}) }),
  });
  const dcs = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(opts.token ?? TOKEN).digest();
  const hash = createHmac('sha256', secret).update(dcs).digest('hex');
  params.set('hash', hash);
  return params.toString();
}

const alice = { id: 1001, first_name: 'Алиса', username: 'alice' };
const bob = { id: 1002, first_name: 'Боб' };
const carol = { id: 1003, first_name: 'Кэрол' };

function auth(user: { id: number; first_name: string; username?: string }) {
  return { authorization: `tma ${signInitData(user)}`, 'content-type': 'application/json' };
}

function makeApp() {
  return createServerApp({
    botToken: TOKEN,
    publicUrl: PUBLIC_URL,
    botUsername: 'cocktail_test_bot',
    storeOptions: { rng: seededRng(11) },
  });
}

describe('API: auth & health', () => {
  it('responds to health and rejects bad initData', async () => {
    const { app } = makeApp();
    const health = await app.request('/health');
    expect(health.status).toBe(200);
    expect(await health.json()).toMatchObject({ ok: true, sessions: 0 });

    const noAuth = await app.request('/api/sessions', { method: 'POST' });
    expect(noAuth.status).toBe(401);
    expect(await noAuth.json()).toMatchObject({ code: 'UNAUTHORIZED' });

    const valid = signInitData(alice);
    const tampered = valid.replace(/hash=[0-9a-f]+/, `hash=${'0'.repeat(64)}`);
    const bad = await app.request('/api/sessions', { method: 'POST', headers: { authorization: `tma ${tampered}` } });
    expect(bad.status).toBe(401);

    const wrongToken = signInitData(alice, { token: '999:OTHER' });
    const wrong = await app.request('/api/sessions', { method: 'POST', headers: { authorization: `tma ${wrongToken}` } });
    expect(wrong.status).toBe(401);

    const old = signInitData(alice, { authDate: Math.floor(Date.now() / 1000) - 7200 });
    const expired = await app.request('/api/sessions', { method: 'POST', headers: { authorization: `tma ${old}` } });
    expect(expired.status).toBe(401);

    const future = signInitData(alice, { authDate: Math.floor(Date.now() / 1000) + 3600 });
    const notYet = await app.request('/api/sessions', { method: 'POST', headers: { authorization: `tma ${future}` } });
    expect(notYet.status).toBe(401);

    const devHeader = await app.request('/api/sessions', {
      method: 'POST',
      headers: { authorization: 'tma-dev 5:%D0%90%D0%BD%D1%8F' },
    });
    expect(devHeader.status).toBe(401);
  });

  it('returns JSON 404 for unknown API routes and supports dev auth without bot token', async () => {
    const { app } = createServerApp({ publicUrl: 'https://dev.example.test', storeOptions: { rng: seededRng(1) } });
    const create = await app.request('/api/sessions', {
      method: 'POST',
      headers: { authorization: 'tma-dev 42:%D0%90%D0%BD%D1%8F' },
    });
    expect(create.status).toBe(201);
    const body = (await create.json()) as { session: { id: string; isCreator: boolean; inviteLink: string; participants: Array<{ firstName: string }> } };
    expect(body.session.isCreator).toBe(true);
    expect(body.session.participants[0]!.firstName).toBe('Аня');
    expect(body.session.inviteLink).toBe(`https://dev.example.test/?s=${body.session.id}`);

    const missing = await app.request('/api/nope', { headers: { authorization: 'tma-dev 42' } });
    expect(missing.status).toBe(404);
    expect(await missing.json()).toMatchObject({ code: 'NOT_FOUND' });

    const outside = await app.request('/api/sessions', { method: 'POST', headers: { authorization: 'tma-dev 999999999999999999999' } });
    expect(outside.status).toBe(401);
  });
});

describe('API: full roulette cycle', () => {
  it('runs create → join → spin → vote → results and enforces phases', async () => {
    const { app } = makeApp();

    const created = await app.request('/api/sessions', { method: 'POST', headers: auth(alice) });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as { session: { id: string; inviteLink: string } };
    const id = createdBody.session.id;
    expect(createdBody.session.inviteLink).toBe(`https://t.me/cocktail_test_bot?startapp=s_${id}`);

    // Кэрол ещё не в сессии.
    const outsider = await app.request(`/api/sessions/${id}`, { headers: auth(carol) });
    expect(outsider.status).toBe(403);
    expect(await outsider.json()).toMatchObject({ code: 'NOT_PARTICIPANT' });
    const outsiderSpin = await app.request(`/api/sessions/${id}/spin`, { method: 'POST', headers: auth(carol) });
    expect(outsiderSpin.status).toBe(403);

    // Пустой пул — голосование не стартует.
    const emptyStart = await app.request(`/api/sessions/${id}/start-voting`, { method: 'POST', headers: auth(alice) });
    expect(emptyStart.status).toBe(409);
    expect(await emptyStart.json()).toMatchObject({ code: 'EMPTY_POOL' });

    const joined = await app.request(`/api/sessions/${id}/join`, { method: 'POST', headers: auth(bob) });
    expect(joined.status).toBe(200);
    expect(((await joined.json()) as { session: { participants: unknown[] } }).session.participants).toHaveLength(2);

    // Режим classic.
    const badMode = await app.request(`/api/sessions/${id}/mode`, {
      method: 'POST',
      headers: auth(bob),
      body: JSON.stringify({ mode: 'crazy' }),
    });
    expect(badMode.status).toBe(400);
    const mode = await app.request(`/api/sessions/${id}/mode`, {
      method: 'POST',
      headers: auth(bob),
      body: JSON.stringify({ mode: 'classic' }),
    });
    expect(mode.status).toBe(200);

    const spin1 = await app.request(`/api/sessions/${id}/spin`, { method: 'POST', headers: auth(alice) });
    expect(spin1.status).toBe(200);
    const spin1Body = (await spin1.json()) as { spin: { key: string; cocktail: { source: string; name: string; id: string } }; session: { pool: Array<{ key: string; votes?: number }> } };
    expect(spin1Body.spin.cocktail.source).toBe('classic');
    expect(spin1Body.spin.key).toBe(`classic:${spin1Body.spin.cocktail.id}`);
    expect(spin1Body.session.pool).toHaveLength(1);
    expect(spin1Body.session.pool[0]!.votes).toBeUndefined();

    const spin2 = await app.request(`/api/sessions/${id}/spin`, { method: 'POST', headers: auth(bob) });
    const spin2Body = (await spin2.json()) as { spin: { key: string } };
    expect(spin2Body.spin.key).not.toBe(spin1Body.spin.key);
    const keyA = spin1Body.spin.key;
    const keyB = spin2Body.spin.key;

    const started = await app.request(`/api/sessions/${id}/start-voting`, { method: 'POST', headers: auth(bob) });
    expect(started.status).toBe(200);
    const startedBody = (await started.json()) as { session: { phase: string; votersCount: number } };
    expect(startedBody.session.phase).toBe('voting');
    expect(startedBody.session.votersCount).toBe(2);

    // Поздний вход и крутка закрыты.
    const lateJoin = await app.request(`/api/sessions/${id}/join`, { method: 'POST', headers: auth(carol) });
    expect(lateJoin.status).toBe(409);
    expect(await lateJoin.json()).toMatchObject({ code: 'VOTING_STARTED' });
    const lateSpin = await app.request(`/api/sessions/${id}/spin`, { method: 'POST', headers: auth(alice) });
    expect(lateSpin.status).toBe(409);
    expect(await lateSpin.json()).toMatchObject({ code: 'WRONG_PHASE' });

    // Валидация голоса.
    const tooMany = await app.request(`/api/sessions/${id}/vote`, {
      method: 'POST',
      headers: auth(alice),
      body: JSON.stringify({ keys: ['a', 'b', 'c', 'd'] }),
    });
    expect(tooMany.status).toBe(400);
    const badJson = await app.request(`/api/sessions/${id}/vote`, { method: 'POST', headers: auth(alice), body: '{oops' });
    expect(badJson.status).toBe(400);
    expect(await badJson.json()).toMatchObject({ code: 'BAD_REQUEST' });
    const unknownKey = await app.request(`/api/sessions/${id}/vote`, {
      method: 'POST',
      headers: auth(alice),
      body: JSON.stringify({ keys: ['classic:nope'] }),
    });
    expect(unknownKey.status).toBe(400);
    expect(await unknownKey.json()).toMatchObject({ code: 'BAD_VOTE' });

    // Боб голосует первым, Алиса — второй, автозакрытие.
    const voteBob = await app.request(`/api/sessions/${id}/vote`, {
      method: 'POST',
      headers: auth(bob),
      body: JSON.stringify({ keys: [keyA] }),
    });
    expect(voteBob.status).toBe(200);
    const voteBobBody = (await voteBob.json()) as { session: { phase: string; votedCount: number; myVote: string[] } };
    expect(voteBobBody.session.phase).toBe('voting');
    expect(voteBobBody.session.votedCount).toBe(1);
    expect(voteBobBody.session.myVote).toEqual([keyA]);

    const revote = await app.request(`/api/sessions/${id}/vote`, {
      method: 'POST',
      headers: auth(bob),
      body: JSON.stringify({ keys: [keyB] }),
    });
    expect(revote.status).toBe(409);
    expect(await revote.json()).toMatchObject({ code: 'ALREADY_VOTED' });

    const earlyResults = await app.request(`/api/sessions/${id}/results`, { headers: auth(bob) });
    expect(earlyResults.status).toBe(409);

    const voteAlice = await app.request(`/api/sessions/${id}/vote`, {
      method: 'POST',
      headers: auth(alice),
      body: JSON.stringify({ keys: [keyA, keyB] }),
    });
    expect(voteAlice.status).toBe(200);
    const finalBody = (await voteAlice.json()) as {
      session: { phase: string; results: Array<{ key: string; votes: number; rank: number }>; pool: Array<{ key: string; votes?: number }> };
    };
    expect(finalBody.session.phase).toBe('results');
    expect(finalBody.session.results).toEqual([
      expect.objectContaining({ key: keyA, votes: 2, rank: 1 }),
      expect.objectContaining({ key: keyB, votes: 1, rank: 2 }),
    ]);

    const results = await app.request(`/api/sessions/${id}/results`, { headers: auth(alice) });
    expect(results.status).toBe(200);
    const resultsBody = (await results.json()) as { results: Array<{ key: string }> };
    expect(resultsBody.results[0]!.key).toBe(keyA);
  });

  it('allows only the creator to finish early and validates requests', async () => {
    const { app } = makeApp();
    const created = (await (await app.request('/api/sessions', { method: 'POST', headers: auth(alice) })).json()) as { session: { id: string } };
    const id = created.session.id;
    await app.request(`/api/sessions/${id}/join`, { method: 'POST', headers: auth(bob) });
    const spin = (await (await app.request(`/api/sessions/${id}/spin`, { method: 'POST', headers: auth(alice) })).json()) as { spin: { key: string } };

    const modeNoBody = await app.request(`/api/sessions/${id}/mode`, { method: 'POST', headers: auth(alice) });
    expect(modeNoBody.status).toBe(400);

    const finishTooEarly = await app.request(`/api/sessions/${id}/finish`, { method: 'POST', headers: auth(alice) });
    expect(finishTooEarly.status).toBe(409);
    expect(await finishTooEarly.json()).toMatchObject({ code: 'WRONG_PHASE' });

    await app.request(`/api/sessions/${id}/start-voting`, { method: 'POST', headers: auth(alice) });
    const notCreator = await app.request(`/api/sessions/${id}/finish`, { method: 'POST', headers: auth(bob) });
    expect(notCreator.status).toBe(403);
    expect(await notCreator.json()).toMatchObject({ code: 'NOT_CREATOR' });

    await app.request(`/api/sessions/${id}/vote`, {
      method: 'POST',
      headers: auth(alice),
      body: JSON.stringify({ keys: [spin.spin.key] }),
    });
    const finished = await app.request(`/api/sessions/${id}/finish`, { method: 'POST', headers: auth(alice) });
    expect(finished.status).toBe(200);
    const body = (await finished.json()) as { session: { phase: string; canFinish: boolean; results: Array<{ votes: number }> } };
    expect(body.session.phase).toBe('results');
    expect(body.session.canFinish).toBe(false);
    expect(body.session.results[0]!.votes).toBe(1);

    const notFound = await app.request('/api/sessions/doesnotexist', { headers: auth(alice) });
    expect(notFound.status).toBe(404);
    expect(await notFound.json()).toMatchObject({ code: 'SESSION_NOT_FOUND' });
  });
});

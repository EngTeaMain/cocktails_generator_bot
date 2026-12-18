import { randomBytes } from 'node:crypto';
import { AppError } from '../core/errors.js';
import { generateCocktail, type Rng } from '../core/generator.js';
import type { Cocktail } from '../core/types.js';
import { MAX_VOTES } from '../core/types.js';
import { CLASSICS } from '../data/classics.js';

export type Phase = 'spinning' | 'voting' | 'results';
export type SpinMode = 'mix' | 'classic' | 'generated';
export const SPIN_MODES: readonly SpinMode[] = ['mix', 'classic', 'generated'];
export { MAX_VOTES };
export const DEFAULT_TTL_MS = 12 * 60 * 60 * 1000;
export const SESSION_ID_RE = /^[A-Za-z0-9_-]{4,32}$/;

export interface TelegramProfile {
  tgId: number;
  firstName: string;
  username?: string;
}

export interface Participant {
  tgId: number;
  firstName: string;
  username?: string;
  isCreator: boolean;
  voted: boolean;
}

export interface PoolItem {
  key: string;
  cocktail: Cocktail;
  addedBy: number;
  addedAt: number;
  votes: number[];
}

export interface Session {
  id: string;
  creatorId: number;
  phase: Phase;
  mode: SpinMode;
  participants: Participant[];
  voters: number[];
  pool: PoolItem[];
  createdAt: number;
  updatedAt: number;
  finishedAt?: number;
}

export interface PoolItemView {
  key: string;
  cocktail: Cocktail;
  addedBy: { tgId: number; firstName: string };
  addedAt: number;
  votes?: number;
  votedByMe?: boolean;
}

export interface ResultsItem extends PoolItemView {
  votes: number;
  rank: number;
}

export interface SessionState {
  id: string;
  phase: Phase;
  mode: SpinMode;
  isCreator: boolean;
  participants: Array<Pick<Participant, 'tgId' | 'firstName' | 'username' | 'isCreator' | 'voted'>>;
  pool: PoolItemView[];
  votersCount: number;
  votedCount: number;
  myVote: string[];
  canStartVoting: boolean;
  canFinish: boolean;
  createdAt: number;
  updatedAt: number;
  finishedAt?: number;
  results?: ResultsItem[];
}

export interface SpinResult {
  cocktail: Cocktail;
  key: string;
  added: boolean;
  poolSize: number;
}

export interface StoreOptions {
  now?: () => number;
  rng?: Rng;
  ttlMs?: number;
  classicPool?: readonly Cocktail[];
}

export class SessionStore {
  private readonly sessions = new Map<string, Session>();
  private readonly now: () => number;
  private readonly rng: Rng;
  private readonly ttlMs: number;
  private readonly classics: readonly Cocktail[];
  private timer: NodeJS.Timeout | null = null;

  constructor(options: StoreOptions = {}) {
    this.now = options.now ?? Date.now;
    this.rng = options.rng ?? Math.random;
    this.ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
    this.classics = options.classicPool ?? CLASSICS;
  }

  get size(): number {
    return this.sessions.size;
  }

  private newId(): string {
    for (let i = 0; i < 10; i++) {
      const id = randomBytes(6).toString('base64url');
      if (!this.sessions.has(id)) return id;
    }
    throw new AppError(500, 'ID_FAILED', 'Не удалось создать сессию');
  }

  private isValid(s: Session): boolean {
    return this.now() - s.updatedAt <= this.ttlMs;
  }

  private requireSession(id: string): Session {
    const s = SESSION_ID_RE.test(id) ? this.sessions.get(id) : undefined;
    if (!s) throw new AppError(404, 'SESSION_NOT_FOUND', 'Сессия не найдена или уже истекла');
    if (!this.isValid(s)) {
      this.sessions.delete(id);
      throw new AppError(404, 'SESSION_NOT_FOUND', 'Сессия не найдена или уже истекла');
    }
    return s;
  }

  private requireParticipant(s: Session, tgId: number): Participant {
    const p = s.participants.find((x) => x.tgId === tgId);
    if (!p) throw new AppError(403, 'NOT_PARTICIPANT', 'Вы не участвуете в этой сессии');
    return p;
  }

  private requirePhase(s: Session, phase: Phase, message: string): void {
    if (s.phase !== phase) throw new AppError(409, 'WRONG_PHASE', message);
  }

  private touch(s: Session): void {
    s.updatedAt = this.now();
  }

  createSession(profile: TelegramProfile): SessionState {
    const now = this.now();
    const s: Session = {
      id: this.newId(),
      creatorId: profile.tgId,
      phase: 'spinning',
      mode: 'mix',
      participants: [
        {
          tgId: profile.tgId,
          firstName: profile.firstName,
          ...(profile.username ? { username: profile.username } : {}),
          isCreator: true,
          voted: false,
        },
      ],
      voters: [],
      pool: [],
      createdAt: now,
      updatedAt: now,
    };
    this.sessions.set(s.id, s);
    return this.state(s, profile.tgId);
  }

  joinSession(id: string, profile: TelegramProfile): SessionState {
    const s = this.requireSession(id);
    const existing = s.participants.find((p) => p.tgId === profile.tgId);
    if (existing) {
      existing.firstName = profile.firstName;
      if (profile.username) existing.username = profile.username;
      this.touch(s);
      return this.state(s, profile.tgId);
    }
    if (s.phase === 'voting') {
      throw new AppError(409, 'VOTING_STARTED', 'Голосование уже идёт — присоединиться нельзя');
    }
    if (s.phase === 'results') {
      throw new AppError(409, 'RESULTS_CLOSED', 'Сессия уже завершена');
    }
    s.participants.push({
      tgId: profile.tgId,
      firstName: profile.firstName,
      ...(profile.username ? { username: profile.username } : {}),
      isCreator: false,
      voted: false,
    });
    this.touch(s);
    return this.state(s, profile.tgId);
  }

  getState(id: string, tgId: number): SessionState {
    const s = this.requireSession(id);
    this.requireParticipant(s, tgId);
    this.touch(s);
    return this.state(s, tgId);
  }

  setMode(id: string, tgId: number, mode: SpinMode): SessionState {
    const s = this.requireSession(id);
    this.requireParticipant(s, tgId);
    this.requirePhase(s, 'spinning', 'Сменить режим можно только до начала голосования');
    s.mode = mode;
    this.touch(s);
    return this.state(s, tgId);
  }

  spin(id: string, tgId: number): SpinResult {
    const s = this.requireSession(id);
    this.requireParticipant(s, tgId);
    this.requirePhase(s, 'spinning', 'Рулетка доступна только до начала голосования');

    let source: 'classic' | 'generated';
    if (s.mode === 'classic') source = 'classic';
    else if (s.mode === 'generated') source = 'generated';
    else source = this.rng() < 0.5 ? 'classic' : 'generated';

    let cocktail: Cocktail | null = null;
    if (source === 'classic') {
      const used = new Set(s.pool.map((p) => p.key));
      const available = this.classics.filter((c) => !used.has(`classic:${c.id}`));
      if (available.length > 0) {
        const idx = Math.min(available.length - 1, Math.floor(this.rng() * available.length));
        cocktail = available[idx]!;
      }
    }
    if (!cocktail) {
      const excludeNames = new Set(s.pool.map((p) => p.cocktail.name));
      cocktail = generateCocktail({ rng: this.rng, excludeNames });
    }

    const key = `${cocktail.source}:${cocktail.id}`;
    const existing = s.pool.find((p) => p.key === key);
    if (existing) {
      return { cocktail: existing.cocktail, key: existing.key, added: false, poolSize: s.pool.length };
    }
    const item: PoolItem = {
      key,
      cocktail,
      addedBy: tgId,
      addedAt: this.now(),
      votes: [],
    };
    s.pool.push(item);
    this.touch(s);
    return { cocktail, key, added: true, poolSize: s.pool.length };
  }

  startVoting(id: string, tgId: number): SessionState {
    const s = this.requireSession(id);
    this.requireParticipant(s, tgId);
    this.requirePhase(s, 'spinning', 'Голосование уже началось или сессия завершена');
    if (s.pool.length === 0) {
      throw new AppError(409, 'EMPTY_POOL', 'Сначала нужно накрутить хотя бы один коктейль');
    }
    s.phase = 'voting';
    s.voters = s.participants.map((p) => p.tgId);
    for (const p of s.participants) p.voted = false;
    for (const item of s.pool) item.votes = [];
    this.touch(s);
    return this.state(s, tgId);
  }

  vote(id: string, tgId: number, keys: string[]): SessionState {
    const s = this.requireSession(id);
    const p = this.requireParticipant(s, tgId);
    if (s.phase !== 'voting') {
      throw new AppError(
        409,
        'WRONG_PHASE',
        s.phase === 'spinning' ? 'Голосование ещё не начато' : 'Голосование уже завершено',
      );
    }
    if (p.voted) throw new AppError(409, 'ALREADY_VOTED', 'Вы уже отправили голос');
    if (!s.voters.includes(tgId)) {
      throw new AppError(403, 'NOT_VOTER', 'Вы не входите в список голосующих');
    }
    if (keys.length < 1 || keys.length > MAX_VOTES) {
      throw new AppError(400, 'BAD_VOTE', `Выберите от 1 до ${MAX_VOTES} коктейлей`);
    }
    const unique = new Set(keys);
    if (unique.size !== keys.length) {
      throw new AppError(400, 'BAD_VOTE', 'Коктейли в голосе не должны повторяться');
    }
    for (const key of keys) {
      if (!s.pool.some((item) => item.key === key)) {
        throw new AppError(400, 'BAD_VOTE', 'Такого коктейля нет в пуле');
      }
    }
    for (const key of keys) {
      s.pool.find((item) => item.key === key)!.votes.push(tgId);
    }
    p.voted = true;
    const allVoted = s.voters.every((voterId) => s.participants.find((x) => x.tgId === voterId)?.voted);
    if (allVoted) {
      s.phase = 'results';
      s.finishedAt = this.now();
    }
    this.touch(s);
    return this.state(s, tgId);
  }

  finish(id: string, tgId: number): SessionState {
    const s = this.requireSession(id);
    this.requireParticipant(s, tgId);
    if (s.creatorId !== tgId) {
      throw new AppError(403, 'NOT_CREATOR', 'Завершить голосование может только создатель сессии');
    }
    if (s.phase !== 'voting') {
      throw new AppError(
        409,
        'WRONG_PHASE',
        s.phase === 'spinning' ? 'Голосование ещё не начато' : 'Голосование уже завершено',
      );
    }
    s.phase = 'results';
    s.finishedAt = this.now();
    this.touch(s);
    return this.state(s, tgId);
  }

  getResults(id: string, tgId: number): SessionState {
    const s = this.requireSession(id);
    this.requireParticipant(s, tgId);
    if (s.phase !== 'results') {
      throw new AppError(409, 'WRONG_PHASE', 'Итоги доступны после завершения голосования');
    }
    return this.state(s, tgId);
  }

  deleteSession(id: string): void {
    this.sessions.delete(id);
  }

  /** Удаляет сессии старше TTL. Возвращает число удалённых. */
  cleanup(): number {
    let removed = 0;
    for (const [id, s] of this.sessions) {
      if (this.now() - s.updatedAt > this.ttlMs) {
        this.sessions.delete(id);
        removed++;
      }
    }
    return removed;
  }

  /** Запускает фоновую очистку; таймер не держит процесс. */
  startCleanup(intervalMs = 10 * 60 * 1000): () => void {
    if (this.timer) return () => this.stopCleanup();
    this.timer = setInterval(() => {
      try {
        this.cleanup();
      } catch (err) {
        console.error('[store] cleanup failed', err);
      }
    }, intervalMs);
    this.timer.unref?.();
    return () => this.stopCleanup();
  }

  stopCleanup(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private state(s: Session, tgId: number): SessionState {
    const isParticipant = s.participants.some((p) => p.tgId === tgId);
    const showVotes = s.phase === 'results';
    const voterSet = new Set(s.voters);
    const votedCount = s.voters.filter((voterId) => s.participants.find((x) => x.tgId === voterId)?.voted).length;
    const myVote = isParticipant ? s.pool.filter((item) => item.votes.includes(tgId)).map((item) => item.key) : [];

    const nameOf = (id: number) => s.participants.find((p) => p.tgId === id)?.firstName ?? 'Гость';
    const pool: PoolItemView[] = s.pool.map((item) => ({
      key: item.key,
      cocktail: item.cocktail,
      addedBy: { tgId: item.addedBy, firstName: nameOf(item.addedBy) },
      addedAt: item.addedAt,
      ...(showVotes ? { votes: item.votes.length, votedByMe: item.votes.includes(tgId) } : {}),
    }));

    let results: ResultsItem[] | undefined;
    if (showVotes) {
      const sorted = [...s.pool].sort(
        (a, b) => b.votes.length - a.votes.length || a.addedAt - b.addedAt || a.key.localeCompare(b.key),
      );
      let lastVotes = -1;
      let lastRank = 0;
      results = sorted.map((item, idx) => {
        const rank = item.votes.length === lastVotes ? lastRank : idx + 1;
        lastVotes = item.votes.length;
        lastRank = rank;
        return {
          key: item.key,
          cocktail: item.cocktail,
          addedBy: { tgId: item.addedBy, firstName: nameOf(item.addedBy) },
          addedAt: item.addedAt,
          votes: item.votes.length,
          votedByMe: item.votes.includes(tgId),
          rank,
        };
      });
    }

    return {
      id: s.id,
      phase: s.phase,
      mode: s.mode,
      isCreator: s.creatorId === tgId,
      participants: s.participants.map((p) => ({
        tgId: p.tgId,
        firstName: p.firstName,
        ...(p.username ? { username: p.username } : {}),
        isCreator: p.isCreator,
        voted: p.voted,
      })),
      pool,
      votersCount: voterSet.size,
      votedCount,
      myVote,
      canStartVoting: s.phase === 'spinning' && s.pool.length > 0 && isParticipant,
      canFinish: s.phase === 'voting' && s.creatorId === tgId,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      ...(s.finishedAt !== undefined ? { finishedAt: s.finishedAt } : {}),
      ...(results ? { results } : {}),
    };
  }
}

// Zero-dependency game server (Node 22+): auth, cloud saves and static file serving.
//   node server/index.mjs
// Env: PORT (3001), DB_PATH (./data/game.db), SUPERUSER_NAME, SUPERUSER_PASS
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const PORT = Number(process.env.PORT) || 3001;
const DB_PATH = path.resolve(process.env.DB_PATH || './data/game.db');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT, 'dist');

const MAX_BODY_BYTES = 8 * 1024 * 1024; // saves hold a 200-entry ledger, so a few hundred KB at most
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,24}$/;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;
// A forced-out player may still upload a final save for this long. Clients poll every 15 s (slower in a
// background tab) and then need time to upload, so it has to be well over the poll interval.
const FINAL_SAVE_WINDOW_MS = Number(process.env.FINAL_SAVE_WINDOW_MS) || 90_000;
const ACTIVE_PLAYER_MS = 90_000;
const MAX_NOTICE_LENGTH = 300;
const MAX_ANNOUNCEMENT_LENGTH = 600;
const ANNOUNCEMENT_STYLES = ['static', 'ticker', 'rotate'];
const MARKET_EVENT_KINDS = ['fuel_price_hike', 'fuel_price_cut', 'electricity_tariff_hike', 'holiday_rush', 'flooding', 'low_season'];
const PUSH_EVENT_KINDS = [...MARKET_EVENT_KINDS, 'cash_gift', 'reputation_bonus', 'vip_offer', 'relief_mission'];
/** Kinds that carry a number, with the range the superuser may send */
const PUSH_AMOUNTS = { cash_gift: [100_000, 10_000_000_000], reputation_bonus: [1, 50] };
const PUSH_EXPIRY_HOURS = [1, 24, 168];
const SEVERITIES = ['info', 'warning', 'critical'];
const FEEDBACK_CATEGORIES = ['suggestion', 'bug', 'balance', 'other'];
const FEEDBACK_STATUSES = ['unread', 'read', 'resolved'];
const MAX_FEEDBACK_LENGTH = 1000;
const FEEDBACK_COOLDOWN_MS = 120_000;
const DEFAULT_MAINTENANCE_MESSAGE = 'Scheduled server maintenance & migration in progress. Your save data is safe.';

// ---------------------------------------------------------------- database

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'player',
    save_json     TEXT,
    updated_at    INTEGER
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL DEFAULT 0,
    last_seen_at INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS feedback_messages (
    id           TEXT PRIMARY KEY,
    user_id      INTEGER NOT NULL,
    username     TEXT NOT NULL,
    company_name TEXT,
    category     TEXT NOT NULL,
    message      TEXT NOT NULL,
    game_context TEXT,
    status       TEXT NOT NULL DEFAULT 'unread',
    created_at   INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS feedback_by_user ON feedback_messages (user_id, created_at);
  CREATE TABLE IF NOT EXISTS pushed_events (
    id           TEXT PRIMARY KEY,
    batch_id     TEXT NOT NULL,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_all   INTEGER NOT NULL DEFAULT 0,
    kind         TEXT NOT NULL,
    amount       INTEGER,
    note         TEXT NOT NULL DEFAULT '',
    created_at   INTEGER NOT NULL,
    expires_at   INTEGER NOT NULL,
    delivered_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS pushed_by_user ON pushed_events (user_id, delivered_at);
  CREATE TABLE IF NOT EXISTS system_state (
    id    INTEGER PRIMARY KEY CHECK (id = 1),
    value TEXT NOT NULL
  );
`);
// Databases created before created_at existed
try {
  db.exec('ALTER TABLE sessions ADD COLUMN created_at INTEGER NOT NULL DEFAULT 0');
} catch {
  /* column already present */
}
try {
  db.exec('ALTER TABLE sessions ADD COLUMN last_seen_at INTEGER NOT NULL DEFAULT 0');
} catch {
  /* column already present */
}

const q = {
  userByName: db.prepare('SELECT * FROM users WHERE username = ?'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  insertUser: db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'),
  setPassword: db.prepare('UPDATE users SET password_hash = ? WHERE id = ?'),
  setRole: db.prepare("UPDATE users SET role = ? WHERE id = ?"),
  setSave: db.prepare('UPDATE users SET save_json = ?, updated_at = ? WHERE id = ?'),
  listUsers: db.prepare(
    `SELECT id, username, role, updated_at,
            CASE WHEN save_json IS NULL THEN 0 ELSE length(save_json) END AS save_bytes
     FROM users ORDER BY role DESC, username COLLATE NOCASE`
  ),
  insertSession: db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)'),
  sessionUser: db.prepare(
    `SELECT u.id, u.username, u.role, s.created_at
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?`
  ),
  deleteUser: db.prepare('DELETE FROM users WHERE id = ?'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token = ?'),
  deleteUserSessions: db.prepare('DELETE FROM sessions WHERE user_id = ?'),
  purgeSessions: db.prepare('DELETE FROM sessions WHERE created_at < ?'),
  touchSession: db.prepare('UPDATE sessions SET last_seen_at = ? WHERE token = ?'),
  countActivePlayers: db.prepare(
    `SELECT COUNT(DISTINCT s.user_id) AS n FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE u.role != 'superuser' AND s.last_seen_at > ? AND s.created_at >= ?`
  ),
  lastFeedbackAt: db.prepare('SELECT MAX(created_at) AS at FROM feedback_messages WHERE user_id = ?'),
  insertFeedback: db.prepare(
    `INSERT INTO feedback_messages (id, user_id, username, company_name, category, message, game_context, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ),
  listFeedback: db.prepare("SELECT * FROM feedback_messages ORDER BY (status = 'unread') DESC, created_at DESC"),
  countUnreadFeedback: db.prepare("SELECT COUNT(*) AS n FROM feedback_messages WHERE status = 'unread'"),
  setFeedbackStatus: db.prepare('UPDATE feedback_messages SET status = ? WHERE id = ?'),
  deleteFeedback: db.prepare('DELETE FROM feedback_messages WHERE id = ?'),
  listPlayerIds: db.prepare("SELECT id FROM users WHERE role != 'superuser'"),
  insertPush: db.prepare(
    `INSERT INTO pushed_events (id, batch_id, user_id, target_all, kind, amount, note, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ),
  pendingPushes: db.prepare(
    `SELECT id, kind, amount, note, created_at AS createdAt FROM pushed_events
     WHERE user_id = ? AND delivered_at IS NULL AND expires_at > ? ORDER BY created_at LIMIT 10`
  ),
  ackPush: db.prepare('UPDATE pushed_events SET delivered_at = ? WHERE id = ? AND user_id = ? AND delivered_at IS NULL'),
  listPushBatches: db.prepare(
    `SELECT p.batch_id AS batchId, p.kind, p.amount, p.note, p.created_at AS createdAt, MAX(p.expires_at) AS expiresAt,
            p.target_all AS targetAll, MIN(u.username) AS username,
            COUNT(*) AS total, COUNT(p.delivered_at) AS delivered,
            SUM(CASE WHEN p.delivered_at IS NULL AND p.expires_at > ? THEN 1 ELSE 0 END) AS waiting
     FROM pushed_events p JOIN users u ON u.id = p.user_id
     GROUP BY p.batch_id ORDER BY p.created_at DESC LIMIT 20`
  ),
  cancelPushBatch: db.prepare('UPDATE pushed_events SET expires_at = 0 WHERE batch_id = ? AND delivered_at IS NULL AND expires_at > ?'),
  readSystem: db.prepare('SELECT value FROM system_state WHERE id = 1'),
  writeSystem: db.prepare('INSERT INTO system_state (id, value) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value'),
};

// ---------------------------------------------------------------- system status

/** Global switches, kept in the database so they survive restarts and move with it to a new server */
const system = {
  announcement: null,
  maintenanceMode: false,
  maintenanceMessage: DEFAULT_MAINTENANCE_MESSAGE,
  forceLogoutAfter: 0,
  /** When maintenance was switched on; the final-save window counts from here */
  maintenanceSince: 0,
};
try {
  const row = q.readSystem.get();
  if (row) Object.assign(system, JSON.parse(row.value));
} catch (err) {
  console.error('[system] stored status is unreadable, using defaults:', err);
}
const saveSystem = () => q.writeSystem.run(JSON.stringify(system));

/** When this player's session was cut off, or null while it is still good. Superusers are never cut off. */
function revokedSince(user) {
  if (user.role === 'superuser') return null;
  const cuts = [];
  if (system.forceLogoutAfter > user.created_at) cuts.push(system.forceLogoutAfter);
  if (system.maintenanceMode) cuts.push(system.maintenanceSince);
  return cuts.length ? Math.min(...cuts) : null;
}

function publicStatus() {
  return {
    announcement: system.announcement,
    maintenanceMode: system.maintenanceMode,
    maintenanceMessage: system.maintenanceMessage,
    forceLogoutAfter: system.forceLogoutAfter,
    // While maintenance is on every player session is cut off, so none counts as active
    activePlayerCount: system.maintenanceMode ? 0 : q.countActivePlayers.get(Date.now() - ACTIVE_PLAYER_MS, system.forceLogoutAfter).n,
    finalSaveWindowMs: FINAL_SAVE_WINDOW_MS,
  };
}

const cleanText = (value) => (typeof value === 'string' ? value.trim().slice(0, MAX_NOTICE_LENGTH) : '');

/** Announcements keep their line breaks: each line is one item of the running or rotating text */
const cleanAnnouncement = (value) =>
  typeof value === 'string'
    ? value.split('\n').map((line) => line.trim()).filter(Boolean).join('\n').slice(0, MAX_ANNOUNCEMENT_LENGTH).trim()
    : '';

const listPushBatches = () => ({
  batches: q.listPushBatches.all(Date.now()).map((b) => ({ ...b, targetAll: Boolean(b.targetAll), username: b.targetAll ? null : b.username })),
});

// ---------------------------------------------------------------- feedback

/** Keeps only the snapshot fields the mailbox shows; anything else a client sends is dropped */
function cleanGameContext(value) {
  const c = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 40) : null);
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null);
  return JSON.stringify({
    legalEntity: ['personal', 'cv', 'pt'].includes(c.legalEntity) ? c.legalEntity : null,
    hqCity: text(c.hqCity),
    currentDay: num(c.currentDay),
    fleetCount: num(c.fleetCount),
    cash: num(c.cash),
  });
}

function feedbackRow(row) {
  let gameContext = null;
  try {
    gameContext = row.game_context ? JSON.parse(row.game_context) : null;
  } catch {
    /* unreadable snapshot: show the message without it */
  }
  return {
    id: row.id,
    username: row.username,
    companyName: row.company_name,
    category: row.category,
    message: row.message,
    gameContext,
    status: row.status,
    createdAt: row.created_at,
  };
}

// ---------------------------------------------------------------- crypto

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const [scheme, saltHex, hashHex] = String(stored).split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

// Compared against when the username does not exist, so timing doesn't reveal valid names
const DUMMY_HASH = hashPassword(crypto.randomBytes(8).toString('hex'));

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  // Always later than the last force logout, even within the same millisecond
  const startedAt = Math.max(Date.now(), system.forceLogoutAfter + 1);
  q.insertSession.run(token, userId, startedAt);
  return { token, startedAt };
}

// ---------------------------------------------------------------- superuser

function upsertSuperuser() {
  const name = process.env.SUPERUSER_NAME?.trim();
  const pass = process.env.SUPERUSER_PASS;
  if (!name || !pass) {
    console.warn('[auth] SUPERUSER_NAME / SUPERUSER_PASS not set: no superuser account will exist.');
    return;
  }
  if (!USERNAME_RE.test(name)) {
    console.error('[auth] SUPERUSER_NAME must be 3-24 characters: letters, digits, _ . -');
    return;
  }
  const existing = q.userByName.get(name);
  if (existing) {
    // Keep the password in sync with the environment so it can be rotated by redeploying
    if (!verifyPassword(pass, existing.password_hash)) {
      q.setPassword.run(hashPassword(pass), existing.id);
      q.deleteUserSessions.run(existing.id);
    }
    if (existing.role !== 'superuser') q.setRole.run('superuser', existing.id);
    console.log(`[auth] superuser "${existing.username}" ready`);
  } else {
    q.insertUser.run(name, hashPassword(pass), 'superuser');
    console.log(`[auth] superuser "${name}" created`);
  }
}
upsertSuperuser();
q.purgeSessions.run(Date.now() - SESSION_TTL_MS);

// ---------------------------------------------------------------- helpers

class HttpError extends Error {
  constructor(status, message, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new HttpError(413, 'Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJson(req) {
  const raw = await readBody(req);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
}

function findSession(req) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const user = token ? q.sessionUser.get(token) : undefined;
  if (!user || (user.created_at && Date.now() - user.created_at > SESSION_TTL_MS)) return null;
  return { user, token };
}

/**
 * finalSave: still allowed for a short window after the session is cut off.
 * evenIfRevoked: always allowed (signing out).
 */
function requireUser(req, role, { finalSave = false, evenIfRevoked = false } = {}) {
  const session = findSession(req);
  if (!session) throw new HttpError(401, 'Not signed in');
  const { user, token } = session;
  if (role && user.role !== role) throw new HttpError(403, 'Not allowed');
  const cutAt = revokedSince(user);
  if (cutAt !== null && !evenIfRevoked && !(finalSave && Date.now() <= cutAt + FINAL_SAVE_WINDOW_MS)) {
    throw new HttpError(403, 'You were signed out for server maintenance. Please sign in again.', { code: 'FORCED_LOGOUT' });
  }
  q.touchSession.run(Date.now(), token);
  return session;
}

function rejectForMaintenance() {
  throw new HttpError(503, system.maintenanceMessage, { maintenanceMode: true, maintenanceMessage: system.maintenanceMessage });
}

/** Naive per-IP limiter for password guessing (login / register) */
const attempts = new Map();
function rateLimit(req, key, max, windowMs) {
  const ip = req.socket.remoteAddress ?? 'unknown';
  const id = `${key}:${ip}`;
  const now = Date.now();
  const entry = attempts.get(id);
  if (!entry || now > entry.resetAt) {
    attempts.set(id, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count += 1;
  if (entry.count > max) throw new HttpError(429, 'Too many attempts, try again in a few minutes');
}
setInterval(() => {
  const now = Date.now();
  for (const [id, e] of attempts) if (now > e.resetAt) attempts.delete(id);
}, 60_000).unref();

function validateCredentials(body, { forNewAccount }) {
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (forNewAccount) {
    if (!USERNAME_RE.test(username)) {
      throw new HttpError(400, 'Username must be 3-24 characters: letters, digits, _ . -');
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
  }
  if (!username || !password || password.length > MAX_PASSWORD_LENGTH) {
    throw new HttpError(400, 'Username and password are required');
  }
  return { username, password };
}

// ---------------------------------------------------------------- API

async function handleApi(req, res, pathname) {
  const method = req.method;

  if (pathname === '/api/system/status' && method === 'GET') {
    // A signed-in client's poll is what counts it as active
    const session = findSession(req);
    const live = session && revokedSince(session.user) === null;
    if (live) q.touchSession.run(Date.now(), session.token);
    // Events the superuser sent to this player ride along with the regular status check
    const events = live && session.user.role !== 'superuser' ? q.pendingPushes.all(session.user.id, Date.now()) : [];
    return sendJson(res, 200, { ...publicStatus(), events });
  }

  if (pathname === '/api/register' && method === 'POST') {
    if (system.maintenanceMode) rejectForMaintenance();
    rateLimit(req, 'register', 10, 15 * 60_000);
    const { username, password } = validateCredentials(await readJson(req), { forNewAccount: true });
    if (q.userByName.get(username)) throw new HttpError(409, 'That username is already taken');
    const info = q.insertUser.run(username, hashPassword(password), 'player');
    const session = createSession(Number(info.lastInsertRowid));
    return sendJson(res, 201, { ...session, username, role: 'player' });
  }

  if (pathname === '/api/login' && method === 'POST') {
    rateLimit(req, 'login', 20, 15 * 60_000);
    const { username, password } = validateCredentials(await readJson(req), { forNewAccount: false });
    const user = q.userByName.get(username);
    const ok = verifyPassword(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, 'Wrong username or password');
    if (system.maintenanceMode && user.role !== 'superuser') rejectForMaintenance();
    return sendJson(res, 200, {
      ...createSession(user.id),
      username: user.username,
      role: user.role,
    });
  }

  if (pathname === '/api/logout' && method === 'POST') {
    const { token } = requireUser(req, undefined, { evenIfRevoked: true });
    q.deleteSession.run(token);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/me' && method === 'GET') {
    const { user } = requireUser(req);
    return sendJson(res, 200, { username: user.username, role: user.role, startedAt: user.created_at });
  }

  if (pathname === '/api/save' && method === 'GET') {
    const { user } = requireUser(req, undefined, { finalSave: true });
    const row = q.userById.get(user.id);
    return sendJson(res, 200, {
      save: row.save_json ? JSON.parse(row.save_json) : null,
      updatedAt: row.updated_at ?? null,
    });
  }

  if (pathname === '/api/save' && method === 'PUT') {
    // Checked when the request arrives, so an upload already under way is not cut off by the window closing
    const { user } = requireUser(req, undefined, { finalSave: true });
    const body = await readJson(req);
    const save = body.save;
    if (save === null || typeof save !== 'object' || Array.isArray(save)) {
      throw new HttpError(400, '"save" must be a JSON object');
    }
    if (typeof save.cash !== 'number' || !Array.isArray(save.fleet)) {
      throw new HttpError(400, 'Not a valid game save');
    }
    const updatedAt = Date.now();
    q.setSave.run(JSON.stringify(save), updatedAt, user.id);
    return sendJson(res, 200, { ok: true, updatedAt });
  }

  if (pathname === '/api/feedback' && method === 'POST') {
    // The sender comes from the session; the body cannot name anyone
    const { user } = requireUser(req);
    const body = await readJson(req);
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) throw new HttpError(400, 'Write a message first.');
    if (message.length > MAX_FEEDBACK_LENGTH) throw new HttpError(400, 'The message is too long (1000 characters at most).');
    if (!FEEDBACK_CATEGORIES.includes(body.category)) throw new HttpError(400, 'Choose a category.');
    // No await between this check and the insert, so two quick requests cannot both pass
    const now = Date.now();
    const last = q.lastFeedbackAt.get(user.id).at;
    if (last !== null && now - last < FEEDBACK_COOLDOWN_MS) {
      throw new HttpError(429, 'Please wait 2 minutes between messages.', { retryAfterMs: FEEDBACK_COOLDOWN_MS - (now - last) });
    }
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 60) : '';
    q.insertFeedback.run(crypto.randomUUID(), user.id, user.username, companyName || null, body.category, message, cleanGameContext(body.gameContext), now);
    return sendJson(res, 201, { ok: true });
  }

  if (pathname === '/api/admin/feedback' && method === 'GET') {
    requireUser(req, 'superuser');
    return sendJson(res, 200, { feedback: q.listFeedback.all().map(feedbackRow), unreadCount: q.countUnreadFeedback.get().n });
  }

  const feedbackId = pathname.match(/^\/api\/admin\/feedback\/([0-9a-f-]{36})$/)?.[1];
  if (feedbackId && method === 'PATCH') {
    requireUser(req, 'superuser');
    const body = await readJson(req);
    if (!FEEDBACK_STATUSES.includes(body.status)) throw new HttpError(400, 'status must be unread, read or resolved');
    if (q.setFeedbackStatus.run(body.status, feedbackId).changes === 0) throw new HttpError(404, 'Message not found');
    return sendJson(res, 200, { ok: true, unreadCount: q.countUnreadFeedback.get().n });
  }

  if (feedbackId && method === 'DELETE') {
    requireUser(req, 'superuser');
    if (q.deleteFeedback.run(feedbackId).changes === 0) throw new HttpError(404, 'Message not found');
    return sendJson(res, 200, { ok: true, unreadCount: q.countUnreadFeedback.get().n });
  }

  if (pathname === '/api/admin/announcement' && method === 'POST') {
    requireUser(req, 'superuser');
    const body = await readJson(req);
    const message = cleanAnnouncement(body.message);
    const style = body.style ?? 'static';
    if (message && !SEVERITIES.includes(body.severity)) throw new HttpError(400, 'severity must be info, warning or critical');
    if (message && !ANNOUNCEMENT_STYLES.includes(style)) throw new HttpError(400, 'style must be static, ticker or rotate');
    system.announcement = message ? { id: crypto.randomUUID(), message, severity: body.severity, style, createdAt: Date.now() } : null;
    saveSystem();
    return sendJson(res, 200, publicStatus());
  }

  if (pathname === '/api/events/ack' && method === 'POST') {
    const { user } = requireUser(req);
    const body = await readJson(req);
    const ids = Array.isArray(body.ids) ? body.ids.filter((id) => typeof id === 'string').slice(0, 20) : [];
    const now = Date.now();
    // Only the receiver's own rows can be marked
    for (const id of ids) q.ackPush.run(now, id, user.id);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/admin/events' && method === 'GET') {
    requireUser(req, 'superuser');
    return sendJson(res, 200, listPushBatches());
  }

  if (pathname === '/api/admin/events' && method === 'POST') {
    requireUser(req, 'superuser');
    const body = await readJson(req);
    if (!PUSH_EVENT_KINDS.includes(body.kind)) throw new HttpError(400, 'Unknown event.');
    const range = PUSH_AMOUNTS[body.kind];
    if (range && !(Number.isInteger(body.amount) && body.amount >= range[0] && body.amount <= range[1])) {
      throw new HttpError(400, `The amount must be a whole number from ${range[0]} to ${range[1]}.`);
    }
    if (!PUSH_EXPIRY_HOURS.includes(body.expiresInHours)) throw new HttpError(400, 'Choose how long the event waits.');
    const all = body.target === 'all';
    let userIds;
    if (all) userIds = q.listPlayerIds.all().map((u) => u.id);
    else {
      const target = Number.isInteger(body.target) ? q.userById.get(body.target) : undefined;
      if (!target) throw new HttpError(404, 'User not found');
      if (target.role === 'superuser') throw new HttpError(400, 'Events go to players, not to the superuser.');
      userIds = [target.id];
    }
    if (userIds.length === 0) throw new HttpError(400, 'There are no players yet.');
    const now = Date.now();
    const batchId = crypto.randomUUID();
    for (const userId of userIds) {
      q.insertPush.run(crypto.randomUUID(), batchId, userId, all ? 1 : 0, body.kind, range ? body.amount : null, cleanText(body.note), now, now + body.expiresInHours * 3_600_000);
    }
    return sendJson(res, 201, listPushBatches());
  }

  const batchId = pathname.match(/^\/api\/admin\/events\/([0-9a-f-]{36})$/)?.[1];
  if (batchId && method === 'DELETE') {
    requireUser(req, 'superuser');
    if (q.cancelPushBatch.run(batchId, Date.now()).changes === 0) throw new HttpError(404, 'Nothing left to cancel.');
    return sendJson(res, 200, listPushBatches());
  }

  if (pathname === '/api/admin/force-logout' && method === 'POST') {
    requireUser(req, 'superuser');
    system.forceLogoutAfter = Date.now();
    saveSystem();
    return sendJson(res, 200, publicStatus());
  }

  if (pathname === '/api/admin/maintenance' && method === 'POST') {
    requireUser(req, 'superuser');
    const body = await readJson(req);
    if (typeof body.maintenanceMode !== 'boolean') throw new HttpError(400, 'maintenanceMode must be true or false');
    // Re-saving the message while already on must not reopen the final-save window
    if (body.maintenanceMode && !system.maintenanceMode) system.maintenanceSince = Date.now();
    // Players signed in before maintenance stay signed out after it
    if (!body.maintenanceMode && system.maintenanceMode) system.forceLogoutAfter = Math.max(system.forceLogoutAfter, system.maintenanceSince);
    system.maintenanceMode = body.maintenanceMode;
    system.maintenanceMessage = cleanText(body.maintenanceMessage) || DEFAULT_MAINTENANCE_MESSAGE;
    saveSystem();
    return sendJson(res, 200, publicStatus());
  }

  if (pathname === '/api/admin/users' && method === 'GET') {
    requireUser(req, 'superuser');
    return sendJson(res, 200, {
      users: q.listUsers.all().map((u) => ({
        id: u.id,
        username: u.username,
        role: u.role,
        updatedAt: u.updated_at ?? null,
        saveBytes: u.save_bytes,
      })),
    });
  }

  if (pathname === '/api/admin/reset-password' && method === 'POST') {
    requireUser(req, 'superuser');
    const body = await readJson(req);
    const userId = Number(body.userId);
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (!Number.isInteger(userId)) throw new HttpError(400, 'userId is required');
    if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > MAX_PASSWORD_LENGTH) {
      throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    const target = q.userById.get(userId);
    if (!target) throw new HttpError(404, 'User not found');
    q.setPassword.run(hashPassword(newPassword), target.id);
    q.deleteUserSessions.run(target.id); // sign them out everywhere
    return sendJson(res, 200, { ok: true, username: target.username });
  }

  if (pathname === '/api/admin/delete-user' && method === 'POST') {
    const { user: admin } = requireUser(req, 'superuser');
    const body = await readJson(req);
    const userId = Number(body.userId);
    if (!Number.isInteger(userId)) throw new HttpError(400, 'userId is required');
    if (body.confirm !== 'CONFIRM DELETION') throw new HttpError(400, 'Deletion was not confirmed');
    const target = q.userById.get(userId);
    if (!target) throw new HttpError(404, 'User not found');
    if (target.id === admin.id) throw new HttpError(400, 'You cannot delete your own account');
    if (target.role === 'superuser') throw new HttpError(403, 'A superuser account cannot be deleted here');
    q.deleteUserSessions.run(target.id);
    q.deleteUser.run(target.id);
    return sendJson(res, 200, { ok: true, username: target.username });
  }

  throw new HttpError(404, 'Not found');
}

// ---------------------------------------------------------------- static files

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

function sendFile(req, res, filePath, stat) {
  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
    'Content-Length': stat.size,
    // Vite fingerprints everything under /assets, so it can be cached forever; index.html must not be.
    'Cache-Control': filePath.includes(`${path.sep}assets${path.sep}`)
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
}

function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    throw new HttpError(400, 'Bad request');
  }
  if (decoded.includes('\0')) throw new HttpError(400, 'Bad request');

  const target = path.resolve(DIST_DIR, '.' + path.posix.normalize('/' + decoded));
  if (target !== DIST_DIR && !target.startsWith(DIST_DIR + path.sep)) {
    throw new HttpError(403, 'Forbidden');
  }

  const tryFile = (p) => {
    try {
      const s = fs.statSync(p);
      return s.isFile() ? s : null;
    } catch {
      return null;
    }
  };

  let stat = tryFile(target);
  if (stat) return sendFile(req, res, target, stat);

  // A path with an extension that doesn't exist is a real 404; anything else is a client-side route
  if (path.extname(decoded)) throw new HttpError(404, 'Not found');

  const indexPath = path.join(DIST_DIR, 'index.html');
  stat = tryFile(indexPath);
  if (!stat) {
    throw new HttpError(503, 'Frontend not built yet. Run "npm run build" (or use the Vite dev server).');
  }
  return sendFile(req, res, indexPath, stat);
}

// ---------------------------------------------------------------- server

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const { pathname } = url;

    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');
    serveStatic(req, res, pathname);
  } catch (err) {
    if (res.headersSent) {
      res.end();
      return;
    }
    if (err instanceof HttpError) {
      sendJson(res, err.status, { error: err.message, ...err.extra });
    } else {
      console.error('[server] unexpected error:', err);
      sendJson(res, 500, { error: 'Internal server error' });
    }
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[server] listening on :${PORT}  db=${DB_PATH}  static=${DIST_DIR}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

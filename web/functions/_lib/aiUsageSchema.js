// Zero-downtime D1 schema auto-migration for `ai_usage` token breakdown columns
// plus `ADMIN_ACCOUNTS` allowlist helper for Mode B AI Token & Cost Analytics.

const TOKEN_COLUMNS = [
  'input_text_tokens',
  'input_audio_tokens',
  'output_tokens',
  'thought_tokens',
];

/** @type {WeakSet<object>} */
const migratedDbs = new WeakSet();
/** @type {WeakMap<object, Promise<void>>} */
const inFlightMigrations = new WeakMap();

/**
 * Ensures `ai_usage` has all 4 token breakdown columns on an existing D1 / SQLite database.
 * Runs `PRAGMA table_info(ai_usage)` at most once per Worker isolate `db` instance.
 *
 * @param {any} db
 * @returns {Promise<void>}
 */
export async function ensureAiUsageTokenColumns(db) {
  if (!db || typeof db !== 'object' || typeof db.prepare !== 'function') {
    return;
  }
  if (migratedDbs.has(db)) {
    return;
  }
  const existingPromise = inFlightMigrations.get(db);
  if (existingPromise) {
    await existingPromise;
    return;
  }

  const runMigration = async () => {
    const infoRes = await db.prepare('PRAGMA table_info(ai_usage)').all();
    const rows = Array.isArray(infoRes?.results) ? infoRes.results : [];
    if (rows.length === 0) {
      return;
    }
    const existingCols = new Set(
      rows.map((row) => String(row?.name || '').trim().toLowerCase()).filter(Boolean)
    );

    for (const col of TOKEN_COLUMNS) {
      if (existingCols.has(col)) continue;
      try {
        await db
          .prepare(`ALTER TABLE ai_usage ADD COLUMN ${col} INTEGER NOT NULL DEFAULT 0`)
          .run();
      } catch (err) {
        const msg = String(err instanceof Error ? err.message : err || '').toLowerCase();
        if (!msg.includes('duplicate column')) {
          throw err;
        }
      }
    }

    migratedDbs.add(db);
  };

  const promise = runMigration();
  inFlightMigrations.set(db, promise);
  try {
    await promise;
  } finally {
    inFlightMigrations.delete(db);
  }
}

/**
 * Checks whether `account` is listed in `env.ADMIN_ACCOUNTS` (comma/whitespace-separated,
 * case-insensitive). If `env.ADMIN_ACCOUNTS` is unset or blank, nobody is treated as admin.
 *
 * @param {string | null | undefined} account
 * @param {Record<string, any> | null | undefined} env
 * @returns {boolean}
 */
export function isAdminAccount(account, env) {
  const normalizedAccount =
    typeof account === 'string' ? account.trim().toLowerCase() : '';
  if (!normalizedAccount) return false;

  const rawAdmins =
    typeof env?.ADMIN_ACCOUNTS === 'string' ? env.ADMIN_ACCOUNTS.trim() : '';
  if (!rawAdmins) return false;

  const allowSet = new Set(
    rawAdmins
      .split(/[\s,;]+/)
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
  return allowSet.has(normalizedAccount);
}

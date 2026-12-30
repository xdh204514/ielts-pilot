-- 表 1：用户主表（选项 1 鉴权 + 单用户单调同步游标 sync_seq + R2 录音容量水位）
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,                 -- UUIDv4
  account TEXT NOT NULL UNIQUE,             -- 归一化小写用户名或邮箱
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,              -- pbkdf2_sha256$100000$<salt_b64url>$<hash_b64url>
  recovery_code_hash TEXT NOT NULL,         -- pbkdf2_sha256$100000$<salt_b64url>$<hash_b64url>
  token_version INTEGER NOT NULL DEFAULT 1, -- 重置密码后 +1，立即吊销旧 JWT
  sync_seq INTEGER NOT NULL DEFAULT 0,      -- 该用户名下严格单调递增的同步版本号
  audio_bytes_used INTEGER NOT NULL DEFAULT 0, -- R2 录音累计字节（默认上限 250MB）
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 表 2：通用同步实体表（1 张表承载前端 12 类核心学习资产的最新合并态 + 增量拉取索引）
CREATE TABLE IF NOT EXISTS sync_entities (
  user_id TEXT NOT NULL,
  entity_table TEXT NOT NULL,               -- 前端 12 类同步白名单表名（如 'fsrsCards'）
  entity_key TEXT NOT NULL,                 -- 业务主键（分片表编码为 `${dayKey}::${deviceId}`）
  op TEXT NOT NULL DEFAULT 'upsert',        -- 'upsert' | 'revoke' | 'delete'
  payload_json TEXT NOT NULL,               -- 单源 Zod 校验后的业务实体 JSON
  updated_at INTEGER NOT NULL,              -- 客户端单调时间戳
  revoked_at INTEGER,                       -- 软撤销墓碑时间戳（reviewLogs / mistakeLedger）
  server_seq INTEGER NOT NULL,              -- 取自 users.sync_seq，驱动增量 pull(sinceSeq)
  last_mutation_id TEXT NOT NULL,           -- 幂等去重键：客户端网络超时重发同一批 push 时直接跳过
  source_device_id TEXT NOT NULL,
  PRIMARY KEY (user_id, entity_table, entity_key)
);
CREATE INDEX IF NOT EXISTS idx_sync_entities_pull
  ON sync_entities (user_id, server_seq);

-- 表 3：AI 配额与月度成本表（单表同时支撑「每人每日 15/80 次限额」与「全局每月 $90 预算熔断」）
CREATE TABLE IF NOT EXISTS ai_usage (
  user_id TEXT NOT NULL,
  day_key TEXT NOT NULL,                    -- YYYY-MM-DD（东八区 04:00 学习日切分）
  heavy_count INTEGER NOT NULL DEFAULT 0,   -- 上限 AI_DAILY_HEAVY_LIMIT (默认 15)
  light_count INTEGER NOT NULL DEFAULT 0,   -- 上限 AI_DAILY_LIGHT_LIMIT (默认 80)
  estimated_usd REAL NOT NULL DEFAULT 0,    -- 按 Gemini usageMetadata 实时折算美元成本
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day_key)
);
CREATE INDEX IF NOT EXISTS idx_ai_usage_day
  ON ai_usage (day_key);

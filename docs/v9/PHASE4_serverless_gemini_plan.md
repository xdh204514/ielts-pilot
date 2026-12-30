# IELTS Pilot V9 Phase 4 最终可执行实施方案（极简 3 表 Cloudflare D1 + R2 + Gemini 多模态网关）

- **前置基线**：`v9.0.0`（Git Commit `713e1b9`，Phase 1 ~ Phase 3 共 11 个原子 PR 已全量上线）
- **极简表结构审计结论（拒绝过度设计）**：
  - **前端 IndexedDB（`IeltsPilotDB_V8`）**：**0 张新增表**；且剔除无跨端同步价值的本地派生/废弃表（`studyPlans` 实时推算课表缓存、`resourceBookmarks` 已下线旧书签、`speakingSessions` 历史空表），仅将 **12 类核心学习资产**纳入同步白名单；
  - **后端 Cloudflare D1（SQLite）**：彻底砍掉独立的流水历史表、设备表、录音索引表、AI 缓存表、月度汇总表与限流表，**全站后端仅需 3 张极简 SQL 表（`users`、`sync_entities`、`ai_usage`）**！
- **核心架构决策（零云服务器 · ¥0 基础设施月租）**：
  1. **计算层**：复用现有同域 **Cloudflare Pages Functions**（`web/functions/api/v1/**`，主站 `https://ielts.204514.xyz` 同源零跨域，白名单兼容 `https://xdh204514.github.io`）；
  2. **存储层**：**Cloudflare D1**（Binding：`DB`，仅 3 张表）+ **Cloudflare R2 私有桶**（Binding：`USER_AUDIO_BUCKET`，利用 R2 原生路径 `users/{userId}/audio/{mediaId}` 与 `httpMetadata/customMetadata` 自描述归属权与元数据，无需额外 SQL 表）；
  3. **边缘缓存与限流**：复用 `web/functions/api/tts.js` 已验证的 Cloudflare 原生 **`caches.default`** 缓存确定性 AI 响应（0 D1 行占用、自动 TTL 过期），复用边缘内存滑窗限流防未授权请求写爆 D1；
  4. **账号鉴权（已锁定选项 1）**：**`用户名/邮箱 + 密码（WebCrypto PBKDF2-SHA256）+ 一次性 12 位恢复码`** + `HMAC-SHA256 JWT`，**100% 零外部邮件/短信依赖**；
  5. **AI 与多模态语音**：Cloudflare 边缘直连 **Google Gemini 官方 REST API**（\$100/月额度，原生多模态音频一步完成「含 `um/uh` 逐词转写 + 发音重音纠错 + 标尺评分」，免部署 Whisper/SenseVoice）；
  6. **双开关防刷（已锁定）**：
     - **开关 1**：`/api/v1/ai/*` **强制登录态 JWT**（未登录访客自动降级本地离线 / 个人 BYOK / 剪贴板），支持可选 `INVITE_CODE` 控制邀请制注册；
     - **开关 2**：单用户日配额（重度 **15 次/天**、轻量 **80 次/天**，命中 `caches.default` 不扣配额）+ 全局月度 **\$90 软熔断**（单表 `SUM(estimated_usd)` 聚合，确保 \$100 额度绝不超支）。

---

## 一、极简无服务器系统拓扑

```mermaid
flowchart TB
  subgraph Client["客户端 PWA (v9.0.0 已就绪 · 前端 0 新增表)"]
    Dexie["IeltsPilotDB_V8 version(3)<br/>仅同步 12 类核心资产 + syncOutbox + audioBlobs"]
    SyncMgr["SyncEngine & MediaSync (PR-4.1)<br/>本地一键认领 · 增量 push/pull · R2 录音漫游"]
    AiGW["AiGateway (PR-4.2)<br/>登录态默认 BackendApiTransport · 断网/未登录秒退本地层"]
  end

  subgraph Edge["Cloudflare Pages Functions (web/functions/api/v1/**)"]
    AuthFn["/api/v1/auth/*<br/>PBKDF2 密码+12位恢复码 · JWT · 内存滑窗限流"]
    SyncFn["/api/v1/sync/{push,pull}<br/>原位 server_seq 推进 · 表级幂等合并"]
    MediaFn["/api/v1/media/:mediaId<br/>R2 路径隔离 users/{uid}/audio/{id} · Range 流式回听"]
    AiFn["/api/v1/ai/*<br/>JWT 校验 -> caches.default 边缘缓存 -> 日配额/月熔断"]
  end

  subgraph CF["Cloudflare 免费托管资源"]
    D1[("Cloudflare D1 (env.DB · 仅 3 张表)<br/>1. users<br/>2. sync_entities<br/>3. ai_usage")]
    R2[("Cloudflare R2 私有桶 (env.USER_AUDIO_BUCKET)<br/>原生路径归属 + customMetadata")]
    EdgeCache[("Cloudflare caches.default<br/>零表零成本 AI 确定性响应缓存")]
  end

  subgraph Gemini["Google Gemini Official API ($100/月额度)"]
    Models["轻量: gemini-2.5-flash-lite (微造句/查词/微助教/拆卡)<br/>重度: gemini-2.5-flash (多模态口语真音频诊断/作文二稿/段落汉译英)"]
  end

  Dexie <--> SyncMgr
  SyncMgr <-->|"Bearer JWT"| AuthFn & SyncFn & MediaFn
  AiGW <-->|"JSON + 压缩音频"| AiFn
  AuthFn & SyncFn & AiFn <--> D1
  MediaFn & AiFn <--> R2
  AiFn <--> EdgeCache
  AiFn --> Models
```

---

## 二、后端 Cloudflare D1 完整 Schema（全站仅 3 张表）

文件：`web/migrations/0001_v9_phase4_init.sql`

> **为什么从 9 张表精简到 3 张表反而更快更稳？**
> 1. **砍掉 `sync_changelog` 流水表**：将单调递增计数器 `sync_seq` 直接放在 `users` 行上，每次实体更新直接**原位覆盖 `sync_entities` 并刷新该行的 `server_seq`**。用户把一篇作文改 50 次在 D1 里永远只占 **1 行**（零历史垃圾膨胀），另一台设备 `pull?sinceSeq=cursor` 直接拉取 `server_seq > cursor` 的最新合并态，写放大降低 50%+！
> 2. **砍掉 `media_objects` 与 `user_devices`**：R2 对象 Key `users/{userId}/audio/{mediaId}` 天然按 `userId` 物理隔离归属权，MIME/时长直接存 R2 `httpMetadata` / `customMetadata`，总占用字节记在 `users.audio_bytes_used` 一列即可；客户端自行保存本地 `sinceSeq` 游标，服务端无需维护设备表。
> 3. **砍掉 `ai_response_cache`、`ai_usage_monthly` 与 `auth_rate_limits`**：AI 缓存走 Cloudflare 免费的 `caches.default`（`<1ms` 命中且自动过期）；月度总花费直接对 `ai_usage` 执行 `SELECT COALESCE(SUM(estimated_usd), 0) FROM ai_usage WHERE day_key LIKE 'YYYY-MM%'`（走索引 `<0.2ms`，且与日账单永远 100% 一致零漂移）；未登录防爆破走边缘内存滑窗，杜绝恶意请求消耗 D1 写入配额。

```sql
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
```

---

## 三、前端同步范围精简与四大协议契约

### 3.1 前端既有表同步范围裁剪（0 新增表，剔除 3 张非必要表）

前端 `IeltsPilotDB_V8` 保持现有结构**零新增表**；在 `syncEngine.ts` 中严格只将以下 **12 类真正不可再生的用户学习资产**写入云端 `sync_entities` 单表：

- **纳入云同步的 12 类核心资产**（全部复用 D1 的 `sync_entities` 这一张表）：
  1. **画像与记忆核心（4 类）**：`profile`（保留各设备自身 `deviceId` 与 `importedPacks`）、`fsrsCards`（按 `updatedAt` LWW + 日志重放收敛）、`reviewLogs`（只追加 + `revokedAt` 墓碑合并）、`vocabScreening`；
  2. **学习进度与错因回流（4 类）**：`dailyActivityShards`（按 `${dayKey}::${deviceId}` 取各字段 `Math.max` 与 `completedSteps` 并集，拉回后刷新本机 `dailyActivity`）、`itemProgress`、`atomProgress`、`mistakeLedger`（只追加 + `revokedAt` 墓碑合并）；
  3. **读写听说与自建作品（4 类）**：`writingDrafts`、`speakingTakes`（单向保留非空 `remoteAudioKey / vadMetrics / lastReview`）、`examAttempts`、`timeMachineSnapshots`（外加用户手动保存的 `byocDocuments` 可选同步；若无需跨端同步自导入长文也可随时从白名单关闭）。
- **明确排除、绝不上云的本地表**：
  - ❌ `studyPlans`：由 `localPlannerL0.ts` 根据到期卡实时生成的当日课表缓存，不同步；
  - ❌ `resourceBookmarks`：`PR-2.2` 已废弃下线的旧书签表，不同步；
  - ❌ `speakingSessions`：无 UI 写入的历史遗留空表，不同步；
  - ❌ 静态题库缓存表（`listeningItems`、`readingVocabItems` 等）：由静态 JSON 包加载，永不上云。

---

### 3.2 选项 1 极简零依赖鉴权契约（`/api/v1/auth/*`）

- **加密标准**：WebCrypto `PBKDF2-SHA256`（`100,000` 次迭代 + 16 字节随机盐 + 恒定时间比对）+ `HMAC-SHA256` 无状态 JWT（30 天有效期，剩余 `<7` 天自动续期）。
- **接口清单**：
  1. `POST /api/v1/auth/register`：校验可选 `env.INVITE_CODE` 与 IP 内存滑窗限流（10 分钟 8 次）→ 生成 `XXXX-XXXX-XXXX` 12 位高可读恢复码（仅将 PBKDF2 哈希存库，明文仅在本次响应 `recoveryCodeOnce` 返回一次供用户复制保存）→ 返回 `{ user, token, recoveryCodeOnce }`；
  2. `POST /api/v1/auth/login`：校验密码 → 返回 `{ user, token }`；
  3. `POST /api/v1/auth/recover-password`：凭 `{ account, recoveryCode, newPassword }` 验证通过后重置密码、`token_version + 1` 吊销旧 JWT，并**轮换签发新恢复码**；
  4. `GET /api/v1/auth/me`：返回当前用户信息、录音已用空间及今日剩余 AI 配额 `{ heavyRemaining, lightRemaining }`。

---

### 3.3 幂等增量同步与 R2 原生路径录音漫游（`/api/v1/sync/*` & `/api/v1/media/*`）

1. **首次登录双向无损认领**：
   - 未登录态下 `syncOutbox` 彻底休眠零写入；
   - 首次注册/登录时，将本机存量学习记录分批推送至 `POST /api/v1/sync/push`，再执行 `GET /api/v1/sync/pull?sinceSeq=0`，实现**本机历史记录与账号云端数据双向无损合并**，随后开启 `syncOutbox` 增量监听。
2. **增量同步接口**：
   - `POST /api/v1/sync/push`：在单个 D1 事务内读取并递增 `users.sync_seq`，对每条变更校验 `last_mutation_id` 幂等性后按表级合并策略原位 `INSERT ... ON CONFLICT(user_id, entity_table, entity_key) DO UPDATE` 写入 `sync_entities`；
   - `GET /api/v1/sync/pull?sinceSeq={cursor}&limit=500`：单条索引查询 `SELECT * FROM sync_entities WHERE user_id = ? AND server_seq > ? ORDER BY server_seq ASC LIMIT 500`，返回 `{ changes, nextCursor, hasMore }`。
3. **零表 R2 口语录音流式读写（`/api/v1/media/:mediaId`）**：
   - R2 固定对象路径：`users/${jwt.sub}/audio/${mediaId}`（天然杜绝越权访问他人录音，无需查 SQL 表鉴权）；
   - `PUT /api/v1/media/:mediaId`：校验 `audio/*` 且 `<= 15 MB`、`users.audio_bytes_used + size <= 250 MB` → 写入 `env.USER_AUDIO_BUCKET.put(key, body, { httpMetadata: { contentType }, customMetadata: { sha256, durationSec } })` 并累加 `users.audio_bytes_used`；
   - `GET /api/v1/media/:mediaId`：直读 `env.USER_AUDIO_BUCKET.get(key, { range: request.headers })`，原生支持 iPad Safari `206 Partial Content` 流式回听与 `MediaAssetLoader` 本地离线缓存。

---

### 3.4 Gemini 多模态网关与双开关防刷（`/api/v1/ai/*`）

每次请求依次通过 4 道轻量守卫：**① JWT 登录态硬校验（未登录返回 `401`，前端静默回退本地）→ ② 月度 \$90 预算熔断检查（`SUM(estimated_usd)`）→ ③ `caches.default` 边缘缓存命中直出（不扣配额）→ ④ `ai_usage` 单用户日配额校验与扣减（重度 `15` 次/天、轻量 `80` 次/天）**。

- **轻量路由（默认 `gemini-2.5-flash-lite`，配 `caches.default` 缓存）**：
  - `/api/v1/ai/tutor`（`baseCefr` 自适应 180 字意群微助教）
  - `/api/v1/ai/word-context`（生词原句语境释义）
  - `/api/v1/ai/split-exam-notes`（错题笔记粘贴拆卡）
  - `/api/v1/ai/sentence-eval`（当 `mode === 'micro_sentence'` 时，80 句微造句精批）
- **重度多模态路由（默认 `gemini-2.5-flash`，开启原生 `responseSchema` 结构化输出）**：
  - `/api/v1/ai/writing-eval`（四标尺作文精批 + `priorDraftText` 一二稿提分消缺对比）
  - `/api/v1/ai/sentence-eval`（当 `mode === 'cet_paragraph_translation'` 时，四六级整段汉译英 15 分制五档精批 + L2 原子错因回流）
  - `/api/v1/ai/speaking-eval`（**原生多模态一步诊断**：直接读取前端传来的压缩录音或 R2 `users/${uid}/audio/${mediaId}` 字节传入 Gemini `inlineData`，配合本地 `vadMetrics`，单次请求同时返回含 `um/uh/er` 语气词的逐词转写 `verbatimTranscript`、发音重音纠错列表 `pronunciationFixes` 与多维评分，自动持久化至 `speakingTakes.lastReview`）。

---

## 四、两个原子 PR 实施路线图（`PR-4.1` → `PR-4.2`）

> 利用 Node 22 原生内置的 `node:sqlite` 构建内存版 **Mock D1 + Mock R2 + Mock Edge Cache**（`web/tests/helpers/mockCloudflareEnv.ts`），无需连接真实云端即可在本地 Vitest 100% 跑通全套后端与双设备并发同步测试。

1. **`PR-4.1`（3 表 D1 鉴权 + 幂等增量云同步 + R2 录音漫游）**：
   - 落地 `web/wrangler.toml`、`web/migrations/0001_v9_phase4_init.sql`（仅 3 张表）、`web/functions/api/v1/{auth,sync,media}/*`、前端 `web/src/sync/{authClient,syncEngine,mediaSync}.ts` 与 `AccountSyncPanel.tsx`，并清理 `fausaStore.ts` 第三方镜像回退；
   - 单测：`web/tests/v9AuthAndRecoveryCode.test.ts` + `web/tests/v9CloudSyncConvergence.test.ts`（Mac ⇄ iPad 断网乱序做题、Cmd+Z 软撤销、同日分片打卡、老数据认领合并后 100% 收敛）。
2. **`PR-4.2`（Gemini 多模态网关 + 双开关防刷 + `BackendApiTransport` 自动切换）**：
   - 落地 `web/functions/api/v1/ai/*`、升级 `web/src/services/aiGateway.ts`（登录态自动走服务端，未登录/断网/超额无感回退本地）及口语发音纠错展示；
   - 单测：`web/tests/v9GeminiMultimodalGateway.test.ts`（校验未登录 `401` 无感降级、`caches.default` 命中免扣配额、`15/80` 日限额与 \$90 月熔断、以及多模态音频 `inlineData` 端到端诊断落库）。

---

## 五、开工前你的 5 分钟 Cloudflare 控制台配置清单

1. **D1 数据库**：Cloudflare 控制台创建 `ielts-pilot-db` → 把非机密 `database_id` 发给我写入 `wrangler.toml`，并在 Pages 项目 `Settings → Bindings` 绑定 D1 变量名 **`DB`**（上线前执行 `cd web && npx wrangler d1 migrations apply ielts-pilot-db --remote` 建好这 3 张表）。
2. **R2 私有桶**：创建私有桶 `ielts-pilot-user-audio` → 在 Pages `Settings → Bindings` 绑定 R2 变量名 **`USER_AUDIO_BUCKET`**。
3. **Pages 加密环境变量（勿发聊天框、勿入 Git）**：
   - `GEMINI_API_KEY`（必填，Encrypt）
   - `JWT_SECRET`（必填，Encrypt，`openssl rand -hex 32` 生成）
   - `INVITE_CODE`（选填，Encrypt，如 `PILOT2027`；留空则开放注册）

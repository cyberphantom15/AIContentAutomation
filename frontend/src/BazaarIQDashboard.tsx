import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard,
  Mail,
  FileText,
  Video,
  Activity,
  CheckSquare,
  Send,
  BarChart3,
  Cpu,
  IndianRupee,
  Server,
  Archive,
  Bell,
  Terminal,
  Database,
  Settings,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  OctagonAlert,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Download,
  Lock,
  Eye,
  EyeOff,
  Scissors,
  FileCheck2,
  History,
  Info,
  Calendar as CalendarIcon,
  List,
  FlaskConical,
  CheckCircle2,
  XCircle,
  Square,
} from 'lucide-react';

// ============================================================================
// BAZAAR IQ V3.2 — CHECKPOINT 1.1 (TARGETED PATCH)
// Brand: Bazaar IQ | Market Ka Logic | @BazaarIQIndia
// All data and integrations are SIMULATED mock data. No live APIs or real keys.
// ============================================================================

type PageId =
  | 'overview'
  | 'inbox'
  | 'content'
  | 'video'
  | 'monitor'
  | 'approvals'
  | 'publishing'
  | 'analytics'
  | 'ai-services'
  | 'revenue'
  | 'environments'
  | 'archive'
  | 'notifications'
  | 'logs'
  | 'backup'
  | 'settings';

type ContentKind = 'regular' | 'prediction';
type FactCheckStatus = 'Verified' | 'Warning' | 'Failed' | 'Conditional' | 'Pending';
type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Modified' | 'Expired' | 'Superseded';
type TaskStatus = 'Queued' | 'Running' | 'Paused' | 'Stopped' | 'Failed' | 'Completed' | 'Cancelled' | 'Skipped';
type PublishStatus = 'Draft' | 'Scheduled' | 'Blocked' | 'Published';
type SourceStatus = 'Verified' | 'Corrected' | 'Pending' | 'Conflict' | 'Duplicate';
type AllowedAttachmentType = 'csv' | 'xlsx' | 'txt' | 'xml' | 'json';

interface AttachmentMeta {
  id: string;
  name: string;
  type: AllowedAttachmentType;
  sizeKb: number;
  summary: string;
  sampleContent: string;
}

interface SourceEmail {
  id: string;
  revision: number;
  sender: string;
  authorizedSender: boolean;
  subject: string;
  receivedAt: string;
  status: SourceStatus;
  immutableBody: string;
  extractedMetrics: Record<string, string>;
  correctionOfId?: string;
  correctedById?: string;
  conflictNote?: string;
  attachments: AttachmentMeta[];
}

interface ContentVersion {
  revision: number;
  savedAt: string;
  note: string;
  hook: string;
  script: string;
  narration: string;
  thumbnailText: string;
}

interface VideoScene {
  id: string;
  order: number;
  title: string;
  durationSec: number;
  visualPrompt: string;
  hinglishLine: string;
  highlightMetric?: string;
}

interface VideoProject {
  id: string;
  sourceId: string;
  sourceRevision: number;
  contentRevision: number;
  title: string;
  kind: ContentKind;
  format: 'short' | 'long';
  aspectRatio: '16:9' | '9:16';
  noBackgroundMusic: true;
  language: 'Hinglish';
  hook: string;
  script: string;
  narration: string;
  thumbnailText: string;
  versions: ContentVersion[];
  scenes: VideoScene[];
  factCheckStatus: FactCheckStatus;
  factCheckNotes: string[];
  conditionalEvidenceReviewed: boolean;
  approvalId?: string;
  approvalRevision?: number;
  renderProgress: number;
  renderRevision?: number;
  qcPassed: boolean;
  qcRevision?: number;
  publishStatus: PublishStatus;
  scheduledFor?: string;
  visibility: 'Private' | 'Unlisted' | 'Public';
  manualReviewDone: boolean;
  explicitPublicAuth: boolean;
  autoPublishEnabled: boolean;
  tags: string[];
  archived?: boolean;
  archivedFromId?: string;
}

interface ApprovalRequest {
  id: string;
  videoId: string;
  revision: number;
  sourceRevision: number;
  kind: ContentKind;
  origin: 'forecast_policy' | 'material_edit' | 'deviation_guard' | 'manual';
  status: ApprovalStatus;
  createdAt: number;
  expiresAt: number;
  evidenceSummary: string;
  modificationNote?: string;
  decidedAt?: number;
  history: { at: number; action: string; actor: string; note?: string }[];
}

interface TaskItem {
  id: string;
  videoId: string;
  sourceId: string;
  sourceRevision: number;
  contentRevision: number;
  stage: 'fact_check' | 'render' | 'qc' | 'publish';
  status: TaskStatus;
  holdReason?: string;
  retries: number;
  maxRetries: number;
  environmentId: string;
  modelId: string;
  estimatedCostInr: number;
  updatedAt: string;
}

interface PublishLedgerEntry {
  fingerprint: string;
  videoId: string;
  publishedAt: string;
  platform: 'YouTube';
  visibility: 'Private' | 'Unlisted' | 'Public';
  receiptId: string;
}

interface AIProviderModel {
  id: string;
  provider: 'Gemini' | 'Groq' | 'OpenRouter' | 'NVIDIA' | 'Ollama' | 'FreeLLMAPI' | 'Deterministic Rules' | 'Mock TTS Worker' | 'Local Worker';
  modelName: string;
  capability: 'text' | 'fact_check' | 'mock_tts' | 'local_render';
  workerLabel: string;
  enabled: boolean;
  quotaRemaining: number;
  costPerRunInr: number;
  status: 'Ready' | 'ZeroQuota' | 'OfflinePref' | 'Disabled' | 'MockedOnly';
  authorized: boolean;
}

interface EnvironmentNode {
  id: string;
  name: string;
  osLabel: 'Windows Render' | 'Ubuntu Dual-Boot' | 'Optional Cloud';
  physicalHostGroup: string;
  role: 'Primary Render' | 'Fallback CPU' | 'Mock TTS Worker';
  offlinePreference: boolean;
  online: boolean;
  activeTasks: number;
}

interface NotificationItem {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  targetPage: PageId;
  targetId?: string;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  category: 'GATE' | 'FACT' | 'APPROVAL' | 'PUBLISH' | 'BACKUP' | 'SESSION' | 'SYSTEM';
  message: string;
  meta?: string;
}

interface BackupSnapshot {
  id: string;
  createdAt: string;
  label: string;
  sourceCount: number;
  videoCount: number;
  approvalCount: number;
  emergencyStopLatched: boolean;
  ledgerSnapshotCount: number;
  payload: {
    sources: SourceEmail[];
    videos: VideoProject[];
    approvals: ApprovalRequest[];
    tasks: TaskItem[];
    emergencyStop: boolean;
  };
}

interface PlatformSettings {
  brandName: string;
  tagline: string;
  handle: string;
  gmailExclusive: true;
  budgetCapInr: number;
  youtubeConnectedSim: boolean;
  futurePlatformsNote: string;
  autoPublishDefault: boolean;
  requireManualReviewBeforeUpload: boolean;
  inactivityTimeoutHours: 24;
  preferredRenderEnvId: string;
  preferredTextModelId: string;
  preferredRenderModelId: string;
  demoPasswordCode: string;
  demoPasswordHint: string;
}

interface EligibilityResult {
  allowed: boolean;
  reason: string;
  code: string;
}

interface FixtureCheckResult {
  id: string;
  name: string;
  expectedPass: boolean;
  observedPass: boolean;
  detail: string;
}

interface AppState {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  activePage: PageId;
  searchQuery: string;
  notificationsOpen: boolean;
  parityDrawerOpen: boolean;
  fixtureRunnerOpen: boolean;
  emergencyStop: boolean;
  emergencyStopConfirmOpen: boolean;
  globalPipelineState: 'Stopped' | 'Running' | 'Paused';
  authenticated: boolean;
  failedLoginAttempts: number;
  lockoutUntil: number | null;
  lastInteractionAt: number;
  tabHiddenAt: number | null;
  sources: SourceEmail[];
  selectedSourceId: string;
  videos: VideoProject[];
  selectedVideoId: string;
  approvals: ApprovalRequest[];
  tasks: TaskItem[];
  publishedLedger: PublishLedgerEntry[];
  providers: AIProviderModel[];
  environments: EnvironmentNode[];
  notifications: NotificationItem[];
  logs: AuditLogEntry[];
  backups: BackupSnapshot[];
  settings: PlatformSettings;
}

const LEDGER_STORAGE_KEY = 'bazaar_iq_v3_2_cp1_1_published_ledger_v1';
const DEDICATED_DEMO_PASSCODE = 'BAZAAR-CP1';

function isValidDemoPasscode(input: string): boolean {
  return input.trim() === DEDICATED_DEMO_PASSCODE;
}

// ============================================================================
// UUID & DETERMINISTIC FINGERPRINT HELPERS
// ============================================================================

function createFullId(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID()}`;
    }
  } catch {
    // Fallback below still produces a full multi-segment ID
  }
  const segA = Date.now().toString(36);
  const segB = Math.random().toString(36).slice(2, 12);
  const segC = Math.random().toString(36).slice(2, 12);
  return `${prefix}-${segA}-${segB}-${segC}`;
}

function buildPublishFingerprint(video: VideoProject): string {
  const sceneSig = [...video.scenes]
    .sort((a, b) => a.order - b.order)
    .map((s) => `${s.durationSec}:${s.hinglishLine.trim().toLowerCase()}`)
    .join('|');
  const raw = [
    video.sourceId,
    video.sourceRevision,
    video.contentRevision,
    video.kind,
    video.format,
    video.aspectRatio,
    video.hook.trim().toLowerCase(),
    video.narration.trim().toLowerCase(),
    video.thumbnailText.trim().toLowerCase(),
    sceneSig,
  ].join('::');
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fp-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getDurationCap(format: 'short' | 'long'): number {
  return format === 'short' ? 90 : 720;
}

function loadLedgerFromStorage(fallback: PublishLedgerEntry[]): PublishLedgerEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    return parsed.filter(
      (item): item is PublishLedgerEntry =>
        item &&
        typeof item.fingerprint === 'string' &&
        typeof item.videoId === 'string' &&
        typeof item.receiptId === 'string'
    );
  } catch {
    return fallback;
  }
}

function saveLedgerToStorage(ledger: PublishLedgerEntry[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(ledger));
  } catch {
    // Ignore storage quota/sandbox errors safely
  }
}

// ============================================================================
// CENTRALIZED SOURCE & CORRECTION RESOLUTION (NO HARDCODED em-002c OVERRIDE)
// ============================================================================

function resolveAuthoritativeSourceChain(
  video: VideoProject,
  sources: SourceEmail[]
): {
  source?: SourceEmail;
  authoritativeSource?: SourceEmail;
  linkedCorrection?: SourceEmail;
  reciprocalOk: boolean;
  chainReason?: string;
} {
  const source = sources.find((s) => s.id === video.sourceId);
  if (!source) {
    return { reciprocalOk: false, chainReason: 'Missing linked Gmail source record.' };
  }

  let linkedCorrection: SourceEmail | undefined;
  if (source.correctedById) {
    linkedCorrection = sources.find((s) => s.id === source.correctedById);
    if (!linkedCorrection || linkedCorrection.correctionOfId !== source.id) {
      return {
        source,
        reciprocalOk: false,
        chainReason: `Broken reciprocal correction link between ${source.id} and ${source.correctedById}.`,
      };
    }
  }

  if (source.status === 'Corrected' && source.correctionOfId) {
    const parent = sources.find((s) => s.id === source.correctionOfId);
    if (!parent || parent.correctedById !== source.id) {
      return {
        source,
        reciprocalOk: false,
        chainReason: `Correction ${source.id} lacks reciprocal link from parent ${source.correctionOfId}.`,
      };
    }
  }

  // Follow latest linked correction if one exists; otherwise use the linked source itself
  let authoritative = source;
  const visited = new Set<string>([authoritative.id]);
  while (authoritative.correctedById) {
    const next = sources.find((s) => s.id === authoritative.correctedById);
    if (!next || next.correctionOfId !== authoritative.id || visited.has(next.id)) {
      break;
    }
    visited.add(next.id);
    authoritative = next;
  }

  return {
    source,
    authoritativeSource: authoritative,
    linkedCorrection,
    reciprocalOk: true,
  };
}

// ============================================================================
// CENTRALIZED FACT-CHECKING ENGINE (COMMA-SAFE, NIFTY 50 GUARD, FII/DII, SBI)
// ============================================================================

function parseMetricNumber(raw: string): number {
  const cleaned = raw.replace(/,/g, '').replace(/%/g, '').trim();
  return Number.parseFloat(cleaned);
}

function runFactCheckSim(
  video: VideoProject,
  sources: SourceEmail[]
): { status: FactCheckStatus; notes: string[] } {
  const notes: string[] = [];
  const chain = resolveAuthoritativeSourceChain(video, sources);

  if (!chain.source || !chain.authoritativeSource) {
    return {
      status: 'Failed',
      notes: [chain.chainReason ?? 'Missing linked Gmail source record; fail-closed block.'],
    };
  }
  if (!chain.reciprocalOk) {
    return {
      status: 'Failed',
      notes: [chain.chainReason ?? 'Broken reciprocal correction link.'],
    };
  }

  const baseMetrics = chain.source.extractedMetrics;
  const authMetrics = chain.authoritativeSource.extractedMetrics;

  const combinedText = [
    video.title,
    video.hook,
    video.script,
    video.narration,
    video.thumbnailText,
    ...video.scenes.map((sc) => `${sc.title} ${sc.hinglishLine} ${sc.highlightMetric ?? ''}`),
  ].join(' ');

  let hasWarning = false;
  let hasFailure = false;

  // Guard "Nifty 50" / "Bank Nifty" index names so index numbers are not confused with closes
  const bankNiftyCloseRegex = /(?:bank\s*nifty|banknifty)[^\d%]{0,26}(?:close|closed|at|level)[^\d-]{0,8}(-?\d{1,3}(?:,\d{3})*(?:\.\d+)?)/gi;
  const niftyCloseRegex = /(?<!bank\s)(?<!bank)nifty(?:\s*50)?[^\d%]{0,26}(?:close|closed|at|level)[^\d-]{0,8}(-?\d{1,3}(?:,\d{3})*(?:\.\d+)?)/gi;

  const expectedNifty = authMetrics['NIFTY_CLOSE'] ?? baseMetrics['NIFTY_CLOSE'];
  const expectedBankNifty = authMetrics['BANKNIFTY_CLOSE'] ?? baseMetrics['BANKNIFTY_CLOSE'];

  for (const m of combinedText.matchAll(niftyCloseRegex)) {
    if (!expectedNifty) {
      hasWarning = true;
      notes.push(`Unsupported NIFTY_CLOSE claim (${m[1]}) with no authoritative metric.`);
      continue;
    }
    const found = parseMetricNumber(m[1]);
    const expected = parseMetricNumber(expectedNifty);
    if (!Number.isFinite(found) || Math.abs(found - expected) > 0.01) {
      hasFailure = true;
      notes.push(`NIFTY_CLOSE mismatch: found ${m[1]}, expected ${expectedNifty}.`);
    } else {
      notes.push(`NIFTY_CLOSE matched (${expectedNifty}).`);
    }
  }

  for (const m of combinedText.matchAll(bankNiftyCloseRegex)) {
    if (!expectedBankNifty) {
      hasWarning = true;
      notes.push(`Unsupported BANKNIFTY_CLOSE claim (${m[1]}) with no authoritative metric.`);
      continue;
    }
    const found = parseMetricNumber(m[1]);
    const expected = parseMetricNumber(expectedBankNifty);
    if (!Number.isFinite(found) || Math.abs(found - expected) > 0.01) {
      hasFailure = true;
      notes.push(`BANKNIFTY_CLOSE mismatch: found ${m[1]}, expected ${expectedBankNifty}.`);
    } else {
      notes.push(`BANKNIFTY_CLOSE matched (${expectedBankNifty}).`);
    }
  }

  // Signed/unsigned percentage checks for NIFTY_CHG_PCT, FII_NET_CR, DII_NET_CR, SBI_CHG_PCT, CANBK_CHG_PCT
  const metricChecks: { key: string; regex: RegExp; unitLabel: string }[] = [
    {
      key: 'TCS_OPM_PCT',
      regex: /tcs[^\d%+-]{0,26}([+-]?\d{1,2}(?:\.\d+)?)\s*(%|bps|cr|rs|₹)?/gi,
      unitLabel: '%',
    },
    {
      key: 'NIFTY_CHG_PCT',
      regex: /nifty(?:\s*50)?[^\d%+-]{0,24}(?:chg|change|up|down|gain|drop)[^\d%+-]{0,12}([+-]?\d{1,2}(?:\.\d+)?)\s*(%|pts|rs|₹)?/gi,
      unitLabel: '%',
    },
    {
      key: 'FII_NET_CR',
      regex: /\bfii\b[^\d%+-]{0,24}([+-]?\d{1,5}(?:,\d{3})*(?:\.\d+)?)\s*(cr|crore|%|rs|₹)?/gi,
      unitLabel: 'cr',
    },
    {
      key: 'DII_NET_CR',
      regex: /\bdii\b[^\d%+-]{0,24}([+-]?\d{1,5}(?:,\d{3})*(?:\.\d+)?)\s*(cr|crore|%|rs|₹)?/gi,
      unitLabel: 'cr',
    },
    {
      key: 'SBI_CLOSE',
      regex: /\bsbi\b[^\d%+-]{0,24}(?:close|at|level)[^\d%+-]{0,10}([+-]?\d{1,5}(?:,\d{3})*(?:\.\d+)?)\s*(%|cr|rs|₹)?/gi,
      unitLabel: 'inr',
    },
    {
      key: 'CANBK_CLOSE',
      regex: /\bcanbk\b[^\d%+-]{0,24}(?:close|at|level)[^\d%+-]{0,10}([+-]?\d{1,5}(?:,\d{3})*(?:\.\d+)?)\s*(%|cr|rs|₹)?/gi,
      unitLabel: 'inr',
    },
  ];

  for (const mc of metricChecks) {
    const expectedRaw = authMetrics[mc.key] ?? baseMetrics[mc.key];
    for (const match of combinedText.matchAll(mc.regex)) {
      const numStr = match[1];
      const unit = (match[2] ?? '').toLowerCase();
      if (mc.unitLabel === '%' && unit && unit !== '%') {
        hasFailure = true;
        notes.push(`${mc.key} unit mismatch: found "${unit}", expected "%".`);
        continue;
      }
      if ((mc.unitLabel === 'cr' || mc.unitLabel === 'inr') && unit === '%') {
        hasFailure = true;
        notes.push(`${mc.key} unit mismatch: found "%", expected "${mc.unitLabel}".`);
        continue;
      }
      if (!expectedRaw) {
        hasWarning = true;
        notes.push(`Unsupported ${mc.key} claim (${numStr}${unit}) flagged for review.`);
        continue;
      }
      const foundVal = parseMetricNumber(numStr);
      const expectedVal = parseMetricNumber(expectedRaw);
      if (!Number.isFinite(foundVal) || Math.abs(foundVal - expectedVal) > 0.05) {
        if (mc.key === 'TCS_OPM_PCT') {
          hasWarning = true;
          notes.push(
            `TCS_OPM_PCT discrepancy: found ${numStr}%, authoritative source ${chain.authoritativeSource.id} states ${expectedRaw}.`
          );
        } else {
          hasFailure = true;
          notes.push(`${mc.key} mismatch: found ${numStr}${unit}, expected ${expectedRaw}.`);
        }
      } else {
        notes.push(`${mc.key} verified against ${chain.authoritativeSource.id} (${expectedRaw}).`);
      }
    }
  }

  // Flag unknown numeric claims even alongside valid claims
  const rawTokens = combinedText.match(/[+-]?\d{1,3}(?:,\d{3})*(?:\.\d+)?%?/g) ?? [];
  const allowedNums = new Set<string>(['50', '90', '720', '16', '9', '100', '24']);
  for (const val of [...Object.values(baseMetrics), ...Object.values(authMetrics)]) {
    allowedNums.add(String(parseMetricNumber(val)));
  }

  const unknownClaims: string[] = [];
  for (const tok of rawTokens) {
    const parsed = parseMetricNumber(tok);
    if (!Number.isFinite(parsed)) continue;
    if (Math.abs(parsed) < 100 && !tok.includes('%')) continue; // ignore small scene labels
    if (!allowedNums.has(String(parsed))) {
      unknownClaims.push(tok);
    }
  }

  if (unknownClaims.length > 0) {
    hasWarning = true;
    notes.push(`Unknown numeric claim(s) held for manual review: ${Array.from(new Set(unknownClaims)).slice(0, 5).join(', ')}.`);
  }

  if (video.kind === 'prediction') {
    notes.unshift(
      'Conditional prediction evidence (separate from approval): NOT a verified future fact.'
    );
    if (hasFailure) return { status: 'Failed', notes };
    if (hasWarning) return { status: 'Warning', notes };
    return { status: 'Conditional', notes };
  }

  if (hasFailure) return { status: 'Failed', notes };
  if (hasWarning) return { status: 'Warning', notes };
  if (notes.length === 0) {
    notes.push('No structured metrics verified; held as Pending/Warning for review.');
    return { status: 'Pending', notes };
  }
  return { status: 'Verified', notes };
}

// ============================================================================
// CENTRALIZED FAIL-CLOSED ELIGIBILITY ENGINE
// ============================================================================

interface EligibilityContext {
  state: AppState;
  task?: TaskItem;
  video: VideoProject;
  action: 'start' | 'resume' | 'retry' | 'recover' | 'cancel' | 'skip' | 'render' | 'publish';
  nowMs?: number;
}

function validateScenesFinite(scenes: VideoScene[]): { ok: boolean; reason?: string } {
  if (!Array.isArray(scenes) || scenes.length === 0) {
    return { ok: false, reason: 'Scenes list is empty.' };
  }
  for (const s of scenes) {
    if (!Number.isFinite(s.durationSec) || s.durationSec <= 0) {
      return { ok: false, reason: `Scene ${s.id} has invalid/non-positive duration (${s.durationSec}s).` };
    }
  }
  return { ok: true };
}

function evaluateTaskExecution(ctx: EligibilityContext): EligibilityResult {
  const { state, task, video, action, nowMs = Date.now() } = ctx;

  if (!video) {
    return { allowed: false, code: 'MISSING_VIDEO', reason: 'Video record not found.' };
  }

  if (state.emergencyStop && action !== 'cancel' && action !== 'skip') {
    return {
      allowed: false,
      code: 'ESTOP_LATCHED',
      reason: 'Emergency Stop is latched; execution is blocked.',
    };
  }

  if (video.archived) {
    return {
      allowed: false,
      code: 'ARCHIVED_VIDEO',
      reason: 'Archived copies cannot execute pipeline actions until restored as active draft.',
    };
  }

  const chain = resolveAuthoritativeSourceChain(video, state.sources);
  if (!chain.source || !chain.authoritativeSource) {
    return { allowed: false, code: 'MISSING_SOURCE', reason: 'Linked Gmail source missing.' };
  }
  if (!chain.reciprocalOk) {
    return {
      allowed: false,
      code: 'BROKEN_CORRECTION_LINK',
      reason: chain.chainReason ?? 'Invalid correction chain.',
    };
  }
  if (!chain.source.authorizedSender) {
    return {
      allowed: false,
      code: 'UNAUTHORIZED_SENDER',
      reason: `Sender ${chain.source.sender} is not on the simulated allowlist.`,
    };
  }
  if (['Conflict', 'Pending', 'Duplicate'].includes(chain.source.status)) {
    return {
      allowed: false,
      code: 'SOURCE_HOLD',
      reason: `Source ${chain.source.id} is in ${chain.source.status} hold.`,
    };
  }

  const sceneCheck = validateScenesFinite(video.scenes);
  if (!sceneCheck.ok && (action === 'render' || action === 'start' || action === 'resume' || action === 'retry' || action === 'recover' || action === 'publish')) {
    return { allowed: false, code: 'INVALID_SCENES', reason: sceneCheck.reason ?? 'Invalid scenes.' };
  }

  const targetEnvId = task?.environmentId ?? state.settings.preferredRenderEnvId;
  const env = state.environments.find((e) => e.id === targetEnvId);
  if (action === 'render' || action === 'start' || action === 'resume' || action === 'retry' || action === 'recover') {
    if (!env || !env.online || env.offlinePreference) {
      return {
        allowed: false,
        code: 'ENV_UNAVAILABLE',
        reason: `Environment ${targetEnvId} is offline or prefers offline mode.`,
      };
    }
  }

  const targetModelId = task?.modelId ?? state.settings.preferredRenderModelId;
  const model = state.providers.find((m) => m.id === targetModelId);
  if (action === 'render' || action === 'start' || action === 'resume' || action === 'retry' || action === 'recover') {
    if (!model || !model.enabled || !model.authorized || model.status === 'Disabled' || model.status === 'ZeroQuota') {
      return {
        allowed: false,
        code: 'MODEL_UNAVAILABLE',
        reason: `Worker/model ${targetModelId} is disabled, unauthorized, or out of quota.`,
      };
    }
    if (action === 'render' && model.capability !== 'local_render') {
      return {
        allowed: false,
        code: 'WRONG_RENDERER_CAPABILITY',
        reason: `Model ${targetModelId} (${model.capability}) cannot execute local_render stage.`,
      };
    }
  }

  if (task) {
    if (action === 'cancel' || action === 'skip') {
      if (['Completed', 'Cancelled', 'Skipped'].includes(task.status)) {
        return { allowed: false, code: 'TERMINAL_TASK', reason: `Task ${task.id} is already terminal.` };
      }
      return { allowed: true, code: 'OK', reason: 'Eligible for terminal control.' };
    }
    if (['Completed', 'Cancelled', 'Skipped'].includes(task.status)) {
      return { allowed: false, code: 'TERMINAL_TASK', reason: `Task ${task.id} is terminal (${task.status}).` };
    }
    if (task.holdReason) {
      return { allowed: false, code: 'TASK_HOLD', reason: `Hold active: ${task.holdReason}` };
    }
    if (task.sourceRevision !== chain.authoritativeSource.revision && task.sourceRevision !== chain.source.revision) {
      return {
        allowed: false,
        code: 'STALE_SOURCE_REV',
        reason: `Task source rev r${task.sourceRevision} is stale vs r${chain.authoritativeSource.revision}.`,
      };
    }
    if (task.contentRevision !== video.contentRevision) {
      return {
        allowed: false,
        code: 'STALE_CONTENT_REV',
        reason: `Task content rev r${task.contentRevision} != current r${video.contentRevision}.`,
      };
    }
    if (task.estimatedCostInr > state.settings.budgetCapInr) {
      return {
        allowed: false,
        code: 'BUDGET_EXCEEDED',
        reason: `Cost ₹${task.estimatedCostInr} exceeds ₹${state.settings.budgetCapInr} cap.`,
      };
    }
    if (action === 'start' && task.status !== 'Queued') {
      return { allowed: false, code: 'BAD_STATE', reason: `Cannot start from ${task.status}.` };
    }
    if (action === 'resume' && task.status !== 'Paused') {
      return { allowed: false, code: 'BAD_STATE', reason: `Cannot resume from ${task.status}.` };
    }
    if (action === 'retry') {
      if (!['Failed', 'Stopped'].includes(task.status)) {
        return { allowed: false, code: 'BAD_STATE', reason: `Cannot retry from ${task.status}.` };
      }
      if (task.retries >= task.maxRetries) {
        return { allowed: false, code: 'RETRY_LIMIT', reason: 'Max retries exhausted.' };
      }
    }
    if (action === 'recover' && !['Stopped', 'Failed', 'Paused'].includes(task.status)) {
      return { allowed: false, code: 'BAD_STATE', reason: `Cannot recover from ${task.status}.` };
    }
  }

  // Approval & conditional evidence check
  const approval = state.approvals.find((a) => a.id === video.approvalId);
  if (video.kind === 'prediction' && (action === 'render' || action === 'publish' || action === 'start' || action === 'resume' || action === 'retry' || action === 'recover')) {
    if (!video.conditionalEvidenceReviewed) {
      return {
        allowed: false,
        code: 'EVIDENCE_UNREVIEWED',
        reason: 'Conditional forecast evidence must be explicitly reviewed separately from approval.',
      };
    }
    if (approval && approval.status === 'Pending' && nowMs > approval.expiresAt) {
      return { allowed: false, code: 'APPROVAL_EXPIRED', reason: 'Pending approval request expired.' };
    }
    if (!approval || approval.status !== 'Approved') {
      return {
        allowed: false,
        code: 'APPROVAL_REQUIRED',
        reason: 'Prediction videos require an Approved request before render/publish.',
      };
    }
    if (approval.revision !== video.contentRevision) {
      return {
        allowed: false,
        code: 'APPROVAL_STALE',
        reason: `Approval rev r${approval.revision} != content rev r${video.contentRevision}.`,
      };
    }
  }

  if (action === 'render') {
    if (video.factCheckStatus === 'Failed' || video.factCheckStatus === 'Pending') {
      return { allowed: false, code: 'FACT_NOT_READY', reason: `Fact-check is ${video.factCheckStatus}; cannot render.` };
    }
    const totalSec = video.scenes.reduce((acc, s) => acc + s.durationSec, 0);
    const cap = getDurationCap(video.format);
    if (totalSec > cap) {
      return {
        allowed: false,
        code: 'DURATION_CAP',
        reason: `Total scene duration (${totalSec}s) exceeds ${cap}s ${video.format} limit.`,
      };
    }
  }

  if (action === 'publish') {
    if (!state.settings.youtubeConnectedSim) {
      return { allowed: false, code: 'YT_DISCONNECTED', reason: 'Simulated YouTube connection is disabled.' };
    }
    if (state.settings.requireManualReviewBeforeUpload && !video.manualReviewDone) {
      return { allowed: false, code: 'MANUAL_REVIEW_REQUIRED', reason: 'Manual review gate is required.' };
    }
    if (['Failed', 'Pending', 'Warning'].includes(video.factCheckStatus)) {
      return {
        allowed: false,
        code: 'FACT_UNRESOLVED',
        reason: `Unresolved fact-check status (${video.factCheckStatus}) blocks publish.`,
      };
    }
    if (video.renderProgress < 100 || video.renderRevision !== video.contentRevision) {
      return { allowed: false, code: 'RENDER_INCOMPLETE', reason: 'Render must be 100% on current revision.' };
    }
    if (!video.qcPassed || video.qcRevision !== video.contentRevision) {
      return { allowed: false, code: 'QC_REQUIRED', reason: 'Separate QC must pass on current revision.' };
    }
    if (video.visibility === 'Public' && !video.explicitPublicAuth) {
      return { allowed: false, code: 'PUBLIC_AUTH_REQUIRED', reason: 'Explicit Public authorization is required.' };
    }
    if (video.scheduledFor) {
      const schedMs = Date.parse(video.scheduledFor);
      if (Number.isFinite(schedMs) && schedMs > nowMs) {
        return { allowed: false, code: 'FUTURE_SCHEDULE', reason: 'Scheduled time is in the future; cannot publish early.' };
      }
    }
    const invalidRelatedTask = state.tasks.find(
      (t) => t.videoId === video.id && ['Running', 'Failed', 'Cancelled', 'Skipped'].includes(t.status)
    );
    if (invalidRelatedTask) {
      return {
        allowed: false,
        code: 'RELATED_TASK_BLOCK',
        reason: `Related task ${invalidRelatedTask.id} is ${invalidRelatedTask.status}.`,
      };
    }
    const fp = buildPublishFingerprint(video);
    const dup = state.publishedLedger.find((e) => e.fingerprint === fp);
    if (dup) {
      return { allowed: false, code: 'DUPLICATE_LEDGER', reason: `Duplicate blocked (${dup.receiptId}).` };
    }
  }

  return { allowed: true, code: 'OK', reason: 'Eligible.' };
}

function canStartTask(state: AppState, task: TaskItem): EligibilityResult {
  const video = state.videos.find((v) => v.id === task.videoId)!;
  return evaluateTaskExecution({ state, task, video, action: 'start' });
}
function canResumeTask(state: AppState, task: TaskItem): EligibilityResult {
  const video = state.videos.find((v) => v.id === task.videoId)!;
  return evaluateTaskExecution({ state, task, video, action: 'resume' });
}
function canRetryTask(state: AppState, task: TaskItem): EligibilityResult {
  const video = state.videos.find((v) => v.id === task.videoId)!;
  return evaluateTaskExecution({ state, task, video, action: 'retry' });
}
function canRecoverTask(state: AppState, task: TaskItem): EligibilityResult {
  const video = state.videos.find((v) => v.id === task.videoId)!;
  return evaluateTaskExecution({ state, task, video, action: 'recover' });
}
function canRenderVideo(state: AppState, video: VideoProject): EligibilityResult {
  return evaluateTaskExecution({ state, video, action: 'render' });
}
function canPublishVideo(state: AppState, video: VideoProject): EligibilityResult {
  return evaluateTaskExecution({ state, video, action: 'publish' });
}

// ============================================================================
// INITIAL SIMULATED DATASET (6 AI PROVIDERS + WINDOWS/UBUNTU/CLOUD + FII/SBI)
// ============================================================================

function createInitialState(): AppState {
  const now = Date.now();
  const sources: SourceEmail[] = [
    {
      id: 'em-001',
      revision: 1,
      sender: 'desk-feed@bazaariq-sim.local',
      authorizedSender: true,
      subject: '[SIM GMAIL] Nifty 50, Bank Nifty, FII/DII & SBI/CANBK Digest',
      receivedAt: '2026-12-24 15:45 IST',
      status: 'Verified',
      immutableBody:
        'SIMULATED GMAIL DIGEST (READ-ONLY): Nifty 50 closed at 24,180.50 (+0.42%). Bank Nifty closed at 51,640.00 (-0.18%). FII net -1420 cr, DII net +1890 cr. SBI close 842.50, CANBK close 108.40. No BGM.',
      extractedMetrics: {
        NIFTY_CLOSE: '24180.50',
        NIFTY_CHG_PCT: '+0.42%',
        BANKNIFTY_CLOSE: '51640.00',
        BANKNIFTY_CHG_PCT: '-0.18%',
        FII_NET_CR: '-1420',
        DII_NET_CR: '+1890',
        SBI_CLOSE: '842.50',
        CANBK_CLOSE: '108.40',
      },
      attachments: [
        {
          id: 'att-1',
          name: 'sim_close_summary.csv',
          type: 'csv',
          sizeKb: 14,
          summary: 'Simulated index close rows (CSV)',
          sampleContent: 'symbol,close,chg_pct\nNIFTY_50,24180.50,+0.42%\nBANKNIFTY,51640.00,-0.18%',
        },
        {
          id: 'att-2',
          name: 'sim_flows.json',
          type: 'json',
          sizeKb: 8,
          summary: 'Simulated FII/DII flows (JSON)',
          sampleContent: '{"fii_net_cr":-1420,"dii_net_cr":1890}',
        },
      ],
    },
    {
      id: 'em-002',
      revision: 1,
      sender: 'earnings-feed@bazaariq-sim.local',
      authorizedSender: true,
      subject: '[SIM GMAIL] TCS Q3 Operating Margin Initial Note',
      receivedAt: '2026-12-24 17:10 IST',
      status: 'Corrected',
      correctedById: 'em-002c',
      immutableBody:
        'SIMULATED GMAIL DIGEST (READ-ONLY): Preliminary TCS OPM noted at 25.1%. Superseded by reciprocal correction em-002c.',
      extractedMetrics: { TCS_OPM_PCT: '25.1%' },
      attachments: [
        {
          id: 'att-3',
          name: 'tcs_prelim.txt',
          type: 'txt',
          sizeKb: 6,
          summary: 'Simulated preliminary note (TXT)',
          sampleContent: 'TCS preliminary OPM 25.1% (superseded)',
        },
      ],
    },
    {
      id: 'em-002c',
      revision: 2,
      sender: 'earnings-feed@bazaariq-sim.local',
      authorizedSender: true,
      subject: '[SIM GMAIL] CORRECTION: TCS OPM Revised to 24.6%',
      receivedAt: '2026-12-24 17:28 IST',
      status: 'Corrected',
      correctionOfId: 'em-002',
      immutableBody:
        'SIMULATED CORRECTION (READ-ONLY): Reciprocal correction for em-002. Authoritative TCS_OPM_PCT is 24.6%.',
      extractedMetrics: { TCS_OPM_PCT: '24.6%', NIFTY_CLOSE: '24180.50' },
      attachments: [
        {
          id: 'att-4',
          name: 'tcs_corr.xml',
          type: 'xml',
          sizeKb: 4,
          summary: 'Simulated correction XML',
          sampleContent: '<correction ref="em-002"><tcs_opm_pct>24.6%</tcs_opm_pct></correction>',
        },
      ],
    },
    {
      id: 'em-003',
      revision: 1,
      sender: 'unverified-tip@external-sim.local',
      authorizedSender: false,
      subject: '[SIM GMAIL] Unverified Block Deal Rumor',
      receivedAt: '2026-12-24 18:05 IST',
      status: 'Conflict',
      conflictNote: 'Sender outside simulated allowlist; held pending review.',
      immutableBody: 'SIMULATED UNVERIFIED MAIL: Rumored bulk order.',
      extractedMetrics: {},
      attachments: [],
    },
  ];

  const videos: VideoProject[] = [
    {
      id: 'vid-101',
      sourceId: 'em-001',
      sourceRevision: 1,
      contentRevision: 1,
      title: 'Nifty 50 vs Bank Nifty + FII/DII: Aaj Ka Logic',
      kind: 'regular',
      format: 'short',
      aspectRatio: '9:16',
      noBackgroundMusic: true,
      language: 'Hinglish',
      hook: 'Nifty 50 close 24,180.50 par tika, Bank Nifty close 51,640.00.',
      script: 'Nifty 50 close 24180.50 (+0.42%), Bank Nifty close 51640.00 (-0.18%), FII -1420 cr, DII +1890 cr, SBI close 842.50, CANBK close 108.40.',
      narration: 'Doston, Nifty 50 close 24180.50 aur Bank Nifty close 51640.00 ke saath session band hua.',
      thumbnailText: '24,180.50 | BANK 51,640',
      versions: [
        {
          revision: 1,
          savedAt: '2026-12-24 16:00 IST',
          note: 'Initial Hinglish short draft',
          hook: 'Nifty 50 close 24,180.50 par tika, Bank Nifty close 51,640.00.',
          script: 'Nifty 50 close 24180.50 (+0.42%), Bank Nifty close 51640.00 (-0.18%).',
          narration: 'Doston, Nifty 50 close 24180.50 aur Bank Nifty close 51640.00 ke saath session band hua.',
          thumbnailText: '24,180.50 | BANK 51,640',
        },
      ],
      scenes: [
        { id: 'sc-1', order: 1, title: 'Cold Hook', durationSec: 18, visualPrompt: 'Clean index card', hinglishLine: 'Nifty 50 close 24,180.50.', highlightMetric: '24,180.50' },
        { id: 'sc-2', order: 2, title: 'Bank Nifty & PSU', durationSec: 32, visualPrompt: 'Side-by-side table', hinglishLine: 'Bank Nifty close 51640.00, SBI close 842.50.', highlightMetric: '51,640.00' },
        { id: 'sc-3', order: 3, title: 'Flows & Disclaimer', durationSec: 25, visualPrompt: 'Disclaimer card', hinglishLine: 'FII -1420 cr, DII +1890 cr. No BGM.', highlightMetric: 'NO BGM' },
      ],
      factCheckStatus: 'Verified',
      factCheckNotes: ['NIFTY_CLOSE verified (24180.50)', 'BANKNIFTY_CLOSE verified (51640.00)'],
      conditionalEvidenceReviewed: true,
      approvalId: 'apr-1',
      approvalRevision: 1,
      renderProgress: 100,
      renderRevision: 1,
      qcPassed: true,
      qcRevision: 1,
      publishStatus: 'Draft',
      scheduledFor: '2026-12-24 08:30 IST',
      visibility: 'Unlisted',
      manualReviewDone: true,
      explicitPublicAuth: false,
      autoPublishEnabled: false,
      tags: ['Nifty50', 'BankNifty', 'Hinglish'],
    },
    {
      id: 'vid-102',
      sourceId: 'em-002c',
      sourceRevision: 2,
      contentRevision: 1,
      title: 'TCS Margin Correction: 24.6% Reality Check',
      kind: 'regular',
      format: 'long',
      aspectRatio: '16:9',
      noBackgroundMusic: true,
      language: 'Hinglish',
      hook: 'TCS OPM 24.6% revised via linked correction em-002c.',
      script: 'Authoritative correction em-002c confirms TCS OPM 24.6%.',
      narration: 'TCS margin update mein 24.6% ka revision record kiya gaya.',
      thumbnailText: 'TCS OPM 24.6%',
      versions: [
        {
          revision: 1,
          savedAt: '2026-12-24 17:35 IST',
          note: 'Aligned with em-002c correction',
          hook: 'TCS OPM 24.6% revised via linked correction em-002c.',
          script: 'Authoritative correction em-002c confirms TCS OPM 24.6%.',
          narration: 'TCS margin update mein 24.6% ka revision record kiya gaya.',
          thumbnailText: 'TCS OPM 24.6%',
        },
      ],
      scenes: [
        { id: 'sc-4', order: 1, title: 'Correction Banner', durationSec: 45, visualPrompt: 'Diff card', hinglishLine: 'TCS OPM 24.6% updated.', highlightMetric: '24.6%' },
        { id: 'sc-5', order: 2, title: 'Audit Trail', durationSec: 120, visualPrompt: 'Revision table', hinglishLine: 'Purana draft supersede hua.', highlightMetric: 'REV 2' },
      ],
      factCheckStatus: 'Verified',
      factCheckNotes: ['TCS_OPM_PCT verified against em-002c (24.6%).'],
      conditionalEvidenceReviewed: true,
      renderProgress: 45,
      renderRevision: 1,
      qcPassed: false,
      publishStatus: 'Draft',
      visibility: 'Private',
      manualReviewDone: false,
      explicitPublicAuth: false,
      autoPublishEnabled: false,
      tags: ['TCS', 'Correction'],
    },
    {
      id: 'vid-103',
      sourceId: 'em-001',
      sourceRevision: 1,
      contentRevision: 1,
      title: '[SEPARATE FORECAST] Kal Ka Conditional Range Scenario',
      kind: 'prediction',
      format: 'short',
      aspectRatio: '9:16',
      noBackgroundMusic: true,
      language: 'Hinglish',
      hook: 'Conditional scenario: agar 24,180.50 hold kare to kya?',
      script: 'Separate prediction track — conditional scenario only.',
      narration: 'Ye alag prediction video hai, verified future fact nahi.',
      thumbnailText: 'FORECAST ONLY',
      versions: [
        {
          revision: 1,
          savedAt: '2026-12-24 18:15 IST',
          note: 'Separate forecast draft',
          hook: 'Conditional scenario: agar 24,180.50 hold kare to kya?',
          script: 'Separate prediction track — conditional scenario only.',
          narration: 'Ye alag prediction video hai, verified future fact nahi.',
          thumbnailText: 'FORECAST ONLY',
        },
      ],
      scenes: [
        { id: 'sc-6', order: 1, title: 'Forecast Disclaimer', durationSec: 20, visualPrompt: 'Forecast badge', hinglishLine: 'Conditional forecast only.', highlightMetric: 'FORECAST' },
      ],
      factCheckStatus: 'Conditional',
      factCheckNotes: ['Conditional prediction evidence separate from approval.'],
      conditionalEvidenceReviewed: false,
      approvalId: 'apr-2',
      approvalRevision: 1,
      renderProgress: 0,
      qcPassed: false,
      publishStatus: 'Blocked',
      visibility: 'Private',
      manualReviewDone: false,
      explicitPublicAuth: false,
      autoPublishEnabled: false,
      tags: ['Prediction', 'Conditional'],
    },
  ];

  const approvals: ApprovalRequest[] = [
    {
      id: 'apr-1',
      videoId: 'vid-101',
      revision: 1,
      sourceRevision: 1,
      kind: 'regular',
      origin: 'manual',
      status: 'Approved',
      createdAt: now - 3600 * 1000 * 4,
      expiresAt: now + 3600 * 1000 * 20,
      evidenceSummary: 'Source em-001 verified; NIFTY & BANKNIFTY metrics match.',
      decidedAt: now - 3600 * 1000 * 3,
      history: [{ at: now - 3600 * 1000 * 3, action: 'Approved', actor: 'Desk Reviewer (Sim)' }],
    },
    {
      id: 'apr-2',
      videoId: 'vid-103',
      revision: 1,
      sourceRevision: 1,
      kind: 'prediction',
      origin: 'forecast_policy',
      status: 'Pending',
      createdAt: now - 3600 * 1000 * 2,
      expiresAt: now + 3600 * 1000 * 22,
      evidenceSummary: 'Separate prediction video requires explicit human approval & evidence review.',
      history: [{ at: now - 3600 * 1000 * 2, action: 'Requested', actor: 'Policy Engine' }],
    },
  ];

  const tasks: TaskItem[] = [
    {
      id: 'tsk-1',
      videoId: 'vid-102',
      sourceId: 'em-002c',
      sourceRevision: 2,
      contentRevision: 1,
      stage: 'render',
      status: 'Paused',
      retries: 0,
      maxRetries: 3,
      environmentId: 'env-win-render',
      modelId: 'mdl-render-sim',
      estimatedCostInr: 0,
      updatedAt: '2026-12-24 18:40 IST',
    },
    {
      id: 'tsk-2',
      videoId: 'vid-103',
      sourceId: 'em-001',
      sourceRevision: 1,
      contentRevision: 1,
      stage: 'render',
      status: 'Failed',
      holdReason: 'Awaiting prediction approval (apr-2)',
      retries: 1,
      maxRetries: 3,
      environmentId: 'env-win-render',
      modelId: 'mdl-render-sim',
      estimatedCostInr: 0,
      updatedAt: '2026-12-24 18:45 IST',
    },
    {
      id: 'tsk-3',
      videoId: 'vid-101',
      sourceId: 'em-001',
      sourceRevision: 1,
      contentRevision: 1,
      stage: 'qc',
      status: 'Completed',
      retries: 0,
      maxRetries: 3,
      environmentId: 'env-win-render',
      modelId: 'mdl-fact-sim',
      estimatedCostInr: 0,
      updatedAt: '2026-12-24 16:30 IST',
    },
  ];

  const providers: AIProviderModel[] = [
    { id: 'prov-gemini', provider: 'Gemini', modelName: 'gemini-sim-flash', capability: 'text', workerLabel: 'Text/Draft Only (Mocked)', enabled: true, quotaRemaining: 500, costPerRunInr: 0, status: 'MockedOnly', authorized: true },
    { id: 'prov-groq', provider: 'Groq', modelName: 'groq-sim-llama', capability: 'text', workerLabel: 'Text/Draft Only (Mocked)', enabled: true, quotaRemaining: 800, costPerRunInr: 0, status: 'MockedOnly', authorized: true },
    { id: 'prov-openrouter', provider: 'OpenRouter', modelName: 'openrouter-sim-router', capability: 'text', workerLabel: 'Text/Draft Only (Mocked)', enabled: true, quotaRemaining: 300, costPerRunInr: 0, status: 'MockedOnly', authorized: true },
    { id: 'prov-nvidia', provider: 'NVIDIA', modelName: 'nim-sim-instruct', capability: 'text', workerLabel: 'Text/Draft Only (Mocked)', enabled: true, quotaRemaining: 400, costPerRunInr: 0, status: 'MockedOnly', authorized: true },
    { id: 'prov-ollama', provider: 'Ollama', modelName: 'ollama-local-sim', capability: 'text', workerLabel: 'Local Text Only (Mocked)', enabled: true, quotaRemaining: 9999, costPerRunInr: 0, status: 'Ready', authorized: true },
    { id: 'prov-freellmapi', provider: 'FreeLLMAPI', modelName: 'freellm-sim-tier', capability: 'text', workerLabel: 'Free Tier Text Only (Mocked)', enabled: false, quotaRemaining: 0, costPerRunInr: 0, status: 'Disabled', authorized: true },
    { id: 'mdl-fact-sim', provider: 'Deterministic Rules', modelName: 'fact-guard-v3.2', capability: 'fact_check', workerLabel: 'Structured Metric Checker', enabled: true, quotaRemaining: 9999, costPerRunInr: 0, status: 'Ready', authorized: true },
    { id: 'mdl-tts-mock', provider: 'Mock TTS Worker', modelName: 'hinglish-tts-sim', capability: 'mock_tts', workerLabel: 'Separated Simulated Voice Worker', enabled: true, quotaRemaining: 0, costPerRunInr: 0, status: 'ZeroQuota', authorized: true },
    { id: 'mdl-render-sim', provider: 'Local Worker', modelName: 'canvas-compositor-sim', capability: 'local_render', workerLabel: 'Separated Simulated Scene Compositor (₹0)', enabled: true, quotaRemaining: 200, costPerRunInr: 0, status: 'Ready', authorized: true },
  ];

  const environments: EnvironmentNode[] = [
    {
      id: 'env-win-render',
      name: 'BazaarIQ-Win-Render',
      osLabel: 'Windows Render',
      physicalHostGroup: 'host-pc-01',
      role: 'Primary Render',
      offlinePreference: false,
      online: true,
      activeTasks: 1,
    },
    {
      id: 'env-ubuntu-dual',
      name: 'BazaarIQ-Ubuntu-DualBoot',
      osLabel: 'Ubuntu Dual-Boot',
      physicalHostGroup: 'host-pc-01',
      role: 'Fallback CPU',
      offlinePreference: true,
      online: true,
      activeTasks: 0,
    },
    {
      id: 'env-cloud-opt',
      name: 'BazaarIQ-Cloud-Optional',
      osLabel: 'Optional Cloud',
      physicalHostGroup: 'host-cloud-sim',
      role: 'Mock TTS Worker',
      offlinePreference: false,
      online: false,
      activeTasks: 0,
    },
  ];

  const seedLedger: PublishLedgerEntry[] = [
    {
      fingerprint: 'fp-seed0001',
      videoId: 'vid-099',
      publishedAt: '2026-12-23 09:00 IST',
      platform: 'YouTube',
      visibility: 'Unlisted',
      receiptId: 'sim-rcpt-099',
    },
  ];

  const persistedLedger = loadLedgerFromStorage(seedLedger);

  const backups: BackupSnapshot[] = [
    {
      id: createFullId('bkp'),
      createdAt: '2026-12-24 16:05 IST',
      label: 'Checkpoint 1.1 Baseline Snapshot (Sim)',
      sourceCount: sources.length,
      videoCount: videos.length,
      approvalCount: approvals.length,
      emergencyStopLatched: false,
      ledgerSnapshotCount: persistedLedger.length,
      payload: {
        sources: structuredClone(sources),
        videos: structuredClone(videos),
        approvals: structuredClone(approvals),
        tasks: structuredClone(tasks),
        emergencyStop: false,
      },
    },
  ];

  return {
    theme: 'dark',
    sidebarCollapsed: false,
    mobileDrawerOpen: false,
    activePage: 'overview',
    searchQuery: '',
    notificationsOpen: false,
    parityDrawerOpen: false,
    fixtureRunnerOpen: false,
    emergencyStop: false,
    emergencyStopConfirmOpen: false,
    globalPipelineState: 'Stopped',
    authenticated: true,
    failedLoginAttempts: 0,
    lockoutUntil: null,
    lastInteractionAt: now,
    tabHiddenAt: null,
    sources,
    selectedSourceId: 'em-001',
    videos,
    selectedVideoId: 'vid-101',
    approvals,
    tasks,
    publishedLedger: persistedLedger,
    providers,
    environments,
    notifications: [
      {
        id: 'ntf-1',
        severity: 'warning',
        title: 'Prediction Approval Pending',
        message: 'vid-103 requires evidence review & approval before render/publish.',
        timestamp: '18:15 IST',
        acknowledged: false,
        targetPage: 'approvals',
        targetId: 'apr-2',
      },
      {
        id: 'ntf-2',
        severity: 'critical',
        title: 'Unauthorized Sender Hold',
        message: 'em-003 held due to unverified sender.',
        timestamp: '18:05 IST',
        acknowledged: false,
        targetPage: 'inbox',
        targetId: 'em-003',
      },
    ],
    logs: [
      {
        id: 'log-1',
        timestamp: '2026-12-24 17:28 IST',
        category: 'FACT',
        message: 'Reciprocal correction em-002c linked to em-002 (TCS_OPM_PCT=24.6%).',
      },
      {
        id: 'log-2',
        timestamp: '2026-12-24 18:15 IST',
        category: 'APPROVAL',
        message: 'Separate prediction video vid-103 gated behind apr-2.',
      },
    ],
    backups,
    settings: {
      brandName: 'Bazaar IQ',
      tagline: 'Market Ka Logic',
      handle: '@BazaarIQIndia',
      gmailExclusive: true,
      budgetCapInr: 0,
      youtubeConnectedSim: true,
      futurePlatformsNote: 'Facebook & Instagram planned for future phases (disabled in V3.2 CP1.1).',
      autoPublishDefault: false,
      requireManualReviewBeforeUpload: true,
      inactivityTimeoutHours: 24,
      preferredRenderEnvId: 'env-win-render',
      preferredTextModelId: 'prov-gemini',
      preferredRenderModelId: 'mdl-render-sim',
      demoPasswordCode: DEDICATED_DEMO_PASSCODE,
      demoPasswordHint: `Dedicated simulated demo passcode: ${DEDICATED_DEMO_PASSCODE} (no real auth).`,
    },
  };
}

// ============================================================================
// 24 PURE-FUNCTION FIXTURE CHECKS (ISOLATED POSITIVE & NEGATIVE CASES)
// ============================================================================

function run24FixtureChecks(baseState: AppState): FixtureCheckResult[] {
  const results: FixtureCheckResult[] = [];
  const makeVid = (overrides: Partial<VideoProject>): VideoProject => ({
    ...structuredClone(baseState.videos[0]),
    id: createFullId('fx-vid'),
    ...overrides,
  });

  // 1. Valid formatted Nifty/Bank Nifty
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'Nifty 50 close 24,180.50 and Bank Nifty close 51,640.00.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-01',
      name: 'Valid formatted Nifty 50 & Bank Nifty close',
      expectedPass: true,
      observedPass: fc.status === 'Verified',
      detail: `status=${fc.status}`,
    });
  }

  // 2. Corrected TCS via reciprocal link
  {
    const fc = runFactCheckSim(
      makeVid({
        sourceId: 'em-002',
        sourceRevision: 1,
        hook: 'TCS OPM 24.6% after correction.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-02',
      name: 'Corrected TCS OPM 24.6% via linked chain',
      expectedPass: true,
      observedPass: fc.status === 'Verified',
      detail: `status=${fc.status}`,
    });
  }

  // 3. False later close
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'Nifty 50 close 25,999.00 today.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-03',
      name: 'False later Nifty close rejected',
      expectedPass: false,
      observedPass: fc.status === 'Failed',
      detail: `status=${fc.status}`,
    });
  }

  // 4. Signed/unsigned percentage mismatch
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'Nifty 50 change -9.90% today.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-04',
      name: 'Wrong signed percentage rejected',
      expectedPass: false,
      observedPass: fc.status === 'Failed',
      detail: `status=${fc.status}`,
    });
  }

  // 5. Wrong unit on FII flow
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'FII -1420% outflow.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-05',
      name: 'Wrong unit (% instead of cr) on FII rejected',
      expectedPass: false,
      observedPass: fc.status === 'Failed',
      detail: `status=${fc.status}`,
    });
  }

  // 6. FII/DII valid metrics
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'FII -1420 cr and DII +1890 cr.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-06',
      name: 'Valid FII/DII flows verified',
      expectedPass: true,
      observedPass: fc.status === 'Verified',
      detail: `status=${fc.status}`,
    });
  }

  // 7. SBI / CANBK valid close
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'SBI close 842.50 and CANBK close 108.40.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-07',
      name: 'Valid SBI & CANBK close verified',
      expectedPass: true,
      observedPass: fc.status === 'Verified',
      detail: `status=${fc.status}`,
    });
  }

  // 8. Unknown claim alongside valid claim
  {
    const fc = runFactCheckSim(
      makeVid({
        hook: 'Nifty 50 close 24,180.50 plus rumor 98765.',
        script: '',
        narration: '',
        thumbnailText: '',
        scenes: [],
      }),
      baseState.sources
    );
    results.push({
      id: 'FC-08',
      name: 'Unknown numeric claim held as Warning',
      expectedPass: false,
      observedPass: fc.status === 'Warning',
      detail: `status=${fc.status}`,
    });
  }

  // 9. Unsupported regular prediction
  {
    const pred = makeVid({
      kind: 'prediction',
      conditionalEvidenceReviewed: false,
      approvalId: undefined,
      factCheckStatus: 'Conditional',
    });
    const gate = canRenderVideo(baseState, pred);
    results.push({
      id: 'GA-09',
      name: 'Unsupported prediction render blocked',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 10. Warning fact-check blocks publish
  {
    const warnVid = makeVid({ factCheckStatus: 'Warning', qcPassed: true, qcRevision: 1 });
    const gate = canPublishVideo(baseState, warnVid);
    results.push({
      id: 'GA-10',
      name: 'Unresolved Warning blocks publish',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 11. Pending render blocks QC/publish
  {
    const pendVid = makeVid({ renderProgress: 50, qcPassed: false });
    const gate = canPublishVideo(baseState, pendVid);
    results.push({
      id: 'GA-11',
      name: 'Pending render blocks publish',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 12. Empty/zero/negative scenes rejected
  {
    const badVid = makeVid({
      scenes: [{ id: 's-bad', order: 1, title: 'Zero', durationSec: 0, visualPrompt: '', hinglishLine: '' }],
    });
    const gate = canRenderVideo(baseState, badVid);
    results.push({
      id: 'GA-12',
      name: 'Zero/non-finite scene duration rejected',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 13. Offline environment blocks render
  {
    const offlineState: AppState = {
      ...baseState,
      settings: { ...baseState.settings, preferredRenderEnvId: 'env-cloud-opt' },
    };
    const gate = canRenderVideo(offlineState, makeVid({}));
    results.push({
      id: 'GA-13',
      name: 'Offline environment blocks render',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 14. Wrong renderer capability blocks render
  {
    const wrongModelState: AppState = {
      ...baseState,
      settings: { ...baseState.settings, preferredRenderModelId: 'prov-gemini' },
    };
    const gate = canRenderVideo(wrongModelState, makeVid({}));
    results.push({
      id: 'GA-14',
      name: 'Text-only model rejected for render stage',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 15. Pending prediction retry blocked even if holdReason removed
  {
    const pendTask: TaskItem = {
      ...baseState.tasks[1],
      holdReason: undefined,
      status: 'Failed',
    };
    const gate = canRetryTask(baseState, pendTask);
    results.push({
      id: 'GA-15',
      name: 'Pending prediction retry blocked without hold string',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 16. Cancelled related task blocks publish
  {
    const vidId = 'vid-canc-check';
    const st: AppState = {
      ...baseState,
      videos: [...baseState.videos, makeVid({ id: vidId, publishStatus: 'Draft' })],
      tasks: [
        ...baseState.tasks,
        {
          id: createFullId('tsk'),
          videoId: vidId,
          sourceId: 'em-001',
          sourceRevision: 1,
          contentRevision: 1,
          stage: 'qc',
          status: 'Cancelled',
          retries: 0,
          maxRetries: 3,
          environmentId: 'env-win-render',
          modelId: 'mdl-fact-sim',
          estimatedCostInr: 0,
          updatedAt: 'now',
        },
      ],
    };
    const gate = canPublishVideo(st, st.videos.find((v) => v.id === vidId)!);
    results.push({
      id: 'GA-16',
      name: 'Cancelled related task blocks publish',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 17. Future scheduled time blocks publish
  {
    const futureVid = makeVid({ scheduledFor: new Date(Date.now() + 86400000 * 5).toISOString() });
    const gate = canPublishVideo(baseState, futureVid);
    results.push({
      id: 'GA-17',
      name: 'Future schedule blocks early publish',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 18. Disconnected YouTube blocks publish
  {
    const discState: AppState = {
      ...baseState,
      settings: { ...baseState.settings, youtubeConnectedSim: false },
    };
    const gate = canPublishVideo(discState, makeVid({}));
    results.push({
      id: 'GA-18',
      name: 'Disconnected YouTube blocks publish',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 19. Title-only duplicate fingerprint collision
  {
    const vA = makeVid({ id: 'a', title: 'Title A' });
    const vB = makeVid({ id: 'b', title: 'Title B' });
    const sameFp = buildPublishFingerprint(vA) === buildPublishFingerprint(vB);
    results.push({
      id: 'FP-19',
      name: 'Fingerprint ignores title-only edits',
      expectedPass: true,
      observedPass: sameFp,
      detail: buildPublishFingerprint(vA),
    });
  }

  // 20. Legitimate Private publish allowed
  {
    const privVid = makeVid({
      id: createFullId('priv'),
      visibility: 'Private',
      manualReviewDone: true,
      factCheckStatus: 'Verified',
      renderProgress: 100,
      renderRevision: 1,
      qcPassed: true,
      qcRevision: 1,
      scheduledFor: undefined,
    });
    const gate = canPublishVideo(baseState, privVid);
    results.push({
      id: 'GA-20',
      name: 'Legitimate Private publish eligible',
      expectedPass: true,
      observedPass: gate.allowed,
      detail: gate.code,
    });
  }

  // 21. Approved prediction does NOT expire after window elapsed
  {
    const now = Date.now();
    const approvedExpiredWindow: ApprovalRequest = {
      ...baseState.approvals[0],
      kind: 'prediction',
      status: 'Approved',
      expiresAt: now - 3600_000,
    };
    const st: AppState = { ...baseState, approvals: [approvedExpiredWindow] };
    const predVid = makeVid({
      kind: 'prediction',
      conditionalEvidenceReviewed: true,
      approvalId: approvedExpiredWindow.id,
      approvalRevision: 1,
      factCheckStatus: 'Conditional',
    });
    const gate = canRenderVideo(st, predVid);
    results.push({
      id: 'AP-21',
      name: 'Approved prediction survives elapsed window',
      expectedPass: true,
      observedPass: gate.allowed,
      detail: gate.code,
    });
  }

  // 22. Expired pending prediction blocks render
  {
    const now = Date.now();
    const pendExpired: ApprovalRequest = {
      ...baseState.approvals[1],
      status: 'Pending',
      expiresAt: now - 1000,
    };
    const st: AppState = { ...baseState, approvals: [pendExpired] };
    const predVid = makeVid({
      kind: 'prediction',
      conditionalEvidenceReviewed: true,
      approvalId: pendExpired.id,
      approvalRevision: 1,
      factCheckStatus: 'Conditional',
    });
    const gate = canRenderVideo(st, predVid);
    results.push({
      id: 'AP-22',
      name: 'Expired pending approval blocks render',
      expectedPass: false,
      observedPass: !gate.allowed,
      detail: gate.code,
    });
  }

  // 23. Emergency stop transition check
  {
    const estopState: AppState = { ...baseState, emergencyStop: true };
    const gate = canRenderVideo(estopState, makeVid({}));
    results.push({
      id: 'ES-23',
      name: 'Emergency Stop latches & blocks execution',
      expectedPass: false,
      observedPass: !gate.allowed && gate.code === 'ESTOP_LATCHED',
      detail: gate.code,
    });
  }

  // 24. Dedicated demo passcode rejects arbitrary 4-char password
  {
    const arbitrary = '1234';
    const rejected = !isValidDemoPasscode(arbitrary);
    results.push({
      id: 'AU-24',
      name: 'Arbitrary 4-char password rejected vs BAZAAR-CP1',
      expectedPass: true,
      observedPass: rejected,
      detail: rejected ? 'Rejected' : 'Accepted',
    });
  }

  return results;
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' | 'err' } | null>(null);

  // Storyboard playback
  const [isPlayingStoryboard, setIsPlayingStoryboard] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);

  // Simulated email correction fixture creator
  const [corrTargetId, setCorrTargetId] = useState('em-002');
  const [corrMetricKey, setCorrMetricKey] = useState('TCS_OPM_PCT');
  const [corrMetricVal, setCorrMetricVal] = useState('24.6%');

  // Attachment preview modal state
  const [previewAttachment, setPreviewAttachment] = useState<AttachmentMeta | null>(null);

  // Fixture runner state
  const [fixtureResults, setFixtureResults] = useState<FixtureCheckResult[]>([]);

  // Settings local draft + dirty tracking
  const [settingsTab, setSettingsTab] = useState<
    'brand' | 'gmail' | 'budget' | 'youtube' | 'publish' | 'models' | 'security' | 'session' | 'about'
  >('brand');
  const [draftBudget, setDraftBudget] = useState<string>('0');
  const [draftYtSim, setDraftYtSim] = useState<boolean>(true);
  const [draftManualReview, setDraftManualReview] = useState<boolean>(true);
  const [draftAutoPublish, setDraftAutoPublish] = useState<boolean>(false);
  const [dirtyFields, setDirtyFields] = useState<Record<string, boolean>>({});
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Backup restore confirmation
  const [pendingRestoreId, setPendingRestoreId] = useState<string | null>(null);

  // Filters
  const [analyticsFormat, setAnalyticsFormat] = useState<'all' | 'short' | 'long'>('all');
  const [publishViewMode, setPublishViewMode] = useState<'list' | 'calendar'>('list');
  const [logCategory, setLogCategory] = useState<string>('ALL');
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [inboxFilter, setInboxFilter] = useState<'all' | 'Verified' | 'Corrected' | 'Conflict'>('all');
  const [contentTab, setContentTab] = useState<'editor' | 'versions'>('editor');

  const searchRef = useRef<HTMLDivElement | null>(null);

  const pushToast = useCallback((text: string, tone: 'ok' | 'warn' | 'err' = 'ok') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist ledger across refresh & reconcile against state
  useEffect(() => {
    saveLedgerToStorage(state.publishedLedger);
  }, [state.publishedLedger]);

  // Outside click search dismiss
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setState((prev) => (prev.searchQuery ? { ...prev, searchQuery: '' } : prev));
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Theme sync
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state.theme]);

  // Tab visibility 24h inactivity check without resetting timer while hidden
  useEffect(() => {
    const onVisibility = () => {
      setState((prev) => {
        if (document.hidden) {
          return { ...prev, tabHiddenAt: Date.now() };
        }
        const now = Date.now();
        const limitMs = prev.settings.inactivityTimeoutHours * 3600 * 1000;
        const elapsed = now - prev.lastInteractionAt;
        if (prev.authenticated && elapsed > limitMs) {
          return {
            ...prev,
            tabHiddenAt: null,
            authenticated: false,
            logs: [
              {
                id: createFullId('log'),
                timestamp: new Date(now).toISOString().slice(0, 16).replace('T', ' '),
                category: 'SESSION',
                message: 'Session locked after 24h inactivity check on tab return.',
              },
              ...prev.logs,
            ],
          };
        }
        return { ...prev, tabHiddenAt: null };
      });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const selectedVideo = useMemo(
    () => state.videos.find((v) => v.id === state.selectedVideoId) ?? state.videos[0],
    [state.videos, state.selectedVideoId]
  );

  const totalSceneSec = useMemo(
    () =>
      selectedVideo
        ? selectedVideo.scenes.reduce((a, s) => a + (Number.isFinite(s.durationSec) ? s.durationSec : 0), 0)
        : 0,
    [selectedVideo]
  );

  useEffect(() => {
    if (!isPlayingStoryboard || totalSceneSec <= 0) return;
    const timer = setInterval(() => {
      setPlayheadSec((prev) => {
        if (prev + 1 >= totalSceneSec) {
          setIsPlayingStoryboard(false);
          return 0;
        }
        return prev + 1;
      });
    }, 250);
    return () => clearInterval(timer);
  }, [isPlayingStoryboard, totalSceneSec]);

  const activeSceneAtPlayhead = useMemo(() => {
    if (!selectedVideo) return undefined;
    let acc = 0;
    for (const sc of selectedVideo.scenes) {
      if (playheadSec >= acc && playheadSec < acc + sc.durationSec) return sc;
      acc += sc.durationSec;
    }
    return selectedVideo.scenes[selectedVideo.scenes.length - 1];
  }, [selectedVideo, playheadSec]);

  const searchResults = useMemo(() => {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { label: string; sub: string; page: PageId; id: string }[] = [];
    for (const s of state.sources) {
      if (s.id.toLowerCase().includes(q) || s.subject.toLowerCase().includes(q)) {
        hits.push({ label: `${s.id} — ${s.subject}`, sub: `Inbox · ${s.status}`, page: 'inbox', id: s.id });
      }
    }
    for (const v of state.videos) {
      if (v.id.toLowerCase().includes(q) || v.title.toLowerCase().includes(q)) {
        hits.push({ label: `${v.id} — ${v.title}`, sub: `Content · ${v.kind}`, page: 'content', id: v.id });
      }
    }
    for (const t of state.tasks) {
      if (t.id.toLowerCase().includes(q) || t.stage.toLowerCase().includes(q)) {
        hits.push({ label: `${t.id} (${t.stage})`, sub: `Monitor · ${t.status}`, page: 'monitor', id: t.id });
      }
    }
    return hits.slice(0, 8);
  }, [state.searchQuery, state.sources, state.videos, state.tasks]);

  // ============================================================================
  // CENTRALIZED MUTATION ACTIONS
  // ============================================================================

  const appendLog = (prev: AppState, category: AuditLogEntry['category'], message: string): AuditLogEntry[] => [
    {
      id: createFullId('log'),
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      category,
      message,
    },
    ...prev.logs,
  ];

  const handleUpdateVideoContent = (
    videoId: string,
    patch: Partial<
      Pick<
        VideoProject,
        | 'hook'
        | 'script'
        | 'narration'
        | 'thumbnailText'
        | 'title'
        | 'format'
        | 'aspectRatio'
        | 'visibility'
        | 'explicitPublicAuth'
        | 'manualReviewDone'
        | 'conditionalEvidenceReviewed'
      >
    >,
    materialEdit = true
  ) => {
    setState((prev) => {
      const nextVideos = prev.videos.map((v) => {
        if (v.id !== videoId) return v;
        const nextRev = materialEdit ? v.contentRevision + 1 : v.contentRevision;
        const updated: VideoProject = {
          ...v,
          ...patch,
          contentRevision: nextRev,
          manualReviewDone: materialEdit ? false : (patch.manualReviewDone ?? v.manualReviewDone),
          renderProgress: materialEdit ? 0 : v.renderProgress,
          renderRevision: materialEdit ? undefined : v.renderRevision,
          qcPassed: materialEdit ? false : v.qcPassed,
          qcRevision: materialEdit ? undefined : v.qcRevision,
          versions: materialEdit
            ? [
                {
                  revision: nextRev,
                  savedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  note: 'Material edit (invalidated review, approval, render & QC)',
                  hook: patch.hook ?? v.hook,
                  script: patch.script ?? v.script,
                  narration: patch.narration ?? v.narration,
                  thumbnailText: patch.thumbnailText ?? v.thumbnailText,
                },
                ...v.versions,
              ]
            : v.versions,
        };
        const fc = runFactCheckSim(updated, prev.sources);
        updated.factCheckStatus = fc.status;
        updated.factCheckNotes = fc.notes;
        return updated;
      });

      const target = nextVideos.find((x) => x.id === videoId);
      let nextApprovals = prev.approvals;
      if (materialEdit && target?.kind === 'prediction') {
        const now = Date.now();
        nextApprovals = prev.approvals.map((a) =>
          a.id === target.approvalId && a.status === 'Approved' ? { ...a, status: 'Superseded' as ApprovalStatus } : a
        );
        const newAprId = createFullId('apr');
        nextApprovals = [
          {
            id: newAprId,
            videoId: target.id,
            revision: target.contentRevision,
            sourceRevision: target.sourceRevision,
            kind: 'prediction',
            origin: 'material_edit',
            status: 'Pending',
            createdAt: now,
            expiresAt: now + 24 * 3600 * 1000,
            evidenceSummary: `Material edit r${target.contentRevision} on prediction video requires re-approval.`,
            history: [{ at: now, action: 'Requested (Material Edit)', actor: 'Mutation Engine' }],
          },
          ...nextApprovals,
        ];
        nextVideos.forEach((v) => {
          if (v.id === videoId) v.approvalId = newAprId;
        });
      }

      return {
        ...prev,
        videos: nextVideos,
        approvals: nextApprovals,
        logs: appendLog(prev, 'GATE', `Updated ${videoId} (material=${materialEdit}).`),
      };
    });
    pushToast(materialEdit ? 'Saved draft & invalidated review/render/QC.' : 'Updated metadata.', 'ok');
  };

  const handleUpdateSceneFields = (
    videoId: string,
    sceneId: string,
    patch: Partial<Pick<VideoScene, 'durationSec' | 'hinglishLine' | 'title'>>
  ) => {
    setState((prev) => {
      const nextVideos = prev.videos.map((v) => {
        if (v.id !== videoId) return v;
        const nextRev = v.contentRevision + 1;
        const updatedScenes = v.scenes.map((sc) => (sc.id === sceneId ? { ...sc, ...patch } : sc));
        const updated: VideoProject = {
          ...v,
          scenes: updatedScenes,
          contentRevision: nextRev,
          manualReviewDone: false,
          renderProgress: 0,
          renderRevision: undefined,
          qcPassed: false,
          qcRevision: undefined,
        };
        const fc = runFactCheckSim(updated, prev.sources);
        updated.factCheckStatus = fc.status;
        updated.factCheckNotes = fc.notes;
        return updated;
      });
      return {
        ...prev,
        videos: nextVideos,
        logs: appendLog(prev, 'GATE', `Edited scene ${sceneId} in ${videoId} (invalidated render/QC).`),
      };
    });
  };

  const handleRestoreVersion = (videoId: string, rev: number) => {
    setState((prev) => {
      const target = prev.videos.find((v) => v.id === videoId);
      const ver = target?.versions.find((vr) => vr.revision === rev);
      if (!target || !ver) return prev;
      const nextRev = target.contentRevision + 1;
      const updatedVideos = prev.videos.map((v) => {
        if (v.id !== videoId) return v;
        const copy: VideoProject = {
          ...v,
          hook: ver.hook,
          script: ver.script,
          narration: ver.narration,
          thumbnailText: ver.thumbnailText,
          contentRevision: nextRev,
          manualReviewDone: false,
          renderProgress: 0,
          renderRevision: undefined,
          qcPassed: false,
          qcRevision: undefined,
          versions: [
            {
              revision: nextRev,
              savedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              note: `Restored from r${rev}`,
              hook: ver.hook,
              script: ver.script,
              narration: ver.narration,
              thumbnailText: ver.thumbnailText,
            },
            ...v.versions,
          ],
        };
        const fc = runFactCheckSim(copy, prev.sources);
        copy.factCheckStatus = fc.status;
        copy.factCheckNotes = fc.notes;
        return copy;
      });
      return {
        ...prev,
        videos: updatedVideos,
        logs: appendLog(prev, 'GATE', `Restored ${videoId} to r${rev} -> r${nextRev}.`),
      };
    });
    pushToast(`Restored version r${rev}.`, 'ok');
  };

  const handleReorderScene = (videoId: string, sceneId: string, dir: -1 | 1) => {
    setState((prev) => {
      const nextVideos = prev.videos.map((v) => {
        if (v.id !== videoId) return v;
        const ordered = [...v.scenes].sort((a, b) => a.order - b.order);
        const idx = ordered.findIndex((s) => s.id === sceneId);
        const targetIdx = idx + dir;
        if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return v;
        const temp = ordered[idx];
        ordered[idx] = ordered[targetIdx];
        ordered[targetIdx] = temp;
        const reindexed = ordered.map((s, i) => ({ ...s, order: i + 1 }));
        const nextRev = v.contentRevision + 1;
        const updated: VideoProject = {
          ...v,
          scenes: reindexed,
          contentRevision: nextRev,
          manualReviewDone: false,
          renderProgress: 0,
          qcPassed: false,
        };
        const fc = runFactCheckSim(updated, prev.sources);
        updated.factCheckStatus = fc.status;
        updated.factCheckNotes = fc.notes;
        return updated;
      });
      return {
        ...prev,
        videos: nextVideos,
        logs: appendLog(prev, 'GATE', `Reordered scene ${sceneId} in ${videoId}.`),
      };
    });
    pushToast('Scene order updated; render/QC invalidated.', 'warn');
  };

  const handleSimulateCorrection = () => {
    const parent = state.sources.find((s) => s.id === corrTargetId);
    if (!parent) {
      pushToast('Select a valid parent source email fixture.', 'err');
      return;
    }
    const cleanKey = corrMetricKey.trim().toUpperCase();
    const cleanVal = corrMetricVal.trim();
    if (!cleanKey || !cleanVal) {
      pushToast('Correction metric key and value are required.', 'err');
      return;
    }
    const newId = createFullId(`${parent.id}-corr`);
    const nextRev = parent.revision + 1;
    setState((prev) => {
      const corrEmail: SourceEmail = {
        id: newId,
        revision: nextRev,
        sender: parent.sender,
        authorizedSender: parent.authorizedSender,
        subject: `[SIM EMAIL CORRECTION] Reciprocal update for ${parent.id} (${cleanKey}=${cleanVal})`,
        receivedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: 'Corrected',
        correctionOfId: parent.id,
        immutableBody: `SIMULATED EMAIL CORRECTION (READ-ONLY): ${cleanKey} updated to ${cleanVal}.`,
        extractedMetrics: { ...parent.extractedMetrics, [cleanKey]: cleanVal },
        attachments: [],
      };
      const updatedSources = prev.sources.map((s) =>
        s.id === parent.id ? { ...s, status: 'Corrected' as SourceStatus, correctedById: newId } : s
      );
      const updatedVideos = prev.videos.map((v) => {
        if (v.sourceId !== parent.id) return v;
        const next: VideoProject = {
          ...v,
          sourceRevision: nextRev,
          manualReviewDone: false,
          renderProgress: 0,
          qcPassed: false,
        };
        const fc = runFactCheckSim(next, [corrEmail, ...updatedSources]);
        next.factCheckStatus = fc.status;
        next.factCheckNotes = fc.notes;
        return next;
      });
      return {
        ...prev,
        sources: [corrEmail, ...updatedSources],
        selectedSourceId: newId,
        videos: updatedVideos,
        logs: appendLog(prev, 'FACT', `Simulated correction ${newId} <-> ${parent.id}.`),
      };
    });
    pushToast(`Created simulated correction fixture ${newId}.`, 'ok');
  };

  const handleGlobalPipelineControl = (control: 'start' | 'pause' | 'resume' | 'stop') => {
    if (control === 'stop') {
      setState((prev) => ({
        ...prev,
        emergencyStop: true,
        globalPipelineState: 'Stopped',
        tasks: prev.tasks.map((t) =>
          t.status === 'Running' || t.status === 'Paused' ? { ...t, status: 'Stopped', updatedAt: 'Now (E-Stop)' } : t
        ),
        logs: appendLog(prev, 'SYSTEM', 'Global Stop latched E-Stop and transitioned active tasks to Stopped.'),
      }));
      pushToast('Global Stop: E-Stop latched; active tasks Stopped.', 'warn');
      return;
    }

    if (state.emergencyStop) {
      pushToast('E-Stop is latched. Reset E-Stop before Start/Pause/Resume.', 'err');
      return;
    }

    setState((prev) => ({
      ...prev,
      globalPipelineState: control === 'pause' ? 'Paused' : 'Running',
      tasks: prev.tasks.map((t) => {
        if (control === 'pause' && t.status === 'Running') return { ...t, status: 'Paused', updatedAt: 'Now (Sim)' };
        if (control === 'resume' && t.status === 'Paused') return { ...t, status: 'Running', updatedAt: 'Now (Sim)' };
        if (control === 'start' && t.status === 'Queued') return { ...t, status: 'Running', updatedAt: 'Now (Sim)' };
        return t;
      }),
      logs: appendLog(prev, 'SYSTEM', `Global pipeline control: ${control}.`),
    }));
    pushToast(`Pipeline ${control} applied.`, 'ok');
  };

  const handleTaskAction = (
    taskId: string,
    action: 'start' | 'resume' | 'retry' | 'recover' | 'cancel' | 'skip'
  ) => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const video = state.videos.find((v) => v.id === task.videoId);
    if (!video) return;
    const res = evaluateTaskExecution({ state, task, video, action });
    if (!res.allowed) {
      pushToast(`Blocked (${res.code}): ${res.reason}`, 'err');
      setState((prev) => ({
        ...prev,
        logs: appendLog(prev, 'GATE', `Task ${taskId} ${action} blocked: ${res.reason}`),
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        if (action === 'start' || action === 'resume' || action === 'recover') {
          return { ...t, status: 'Running', holdReason: undefined, updatedAt: 'Now (Sim)' };
        }
        if (action === 'retry') {
          return { ...t, status: 'Queued', retries: t.retries + 1, holdReason: undefined, updatedAt: 'Now (Sim)' };
        }
        if (action === 'cancel') return { ...t, status: 'Cancelled', updatedAt: 'Now (Sim)' };
        return { ...t, status: 'Skipped', updatedAt: 'Now (Sim)' };
      }),
      logs: appendLog(prev, 'GATE', `Task ${taskId} transitioned via ${action}.`),
    }));
    pushToast(`Task ${taskId}: ${action} applied.`, 'ok');
  };

  const handleRenderVideo = (videoId: string) => {
    const video = state.videos.find((v) => v.id === videoId);
    if (!video) return;
    const check = canRenderVideo(state, video);
    if (!check.allowed) {
      pushToast(`Render blocked: ${check.reason}`, 'err');
      setState((prev) => ({
        ...prev,
        logs: appendLog(prev, 'GATE', `Render blocked for ${videoId}: ${check.reason}`),
      }));
      return;
    }
    const newTaskId = createFullId('tsk');
    setState((prev) => ({
      ...prev,
      videos: prev.videos.map((v) =>
        v.id === videoId ? { ...v, renderProgress: 100, renderRevision: v.contentRevision, qcPassed: false } : v
      ),
      tasks: [
        {
          id: newTaskId,
          videoId,
          sourceId: video.sourceId,
          sourceRevision: video.sourceRevision,
          contentRevision: video.contentRevision,
          stage: 'render',
          status: 'Completed',
          retries: 0,
          maxRetries: 3,
          environmentId: prev.settings.preferredRenderEnvId,
          modelId: prev.settings.preferredRenderModelId,
          estimatedCostInr: 0,
          updatedAt: 'Now (Sim)',
        },
        ...prev.tasks,
      ],
      logs: appendLog(prev, 'GATE', `Render 100% for ${videoId} (separate QC required).`),
    }));
    pushToast('Render finished (100%). Run separate QC before publishing.', 'ok');
  };

  const handleRunQC = (videoId: string) => {
    const vid = state.videos.find((v) => v.id === videoId);
    if (!vid || vid.renderProgress < 100) return;
    const fc = runFactCheckSim(vid, state.sources);
    const passed = fc.status === 'Verified' || fc.status === 'Conditional';
    if (!passed) {
      pushToast(`QC blocked (${fc.status}): unresolved Warning/Pending/Failed cannot pass QC.`, 'err');
    } else {
      pushToast(`Separate QC PASSED (${fc.status}).`, 'ok');
    }
    setState((prev) => ({
      ...prev,
      videos: prev.videos.map((v) =>
        v.id === videoId
          ? {
              ...v,
              factCheckStatus: fc.status,
              factCheckNotes: fc.notes,
              qcPassed: passed,
              qcRevision: passed ? v.contentRevision : undefined,
            }
          : v
      ),
      logs: appendLog(prev, 'FACT', `QC on ${videoId}: ${passed ? 'PASSED' : 'BLOCKED'} (${fc.status}).`),
    }));
  };

  const handlePublishVideo = (videoId: string) => {
    const video = state.videos.find((v) => v.id === videoId);
    if (!video) return;
    const check = canPublishVideo(state, video);
    if (!check.allowed) {
      pushToast(`Publish blocked: ${check.reason}`, 'err');
      setState((prev) => ({
        ...prev,
        logs: appendLog(prev, 'PUBLISH', `Blocked ${videoId}: ${check.reason}`),
      }));
      return;
    }

    const fp = buildPublishFingerprint(video);
    const receiptId = createFullId('sim-rcpt');
    let committed = false;

    setState((prev) => {
      if (prev.publishedLedger.some((e) => e.fingerprint === fp)) {
        return prev;
      }
      committed = true;
      const entry: PublishLedgerEntry = {
        fingerprint: fp,
        videoId: video.id,
        publishedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        platform: 'YouTube',
        visibility: video.visibility,
        receiptId,
      };
      const nextLedger = [entry, ...prev.publishedLedger];
      saveLedgerToStorage(nextLedger);
      return {
        ...prev,
        publishedLedger: nextLedger,
        videos: prev.videos.map((v) => (v.id === videoId ? { ...v, publishStatus: 'Published' } : v)),
        logs: appendLog(prev, 'PUBLISH', `Atomic commit published ${videoId} (${receiptId}, ${fp}).`),
      };
    });

    if (committed) {
      pushToast(`Simulated YouTube publish succeeded (${receiptId}).`, 'ok');
    } else {
      pushToast('Publish blocked: duplicate content already in ledger.', 'err');
    }
  };

  const handleApprovalDecision = (
    approvalId: string,
    decision: 'Approved' | 'Rejected' | 'Modified',
    note?: string
  ) => {
    const now = Date.now();
    let outcomeMsg = '';
    let outcomeTone: 'ok' | 'err' = 'ok';

    setState((prev) => {
      const apr = prev.approvals.find((a) => a.id === approvalId);
      if (!apr) return prev;
      if (['Superseded', 'Rejected', 'Expired'].includes(apr.status)) {
        outcomeMsg = `Cannot overwrite ${apr.status} approval ${approvalId}.`;
        outcomeTone = 'err';
        return prev;
      }
      if (apr.status === 'Pending' && now > apr.expiresAt) {
        outcomeMsg = `Approval ${approvalId} expired on deadline check.`;
        outcomeTone = 'err';
        return {
          ...prev,
          approvals: prev.approvals.map((a) => (a.id === approvalId ? { ...a, status: 'Expired' } : a)),
          logs: appendLog(prev, 'APPROVAL', outcomeMsg),
        };
      }
      outcomeMsg = `Approval ${approvalId} marked ${decision}.`;
      return {
        ...prev,
        approvals: prev.approvals.map((a) =>
          a.id === approvalId
            ? {
                ...a,
                status: decision,
                decidedAt: now,
                modificationNote: note ?? a.modificationNote,
                history: [...a.history, { at: now, action: decision, actor: 'Reviewer (Sim)', note }],
              }
            : a
        ),
        logs: appendLog(prev, 'APPROVAL', outcomeMsg),
      };
    });

    if (outcomeMsg) pushToast(outcomeMsg, outcomeTone);
  };

  const handleArchiveCopy = (videoId: string) => {
    const src = state.videos.find((v) => v.id === videoId);
    if (!src) return;
    const copyId = createFullId('arch');
    setState((prev) => {
      const archivedCopy: VideoProject = {
        ...structuredClone(src),
        id: copyId,
        title: `[ARCHIVE COPY] ${src.title}`,
        archived: true,
        archivedFromId: src.id,
        approvalId: undefined,
        approvalRevision: undefined,
        conditionalEvidenceReviewed: false,
        factCheckStatus: 'Pending',
        factCheckNotes: ['Reset to draft on archive copy.'],
        renderProgress: 0,
        renderRevision: undefined,
        qcPassed: false,
        qcRevision: undefined,
        publishStatus: 'Draft',
        explicitPublicAuth: false,
      };
      return {
        ...prev,
        videos: [archivedCopy, ...prev.videos],
        logs: appendLog(prev, 'GATE', `Archived copy ${copyId} created.`),
      };
    });
    pushToast(`Archived copy ${copyId} reset to Draft.`, 'ok');
  };

  const handleCreateBackup = () => {
    setState((prev) => {
      const snap: BackupSnapshot = {
        id: createFullId('bkp'),
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        label: `Manual Sim Snapshot #${prev.backups.length + 1}`,
        sourceCount: prev.sources.length,
        videoCount: prev.videos.length,
        approvalCount: prev.approvals.length,
        emergencyStopLatched: prev.emergencyStop,
        ledgerSnapshotCount: prev.publishedLedger.length,
        payload: {
          sources: structuredClone(prev.sources),
          videos: structuredClone(prev.videos),
          approvals: structuredClone(prev.approvals),
          tasks: structuredClone(prev.tasks),
          emergencyStop: prev.emergencyStop,
        },
      };
      return {
        ...prev,
        backups: [snap, ...prev.backups],
        logs: appendLog(prev, 'BACKUP', `Created snapshot ${snap.id}.`),
      };
    });
    pushToast('Created simulated snapshot.', 'ok');
  };

  const handleConfirmRestoreBackup = () => {
    if (!pendingRestoreId) return;
    const snap = state.backups.find((b) => b.id === pendingRestoreId);
    if (!snap) return;
    const reconciledLedger = loadLedgerFromStorage(state.publishedLedger);
    setState((prev) => ({
      ...prev,
      sources: structuredClone(snap.payload.sources),
      videos: structuredClone(snap.payload.videos),
      approvals: structuredClone(snap.payload.approvals),
      tasks: snap.payload.tasks.map((t) => (t.status === 'Running' ? { ...t, status: 'Stopped' } : t)),
      emergencyStop: prev.emergencyStop || snap.payload.emergencyStop,
      publishedLedger: reconciledLedger,
      logs: appendLog(prev, 'BACKUP', `Restored ${snap.id}; reconciled ledger (${reconciledLedger.length} entries).`),
    }));
    setPendingRestoreId(null);
    pushToast('Snapshot restored; publishedLedger reconciled & preserved.', 'ok');
  };

  const handleResetEmergencyStop = () => {
    setState((prev) => ({
      ...prev,
      emergencyStop: false,
      emergencyStopConfirmOpen: false,
      globalPipelineState: 'Stopped',
      tasks: prev.tasks.map((t) => (t.status === 'Running' ? { ...t, status: 'Stopped' } : t)),
      logs: appendLog(prev, 'SYSTEM', 'Emergency Stop reset; pipeline remains Stopped.'),
    }));
    pushToast('E-Stop reset. Pipeline & stopped tasks remain Stopped.', 'warn');
  };

  const handleSaveDirtySettings = () => {
    setState((prev) => {
      const nextBudget = dirtyFields.budget ? Math.max(0, Number(draftBudget) || 0) : prev.settings.budgetCapInr;
      const nextYt = dirtyFields.yt ? draftYtSim : prev.settings.youtubeConnectedSim;
      const nextManual = dirtyFields.manual ? draftManualReview : prev.settings.requireManualReviewBeforeUpload;
      const nextAuto = dirtyFields.auto ? draftAutoPublish : prev.settings.autoPublishDefault;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          budgetCapInr: nextBudget,
          youtubeConnectedSim: nextYt,
          requireManualReviewBeforeUpload: nextManual,
          autoPublishDefault: nextAuto,
        },
        logs: appendLog(prev, 'SYSTEM', 'Merged dirty settings fields.'),
      };
    });
    setDirtyFields({});
    pushToast('Saved dirty settings fields.', 'ok');
  };

  const handleExport = (format: 'csv' | 'json') => {
    const rows = state.videos.map((v) => ({
      id: v.id,
      title: v.title,
      kind: v.kind,
      format: v.format,
      factCheckStatus: v.factCheckStatus,
      renderProgress: v.renderProgress,
      qcPassed: v.qcPassed,
      publishStatus: v.publishStatus,
      visibility: v.visibility,
      budgetCapInr: state.settings.budgetCapInr,
    }));
    const content =
      format === 'json'
        ? JSON.stringify({ ledger: state.publishedLedger, financeExport: rows }, null, 2)
        : [
            'id,title,kind,format,factCheckStatus,renderProgress,qcPassed,publishStatus,visibility,budgetCapInr',
            ...rows.map((r) =>
              [
                r.id,
                `"${r.title.replace(/"/g, '""')}"`,
                r.kind,
                r.format,
                r.factCheckStatus,
                r.renderProgress,
                r.qcPassed,
                r.publishStatus,
                r.visibility,
                r.budgetCapInr,
              ].join(',')
            ),
          ].join('\n');
    try {
      const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bazaar-iq-v3.2-cp1.1-finance.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast(`Exported finance ${format.toUpperCase()}.`, 'ok');
    } catch {
      pushToast('Export failed in restricted environment.', 'err');
    }
  };

  const handleDownloadAttachment = (att: AttachmentMeta) => {
    try {
      const blob = new Blob([att.sampleContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = att.name;
      a.click();
      URL.revokeObjectURL(url);
      pushToast(`Downloaded sample ${att.name}.`, 'ok');
    } catch {
      pushToast('Attachment download unavailable.', 'err');
    }
  };

  // ============================================================================
  // NAVIGATION CONFIG (ALL 16 PAGES)
  // ============================================================================

  const navItems: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inbox', label: 'Gmail Inbox', icon: Mail },
    { id: 'content', label: 'Content Studio', icon: FileText },
    { id: 'video', label: 'Video Studio', icon: Video },
    { id: 'monitor', label: 'Task Monitor', icon: Activity },
    { id: 'approvals', label: 'Approvals', icon: CheckSquare },
    { id: 'publishing', label: 'Publishing', icon: Send },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'ai-services', label: 'AI Services', icon: Cpu },
    { id: 'revenue', label: 'Revenue (Sim)', icon: IndianRupee },
    { id: 'environments', label: 'Environments', icon: Server },
    { id: 'archive', label: 'Archive', icon: Archive },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'logs', label: 'Audit Logs', icon: Terminal },
    { id: 'backup', label: 'Backup & Ledger', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const unreadCount = state.notifications.filter((n) => !n.acknowledged).length;

  // Dedicated demo passcode lock ("BAZAAR-CP1")
  if (!state.authenticated) {
    const now = Date.now();
    const locked = state.lockoutUntil !== null && now < state.lockoutUntil;
    const remainingSec = locked ? Math.ceil((state.lockoutUntil! - now) / 1000) : 0;

    return (
      <div className="min-h-screen bg-[#0B1424] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#32D6A0]/30 bg-[#0F1C33] p-6 shadow-2xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#32D6A0]/15 border border-[#32D6A0]/40 flex items-center justify-center text-[#32D6A0] font-bold">
              IQ
            </div>
            <div>
              <h1 className="text-lg font-bold">Bazaar IQ — Market Ka Logic</h1>
              <p className="text-xs text-slate-400">@BazaarIQIndia · Dedicated Demo Lock</p>
            </div>
          </div>
          <p className="text-xs text-[#32D6A0] bg-[#32D6A0]/10 border border-[#32D6A0]/30 rounded-lg p-3">
            Dedicated passcode required: <strong>{DEDICATED_DEMO_PASSCODE}</strong> (arbitrary 4-char codes are rejected; 3 failures lock for 30s).
          </p>
          {locked ? (
            <div className="text-sm text-rose-300 bg-rose-950/60 border border-rose-800 rounded-lg p-3">
              Too many failed attempts. Lockout active: {remainingSec}s remaining.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isValidDemoPasscode(passwordInput)) {
                  setState((prev) => ({
                    ...prev,
                    authenticated: true,
                    failedLoginAttempts: 0,
                    lockoutUntil: null,
                    lastInteractionAt: Date.now(),
                    logs: appendLog(prev, 'SESSION', 'Unlocked with dedicated demo passcode.'),
                  }));
                  setPasswordInput('');
                } else {
                  setState((prev) => {
                    const fails = prev.failedLoginAttempts + 1;
                    return {
                      ...prev,
                      failedLoginAttempts: fails,
                      lockoutUntil: fails >= 3 ? Date.now() + 30_000 : null,
                      logs: appendLog(prev, 'SESSION', `Rejected demo passcode attempt #${fails}.`),
                    };
                  });
                }
              }}
              className="space-y-3"
            >
              <label className="block text-xs text-slate-400">Dedicated Demo Passcode</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full rounded-lg bg-[#0B1424] border border-slate-700 px-3 py-2.5 pr-10 text-sm"
                  placeholder="Enter BAZAAR-CP1"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                  aria-label="Toggle passcode visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#32D6A0] hover:bg-[#27bd8c] text-[#0B1424] font-semibold py-2.5 text-sm flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" /> Unlock Demo Session
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // PAGE RENDERER (ALL 16 PAGES)
  // ============================================================================

  const renderPage = () => {
    switch (state.activePage) {
      case 'overview': {
        const verifiedCount = state.videos.filter((v) => v.factCheckStatus === 'Verified').length;
        const pendingApprovals = state.approvals.filter((a) => a.status === 'Pending').length;
        const activeTasks = state.tasks.filter((t) => ['Running', 'Queued', 'Paused'].includes(t.status)).length;
        return (
          <div className="space-y-6">
            {/* Restored Global Start / Pause / Resume / Stop Controls */}
            <div className="rounded-xl border border-[#32D6A0]/30 bg-[#0F1C33] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Global Pipeline Controls (Simulated)</h2>
                <p className="text-xs text-slate-400">
                  State: <strong className="text-[#32D6A0]">{state.globalPipelineState}</strong> · E-Stop:{' '}
                  <strong className={state.emergencyStop ? 'text-rose-400' : 'text-[#32D6A0]'}>
                    {state.emergencyStop ? 'LATCHED' : 'CLEAR'}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  onClick={() => handleGlobalPipelineControl('start')}
                  className="px-3 py-1.5 rounded-lg bg-[#32D6A0] text-[#0B1424] font-semibold flex items-center gap-1"
                >
                  <Play className="w-3.5 h-3.5" /> Start
                </button>
                <button
                  onClick={() => handleGlobalPipelineControl('pause')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center gap-1"
                >
                  <Pause className="w-3.5 h-3.5" /> Pause
                </button>
                <button
                  onClick={() => handleGlobalPipelineControl('resume')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resume
                </button>
                <button
                  onClick={() => handleGlobalPipelineControl('stop')}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold flex items-center gap-1"
                >
                  <Square className="w-3.5 h-3.5" /> Stop (Latch)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                { label: 'Simulated Budget Cap', value: `₹${state.settings.budgetCapInr}`, sub: 'Zero paid spend default', icon: IndianRupee },
                { label: 'Fact-Verified Drafts', value: `${verifiedCount}/${state.videos.length}`, sub: 'Comma-safe + Nifty 50 guard', icon: ShieldCheck },
                { label: 'Pending Approvals', value: String(pendingApprovals), sub: '24h window · predictions separate', icon: Clock },
                { label: 'Ledger Receipts', value: String(state.publishedLedger.length), sub: 'Persisted & reconciled', icon: FileCheck2 },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1C33] p-4 flex items-start justify-between"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
                    <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{kpi.sub}</p>
                  </div>
                  <kpi.icon className="w-5 h-5 text-[#32D6A0]" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1C33] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-sm">Simulated Pipeline Distribution</h2>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#32D6A0]/15 text-[#32D6A0] border border-[#32D6A0]/30">
                    MOCK DATA
                  </span>
                </div>
                <div className="space-y-3">
                  {state.videos.map((v) => (
                    <div key={v.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium truncate">
                          {v.id} · {v.title}{' '}
                          <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#0B1424] ml-1">
                            {v.kind} · {v.format === 'short' ? '90s Cap' : '720s Cap'}
                          </span>
                        </span>
                        <span className="text-slate-400 shrink-0 ml-2">
                          Render {v.renderProgress}% · QC {v.qcPassed ? 'PASS' : 'HOLD'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-[#0B1424] overflow-hidden">
                        <div className="h-full bg-[#32D6A0] transition-all" style={{ width: `${v.renderProgress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1C33] p-4 space-y-3">
                <h2 className="font-semibold text-sm">Domain Constraints Active</h2>
                <ul className="text-xs space-y-2 text-slate-600 dark:text-slate-300">
                  <li>• Gmail-exclusive input (CSV/XLSX/TXT/XML/JSON; no PDF)</li>
                  <li>• Hinglish narration · No background music</li>
                  <li>• Separate prediction evidence & approval track</li>
                  <li>• YouTube first (FB/IG deferred)</li>
                  <li>• Active tasks in queue: {activeTasks}</li>
                </ul>
                <button
                  onClick={() => setState((p) => ({ ...p, fixtureRunnerOpen: true }))}
                  className="w-full mt-2 rounded-lg border border-[#32D6A0]/40 bg-[#32D6A0]/15 text-[#32D6A0] hover:bg-[#32D6A0]/25 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <FlaskConical className="w-3.5 h-3.5" /> Run 24 Fixture Checks
                </button>
              </div>
            </div>
          </div>
        );
      }

      case 'inbox': {
        const filtered = state.sources.filter((s) => (inboxFilter === 'all' ? true : s.status === inboxFilter));
        const selected = state.sources.find((s) => s.id === state.selectedSourceId) ?? filtered[0] ?? state.sources[0];
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-semibold text-sm">Gmail-Exclusive Feed (Simulated)</h2>
                <div className="flex gap-1">
                  {(['all', 'Verified', 'Corrected', 'Conflict'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setInboxFilter(st)}
                      className={`px-2 py-1 rounded text-[11px] ${
                        inboxFilter === st ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0B1424]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {filtered.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setState((p) => ({ ...p, selectedSourceId: s.id }))}
                    className={`w-full text-left rounded-lg border p-3 transition ${
                      selected?.id === s.id ? 'border-[#32D6A0] bg-[#32D6A0]/10' : 'border-slate-800 hover:bg-[#0B1424]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold truncate">{s.id} · r{s.revision}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#0B1424] shrink-0 ml-2">{s.status}</span>
                    </div>
                    <p className="text-xs font-medium mt-1 truncate">{s.subject}</p>
                    <p className="text-[11px] text-slate-400 truncate">{s.sender}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {selected && (
                <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm truncate">{selected.subject}</h3>
                      <p className="text-xs text-slate-400">
                        From {selected.sender} · {selected.authorizedSender ? 'Allowlisted' : 'UNAUTHORIZED SENDER'}
                      </p>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 rounded bg-[#0B1424] shrink-0">rev r{selected.revision}</span>
                  </div>
                  <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-3 text-xs font-mono whitespace-pre-wrap">
                    {selected.immutableBody}
                  </div>
                  {(selected.correctionOfId || selected.correctedById) && (
                    <p className="text-xs text-[#32D6A0]">
                      Reciprocal correction link: parent={selected.correctionOfId ?? 'none'} · child={selected.correctedById ?? 'none'}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(selected.extractedMetrics).map(([k, v]) => (
                      <span
                        key={k}
                        className="text-xs px-2.5 py-1 rounded-full bg-[#32D6A0]/15 text-[#32D6A0] border border-[#32D6A0]/30"
                      >
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                  {selected.attachments.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-slate-400">
                        Allowed Fixtures (CSV/XLSX/TXT/XML/JSON — PDF excluded)
                      </p>
                      {selected.attachments.map((att) => (
                        <div key={att.id} className="text-xs flex items-center justify-between gap-2 p-2 rounded bg-[#0B1424]">
                          <span className="truncate">
                            {att.name} ({att.type.toUpperCase()}, {att.sizeKb} KB)
                          </span>
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => setPreviewAttachment(att)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700"
                            >
                              Preview
                            </button>
                            <button
                              onClick={() => handleDownloadAttachment(att)}
                              className="px-2 py-1 rounded bg-[#32D6A0]/20 text-[#32D6A0] hover:bg-[#32D6A0]/30 flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" /> Download
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
                <h3 className="font-semibold text-sm">Simulated Email Correction Fixture (No Manual Data Entry)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={corrTargetId}
                    onChange={(e) => setCorrTargetId(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-[#0B1424] px-2.5 py-2 text-xs"
                  >
                    {state.sources.map((s) => (
                      <option key={s.id} value={s.id}>
                        Parent: {s.id}
                      </option>
                    ))}
                  </select>
                  <input
                    value={corrMetricKey}
                    onChange={(e) => setCorrMetricKey(e.target.value)}
                    placeholder="Metric key (e.g. TCS_OPM_PCT)"
                    className="rounded-lg border border-slate-700 bg-[#0B1424] px-2.5 py-2 text-xs"
                  />
                  <input
                    value={corrMetricVal}
                    onChange={(e) => setCorrMetricVal(e.target.value)}
                    placeholder="Value (e.g. 24.6%)"
                    className="rounded-lg border border-slate-700 bg-[#0B1424] px-2.5 py-2 text-xs"
                  />
                </div>
                <button
                  onClick={handleSimulateCorrection}
                  className="rounded-lg bg-[#32D6A0] hover:bg-[#27bd8c] text-[#0B1424] font-semibold px-4 py-2 text-xs"
                >
                  Create Reciprocal Email Correction Fixture
                </button>
              </div>
            </div>
          </div>
        );
      }

      case 'content': {
        const vid = selectedVideo;
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-3 rounded-xl border border-slate-800 bg-[#0F1C33] p-3 space-y-2">
              <h2 className="font-semibold text-xs uppercase tracking-wider text-slate-400 px-1">Drafts</h2>
              {state.videos
                .filter((v) => !v.archived)
                .map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setState((p) => ({ ...p, selectedVideoId: v.id }))}
                    className={`w-full text-left rounded-lg p-2.5 border text-xs ${
                      vid?.id === v.id ? 'border-[#32D6A0] bg-[#32D6A0]/10' : 'border-slate-800'
                    }`}
                  >
                    <div className="font-mono font-semibold">
                      {v.id} · r{v.contentRevision}
                    </div>
                    <div className="truncate mt-0.5">{v.title}</div>
                    <div className="text-[10px] text-[#32D6A0] mt-1">Fact: {v.factCheckStatus}</div>
                  </button>
                ))}
            </div>

            {vid && (
              <div className="lg:col-span-9 rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex-1 min-w-[220px]">
                    <input
                      value={vid.title}
                      onChange={(e) => handleUpdateVideoContent(vid.id, { title: e.target.value }, false)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B1424] px-3 py-1.5 text-sm font-semibold"
                    />
                    <p className="text-xs text-slate-400 mt-1">
                      Source {vid.sourceId} (r{vid.sourceRevision}) · Content r{vid.contentRevision} · {vid.language} · No BGM
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setContentTab('editor')}
                      className={`px-3 py-1.5 rounded-lg text-xs ${
                        contentTab === 'editor' ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0B1424]'
                      }`}
                    >
                      Editor
                    </button>
                    <button
                      onClick={() => setContentTab('versions')}
                      className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 ${
                        contentTab === 'versions' ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0B1424]'
                      }`}
                    >
                      <History className="w-3.5 h-3.5" /> Versions ({vid.versions.length})
                    </button>
                  </div>
                </div>

                <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#32D6A0]">Fact-Check Status: {vid.factCheckStatus}</div>
                  {vid.factCheckNotes.map((n, i) => (
                    <div key={i} className="text-slate-300">
                      • {n}
                    </div>
                  ))}
                </div>

                {contentTab === 'editor' ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-400">Hook (Hinglish)</label>
                        <input
                          value={vid.hook}
                          onChange={(e) => handleUpdateVideoContent(vid.id, { hook: e.target.value }, true)}
                          className="w-full mt-1 rounded-lg border border-slate-700 bg-[#0B1424] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400">Thumbnail Text</label>
                        <input
                          value={vid.thumbnailText}
                          onChange={(e) => handleUpdateVideoContent(vid.id, { thumbnailText: e.target.value }, true)}
                          className="w-full mt-1 rounded-lg border border-slate-700 bg-[#0B1424] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400">Script</label>
                      <textarea
                        rows={3}
                        value={vid.script}
                        onChange={(e) => handleUpdateVideoContent(vid.id, { script: e.target.value }, true)}
                        className="w-full mt-1 rounded-lg border border-slate-700 bg-[#0B1424] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400">Narration (No Background Music)</label>
                      <textarea
                        rows={2}
                        value={vid.narration}
                        onChange={(e) => handleUpdateVideoContent(vid.id, { narration: e.target.value }, true)}
                        className="w-full mt-1 rounded-lg border border-slate-700 bg-[#0B1424] px-3 py-2 text-xs"
                      />
                    </div>
                    {vid.kind === 'prediction' && (
                      <label className="flex items-center gap-2 text-xs text-[#32D6A0]">
                        <input
                          type="checkbox"
                          checked={vid.conditionalEvidenceReviewed}
                          onChange={(e) =>
                            handleUpdateVideoContent(vid.id, { conditionalEvidenceReviewed: e.target.checked }, false)
                          }
                        />
                        Explicitly reviewed conditional forecast evidence (separate from approval)
                      </label>
                    )}
                    <div className="flex flex-wrap justify-between items-center gap-2 pt-2">
                      <button
                        type="button"
                        disabled
                        title="Live AI script regeneration is unavailable in offline demo mode."
                        className="rounded-lg border border-slate-700 bg-[#0B1424] text-slate-500 px-3 py-2 text-xs cursor-not-allowed"
                      >
                        Regenerate Script (Disabled — Offline Sim)
                      </button>
                      <button
                        onClick={() => setState((p) => ({ ...p, activePage: 'video' }))}
                        className="rounded-lg bg-[#32D6A0] hover:bg-[#27bd8c] text-[#0B1424] font-semibold px-4 py-2 text-xs flex items-center gap-1.5"
                      >
                        Continue to Video Studio <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {vid.versions.map((ver) => (
                      <div key={ver.revision} className="rounded-lg border border-slate-800 p-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-mono font-semibold">
                            Revision r{ver.revision} · {ver.savedAt}
                          </div>
                          <div className="text-slate-400">{ver.note}</div>
                        </div>
                        <button
                          onClick={() => handleRestoreVersion(vid.id, ver.revision)}
                          className="px-3 py-1.5 rounded bg-[#0B1424] hover:bg-slate-800"
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      }

      case 'video': {
        const vid = selectedVideo;
        if (!vid) return null;
        const cap = getDurationCap(vid.format);
        const overCap = totalSceneSec > cap;
        const renderGate = canRenderVideo(state, vid);

        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-base">Video Studio — {vid.title}</h2>
                  <p className="text-xs text-slate-400">
                    Duration {totalSceneSec}s / {cap}s cap ({vid.format === 'short' ? '90s Short' : '720s Long'}) · Static storyboard simulation
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleUpdateVideoContent(vid.id, { aspectRatio: vid.aspectRatio === '16:9' ? '9:16' : '16:9' }, true)}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs"
                  >
                    Aspect: {vid.aspectRatio}
                  </button>
                  <button
                    onClick={() => handleUpdateVideoContent(vid.id, { format: vid.format === 'short' ? 'long' : 'short' }, true)}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs"
                  >
                    Format: {vid.format.toUpperCase()}
                  </button>
                  <button
                    onClick={() => handleRenderVideo(vid.id)}
                    disabled={!renderGate.allowed}
                    title={renderGate.reason}
                    className="px-3 py-1.5 rounded-lg bg-[#32D6A0] disabled:opacity-40 text-[#0B1424] font-semibold text-xs"
                  >
                    Simulate Render
                  </button>
                  <button
                    onClick={() => handleRunQC(vid.id)}
                    disabled={vid.renderProgress < 100}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 font-semibold text-xs"
                  >
                    Run Separate QC
                  </button>
                </div>
              </div>

              {overCap && (
                <div className="rounded-lg bg-rose-500/15 border border-rose-500/40 p-3 text-xs text-rose-300 flex items-center gap-2">
                  <Scissors className="w-4 h-4 shrink-0" />
                  Duration cap guard: {totalSceneSec}s exceeds {cap}s limit.
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl bg-[#0B1424] border border-slate-800 p-4 min-h-[240px]">
                  <div
                    className={`rounded-lg border border-[#32D6A0]/40 bg-gradient-to-br from-[#0F1C33] to-[#0B1424] p-4 flex flex-col justify-between ${
                      vid.aspectRatio === '9:16' ? 'w-44 h-64' : 'w-full h-48'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#32D6A0] font-mono">
                      <span>STATIC STORYBOARD</span>
                      <span>{vid.aspectRatio}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white">{activeSceneAtPlayhead?.title ?? 'Scene'}</div>
                      <div className="text-[11px] text-slate-300">{activeSceneAtPlayhead?.hinglishLine}</div>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {formatDuration(playheadSec)} / {formatDuration(totalSceneSec)}
                    </div>
                  </div>

                  <div className="w-full mt-3 space-y-2">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, totalSceneSec)}
                      value={playheadSec}
                      onChange={(e) => setPlayheadSec(Number(e.target.value))}
                      className="w-full accent-[#32D6A0]"
                    />
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setIsPlayingStoryboard((p) => !p)}
                        className="px-3 py-1.5 rounded-lg bg-[#0F1C33] hover:bg-slate-800 text-xs flex items-center gap-1"
                      >
                        {isPlayingStoryboard ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {isPlayingStoryboard ? 'Pause Storyboard' : 'Play Storyboard'}
                      </button>
                      <button
                        onClick={() => {
                          setIsPlayingStoryboard(false);
                          setPlayheadSec(0);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0F1C33] hover:bg-slate-800 text-xs"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Scenes (Duration, Subtitle, Voice & Reorder Restored)
                  </h3>
                  {[...vid.scenes]
                    .sort((a, b) => a.order - b.order)
                    .map((sc, idx, arr) => (
                      <div
                        key={sc.id}
                        className={`rounded-lg border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                          activeSceneAtPlayhead?.id === sc.id ? 'border-[#32D6A0] bg-[#32D6A0]/10' : 'border-slate-800 bg-[#0B1424]/70'
                        }`}
                      >
                        <div className="flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">
                              #{sc.order} {sc.title}
                            </span>
                            <label className="text-[11px] text-slate-400 flex items-center gap-1">
                              Sec:
                              <input
                                type="number"
                                min={1}
                                value={sc.durationSec}
                                onChange={(e) =>
                                  handleUpdateSceneFields(vid.id, sc.id, { durationSec: Number(e.target.value) })
                                }
                                className="w-16 rounded bg-[#0F1C33] border border-slate-700 px-1.5 py-0.5 text-xs"
                              />
                            </label>
                            <span className="text-[10px] text-[#32D6A0]">Voice: Hinglish-Sim (No BGM)</span>
                          </div>
                          <input
                            value={sc.hinglishLine}
                            onChange={(e) => handleUpdateSceneFields(vid.id, sc.id, { hinglishLine: e.target.value })}
                            className="w-full rounded bg-[#0F1C33] border border-slate-700 px-2 py-1 text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            disabled={idx === 0}
                            onClick={() => handleReorderScene(vid.id, sc.id, -1)}
                            className="p-1.5 rounded bg-[#0F1C33] disabled:opacity-30"
                            aria-label="Move scene up"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={idx === arr.length - 1}
                            onClick={() => handleReorderScene(vid.id, sc.id, 1)}
                            className="p-1.5 rounded bg-[#0F1C33] disabled:opacity-30"
                            aria-label="Move scene down"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'monitor':
        return (
          <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Task Monitor (Eligibility-Engine Gated)</h2>
              <span className="text-xs text-slate-400">
                {state.emergencyStop ? 'E-STOP LATCHED' : 'Normal Sim'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Task</th>
                    <th className="py-2 pr-3">Video / Rev</th>
                    <th className="py-2 pr-3">Stage</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Gate Reason</th>
                    <th className="py-2">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {state.tasks.map((t) => {
                    const gateMsg =
                      t.status === 'Queued'
                        ? canStartTask(state, t).reason
                        : t.status === 'Paused'
                        ? canResumeTask(state, t).reason
                        : t.status === 'Failed' || t.status === 'Stopped'
                        ? `${canRetryTask(state, t).reason} / ${canRecoverTask(state, t).reason}`
                        : 'Terminal or active';
                    return (
                      <tr key={t.id}>
                        <td className="py-2.5 pr-3 font-mono">{t.id}</td>
                        <td className="py-2.5 pr-3">
                          {t.videoId} (s:r{t.sourceRevision} c:r{t.contentRevision})
                        </td>
                        <td className="py-2.5 pr-3 uppercase">{t.stage}</td>
                        <td className="py-2.5 pr-3 font-semibold">{t.status}</td>
                        <td className="py-2.5 pr-3 text-slate-400 max-w-xs truncate" title={gateMsg}>
                          {t.holdReason ?? gateMsg}
                        </td>
                        <td className="py-2.5">
                          <div className="flex flex-wrap gap-1">
                            {(['start', 'resume', 'retry', 'recover'] as const).map((act) => (
                              <button
                                key={act}
                                onClick={() => handleTaskAction(t.id, act)}
                                className="px-2 py-1 rounded bg-[#0B1424] hover:bg-slate-800 capitalize"
                              >
                                {act}
                              </button>
                            ))}
                            <button
                              onClick={() => handleTaskAction(t.id, 'cancel')}
                              className="px-2 py-1 rounded bg-rose-950 text-rose-300"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'approvals': {
        const now = Date.now();
        return (
          <div className="space-y-3">
            {state.approvals.map((apr) => {
              const hoursLeft = Math.max(0, Math.round((apr.expiresAt - now) / 3600000));
              const lockedDecision = ['Superseded', 'Rejected', 'Expired'].includes(apr.status);
              return (
                <div key={apr.id} className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-semibold text-sm">{apr.id}</span> · {apr.videoId} ·{' '}
                      <span className="text-xs px-2 py-0.5 rounded bg-[#32D6A0]/15 text-[#32D6A0]">
                        {apr.kind} · r{apr.revision}
                      </span>
                    </div>
                    <div className="text-xs flex items-center gap-2">
                      <span className="text-slate-400">24h window: ~{hoursLeft}h left</span>
                      <span className="px-2 py-0.5 rounded bg-[#0B1424] font-semibold">{apr.status}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300">{apr.evidenceSummary}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      disabled={lockedDecision}
                      onClick={() => handleApprovalDecision(apr.id, 'Approved')}
                      className="px-3 py-1.5 rounded-lg bg-[#32D6A0] disabled:opacity-40 text-[#0B1424] font-semibold text-xs"
                    >
                      Approve
                    </button>
                    <button
                      disabled={lockedDecision}
                      onClick={() => handleApprovalDecision(apr.id, 'Modified', 'Adjusted framing note')}
                      className="px-3 py-1.5 rounded-lg bg-slate-700 disabled:opacity-40 text-white font-semibold text-xs"
                    >
                      Approve w/ Mod
                    </button>
                    <button
                      disabled={lockedDecision}
                      onClick={() => handleApprovalDecision(apr.id, 'Rejected')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 disabled:opacity-40 text-white font-semibold text-xs"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        );
      }

      case 'publishing':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setPublishViewMode('list')}
                  className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    publishViewMode === 'list' ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0F1C33]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" /> List
                </button>
                <button
                  onClick={() => setPublishViewMode('calendar')}
                  className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 ${
                    publishViewMode === 'calendar' ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0F1C33]'
                  }`}
                >
                  <CalendarIcon className="w-3.5 h-3.5" /> Schedule Calendar
                </button>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleExport('csv')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                  Export CSV
                </button>
                <button onClick={() => handleExport('json')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                  Export JSON
                </button>
              </div>
            </div>

            {publishViewMode === 'calendar' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {state.videos
                  .filter((v) => !v.archived)
                  .map((v) => (
                    <div key={v.id} className="rounded-xl border border-slate-800 bg-[#0F1C33] p-3 text-xs space-y-1">
                      <div className="text-[#32D6A0] font-mono">{v.scheduledFor ?? 'Unscheduled Draft'}</div>
                      <div className="font-semibold">{v.title}</div>
                      <div className="text-slate-400">
                        YouTube · {v.visibility} · {v.publishStatus}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="space-y-3">
                {state.videos
                  .filter((v) => !v.archived)
                  .map((v) => {
                    const gate = canPublishVideo(state, v);
                    return (
                      <div
                        key={v.id}
                        className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="font-semibold text-sm">{v.title}</div>
                          <div className="text-xs text-slate-400">
                            Status: {v.publishStatus} · Render {v.renderProgress}% · QC {v.qcPassed ? 'PASS' : 'NO'} · Fact {v.factCheckStatus}
                          </div>
                          <div className="text-xs text-[#32D6A0]">Gate: {gate.reason}</div>
                          <div className="flex flex-wrap gap-3 pt-1 text-xs">
                            <label className="flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={v.manualReviewDone}
                                onChange={(e) => handleUpdateVideoContent(v.id, { manualReviewDone: e.target.checked }, false)}
                              />
                              Manual review complete
                            </label>
                            <select
                              value={v.visibility}
                              onChange={(e) =>
                                handleUpdateVideoContent(v.id, { visibility: e.target.value as VideoProject['visibility'] }, false)
                              }
                              className="rounded bg-[#0B1424] px-2 py-0.5 text-xs"
                            >
                              <option value="Private">Private</option>
                              <option value="Unlisted">Unlisted</option>
                              <option value="Public">Public</option>
                            </select>
                            {v.visibility === 'Public' && (
                              <label className="flex items-center gap-1.5 text-rose-300">
                                <input
                                  type="checkbox"
                                  checked={v.explicitPublicAuth}
                                  onChange={(e) => handleUpdateVideoContent(v.id, { explicitPublicAuth: e.target.checked }, false)}
                                />
                                Explicit Public Authorization
                              </label>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handlePublishVideo(v.id)}
                          disabled={!gate.allowed}
                          className="px-4 py-2 rounded-lg bg-[#32D6A0] disabled:opacity-40 text-[#0B1424] font-semibold text-xs"
                        >
                          Simulate YouTube Publish
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        );

      case 'analytics': {
        const rows = state.videos.filter((v) => (analyticsFormat === 'all' ? true : v.format === analyticsFormat));
        const chartBars = [64, 72, 68, 81, 79, 86];
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-semibold text-sm">Simulated Analytics Chart & Retention</h2>
                <div className="flex gap-1">
                  {(['all', 'short', 'long'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setAnalyticsFormat(f)}
                      className={`px-3 py-1 rounded text-xs ${
                        analyticsFormat === f ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0B1424]'
                      }`}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <svg viewBox="0 0 360 120" className="w-full h-32 rounded-lg bg-[#0B1424] p-2 border border-slate-800">
                {chartBars.map((val, i) => {
                  const h = Math.round((val / 100) * 90);
                  return (
                    <rect
                      key={i}
                      x={24 + i * 54}
                      y={104 - h}
                      width={34}
                      height={h}
                      rx={4}
                      fill="#32D6A0"
                      opacity={0.85}
                    />
                  );
                })}
              </svg>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {rows.map((v, idx) => (
                  <div key={v.id} className="rounded-lg border border-slate-800 bg-[#0B1424] p-3 space-y-1 text-xs">
                    <div className="font-semibold truncate">{v.title}</div>
                    <div className="text-slate-400">
                      Format: {v.format} · {v.aspectRatio}
                    </div>
                    <div className="text-[#32D6A0] font-mono">
                      Sim CTR: {(6.4 + idx * 1.1).toFixed(1)}% · Retention: {58 + idx * 6}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-2 text-xs">
              <h3 className="font-semibold text-sm text-[#32D6A0]">Adaptive Learning Examples (Simulated)</h3>
              <p className="text-slate-300">
                • Hooks leading with exact Nifty 50 close + spread outperform generic index recaps in simulated CTR.
              </p>
              <p className="text-slate-300">
                • Linked correction callouts (e.g., TCS OPM 24.6%) reduce viewer drop-off during earnings recaps.
              </p>
            </div>
          </div>
        );
      }

      case 'ai-services':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.providers.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-sm truncate">
                    {p.provider} · {p.modelName}
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#0B1424] font-mono text-[#32D6A0] shrink-0">
                    {p.enabled ? p.status : 'Disabled'}
                  </span>
                </div>
                <p className="text-slate-400">{p.workerLabel}</p>
                <div className="flex items-center justify-between pt-1">
                  <span>
                    Capability: <strong className="font-mono">{p.capability}</strong>
                  </span>
                  <span>
                    Quota: {p.quotaRemaining} · ₹{p.costPerRunInr}
                  </span>
                </div>
                <button
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      providers: prev.providers.map((item) =>
                        item.id === p.id
                          ? {
                              ...item,
                              enabled: !item.enabled,
                              status: !item.enabled ? 'MockedOnly' : 'Disabled',
                            }
                          : item
                      ),
                    }))
                  }
                  className="mt-1 px-3 py-1.5 rounded bg-[#0B1424] hover:bg-slate-800 border border-slate-700"
                >
                  {p.enabled ? 'Disable Provider' : 'Enable Provider'}
                </button>
              </div>
            ))}
          </div>
        );

      case 'revenue':
        return (
          <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-sm">Simulated Monetization & Finance Export</h2>
                <p className="text-xs text-slate-400">
                  Budget cap is ₹{state.settings.budgetCapInr} (zero paid ad spend). FB/IG deferred.
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleExport('csv')} className="px-3 py-1.5 rounded-lg bg-[#32D6A0] text-[#0B1424] font-semibold text-xs">
                  Export Finance CSV
                </button>
                <button onClick={() => handleExport('json')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                  Export Finance JSON
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-3">
                <div className="text-slate-400">Sim YouTube RPM</div>
                <div className="text-lg font-bold mt-1">₹42.00</div>
              </div>
              <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-3">
                <div className="text-slate-400">Paid Spend Cap</div>
                <div className="text-lg font-bold mt-1">₹{state.settings.budgetCapInr}</div>
              </div>
              <div className="rounded-lg bg-[#0B1424] border border-slate-800 p-3">
                <div className="text-slate-400">Active Formats</div>
                <div className="text-lg font-bold mt-1">Shorts / Long</div>
              </div>
            </div>
          </div>
        );

      case 'environments':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {state.environments.map((env) => (
              <div key={env.id} className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{env.name}</span>
                  <span className="font-mono px-2 py-0.5 rounded bg-[#0B1424] text-[#32D6A0]">{env.osLabel}</span>
                </div>
                <div className="text-slate-400">
                  Host: {env.physicalHostGroup} · Role: {env.role}
                </div>
                <div>
                  State:{' '}
                  <strong className={env.online ? 'text-[#32D6A0]' : 'text-rose-400'}>
                    {env.online ? 'ONLINE' : 'OFFLINE'}
                  </strong>{' '}
                  · Offline Pref:{' '}
                  <strong className={env.offlinePreference ? 'text-amber-300' : 'text-[#32D6A0]'}>
                    {env.offlinePreference ? 'ON' : 'OFF'}
                  </strong>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        environments: prev.environments.map((e) => (e.id === env.id ? { ...e, online: !e.online } : e)),
                      }))
                    }
                    className="px-3 py-1.5 rounded bg-[#0B1424] hover:bg-slate-800 border border-slate-700"
                  >
                    Toggle Online
                  </button>
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        environments: prev.environments.map((e) =>
                          e.id === env.id ? { ...e, offlinePreference: !e.offlinePreference } : e
                        ),
                      }))
                    }
                    className="px-3 py-1.5 rounded bg-[#0B1424] hover:bg-slate-800 border border-slate-700"
                  >
                    Toggle Offline Pref
                  </button>
                </div>
              </div>
            ))}
          </div>
        );

      case 'archive': {
        const archived = state.videos.filter((v) => v.archived);
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
              <h2 className="font-semibold text-sm">Create Archive Copy (Resets Approval, Fact-Check, Render & QC to Draft)</h2>
              <div className="flex flex-wrap gap-2">
                {state.videos
                  .filter((v) => !v.archived)
                  .map((v) => (
                    <button
                      key={v.id}
                      onClick={() => handleArchiveCopy(v.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#0B1424] hover:bg-slate-800 text-xs"
                    >
                      Archive Copy of {v.id}
                    </button>
                  ))}
              </div>
            </div>
            <div className="space-y-2">
              {archived.length === 0 ? (
                <p className="text-xs text-slate-400">No archived copies yet.</p>
              ) : (
                archived.map((v) => (
                  <div key={v.id} className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 text-xs">
                    <div className="font-mono font-semibold">
                      {v.id} (from {v.archivedFromId})
                    </div>
                    <div>{v.title}</div>
                    <div className="text-slate-400">
                      Status: {v.publishStatus} · Fact: {v.factCheckStatus} · QC: {v.qcPassed ? 'PASS' : 'NO'}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      }

      case 'notifications': {
        const list = state.notifications.filter((n) => (notifFilter === 'unread' ? !n.acknowledged : true));
        return (
          <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Notifications</h2>
              <div className="flex gap-1">
                {(['all', 'unread'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setNotifFilter(f)}
                    className={`px-3 py-1 rounded text-xs ${
                      notifFilter === f ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0B1424]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            {list.map((n) => (
              <div key={n.id} className="rounded-lg border border-slate-800 bg-[#0B1424] p-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold">
                    {n.title} <span className="text-slate-400 font-normal">· {n.timestamp}</span>
                  </div>
                  <div className="text-slate-400">{n.message}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setState((p) => ({ ...p, activePage: n.targetPage }))} className="px-2.5 py-1 rounded bg-slate-800">
                    Jump
                  </button>
                  {!n.acknowledged && (
                    <button
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          notifications: p.notifications.map((x) => (x.id === n.id ? { ...x, acknowledged: true } : x)),
                        }))
                      }
                      className="px-2.5 py-1 rounded bg-[#32D6A0] text-[#0B1424] font-semibold"
                    >
                      Ack
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'logs': {
        const filteredLogs = state.logs.filter((l) => (logCategory === 'ALL' ? true : l.category === logCategory));
        return (
          <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-sm">Audit & Gate Event Logs</h2>
              <select
                value={logCategory}
                onChange={(e) => setLogCategory(e.target.value)}
                className="rounded bg-[#0B1424] border border-slate-700 px-2.5 py-1 text-xs"
              >
                {['ALL', 'GATE', 'FACT', 'APPROVAL', 'PUBLISH', 'BACKUP', 'SESSION', 'SYSTEM'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              {filteredLogs.map((l) => (
                <div key={l.id} className="rounded bg-[#0B1424] border border-slate-800/80 p-2">
                  <span className="text-slate-500">{l.timestamp}</span> <span className="text-[#32D6A0]">[{l.category}]</span>{' '}
                  {l.message}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'backup': {
        const previewSnap = state.backups.find((b) => b.id === pendingRestoreId);
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-sm">Simulated Snapshots & Published Ledger</h2>
                <p className="text-xs text-slate-400">
                  Restore requires preview-and-confirm. <strong>publishedLedger</strong> ({state.publishedLedger.length} entries) is persisted in localStorage & reconciled.
                </p>
              </div>
              <button
                onClick={handleCreateBackup}
                className="px-4 py-2 rounded-lg bg-[#32D6A0] text-[#0B1424] font-semibold text-xs"
              >
                Create Snapshot
              </button>
            </div>

            {previewSnap && (
              <div className="rounded-xl border border-[#32D6A0]/50 bg-[#32D6A0]/10 p-4 space-y-3 text-xs">
                <div className="font-semibold text-[#32D6A0]">
                  Preview Restore: {previewSnap.id} ({previewSnap.label})
                </div>
                <p>
                  Will restore {previewSnap.sourceCount} sources, {previewSnap.videoCount} videos, {previewSnap.approvalCount} approvals.
                  Running tasks normalized to Stopped. Ledger preserved.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleConfirmRestoreBackup}
                    className="px-3 py-1.5 rounded bg-[#32D6A0] text-[#0B1424] font-semibold"
                  >
                    Confirm Restore
                  </button>
                  <button onClick={() => setPendingRestoreId(null)} className="px-3 py-1.5 rounded bg-[#0B1424]">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {state.backups.map((b) => (
                <div key={b.id} className="rounded-xl border border-slate-800 bg-[#0F1C33] p-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-mono font-semibold">
                      {b.id} · {b.label}
                    </div>
                    <div className="text-slate-400">
                      {b.createdAt} · {b.videoCount} videos · Ledger audit: {b.ledgerSnapshotCount}
                    </div>
                  </div>
                  <button onClick={() => setPendingRestoreId(b.id)} className="px-3 py-1.5 rounded bg-[#0B1424] hover:bg-slate-800">
                    Preview Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'settings': {
        const tabs = [
          ['brand', 'Brand'],
          ['gmail', 'Gmail Input'],
          ['budget', 'Budget'],
          ['youtube', 'YouTube'],
          ['publish', 'Publish Gates'],
          ['models', 'Models'],
          ['security', 'Demo Lock'],
          ['session', '24h Session'],
          ['about', 'Scope'],
        ] as const;

        return (
          <div className="rounded-xl border border-slate-800 bg-[#0F1C33] p-4 space-y-4">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-3">
              {tabs.map(([id, lbl]) => (
                <button
                  key={id}
                  onClick={() => setSettingsTab(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs ${
                    settingsTab === id ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'bg-[#0B1424]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {settingsTab === 'brand' && (
              <div className="text-xs space-y-1">
                <div>
                  Brand: <strong>{state.settings.brandName}</strong> — {state.settings.tagline} ({state.settings.handle})
                </div>
                <div className="text-slate-400">{state.settings.futurePlatformsNote}</div>
              </div>
            )}
            {settingsTab === 'gmail' && (
              <div className="text-xs text-slate-300">
                Gmail-exclusive input: <strong>ENABLED</strong>. Allowed fixtures: CSV, XLSX, TXT, XML, JSON (PDF excluded).
              </div>
            )}
            {settingsTab === 'budget' && (
              <div className="space-y-2 text-xs max-w-sm">
                <label className="block text-slate-400">Budget Cap (INR, default ₹0)</label>
                <input
                  type="number"
                  min={0}
                  value={dirtyFields.budget ? draftBudget : String(state.settings.budgetCapInr)}
                  onChange={(e) => {
                    setDraftBudget(e.target.value);
                    setDirtyFields((d) => ({ ...d, budget: true }));
                  }}
                  className="w-full rounded bg-[#0B1424] border border-slate-700 px-3 py-2"
                />
              </div>
            )}
            {settingsTab === 'youtube' && (
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={dirtyFields.yt ? draftYtSim : state.settings.youtubeConnectedSim}
                  onChange={(e) => {
                    setDraftYtSim(e.target.checked);
                    setDirtyFields((d) => ({ ...d, yt: true }));
                  }}
                />
                Simulated YouTube Connection Enabled
              </label>
            )}
            {settingsTab === 'publish' && (
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dirtyFields.manual ? draftManualReview : state.settings.requireManualReviewBeforeUpload}
                    onChange={(e) => {
                      setDraftManualReview(e.target.checked);
                      setDirtyFields((d) => ({ ...d, manual: true }));
                    }}
                  />
                  Require initial manual review before upload
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dirtyFields.auto ? draftAutoPublish : state.settings.autoPublishDefault}
                    onChange={(e) => {
                      setDraftAutoPublish(e.target.checked);
                      setDirtyFields((d) => ({ ...d, auto: true }));
                    }}
                  />
                  Auto-publish default (still gated by eligibility engine)
                </label>
              </div>
            )}
            {settingsTab === 'models' && (
              <div className="text-xs text-slate-300 space-y-2">
                <label className="block">
                  Preferred Text Provider:
                  <select
                    value={state.settings.preferredTextModelId}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, preferredTextModelId: e.target.value },
                      }))
                    }
                    className="ml-2 rounded bg-[#0B1424] border border-slate-700 px-2 py-1"
                  >
                    {state.providers
                      .filter((p) => p.capability === 'text')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.provider} ({p.modelName})
                        </option>
                      ))}
                  </select>
                </label>
                <label className="block">
                  Preferred Render Worker:
                  <select
                    value={state.settings.preferredRenderModelId}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, preferredRenderModelId: e.target.value },
                      }))
                    }
                    className="ml-2 rounded bg-[#0B1424] border border-slate-700 px-2 py-1"
                  >
                    {state.providers
                      .filter((p) => p.capability === 'local_render' || p.capability === 'text')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.provider} ({p.capability})
                        </option>
                      ))}
                  </select>
                </label>
              </div>
            )}
            {settingsTab === 'security' && (
              <div className="space-y-2 text-xs">
                <p className="text-slate-400">{state.settings.demoPasswordHint}</p>
                <button
                  onClick={() => setState((p) => ({ ...p, authenticated: false }))}
                  className="px-3 py-1.5 rounded bg-[#0B1424] hover:bg-slate-800 border border-slate-700"
                >
                  Lock Demo Session Now
                </button>
              </div>
            )}
            {settingsTab === 'session' && (
              <div className="text-xs text-slate-300">
                Inactivity timeout: <strong>{state.settings.inactivityTimeoutHours}h</strong>. Checked on tab return without resetting while hidden.
              </div>
            )}
            {settingsTab === 'about' && (
              <div className="text-xs text-slate-300">
                V3.2 Checkpoint 1.1 targeted patch. Do not proceed to Checkpoint 2 until reviewed.
              </div>
            )}

            {Object.keys(dirtyFields).length > 0 && (
              <button
                onClick={handleSaveDirtySettings}
                className="px-4 py-2 rounded-lg bg-[#32D6A0] text-[#0B1424] font-semibold text-xs"
              >
                Save Dirty Settings Fields
              </button>
            )}
          </div>
        );
      }
    }
  };

  // ============================================================================
  // SHELL LAYOUT (MIDNIGHT NAVY #0B1424 + EMERALD #32D6A0)
  // ============================================================================

  const passCount = fixtureResults.filter((r) => r.observedPass === r.expectedPass).length;

  return (
    <div
      onPointerDown={() => setState((p) => ({ ...p, lastInteractionAt: Date.now() }))}
      onKeyDown={() => setState((p) => ({ ...p, lastInteractionAt: Date.now() }))}
      className="min-h-screen bg-slate-100 dark:bg-[#0B1424] text-slate-900 dark:text-slate-100 flex overflow-x-hidden"
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-800 bg-white dark:bg-[#0F1C33] transition-all shrink-0 ${
          state.sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="h-14 px-3 border-b border-slate-800 flex items-center justify-between">
          {!state.sidebarCollapsed && (
            <div className="leading-tight">
              <div className="font-bold text-sm">Bazaar IQ</div>
              <div className="text-[10px] text-[#32D6A0]">Market Ka Logic</div>
            </div>
          )}
          <button
            onClick={() => setState((p) => ({ ...p, sidebarCollapsed: !p.sidebarCollapsed }))}
            className="p-1.5 rounded-lg hover:bg-slate-800"
            aria-label="Toggle sidebar"
          >
            {state.sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = state.activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setState((p) => ({ ...p, activePage: item.id }))}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition ${
                  active
                    ? 'bg-[#32D6A0] text-[#0B1424] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!state.sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Navigation Drawer */}
      {state.mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setState((p) => ({ ...p, mobileDrawerOpen: false }))} />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-[#0F1C33] h-full flex flex-col border-r border-slate-800">
            <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-bold text-sm">Bazaar IQ · CP1.1</span>
              <button onClick={() => setState((p) => ({ ...p, mobileDrawerOpen: false }))} aria-label="Close drawer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setState((p) => ({ ...p, activePage: item.id, mobileDrawerOpen: false }))}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs ${
                      state.activePage === item.id ? 'bg-[#32D6A0] text-[#0B1424] font-semibold' : 'hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 px-3 md:px-5 border-b border-slate-800 bg-white dark:bg-[#0F1C33] flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setState((p) => ({ ...p, mobileDrawerOpen: true }))}
              className="md:hidden p-2 rounded-lg hover:bg-slate-800"
              aria-label="Open navigation drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#32D6A0]/15 text-[#32D6A0] border border-[#32D6A0]/30 shrink-0">
              SIM ENV · ₹{state.settings.budgetCapInr}
            </span>
            <span className="hidden sm:inline text-xs text-slate-400 truncate">V3.2 CP1.1 · @BazaarIQIndia</span>
          </div>

          {/* Global Search */}
          <div ref={searchRef} className="relative flex-1 max-w-xs">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1424] px-2.5 py-1.5 text-xs">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                value={state.searchQuery}
                onChange={(e) => setState((p) => ({ ...p, searchQuery: e.target.value }))}
                placeholder="Jump to em-001, vid-101, tsk-1..."
                className="bg-transparent outline-none w-full"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="absolute right-0 mt-1 w-80 rounded-xl border border-slate-700 bg-[#0F1C33] shadow-xl p-1 z-40">
                {searchResults.map((r) => (
                  <button
                    key={`${r.page}-${r.id}`}
                    onClick={() =>
                      setState((p) => ({
                        ...p,
                        activePage: r.page,
                        selectedSourceId: r.page === 'inbox' ? r.id : p.selectedSourceId,
                        selectedVideoId: r.page === 'content' ? r.id : p.selectedVideoId,
                        searchQuery: '',
                      }))
                    }
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-xs"
                  >
                    <div className="font-medium truncate">{r.label}</div>
                    <div className="text-[10px] text-slate-400">{r.sub}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setState((p) => ({ ...p, fixtureRunnerOpen: true }))}
              className="px-2.5 py-1.5 rounded-lg border border-[#32D6A0]/40 bg-[#32D6A0]/10 text-[#32D6A0] text-[11px] hover:bg-[#32D6A0]/20 hidden sm:inline-flex items-center gap-1"
            >
              <FlaskConical className="w-3.5 h-3.5" /> Fixture Tests
            </button>
            <button
              onClick={() => setState((p) => ({ ...p, parityDrawerOpen: true }))}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-[11px] hover:bg-slate-800 hidden lg:inline-flex items-center gap-1"
            >
              <Info className="w-3.5 h-3.5 text-[#32D6A0]" /> Parity
            </button>
            <button
              onClick={() => setState((p) => ({ ...p, activePage: 'notifications' }))}
              className="relative p-2 rounded-lg hover:bg-slate-800"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#32D6A0]" />}
            </button>
            <button
              onClick={() => setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
              className="p-2 rounded-lg hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {!state.emergencyStop ? (
              <button
                onClick={() => setState((p) => ({ ...p, emergencyStopConfirmOpen: true }))}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1"
              >
                <OctagonAlert className="w-3.5 h-3.5" /> E-Stop
              </button>
            ) : (
              <button
                onClick={handleResetEmergencyStop}
                className="px-2.5 py-1.5 rounded-lg bg-[#32D6A0] text-[#0B1424] text-xs font-bold"
              >
                Reset E-Stop
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-3 md:p-5 max-w-7xl w-full mx-auto">{renderPage()}</main>
      </div>

      {/* Emergency Stop Confirmation Dialog */}
      {state.emergencyStopConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#0F1C33] p-5 space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <ShieldAlert className="w-5 h-5" /> Latch Emergency Stop?
            </div>
            <p className="text-xs text-slate-300">
              Transitions active tasks to Stopped, latches E-Stop, and blocks execution until reset. Local draft editing remains allowed.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setState((p) => ({ ...p, emergencyStopConfirmOpen: false }))}
                className="px-3 py-1.5 rounded-lg bg-[#0B1424] text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  setState((p) => ({
                    ...p,
                    emergencyStop: true,
                    emergencyStopConfirmOpen: false,
                    globalPipelineState: 'Stopped',
                    tasks: p.tasks.map((t) =>
                      t.status === 'Running' || t.status === 'Paused' ? { ...t, status: 'Stopped', updatedAt: 'Now (E-Stop)' } : t
                    ),
                    logs: appendLog(p, 'SYSTEM', 'Emergency Stop latched; active tasks Stopped.'),
                  }))
                }
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold text-xs"
              >
                Confirm E-Stop
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attachment Sample Preview Modal */}
      {previewAttachment && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0F1C33] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-[#32D6A0]">Sample Preview — {previewAttachment.name}</h3>
              <button onClick={() => setPreviewAttachment(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="rounded-lg bg-[#0B1424] border border-slate-800 p-3 overflow-x-auto font-mono">
              {previewAttachment.sampleContent}
            </pre>
          </div>
        </div>
      )}

      {/* CP1.1 Fixture Test Runner Drawer */}
      {state.fixtureRunnerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex justify-end">
          <div className="w-full max-w-xl bg-[#0F1C33] border-l border-slate-800 h-full p-5 overflow-y-auto space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#32D6A0] font-bold text-sm">
                <FlaskConical className="w-4 h-4" /> CP1.1 Pure-Function Fixture Runner
              </div>
              <button onClick={() => setState((p) => ({ ...p, fixtureRunnerOpen: false }))}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setFixtureResults(run24FixtureChecks(state))}
                className="px-4 py-2 rounded-lg bg-[#32D6A0] text-[#0B1424] font-semibold"
              >
                Run 24 Fixture Checks
              </button>
              {fixtureResults.length > 0 && (
                <span className="font-mono text-[#32D6A0]">
                  Observed matched expected: {passCount}/{fixtureResults.length}
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              {fixtureResults.map((r) => {
                const matched = r.observedPass === r.expectedPass;
                return (
                  <div
                    key={r.id}
                    className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 ${
                      matched ? 'border-[#32D6A0]/30 bg-[#0B1424]' : 'border-rose-500/40 bg-rose-950/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold">
                        {r.id} · {r.name}
                      </div>
                      <div className="text-slate-400">
                        Expected {r.expectedPass ? 'PASS' : 'BLOCK'} · Observed {r.observedPass ? 'PASS' : 'BLOCK'} · {r.detail}
                      </div>
                    </div>
                    {matched ? (
                      <CheckCircle2 className="w-4 h-4 text-[#32D6A0] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Parity & Limitations Drawer */}
      {state.parityDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex justify-end">
          <div className="w-full max-w-lg bg-[#0F1C33] border-l border-slate-800 h-full p-5 overflow-y-auto space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-[#32D6A0]">Checkpoint 1.1 — Parity & Limitations</h2>
              <button onClick={() => setState((p) => ({ ...p, parityDrawerOpen: false }))}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-slate-300">
              Restored midnight navy (#0B1424) and emerald (#32D6A0) accents, all 6 AI providers + separated workers,
              Windows/Ubuntu/Cloud environments, CSV/XLSX/TXT/XML/JSON sample preview/download, dedicated BAZAAR-CP1 lock,
              localStorage ledger persistence, and 24-check fixture runner. CLI tsc/browser E2E still require external tooling.
            </p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 rounded-xl px-4 py-2.5 text-xs font-medium shadow-xl border ${
            toast.tone === 'ok'
              ? 'bg-emerald-950/95 border-[#32D6A0]/50 text-[#32D6A0]'
              : toast.tone === 'warn'
              ? 'bg-slate-900/95 border-amber-400/50 text-amber-200'
              : 'bg-rose-950/95 border-rose-500/50 text-rose-200'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
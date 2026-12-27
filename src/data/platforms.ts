export type CurrencyCode = 'AUD' | 'GBP' | 'USD' | 'EUR';
export type PlanTierId = 'free' | 'pro' | 'team';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  taxNote: string;
}

export interface BylinedTier {
  id: PlanTierId;
  name: string;
  monthlyUsd: number;
  overageUsdPerMin: number;
  topupUsd: number;
  usageTag: string;
  badge: string;
  summary: string;
  features: string[];
}

export interface AgenticStep {
  cmd: string;
  title: string;
  role: string;
  desc: string;
  artifact: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  AUD: { code: 'AUD', symbol: 'A$', rate: 1.5353, taxNote: '+ 10% AU GST where applicable (Stripe Tax)' },
  GBP: { code: 'GBP', symbol: '£', rate: 0.781, taxNote: '+ 20% UK VAT (VAT No. 156814004)' },
  USD: { code: 'USD', symbol: 'US$', rate: 1.0, taxNote: 'base USD + applicable local tax at checkout' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.9337, taxNote: '+ local EU VAT (17-27% via Stripe Tax; B2B reverse charge supported)' },
};

export const BYLINED_TIERS: Record<PlanTierId, BylinedTier> = {
  free: {
    id: 'free',
    name: 'Starter (Local-Only Free)',
    monthlyUsd: 0,
    overageUsdPerMin: 0,
    topupUsd: 0,
    usageTag: 'Zero cloud usage fees',
    badge: '100% Local',
    summary:
      'Full private workflow running locally in-browser and on Apple Silicon. Cloud APIs are disabled on Free so you never incur surprise bills.',
    features: [
      '0 cloud STT minutes / 0 cloud images (100% local execution)',
      'In-browser Whisper + local Apple Silicon transcription support',
      'Local LLM, TTS, and image sidecar support',
      'Core Pressroom, On The Record, Copy Desk, and SpokenDraft workflows',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Creator / Pro',
    monthlyUsd: 29,
    overageUsdPerMin: 0.04,
    topupUsd: 10,
    usageTag: '+ usage fees & applicable VAT/GST',
    badge: 'Local-First + Cloud Opt-In',
    summary:
      'Includes a starter cloud pool, Producer Chemistry, Roundtable podcasts, and BYOK. Cloud usage beyond included allowances is billed via prepaid packs or metered pass-through.',
    features: [
      'Includes 300 cloud transcription min/mo & 30 generated covers/mo (90 min sessions, 2 streams)',
      'Prepaid +300 min packs or metered overage above pool; auto-falls back to local Whisper at cap',
      'Turnkey Roundtable multi-voice podcasts + Producer Chemistry',
      'Encrypted BYOK vault to bill raw STT, TTS, and LLM usage directly to your own vendor keys',
    ],
  },
  team: {
    id: 'team',
    name: 'Editorial / Team',
    monthlyUsd: 89,
    overageUsdPerMin: 0.03,
    topupUsd: 10,
    usageTag: '+ usage fees & applicable VAT/GST',
    badge: 'Voice Twin + Org RBAC',
    summary:
      'High-allowance publishing tier with multi-seat role controls, OP Voice Cloning, secret-less OIDC publishing, and transparent metered usage pass-through.',
    features: [
      'Includes 1,500 cloud transcription min/mo & 150 generated covers/mo (120 min sessions, 5 streams)',
      'Consent-verified OP Voice Twin enrollment for Roundtable episodes',
      'Multi-tenant role access (owner, admin, editor, viewer) & OIDC GitHub / S3 / GCS publishing',
      'Per-organization metered usage reporting across transcription, voice synthesis, LLM tokens, and media hosting',
    ],
  },
};

export const AGENTIC_STEPS: AgenticStep[] = [
  {
    cmd: 'agent new-story INFRA-001',
    title: '1. Story Spec',
    role: 'Scope & Acceptance',
    desc: 'Captures structured requirements, acceptance criteria, and User Journey YAML definitions before any model writes code.',
    artifact: 'Story specification + journey schema',
  },
  {
    cmd: 'agent new-runbook INFRA-001',
    title: '2. Runbook',
    role: 'Oracle Preflight',
    desc: 'Queries Notion, NotebookLM via MCP, ADRs, and the embedded symbol/vector index to author a deterministic step-by-step runbook.',
    artifact: 'Approved implementation runbook',
  },
  {
    cmd: 'agent implement INFRA-001',
    title: '3. Implement',
    role: 'Guided Synthesis',
    desc: 'Executes the approved runbook step-by-step with 500 LOC file ceilings, circular dependency checks, and smart test selection.',
    artifact: 'Scoped diff + targeted test run',
  },
  {
    cmd: 'agent preflight --story INFRA-001',
    title: '4. Preflight Council',
    role: 'Parallel ADK Panel',
    desc: 'Dispatches concurrent specialist agents (Security, Architect, QA, Compliance, Observability) to block regressions before commit.',
    artifact: 'Pass/Fail governance audit + trace',
  },
  {
    cmd: 'agent commit',
    title: '5. Tracked Commit',
    role: 'Auditable GitOps',
    desc: 'Matches staged files to the verified story, enforces journey coverage gates, and writes a traceable commit ready for PR.',
    artifact: 'Story-linked Git commit & PR',
  },
];

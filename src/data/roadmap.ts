export interface TopologyNode {
  tier: string;
  label: string;
  detail: string;
  accent: 'orange' | 'cyan' | 'slate';
}

export interface DistributedEra {
  id: string;
  years: string;
  shortTitle: string;
  paradigm: string;
  summary: string;
  secnixRole: string;
  milestones: string[];
  stack: string[];
  matrix: {
    compute: string;
    state: string;
    delivery: string;
    governance: string;
  };
  topology: {
    badge: string;
    nodes: TopologyNode[];
    footnote: string;
  };
}

export const DISTRIBUTED_SYSTEMS_ROADMAP: DistributedEra[] = [
  {
    id: 'era-1',
    years: '2010 -- 2014',
    shortTitle: 'Bare Metal & Early Cloud',
    paradigm: 'From Shared Hosts to Automated Linux & Early Cloud',
    summary:
      'Organizations struggled with snowflake Linux servers, brittle shared hosting (like missing GLIBC libraries), and manual deployments. Early AWS and Cloudflare adoption began separating edge caching from origin servers.',
    secnixRole:
      'Secnix Systems Limited was founded in 2010 (UK Company No. 07320100) to build reliable, maintainable Linux infrastructure and guide early transitions onto AWS and Cloudflare.',
    milestones: [
      'Founded Secnix Systems Limited in England and Wales (No. 07320100).',
      'Delivered hardened Red Hat Enterprise Linux (RHEL) foundations and resilient web infrastructure.',
      'Early Cloudflare edge acceleration and AWS migration work for UK private and public sector clients.',
    ],
    stack: ['RHEL / Linux', 'AWS EC2 & S3', 'Cloudflare Edge', 'Automated Provisioning'],
    matrix: {
      compute: 'Physical servers, VMs, and early EC2 instances',
      state: 'Single-primary SQL databases and local disk volumes',
      delivery: 'SSH scripts, RPM packages, and manual maintenance windows',
      governance: 'Secnix founded (2010); resilient Linux & early AWS delivery',
    },
    topology: {
      badge: 'Monolith + CDN',
      nodes: [
        { tier: 'Edge', label: 'Cloudflare Proxy & Cache', detail: 'DDoS protection & static caching', accent: 'cyan' },
        { tier: 'Compute', label: 'RHEL Virtual Machines', detail: 'Long-lived stateful app hosts', accent: 'slate' },
        { tier: 'State', label: 'Primary / Standby DB', detail: 'Vertical scaling & nightly backups', accent: 'slate' },
      ],
      footnote: 'Key bottleneck solved: eliminating fragile shared-hosting environments and single-server outages.',
    },
  },
  {
    id: 'era-2',
    years: '2015 -- 2017',
    shortTitle: 'Private Cloud & IaC',
    paradigm: 'OpenStack, Hyper-Convergence & Infrastructure as Code',
    summary:
      'Enterprises demanded repeatable multi-tenant environments across on-premise and public cloud. Replicated distributed databases (Cassandra) and declarative Infrastructure as Code replaced hand-configured servers.',
    secnixRole:
      'Secnix became a Red Hat Ready Business Solution Partner, AWS Consulting Partner, and Cloudflare Certified Partner, delivering multi-vendor OpenStack platforms and reproducible infrastructure as deployable code.',
    milestones: [
      'Certified across Red Hat, AWS, and Cloudflare partner ecosystems.',
      'Architected multi-vendor OpenStack and hyper-converged platforms.',
      'Implemented replicated distributed storage with DataStax Cassandra and CI/CD pipelines.',
    ],
    stack: ['OpenStack', 'Terraform / IaC', 'DataStax Cassandra', 'AWS', 'CI/CD'],
    matrix: {
      compute: 'Multi-tenant OpenStack clouds and immutable VMs',
      state: 'Replicated NoSQL (Cassandra) and clustered block storage',
      delivery: 'Infrastructure as Code and automated CI/CD pipelines',
      governance: 'Red Hat, AWS & Cloudflare partner; IaC delivery standard',
    },
    topology: {
      badge: 'Private + Public Cloud',
      nodes: [
        { tier: 'Control', label: 'IaC & CI/CD Pipeline', detail: 'Declarative provisioning across clouds', accent: 'orange' },
        { tier: 'Compute', label: 'OpenStack / AWS VPCs', detail: 'Multi-zone virtualized workloads', accent: 'cyan' },
        { tier: 'State', label: 'Replicated Cassandra Ring', detail: 'Multi-node quorum & fault tolerance', accent: 'slate' },
      ],
      footnote: 'Key bottleneck solved: treating infrastructure as versioned, deployable code instead of manual tickets.',
    },
  },
  {
    id: 'era-3',
    years: '2018 -- 2020',
    shortTitle: 'Kubernetes & OpenShift',
    paradigm: 'Container-Native Platforms & Early Serverless',
    summary:
      'Kubernetes and Red Hat OpenShift standardized scheduling, self-healing, and 12-factor microservices. Meanwhile, early serverless (AWS Lambda + API Gateway) proved static sites could shed backend servers.',
    secnixRole:
      'Secnix drove the OpenShift Commons London Gathering (2018 and 2019), delivered enterprise container platforms for UK government departments (DfE, Home Office, DIT, BEIS), and published the Engineering Titbits technical series.',
    milestones: [
      'Main driver behind OpenShift Commons Gathering London (2018 and 2019, 200+ attendees at QEII Centre).',
      'Delivered cloud-native systems for DfE, Home Office, DIT, and BEIS in Agile GDS frameworks.',
      'Published technical deep-dives on 12-factor OpenShift apps, container-native monitoring, and AWS Lambda serverless forms.',
    ],
    stack: ['Red Hat OpenShift', 'Kubernetes', 'Apigee', 'AWS Lambda / SES', '12-Factor Apps'],
    matrix: {
      compute: 'Orchestrated containers (OpenShift / Kubernetes) & Lambda',
      state: 'Container-attached storage, managed cloud DBs, S3',
      delivery: 'Git-driven container builds & container-native monitoring',
      governance: 'OpenShift Commons London lead; UK Gov (DfE, Home Office, DIT, BEIS)',
    },
    topology: {
      badge: 'Container Orchestration',
      nodes: [
        { tier: 'Ingress', label: 'API Gateway / Apigee', detail: 'Programmatic routing & auth', accent: 'cyan' },
        { tier: 'Cluster', label: 'OpenShift / Kubernetes', detail: '12-factor pods & self-healing', accent: 'cyan' },
        { tier: 'Observability', label: 'Container-Native Monitoring', detail: 'Pod-level telemetry & alerting', accent: 'orange' },
      ],
      footnote: 'Key bottleneck solved: portable scheduling, automated recovery, and deep observability inside clusters.',
    },
  },
  {
    id: 'era-4',
    years: '2021 -- 2024',
    shortTitle: 'Global Edge & Zero-Ops',
    paradigm: 'V8 Isolates, Edge Data & Island Architectures',
    summary:
      'Regional Kubernetes clusters proved over-engineered for many web and API workloads. V8 isolates, distributed SQL, object storage, and island web architectures collapsed latency and operational overhead.',
    secnixRole:
      'Secnix moved its web and SaaS delivery onto globally distributed edge compute, pairing zero-COGS local-first browser and Apple Silicon execution with secret-less OIDC federation.',
    milestones: [
      'Adopted global edge compute and island architectures as the default web and SaaS foundation.',
      'Replaced long-lived cloud credentials with secret-less OIDC Workload Identity Federation (AWS STS & GCP STS).',
      'Combined edge simplicity for web platforms with elastic Kubernetes (EKS, Karpenter, Kata Containers) where heavy orchestration is warranted.',
    ],
    stack: ['Astro', 'Cloudflare Workers', 'D1 / R2 / KV', 'OIDC WIF', 'EKS / Karpenter'],
    matrix: {
      compute: 'Global V8 isolates + elastic Kubernetes (Karpenter)',
      state: 'Distributed edge SQL, global KV, R2 media, local-first state',
      delivery: 'Zero-cold-start edge deploys & secret-less OIDC publishing',
      governance: 'Local-first economics and zero-tracker public web platforms',
    },
    topology: {
      badge: 'Global Edge Mesh',
      nodes: [
        { tier: 'Edge UI', label: 'Island Web Delivery', detail: 'Minimal client JS, instant global load', accent: 'cyan' },
        { tier: 'Edge API', label: 'Global Isolate Functions', detail: 'Runs close to every visitor', accent: 'cyan' },
        { tier: 'Edge Data', label: 'Distributed SQL + R2 + OIDC', detail: 'Metered state & secret-less publishing', accent: 'orange' },
      ],
      footnote: 'Key bottleneck solved: regional latency, idle container cost, and long-lived static API keys.',
    },
  },
  {
    id: 'era-5',
    years: '2025 -- 2026+',
    shortTitle: 'Governed Agentic AI',
    paradigm: 'Multi-Agent Councils, MCP & Hybrid Edge/Local Inference',
    summary:
      'AI coding and content agents accelerated output but introduced context rot, regressions, and "vibe coding" chaos. Distributed systems now require deterministic governance, structured context retrieval (MCP), and hybrid local + cloud inference.',
    secnixRole:
      'Secnix built agentic-dev (open-source Apache 2.0 AI governance CLI), Project Offshore (Kubernetes-native agent control plane), and Secnix Bylined (commercial voice-first AI publishing and turnkey podcast SaaS).',
    milestones: [
      'Released agentic-dev with Story/Runbook/ADR workflows, Oracle Preflight (MCP + vector index), and Parallel Governance Council.',
      'Built Secnix Bylined (bylined.cloud) with Roundtable podcasts, Producer Chemistry, and encrypted BYOK.',
      'Architected Project Offshore to orchestrate agentic-dev across Kubernetes, WebSockets, Jira, Notion, GitHub Actions, and Google Jules.',
    ],
    stack: ['agentic-dev', 'MCP / Vector DB', 'Bylined Cloud', 'Project Offshore', 'Workers AI / Ollama / Vertex AI'],
    matrix: {
      compute: 'Hybrid edge isolates, Kubernetes runners, and local Apple Silicon / Ollama',
      state: 'MCP symbol indexes, embedded vector stores, metered usage ledgers',
      delivery: 'Runbook-driven synthesis + 8-role Parallel Governance Council',
      governance: 'Secnix Bylined, agentic-dev (Apache 2.0), and Project Offshore',
    },
    topology: {
      badge: 'Governed Agentic Mesh',
      nodes: [
        { tier: 'Context', label: 'Oracle Preflight & MCP Index', detail: 'Notion, NotebookLM & 4-layer symbol graph', accent: 'orange' },
        { tier: 'Governance', label: 'Parallel ADK Council', detail: 'Security, Architect, QA, Compliance gates', accent: 'cyan' },
        { tier: 'Execution', label: 'Edge + K8s / Local AI', detail: 'Bylined Cloud, Offshore & Ollama/MLX', accent: 'orange' },
      ],
      footnote: 'Key bottleneck solved: eliminating AI context rot, hallucinations, and ungoverned autonomous changes.',
    },
  },
];

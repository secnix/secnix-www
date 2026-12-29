---
title: "Engineering Discipline in the Age of AI: The End of \"Vibe Coding\""
description: "Why context stuffing breaks down at enterprise scale, and how agentic-dev enforces curated context, User Journey gates, and a parallel multi-role Governance Council before code ever reaches a pull request."
pubDate: "2026-12-27"
cat: "ai"
tag: "Governed AI"
author: "Justin Cook"
readingTime: "8 min read"
archived: false
---

Generative AI has fundamentally changed how code gets drafted. Yet amidst demos of entire applications conjured from a single prompt, a costly anti-pattern has taken hold across engineering teams: "vibe coding."

Vibe coding is the reliance on unstructured prompts, sprawling context windows, and iterative guessing without formal engineering boundaries. It feels fast on day one, and it fails predictably the moment a codebase grows past a prototype. To use Large Language Models reliably in production engineering, we have to stop treating them as omniscient oracles and start managing them as fast, capable, easily distracted junior engineers.

That is the problem **`agentic-dev`** was built to solve.

## 1. The Crisis of "Vibe Coding"

Vibe coding happens when an engineer dumps half a repository into a chat prompt, asks for a feature in one loose sentence, and accepts the resulting diff by eyeball.

### The Context Stuffing Trap

The central fallacy of vibe coding is context stuffing: the assumption that a million-token context window lets a model reason cleanly across an entire application at once. In practice, stuffing a window causes attention degradation. As noise accumulates, the model drops invariants, invents dependencies, and quietly alters unrelated paths.

### The Production Fallout

In a probabilistic system, unbounded prompts produce non-deterministic outcomes:

- **Silent Regressions**: The model ships the requested feature while breaking an authentication edge case or retry contract it lost sight of mid-response.
- **Architectural Decay**: Without hard guardrails, the model takes the shortest path, bypassing service boundaries or leaking persistence logic into presentation routes.
- **Unverifiable Pull Requests**: Human reviewers are handed sprawling, undocumented diffs generated in seconds, turning review into rubber-stamping.

AI-assisted engineering requires *more* structure and tighter context curation, not less.

## 2. Deterministic Workflows with `agentic-dev`

`agentic-dev` is an Apache 2.0 GitOps and AI governance CLI that wraps model execution inside discrete, verifiable stages of the Software Development Lifecycle.

### Provider Agnosticism

Locking an engineering pipeline to a single model vendor is an operational hazard. `agentic-dev` abstracts the provider layer across Gemini, Vertex AI, OpenAI, Anthropic, GitHub Models, and local Ollama instances. Teams select the right model per task based on reasoning depth, latency, or data-residency constraints, with automatic fallback when rate limits hit.

### Two Core Principles

1. **Workflows are Instructions**: If an engineer can follow a repeatable procedure, an agent can execute it deterministically.
2. **Governance is Code**: Security, architecture, QA, and compliance rules are versioned Markdown and YAML policies in `.agent/rules/` that physically block commits and pull requests when violated.

## 3. Natural Language as Code and Context Curation

In an `agentic-dev` repository, specifications live alongside the source tree as structured Markdown and YAML artifacts:

- **Stories**: Business intent and acceptance criteria (`agent new-story`).
- **Journeys**: Testable UX contracts stored in `.agent/cache/journeys/` (`agent new-journey`).
- **ADRs**: Architecture Decision Records capturing design tradeoffs before code is written (`agent new-adr`).
- **Runbooks**: Explicit file-by-file implementation plans (`agent new-runbook`).

Instead of stuffing the whole repository into a prompt, `agentic-dev` acts as a context governor. When `agent implement` runs, it feeds the implementing model only the scoped Runbook, the linked Story, the relevant `.agent/rules/` constraints, and targeted symbol/vector context retrieved through the **Oracle Preflight Pattern** (fusing Notion, NotebookLM via MCP, and an embedded zero-server symbol and vector index).

### The End-to-End Assembly Line

```bash
# 1. Capture business intent and acceptance criteria
agent new-story INFRA-001

# 2. Anchor the testable UX contract (Journey Gate)
agent new-journey INFRA-001

# 3. Record architectural tradeoffs before implementation
agent new-adr INFRA-001

# 4. Generate a scoped, file-level implementation plan
agent new-runbook INFRA-001

# 5. Convene the Governance Panel for design review
agent panel

# 6. Implement strictly against the approved Runbook
agent implement INFRA-001

# 7. Compute blast radius and run parallel preflight governance
agent impact --base main
agent preflight --story INFRA-001

# 8. Commit with story traceability and open the PR
agent commit
agent pr
```

## 4. User Journeys and the War on Regressions

The single biggest failure mode in AI-assisted development is forgetting the intricacies of existing user flows as a codebase evolves.

`agentic-dev` counters this with the **Journey Gate**. The CLI refuses to execute `agent implement` unless a Story is linked to a concrete User Journey contract. Because acceptance criteria are anchored to a machine-readable YAML journey, the toolchain maps changes against established user paths and regenerates end-to-end test stubs automatically.

## 5. The Parallel ADK Governance Council

Before a human reviewer opens a pull request, `agent preflight` dispatches a multi-role Governance Council concurrently using the Google Agent Development Kit (ADK). Specialist roles -- including `@Architect`, `@Security`, `@QA`, `@Compliance`, and `@Observability` -- audit staged diffs in parallel against `.agent/rules/`, a 500-line-per-file ceiling (`scripts/check_loc.py`), and circular import checks (`scripts/check_imports.py`).

For teams running fully local inference via `--provider ollama`, `agent preflight` documents the concurrency knobs directly: increase `OLLAMA_NUM_PARALLEL` (for example to `4`) so the 8 concurrent role agents do not queue behind a single slot and trip `AGENT_PREFLIGHT_TIMEOUT_S`.

## 6. Tradeoffs Worth Naming

Strict governance is not free, and teams adopting it should weigh three real tradeoffs:

- **Mental Model Shift**: Moving from open-ended chat prompts to structured Stories, Journeys, and Runbooks takes deliberate onboarding.
- **Artifact Overhead**: Producing Runbooks, ADRs, and governance logs is invaluable for regulated systems and long-lived platforms, though it can feel heavy for trivial one-line fixes.
- **Provider Availability**: Even with provider abstraction, cloud LLM outages pause automated governance gates unless a fallback provider or local Ollama endpoint is configured.

## 7. Where This Leads

Typing vague prompts into a chat box and hoping the diff holds up in production is a short-lived phase. Durable AI-assisted software engineering looks like every other mature engineering discipline: bounded context, explicit contracts, automated blast-radius checks, and repeatable governance gates enforced before merge.

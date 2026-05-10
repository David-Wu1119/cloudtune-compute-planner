# CloudTune Compute Planner

CloudTune Compute Planner is a CLI-first planner for LLM fine-tuning jobs. It helps choose a training method, GPU, rough cost range, runtime range, and generated SkyPilot/training configs before you spend money.

## Install

```bash
corepack pnpm install
corepack pnpm build
node dist/cli.js --help
```

## CLI

```bash
node dist/cli.js plan \
  --model Qwen/Qwen2.5-7B-Instruct \
  --dataset ./data.jsonl \
  --method auto \
  --budget 50 \
  --deadline-hours 6 \
  --out-dir ctune-output
```

## Claim Boundary

This is a deterministic planner, not a cloud launcher. Bundled GPU rates are sample rates and must be checked against current provider pricing before spending money.

## Verification

```bash
corepack pnpm install
corepack pnpm format:check
corepack pnpm check
npm pack --dry-run
```

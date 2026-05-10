import YAML from "yaml";
import { GPUS, MODELS, PRICING_SOURCE } from "./data.js";
import { scanDataset } from "./dataset.js";
import type {
  GpuProfile,
  PlanInput,
  TrainingMethod,
  TrainingPlan,
} from "./types.js";

export async function planTraining(input: PlanInput): Promise<TrainingPlan> {
  validateInput(input);
  const model = findModel(input.model);
  const dataset = await scanDataset(input.dataset);
  const method = chooseMethod(input.method, model.params_billion, dataset.rows);
  const possible = GPUS.map((gpu) => ({
    gpu,
    oom_risk: estimateOomRisk(
      gpu,
      model.params_billion,
      method,
      dataset.max_row_tokens,
    ),
  }));
  const acceptable = possible.filter((entry) => entry.oom_risk !== "high");
  const recommended = acceptable[0]?.gpu ?? possible[possible.length - 1]?.gpu;
  if (!recommended) throw new Error("No GPU profiles are configured.");

  const runtime = estimateRuntimeHours(
    model.params_billion,
    dataset.estimated_tokens,
    method,
    recommended,
  );
  const cost = {
    low: round(runtime.low * recommended.sample_hourly_usd),
    high: round(runtime.high * recommended.sample_hourly_usd),
    pricing_source: PRICING_SOURCE,
  };
  const warnings = [...dataset.warnings];
  if (cost.low > input.budgetUsd)
    warnings.push("Estimated low-end cost exceeds budget.");
  if (runtime.low > input.deadlineHours)
    warnings.push("Estimated low-end runtime exceeds deadline.");
  if (method === "full_finetune")
    warnings.push(
      "Full fine-tuning estimate is low confidence and often needs multi-GPU planning.",
    );
  if (dataset.max_row_tokens > model.context_length)
    warnings.push(
      "At least one row exceeds the model context length estimate.",
    );

  const oomRisk = estimateOomRisk(
    recommended,
    model.params_billion,
    method,
    dataset.max_row_tokens,
  );
  return {
    method,
    model,
    dataset,
    recommended_gpu: recommended,
    possible_gpus: possible,
    estimated_cost_usd: cost,
    estimated_runtime_hours: runtime,
    oom_risk: oomRisk,
    confidence: warnings.length ? "medium" : "high",
    warnings,
    generated: {
      skypilot_yaml: renderSkypilot(input.provider, recommended.name, method),
      train_config_yaml: renderTrainConfig(input.model, input.dataset, method),
    },
  };
}

function chooseMethod(
  method: TrainingMethod,
  paramsBillion: number,
  rows: number,
): Exclude<TrainingMethod, "auto"> {
  if (method !== "auto") return method;
  if (rows < 50) return "rag";
  if (paramsBillion <= 3) return "lora";
  return "qlora";
}

function findModel(name: string) {
  const exact = MODELS.find((model) => model.name === name);
  if (exact) return exact;
  const lower = name.toLowerCase();
  const params = Number(lower.match(/(\d+(?:\.\d+)?)b/)?.[1] ?? 7);
  return {
    name,
    params_billion: params,
    family: "custom",
    context_length: 8192,
    license: "unknown",
  };
}

function estimateOomRisk(
  gpu: GpuProfile,
  paramsBillion: number,
  method: Exclude<TrainingMethod, "auto">,
  maxRowTokens: number,
): "low" | "medium" | "high" {
  const required =
    method === "full_finetune"
      ? paramsBillion * 8
      : method === "lora"
        ? paramsBillion * 3
        : method === "qlora"
          ? paramsBillion * 1.4
          : 8;
  const contextPenalty = maxRowTokens > 4096 ? 8 : maxRowTokens > 2048 ? 4 : 0;
  const need = required + contextPenalty;
  if (gpu.vram_gb >= need * 1.4) return "low";
  if (gpu.vram_gb >= need) return "medium";
  return "high";
}

function estimateRuntimeHours(
  paramsBillion: number,
  tokens: number,
  method: Exclude<TrainingMethod, "auto">,
  gpu: GpuProfile,
): { low: number; high: number } {
  const methodFactor =
    method === "rag"
      ? 0.05
      : method === "prompt_tuning"
        ? 0.2
        : method === "lora"
          ? 0.6
          : method === "qlora"
            ? 1
            : 2.5;
  const gpuFactor = gpu.name.includes("H100")
    ? 0.55
    : gpu.name.includes("A100")
      ? 0.8
      : 1.3;
  const base = Math.max(
    0.25,
    (paramsBillion * Math.max(tokens, 10_000) * methodFactor * gpuFactor) /
      3_000_000,
  );
  return { low: round(base), high: round(base * 2.2) };
}

function renderSkypilot(provider: string, gpu: string, method: string): string {
  return YAML.stringify({
    name: "cloudtune-plan",
    resources: {
      cloud: provider,
      accelerators: `${gpu}:1`,
    },
    setup: "pip install -U transformers datasets peft accelerate trl",
    run: `python train.py --config train_config.yaml # method=${method}`,
  });
}

function renderTrainConfig(
  model: string,
  dataset: string,
  method: string,
): string {
  return YAML.stringify({
    model,
    dataset,
    method,
    batch_size: 1,
    gradient_accumulation_steps: method === "qlora" ? 8 : 4,
    learning_rate: method === "full_finetune" ? "1e-5" : "2e-4",
    max_steps: "auto",
  });
}

function validateInput(input: PlanInput): void {
  if (!input.model.trim()) throw new Error("--model is required.");
  if (!input.dataset.trim()) throw new Error("--dataset is required.");
  if (!Number.isFinite(input.budgetUsd) || input.budgetUsd <= 0)
    throw new Error("--budget must be positive.");
  if (!Number.isFinite(input.deadlineHours) || input.deadlineHours <= 0)
    throw new Error("--deadline-hours must be positive.");
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

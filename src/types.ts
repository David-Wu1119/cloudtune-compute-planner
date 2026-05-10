export type TrainingMethod =
  | "auto"
  | "rag"
  | "prompt_tuning"
  | "lora"
  | "qlora"
  | "full_finetune";

export type DatasetProfile = {
  path: string;
  format: "jsonl" | "csv" | "unknown";
  rows: number;
  bytes: number;
  estimated_tokens: number;
  max_row_tokens: number;
  empty_rows: number;
  parse_errors: number;
  duplicate_rows: number;
  warnings: string[];
};

export type ModelProfile = {
  name: string;
  params_billion: number;
  family: string;
  context_length: number;
  license: string;
};

export type GpuProfile = {
  name: string;
  vram_gb: number;
  sample_hourly_usd: number;
};

export type PlanInput = {
  model: string;
  dataset: string;
  method: TrainingMethod;
  budgetUsd: number;
  deadlineHours: number;
  provider: string;
};

export type TrainingPlan = {
  method: Exclude<TrainingMethod, "auto">;
  model: ModelProfile;
  dataset: DatasetProfile;
  recommended_gpu: GpuProfile;
  possible_gpus: Array<{
    gpu: GpuProfile;
    oom_risk: "low" | "medium" | "high";
  }>;
  estimated_cost_usd: { low: number; high: number; pricing_source: string };
  estimated_runtime_hours: { low: number; high: number };
  oom_risk: "low" | "medium" | "high";
  confidence: "low" | "medium" | "high";
  warnings: string[];
  generated: {
    skypilot_yaml: string;
    train_config_yaml: string;
  };
};

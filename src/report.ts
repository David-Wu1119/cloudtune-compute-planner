import type { TrainingPlan } from "./types.js";

export function renderTextPlan(plan: TrainingPlan): string {
  const lines = [
    "CloudTune Compute Planner",
    `Model: ${plan.model.name}`,
    `Method: ${plan.method}`,
    `Recommended GPU: ${plan.recommended_gpu.name}`,
    `OOM risk: ${plan.oom_risk}`,
    `Estimated runtime: ${plan.estimated_runtime_hours.low}-${plan.estimated_runtime_hours.high} hours`,
    `Estimated cost: $${plan.estimated_cost_usd.low}-$${plan.estimated_cost_usd.high}`,
    `Pricing: ${plan.estimated_cost_usd.pricing_source}`,
    `Dataset rows: ${plan.dataset.rows}`,
    `Estimated dataset tokens: ${plan.dataset.estimated_tokens}`,
    "",
  ];
  if (plan.warnings.length) {
    lines.push("Warnings:");
    for (const warning of plan.warnings) lines.push(`- ${warning}`);
  } else {
    lines.push("Warnings: none");
  }
  return `${lines.join("\n")}\n`;
}

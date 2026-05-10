#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { Command } from "commander";
import pc from "picocolors";
import { planTraining, renderTextPlan } from "./index.js";
import type { TrainingMethod } from "./types.js";

type PlanOptions = {
  model: string;
  dataset: string;
  method: TrainingMethod;
  budget: string;
  deadlineHours: string;
  provider: string;
  outDir?: string;
  json?: boolean;
};

async function main(): Promise<void> {
  const program = new Command()
    .name("ctune")
    .description("Plan conservative cloud GPU training and fine-tuning jobs.")
    .version("0.1.0");

  program
    .command("plan")
    .description("Plan method, GPU fit, cost, runtime, and generated configs.")
    .requiredOption("--model <name>", "Model name.")
    .requiredOption("--dataset <path>", "JSONL or CSV dataset path.")
    .option(
      "--method <method>",
      "auto, rag, prompt_tuning, lora, qlora, full_finetune.",
      "auto",
    )
    .requiredOption("--budget <usd>", "Budget in USD.")
    .requiredOption("--deadline-hours <hours>", "Deadline in hours.")
    .option("--provider <name>", "SkyPilot cloud/provider name.", "aws")
    .option("--out-dir <path>", "Write skypilot.yaml and train_config.yaml.")
    .option("--json", "Print JSON.", false)
    .action(async (options: PlanOptions) => {
      const method = parseMethod(options.method);
      const plan = await planTraining({
        model: options.model,
        dataset: options.dataset,
        method,
        budgetUsd: parsePositive(options.budget, "budget"),
        deadlineHours: parsePositive(options.deadlineHours, "deadline-hours"),
        provider: options.provider,
      });
      if (options.outDir) {
        await fs.mkdir(options.outDir, { recursive: true });
        await fs.writeFile(
          path.join(options.outDir, "skypilot.yaml"),
          plan.generated.skypilot_yaml,
          "utf8",
        );
        await fs.writeFile(
          path.join(options.outDir, "train_config.yaml"),
          plan.generated.train_config_yaml,
          "utf8",
        );
      }
      console.log(
        options.json ? JSON.stringify(plan, null, 2) : renderTextPlan(plan),
      );
    });

  await program.parseAsync(process.argv);
}

function parseMethod(value: string): TrainingMethod {
  if (
    ["auto", "rag", "prompt_tuning", "lora", "qlora", "full_finetune"].includes(
      value,
    )
  )
    return value as TrainingMethod;
  throw new Error(
    "--method must be auto, rag, prompt_tuning, lora, qlora, or full_finetune.",
  );
}

function parsePositive(value: string, field: string): number {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed <= 0)
    throw new Error(`--${field} must be positive.`);
  return parsed;
}

main().catch((error: unknown) => {
  console.error(pc.red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});

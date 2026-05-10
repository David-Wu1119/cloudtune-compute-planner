import { describe, expect, it } from "vitest";
import { planTraining, scanDataset } from "../src/index.js";

describe("CloudTune Compute Planner", () => {
  it("scans JSONL datasets and creates a conservative plan", async () => {
    const dataset = await scanDataset("tests/fixtures/data.jsonl");
    expect(dataset.rows).toBe(21);
    expect(dataset.duplicate_rows).toBe(1);

    const plan = await planTraining({
      model: "Qwen/Qwen2.5-7B-Instruct",
      dataset: "tests/fixtures/data.jsonl",
      method: "auto",
      budgetUsd: 50,
      deadlineHours: 6,
      provider: "aws",
    });

    expect(plan.method).toBe("rag");
    expect(plan.recommended_gpu.vram_gb).toBeGreaterThanOrEqual(24);
    expect(plan.generated.skypilot_yaml).toContain("accelerators");
    expect(plan.generated.train_config_yaml).toContain(
      "gradient_accumulation_steps",
    );
  });
});

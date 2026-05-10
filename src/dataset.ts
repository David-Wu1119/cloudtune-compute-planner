import fs from "node:fs/promises";
import path from "node:path";
import type { DatasetProfile } from "./types.js";

export async function scanDataset(filePath: string): Promise<DatasetProfile> {
  const raw = await fs.readFile(filePath, "utf8");
  const stat = await fs.stat(filePath);
  const format = detectFormat(filePath);
  const lines = raw.split(/\r?\n/).filter((line) => line.length > 0);
  const seen = new Set<string>();
  let parseErrors = 0;
  let emptyRows = 0;
  let maxRowTokens = 0;
  let totalTokens = 0;
  let duplicateRows = 0;

  for (const line of lines) {
    if (!line.trim()) {
      emptyRows += 1;
      continue;
    }
    if (seen.has(line)) duplicateRows += 1;
    seen.add(line);
    if (format === "jsonl") {
      try {
        JSON.parse(line);
      } catch {
        parseErrors += 1;
      }
    }
    const tokens = estimateTokens(line);
    totalTokens += tokens;
    maxRowTokens = Math.max(maxRowTokens, tokens);
  }

  const warnings: string[] = [];
  if (parseErrors) warnings.push(`${parseErrors} JSONL rows failed to parse.`);
  if (duplicateRows) warnings.push(`${duplicateRows} duplicate rows detected.`);
  if (maxRowTokens > 4096)
    warnings.push("Long rows may increase VRAM and runtime risk.");
  if (lines.length < 20)
    warnings.push(
      "Small dataset. Consider evals, RAG, or prompt tuning before fine-tuning.",
    );

  return {
    path: filePath,
    format,
    rows: lines.length,
    bytes: stat.size,
    estimated_tokens: totalTokens,
    max_row_tokens: maxRowTokens,
    empty_rows: emptyRows,
    parse_errors: parseErrors,
    duplicate_rows: duplicateRows,
    warnings,
  };
}

function detectFormat(filePath: string): DatasetProfile["format"] {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jsonl") return "jsonl";
  if (ext === ".csv") return "csv";
  return "unknown";
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

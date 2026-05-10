import type { GpuProfile, ModelProfile } from "./types.js";

export const MODELS: ModelProfile[] = [
  {
    name: "Qwen/Qwen2.5-3B-Instruct",
    params_billion: 3,
    family: "qwen",
    context_length: 32768,
    license: "apache-2.0",
  },
  {
    name: "Qwen/Qwen2.5-7B-Instruct",
    params_billion: 7,
    family: "qwen",
    context_length: 32768,
    license: "apache-2.0",
  },
  {
    name: "Qwen/Qwen2.5-14B-Instruct",
    params_billion: 14,
    family: "qwen",
    context_length: 32768,
    license: "apache-2.0",
  },
  {
    name: "meta-llama/Llama-3.1-8B-Instruct",
    params_billion: 8,
    family: "llama",
    context_length: 131072,
    license: "llama",
  },
  {
    name: "mistralai/Mistral-7B-Instruct-v0.3",
    params_billion: 7,
    family: "mistral",
    context_length: 32768,
    license: "apache-2.0",
  },
  {
    name: "google/gemma-2-2b-it",
    params_billion: 2,
    family: "gemma",
    context_length: 8192,
    license: "gemma",
  },
];

export const GPUS: GpuProfile[] = [
  { name: "L4", vram_gb: 24, sample_hourly_usd: 0.8 },
  { name: "A10G", vram_gb: 24, sample_hourly_usd: 1.2 },
  { name: "A100-40GB", vram_gb: 40, sample_hourly_usd: 3.5 },
  { name: "A100-80GB", vram_gb: 80, sample_hourly_usd: 5.5 },
  { name: "H100-80GB", vram_gb: 80, sample_hourly_usd: 8.0 },
];

export const PRICING_SOURCE =
  "bundled sample GPU rates; verify current cloud/provider pricing before spending money";

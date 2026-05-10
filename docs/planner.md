# Planner Notes

The v0.1 planner is intentionally conservative:

- It estimates tokens with a simple character heuristic.
- It uses a small model/GPU profile database.
- It labels costs as sample estimates.
- It recommends RAG for very small datasets.
- It raises OOM risk for long rows and larger models.

The generated `skypilot.yaml` and `train_config.yaml` are starting points, not guaranteed launch artifacts.

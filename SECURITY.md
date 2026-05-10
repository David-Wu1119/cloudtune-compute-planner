# Security

CloudTune Compute Planner v0.1 reads local dataset files and writes local config files.

## Protected In v0.1

- Detects malformed JSONL rows.
- Flags duplicate, tiny, and long-row datasets.
- Uses conservative GPU fit estimates and explicit OOM risk labels.
- Labels bundled GPU rates as sample rates.

## Not Protected In v0.1

- Actual cloud quota or capacity.
- Current provider pricing.
- Real training success.
- Live SkyPilot launch.
- Secret handling for hosted training.

Review generated configs before running them on any cloud account.

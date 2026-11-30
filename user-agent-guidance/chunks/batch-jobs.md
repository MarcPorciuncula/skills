---
id: batch-jobs
description: Per-machine batch job queue routing policy and skill loader.
---

## Batch Jobs

- Before queuing, inspecting, waiting on, or cancelling batch jobs in `pueue`, load `batch-jobs`.
- Respect the host's configured `pueue` groups and concurrency limits; do not modify `pueue parallel` settings unless asked.
- Route commands according to the per-machine queue policy below; run commands not listed here directly.

<!-- customisable: edit the queue policy below per machine to match your host's configured pueue groups and concurrency limits. -->

### `default`

- Heavy non-interactive batch commands (compilation, test suites, code generation, bundlers, database migrations, container builds).

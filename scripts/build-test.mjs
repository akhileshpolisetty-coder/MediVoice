import { rm } from "node:fs/promises"
import { spawnSync } from "node:child_process"

await rm("build/tests-dist", { recursive: true, force: true })

const result = spawnSync(
  process.execPath,
  ["node_modules/typescript/bin/tsc", "--project", "config/tsconfig.test.json"],
  { stdio: "inherit" },
)

process.exit(result.status ?? 1)

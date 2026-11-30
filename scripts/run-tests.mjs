import { readdir } from "node:fs/promises"
import path from "node:path"
import { spawnSync } from "node:child_process"

const root = process.argv[2] ?? "build/tests-dist"

async function findTests(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const tests = []

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      tests.push(...await findTests(fullPath))
    } else if (entry.name.endsWith(".test.js")) {
      tests.push(fullPath)
    }
  }

  return tests
}

const tests = await findTests(root)

for (const test of tests) {
  const result = spawnSync(
    process.execPath,
    ["--test", test],
    { stdio: "inherit" },
  )
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

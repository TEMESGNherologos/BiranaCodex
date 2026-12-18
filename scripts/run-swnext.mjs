import { spawn } from "node:child_process"

const script = process.argv[2] || "dev"
const child = spawn("npm", ["--prefix", "swnext", "run", script], {
  stdio: "inherit",
  env: process.env,
})

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    child.kill(sig)
  })
}

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
  } else {
    process.exit(code ?? 0)
  }
})

#!/usr/bin/env node
// Checks, encrypts, builds and deploys the courses, and stops at the first failure.
// Usage: node publish.mjs [--no-deploy]
import { spawnSync } from "node:child_process";
import { globSync } from "node:fs";

import { check, main, root } from "./exercise.mjs";

function run(name, command, args) {
  const { status, stdout, stderr } = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
  });
  // `make encrypt` prints the content key, which is a secret
  const output = `${stdout}${stderr}`.replace(/^.*\bkey\b.*$/gim, "").trim();

  check(status === 0, `Stopped at "${name}":\n${output.slice(-4000)}`);
  console.log(`ok  ${name}`);
}

await main(async () => {
  const { stdout: changed } = spawnSync(
    "git",
    [
      "status",
      "--porcelain",
      "--",
      "src",
      ":!src/data",
      "proto",
      "package.json",
      "index.html",
      "vite.config.ts",
    ],
    { cwd: root, encoding: "utf8" },
  );

  check(
    !changed,
    `The app has uncommitted changes, which would go live too. Ask the owner first:\n${changed}`,
  );
  run("content checks", "node", [
    "--test",
    ...globSync("src/data/*.test.mjs", { cwd: root }),
  ]);
  run("encrypt", "make", ["encrypt"]);
  run("build", "npm", ["run", "build"]);
  if (!process.argv.includes("--no-deploy"))
    run("deploy", "npm", ["run", "deploy"]);
});

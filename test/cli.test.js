import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const bin = path.join(root, "bin", "repo-launch-kit.js");

function run(args) {
  return spawnSync(process.execPath, [bin, ...args], { encoding: "utf8" });
}

test("cli help and styles", () => {
  const help = run(["help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Nothing is posted/);
  assert.match(help.stdout, /--preview/);
  assert.match(help.stdout, /--result/);
  const styles = run(["styles"]);
  assert.equal(styles.status, 0);
  assert.match(styles.stdout, /launch/);
  assert.match(styles.stdout, /paper/);
});

test("cli inspect prints fixture metadata", () => {
  const fixture = path.join(root, "test", "fixtures", "mini-cli");
  const result = run(["inspect", fixture]);
  assert.equal(result.status, 0, result.stderr);
  const meta = JSON.parse(result.stdout);
  assert.equal(meta.name, "lantern");
  assert.equal(meta.cli, "lantern");
});

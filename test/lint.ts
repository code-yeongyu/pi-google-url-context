import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Exercise the real config without writing invalid TypeScript into the project.
function lint(input: string, filename = "src/index.ts", typed = false) {
	const args = ["lint", "--no-script", "--deny-warnings", "--stdin", "--stdin-filename", filename, "--format", "unix"];
	if (typed) args.push("--type-aware");
	return spawnSync("bun", args, { input, encoding: "utf8" });
}

const failures: [string, string, string?, boolean?][] = [
	["typescript(no-explicit-any)", "export type Value = any;"],
	["typescript(no-non-null-assertion)", "export const read = (x?: string) => x!.length;"],
	["typescript(consistent-type-imports)", 'import { Stats } from "fs"; export type FileStats = Stats;'],
	["eslint(prefer-const)", "export let count = 1;"],
	["typescript(ban-ts-comment)", "// @ts-ignore\nexport const value: string = 1;"],
	["typescript(ban-ts-comment)", "// @ts-expect-error: example\nexport const value: string = 1;"],
	["eslint(no-unused-vars)", "export const read = (unused: number, value: string) => value;"],
	["oxc(no-accumulating-spread)", "export const copy = [1].reduce((acc, item) => [...acc, item], []);"],
	["eslint(eqeqeq)", "export const check = (x: number) => x == 1;"],
	["eslint(no-var)", "export var value = 1;"],
	["eslint(no-self-compare)", "export const check = (x: number) => x === x;"],
	["eslint(no-empty)", "export function run(x: boolean) { if (x) {} }"],
	["eslint(array-callback-return)", "export const values = [1].map(() => {});"],
	["eslint(no-restricted-syntax)", "export let value; value = 1; value = 2;"],
	["eslint(no-restricted-syntax)", "export function run(x: number) { return (x += 1); }"],
	["eslint(sort-imports)", 'import { write, read } from "fs"; export { read, write };'],
	["eslint(no-debugger)", "debugger;", "vitest.config.ts"],
	["typescript(no-floating-promises)", "Promise.resolve(1);", "src/index.ts", true],
	["vitest(no-focused-tests)", 'import { it } from "vitest"; it.only("focused", () => {});', "test/index.test.ts"],
	["vitest(no-disabled-tests)", 'import { it } from "vitest"; it.skip("skipped", () => {});', "test/index.test.ts"],
];

for (const [rule, input, filename, typed] of failures) {
	const { status, stdout, stderr } = lint(input, filename, typed);
	assert.equal(status, 1, `${rule}: ${stdout}${stderr}`);
	assert.ok(stdout.includes(`[Error/${rule}]`), `Expected ${rule}: ${stdout}${stderr}`);
}

// These four patterns were explicitly allowed by the previous configuration.
const allowed = lint(String.raw`
	import type { Stats } from "fs";
	export const size = (file: Stats) => file["size"];
	export const control = /\x1f/;
	export interface Empty {}
`);
assert.equal(allowed.status, 0, allowed.stdout + allowed.stderr);

function format(input: string) {
	return spawnSync("bun", ["fmt", "--no-script", "--stdin-filepath", "src/index.ts"], { input, encoding: "utf8" });
}

const formatted = format('import { z } from "z";\nimport { a } from "a";\nexport function f(){return [a,z]}');
assert.equal(formatted.status, 0, formatted.stderr);
assert.equal(
	formatted.stdout,
	'import { a } from "a";\nimport { z } from "z";\nexport function f() {\n\treturn [a, z];\n}\n',
);
assert.equal(format("export const = ;").status, 2);
console.log(`Passed ${failures.length} lint rejection cases, one allowed fixture and two formatting checks.`);

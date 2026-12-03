import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const team = JSON.parse(await readFile(new URL("../data/team.json", import.meta.url), "utf8"));
const projects = JSON.parse(await readFile(new URL("../data/projects.json", import.meta.url), "utf8"));
const categories = new Set(["Application", "Site web", "Architecture", "Consulting"]);
const ids = projects.map((project) => project.id);

assert.equal(team.length, 7, "The team section should contain seven member entries");
for (const member of team) {
  assert.ok(member.name && member.role && member.bio, "Team entries need a name, role and bio");
  assert.equal(member.placeholder, true, "Unverified team entries must be marked as placeholders");
}

assert.ok(projects.length >= 7, "The portfolio should contain enough entries to exercise pagination");
assert.equal(new Set(ids).size, ids.length, "Project IDs must be unique");
for (const project of projects) {
  assert.ok(categories.has(project.category), `Unexpected project category: ${project.category}`);
  assert.ok(project.title && project.client && project.description, "Projects need display content");
  assert.ok(Array.isArray(project.tags) && project.tags.length, "Projects need technology tags");
  assert.equal(project.placeholder, true, "Unverified projects must be marked as placeholders");
}

console.log(`Validated ${team.length} team placeholders and ${projects.length} project examples.`);
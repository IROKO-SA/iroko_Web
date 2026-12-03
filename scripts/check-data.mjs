import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const team = JSON.parse(await readFile(new URL("../public/data/team.json", import.meta.url), "utf8"));
const projects = JSON.parse(await readFile(new URL("../public/data/projects.json", import.meta.url), "utf8"));
const teamOverrides = JSON.parse(await readFile(new URL("../public/data/team-overrides.json", import.meta.url), "utf8"));
const imageDirectory = new URL("../public/Images/Membres/", import.meta.url);
const supportedImagePattern = /\.(?:jpe?g|png|webp)$/i;
const memberImages = (await readdir(imageDirectory, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && supportedImagePattern.test(entry.name))
  .map((entry) => entry.name);
const categories = new Set(["Application", "Site web", "Architecture", "Consulting"]);
const ids = projects.map((project) => project.id);

assert.equal(team.length, 7, "The team section should contain seven member entries");
for (const member of team) {
  assert.ok(member.name && member.role && member.bio, "Team entries need a name, role and bio");
  assert.equal(member.placeholder, true, "Unverified team entries must be marked as placeholders");
}
const overrideNames = new Set(Object.values(teamOverrides).map((member) => member.name));
for (const imageFile of memberImages) {
  const memberName = imageFile.replace(/\.(?:jpe?g|png|webp)$/i, "").trim();
  assert.ok(overrideNames.has(memberName), `Unassigned member photo: ${imageFile}. Run npm run sync-members.`);
}
for (const [slot, member] of Object.entries(teamOverrides)) {
  assert.ok(team.some((candidate) => candidate.name === slot), `Unknown team override slot: ${slot}`);
  assert.ok(member.name && member.photo && member.bio, `Incomplete team override for ${slot}`);
  const photoFile = decodeURIComponent(member.photo.split("/").at(-1));
  assert.ok(memberImages.includes(photoFile), `Missing member photo for ${member.name}: ${photoFile}`);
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
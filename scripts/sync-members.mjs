import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicRoot = resolve(projectRoot, "public");
const memberImageDirectory = resolve(publicRoot, "Images/Membres");
const team = JSON.parse(await readFile(resolve(publicRoot, "data/team.json"), "utf8"));
const overridesPath = resolve(publicRoot, "data/team-overrides.json");
const overrides = JSON.parse(await readFile(overridesPath, "utf8"));
const supportedImagePattern = /\.(?:jpe?g|png|webp)$/i;
const imageFiles = (await readdir(memberImageDirectory, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && supportedImagePattern.test(entry.name))
  .map((entry) => entry.name)
  .sort((left, right) => left.localeCompare(right, "fr"));
const usedSlots = new Set(Object.keys(overrides));
const changes = [];

for (const imageFile of imageFiles) {
  const name = imageFile.replace(/\.(?:jpe?g|png|webp)$/i, "").trim();
  const photo = `/Images/Membres/${encodeURIComponent(imageFile)}`;
  const existingEntry = Object.entries(overrides).find(([, member]) => member.name === name);

  if (existingEntry) {
    const [slot, member] = existingEntry;
    if (member.photo !== photo) {
      member.photo = photo;
      changes.push(`${name}: photo mise à jour`);
    }
    continue;
  }

  const availableSlot = team.find((member) => !usedSlots.has(member.name));
  if (!availableSlot) {
    console.error(`Aucune fiche provisoire libre pour ${imageFile}. Ajoute une fiche à public/data/team.json, puis relance la synchronisation.`);
    process.exitCode = 1;
    continue;
  }

  overrides[availableSlot.name] = {
    name,
    photo,
    bio: "Présentation à ajouter après confirmation de son parcours et de ses sujets traités.",
    photoPosition: "portrait-center",
  };
  usedSlots.add(availableSlot.name);
  changes.push(`${name}: ajouté à ${availableSlot.name}`);
}

for (const [slot, member] of Object.entries(overrides)) {
  if (!member.photo) continue;
  const fileName = decodeURIComponent(member.photo.split("/").at(-1));
  if (!imageFiles.includes(fileName)) {
    console.warn(`Photo référencée mais absente du dossier : ${member.name} (${fileName}).`);
  }
  if (!team.some((candidate) => candidate.name === slot)) {
    console.warn(`Fiche provisoire inconnue dans l’override : ${slot}.`);
  }
}

const serialized = `${JSON.stringify(overrides, null, 2)}\n`;
const current = await readFile(overridesPath, "utf8");
if (serialized !== current) await writeFile(overridesPath, serialized, "utf8");
if (changes.length) console.log(changes.map((change) => `- ${change}`).join("\n"));
else console.log("Les portraits du dossier Images/Membres sont déjà synchronisés.");

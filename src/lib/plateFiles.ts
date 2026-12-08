import fs from "node:fs";
import path from "node:path";

function publicFileExists(folder: string, id: string): boolean {
  return fs.existsSync(path.join(process.cwd(), "public", folder, `${id}.jpg`));
}

export function hasPlate(id: string): boolean {
  return publicFileExists("plates", id);
}

export function hasScene(id: string): boolean {
  return publicFileExists("scenes", id);
}

export function hasSkeleton(id: string): boolean {
  return publicFileExists("skeletons", id);
}

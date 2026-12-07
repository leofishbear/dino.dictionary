import fs from "node:fs";
import path from "node:path";

/** Public URL for a species plate. Drop `{id}.jpg` in `public/plates` to fill it. */
export function plateSrc(id: string): string {
  return `/plates/${id}.jpg`;
}

export function hasPlate(id: string): boolean {
  return fs.existsSync(path.join(process.cwd(), "public", "plates", `${id}.jpg`));
}

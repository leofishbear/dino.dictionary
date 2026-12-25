import fs from "node:fs";
import path from "node:path";
import { filterSpecies } from "../src/lib/search.ts";

const root = process.cwd();
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/entries.json"), "utf8"));

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (catalog.version !== "v6.0.0") fail(`version ${catalog.version}`);
if (catalog.entries.length !== 573) fail(`expected 573 species, got ${catalog.entries.length}`);
if (!catalog.page.useDistributionNotHabitat) fail("distribution flag missing");
if (JSON.stringify(catalog.page.infoBar) !== JSON.stringify(["nameSci", "era", "size", "diet", "distribution"])) {
  fail(`infoBar ${catalog.page.infoBar.join(",")}`);
}
if (JSON.stringify(catalog.search.match) !== JSON.stringify(["nameZh", "nameSci", "aliases"])) {
  fail(`match ${catalog.search.match.join(",")}`);
}

const ids = catalog.entries.map((item) => item.id);
if (new Set(ids).size !== ids.length) fail("duplicate id");

if (ids.length !== 573) fail(`expected 573 species, got ${ids.length}`);

const byId = Object.fromEntries(catalog.entries.map((item) => [item.id, item]));

function expectAlias(id, alias) {
  if (!byId[id].aliases.includes(alias)) fail(`${id} missing alias ${alias}`);
}

expectAlias("herrerasaurus-ischigualastensis", "赫雷拉龙");
expectAlias("liliensternus-liliensterni", "利林龙");
expectAlias("allosaurus-fragilis", "异龙");
expectAlias("brachiosaurus-altithorax", "臂龙");
expectAlias("diplodocus-carnegii", "双梁龙");
expectAlias("archaeopteryx-lithographica", "Urvogel");
expectAlias("tyrannosaurus-rex", "霸王龙");
expectAlias("tyrannosaurus-rex", "T. rex");
expectAlias("velociraptor-mongoliensis", "迅猛龙");
expectAlias("parasaurolophus-walkeri", "副龙栉龙");
expectAlias("carnotaurus-sastrei", "肉牛龙");
expectAlias("liaoceratops-yanzigouensis", "辽角龙");
expectAlias("psittacosaurus-mongoliensis", "鹦鹉龙");

if (byId["tyrannosaurus-rex"].nameZh !== "暴龙") fail("T. rex Chinese name");
if (byId["velociraptor-mongoliensis"].nameZh !== "伶盗龙") fail("Velociraptor Chinese name");
if (byId["eoraptor-lunensis"].diet !== "有争议") fail("Eoraptor diet was flattened");
if (!byId["eoraptor-lunensis"].dietNote.includes("不写成定论")) fail("Eoraptor diet note missing");
if (byId["coelophysis-bauri"].distribution !== "美国") fail("Coelophysis info-bar distribution");
if (!byId["coelophysis-bauri"].intro.includes("南非") || !byId["coelophysis-bauri"].intro.includes("津巴布韦")) {
  fail("Coelophysis intro lost the southern Africa note");
}
if (!byId["triceratops-horridus"].intro.includes("目前一般认为有两种")) fail("Triceratops species wording");
if (byId["triceratops-horridus"].intro.includes("现生种")) fail("Triceratops still says 现生种");
if (!byId["triceratops-horridus"].intro.includes("T. horridus 和 T. prorsus")) fail("Triceratops species names");
if (byId["therizinosaurus-cheloniformis"].diet !== "植食") fail("Therizinosaurus diet");
if (!byId["therizinosaurus-cheloniformis"].dietNote) fail("Therizinosaurus diet note missing");
if (!byId["tyrannosaurus-rex"].sizeText.includes("12")) fail("rex sizeText missing");
if (!byId["eoraptor-lunensis"].intro.startsWith("始盗龙")) fail("eoraptor intro overwritten");
if (!byId["tyrannosaurus-rex"].sources[0].url.includes("nhm.ac.uk")) fail("rex source url");

for (const [id, snippet] of [
  ["jinzhousaurus-yangi", "7 米"],
  ["liaoceratops-yanzigouensis", "0.5–1 米"],
  ["tanius-sinensis", "7 米"],
]) {
  if (!byId[id].sizeText.includes(snippet)) {
    fail(`${id} sizeText missing ${snippet}, got ${JSON.stringify(byId[id].sizeText)}`);
  }
}

for (const item of catalog.entries) {
  if (typeof item.intro !== "string" || !item.intro.trim()) fail(`empty intro ${item.id}`);
  if (!Array.isArray(item.sources) || item.sources.length === 0) fail(`sources ${item.id}`);
  if (item.nameZh === "霸王龙" || item.nameZh === "迅猛龙") fail(`title drifted for ${item.id}`);
}

const plateDir = path.join(root, "public/plates");
const plateFiles = fs.readdirSync(plateDir).filter((name) => name.endsWith(".jpg")).sort();
const platedIds = plateFiles.map((name) => name.replace(/\.jpg$/, ""));
if (platedIds.length < 256) {
  fail(`expected at least 256 plated species, got ${platedIds.length}`);
}
for (const id of platedIds) {
  if (!ids.includes(id)) fail(`plate without entry ${id}`);
  const file = path.join(plateDir, `${id}.jpg`);
  const buf = fs.readFileSync(file);
  if (buf.length < 50000 || buf[0] !== 0xff || buf[1] !== 0xd8) fail(`bad plate ${id}`);
  for (const sub of ["scenes", "skeletons"]) {
    const f2 = path.join(root, "public", sub, `${id}.jpg`);
    if (!fs.existsSync(f2)) fail(`missing ${sub} ${id}`);
    const b2 = fs.readFileSync(f2);
    if (b2.length < 50000 || b2[0] !== 0xff || b2[1] !== 0xd8) fail(`bad ${sub} ${id}`);
  }
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(tsx?|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

for (const file of walk(path.join(root, "src"))) {
  const source = fs.readFileSync(file, "utf8");
  for (const banned of ["栖息地", "梦息地", "佶盗龙", "副龙棉龙", "检索认中文名"]) {
    if (source.includes(banned)) fail(`${path.relative(root, file)} contains ${banned}`);
  }
  if (path.basename(file) === "catalog.ts" && !source.includes("检索以中文名")) {
    fail("homeDeck lost 检索以中文名");
  }
}

const plateSource = fs.readFileSync(path.join(root, "src/lib/plates.ts"), "utf8");
if (!plateSource.includes("`/plates/${id}.jpg`")) fail("plate path is not keyed by id");

const matchKeys = catalog.search.match;
function hits(query) {
  return filterSpecies(
    catalog.entries,
    { query, era: "", diet: "", distribution: "" },
    matchKeys,
  ).map((item) => item.id);
}
function only(query, id) {
  const found = hits(query);
  if (found.length !== 1 || found[0] !== id) fail(`${query} -> ${found.join(",") || "none"}`);
}
for (const query of ["T-rex", "T.rex", "T rex", "t. rex", "T. rex", "t-rex"]) {
  only(query, "tyrannosaurus-rex");
}
only("霸王龙", "tyrannosaurus-rex");
only("暴龙", "tyrannosaurus-rex");
only("迅猛龙", "velociraptor-mongoliensis");
only("伶盗龙", "velociraptor-mongoliensis");
only("辽角龙", "liaoceratops-yanzigouensis");
only("辽宁角龙", "liaoceratops-yanzigouensis");
only("中华龙鸟", "sinosauropteryx-prima");
if (byId["tyrannosaurus-rex"].nameZh !== "暴龙") fail("title changed");
if (byId["velociraptor-mongoliensis"].nameZh !== "伶盗龙") fail("velociraptor title changed");

console.log(`entries ok: ${catalog.entries.length} species, ${platedIds.length} plates`);

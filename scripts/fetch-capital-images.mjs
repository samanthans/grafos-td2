import { execFile } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const api = "https://pt.wikipedia.org/w/api.php";
const outputDir = new URL("../public/images/capitals/", import.meta.url);
const tempDir = new URL("../tmp/capital-images/", import.meta.url);

const capitals = {
  Manaus: "Manaus",
  "Boa Vista": "Boa Vista (Roraima)",
  "Porto Velho": "Porto Velho",
  "Rio Branco": "Rio Branco",
  Cuiabá: "Cuiabá",
  "Campo Grande": "Campo Grande (Mato Grosso do Sul)",
  Goiânia: "Goiânia",
  Brasília: "Brasília",
  "São Luis": "São Luís (Maranhão)",
  Teresina: "Teresina",
  Belém: "Belém (Pará)",
  Macapá: "Macapá",
  Palmas: "Palmas",
  Fortaleza: "Fortaleza",
  Natal: "Natal (Rio Grande do Norte)",
  "João Pessoa": "João Pessoa",
  Recife: "Recife",
  Maceió: "Maceió",
  Aracajú: "Aracaju",
  Salvador: "Salvador",
  "Belo Horizonte": "Belo Horizonte",
  "São Paulo": "São Paulo",
  "Rio de Janeiro": "Rio de Janeiro",
  Vitória: "Vitória (Espírito Santo)",
  Curitiba: "Curitiba",
  Florianópolis: "Florianópolis",
  "Porto Alegre": "Porto Alegre",
};

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

async function fetchJson(params) {
  const url = new URL(api);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: { "User-Agent": "CaminhoMaisBarato/1.0 educational project" },
  });
  if (!response.ok) throw new Error(`Wikipedia API failed: ${response.status}`);
  return response.json();
}

async function downloadImage(url, capital) {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const response = await fetch(url, {
      headers: { "User-Agent": "CaminhoMaisBarato/1.0 educational project" },
    });

    if (response.ok) {
      return Buffer.from(await response.arrayBuffer());
    }

    if (response.status !== 429 || attempt === 4) {
      throw new Error(
        `Image download failed for ${capital}: ${response.status} ${url}`,
      );
    }

    await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
  }

  throw new Error(`Image download failed for ${capital}`);
}

await mkdir(outputDir, { recursive: true });
await rm(tempDir, { recursive: true, force: true });
await mkdir(tempDir, { recursive: true });

const pageData = await fetchJson({
  action: "query",
  format: "json",
  formatversion: "2",
  redirects: "1",
  prop: "pageimages|info",
  inprop: "url",
  piprop: "thumbnail|name",
  pithumbsize: "1100",
  titles: Object.values(capitals).join("|"),
});

const pagesByTitle = new Map(pageData.query.pages.map((page) => [page.title, page]));
const attribution = {};

for (const [capital, articleTitle] of Object.entries(capitals)) {
  const page = pagesByTitle.get(articleTitle);
  if (!page?.thumbnail?.source) {
    throw new Error(`No image returned for ${capital} (${articleTitle})`);
  }

  const sourceUrl = page.thumbnail.source;
  const sourceExtension = new URL(sourceUrl).pathname.split(".").pop() || "jpg";
  const sourcePath = new URL(`${slugify(capital)}.${sourceExtension}`, tempDir);
  const outputPath = new URL(`${slugify(capital)}.webp`, outputDir);

  await writeFile(sourcePath, await downloadImage(sourceUrl, capital));

  await execFileAsync("/opt/homebrew/bin/magick", [
    sourcePath.pathname,
    "-auto-orient",
    "-resize",
    "960x640^",
    "-gravity",
    "center",
    "-extent",
    "960x640",
    "-strip",
    "-quality",
    "72",
    outputPath.pathname,
  ]);

  attribution[capital] = {
    article: page.fullurl,
    sourceImage: sourceUrl,
    fileTitle: page.pageimage,
  };

  await new Promise((resolve) => setTimeout(resolve, 350));
}

await writeFile(
  new URL("attribution.json", outputDir),
  `${JSON.stringify(attribution, null, 2)}\n`,
);

await rm(tempDir, { recursive: true, force: true });
console.log(`Created ${Object.keys(capitals).length} optimized capital images.`);

import { readFile, writeFile } from "node:fs/promises";

const file = new URL(
  "../public/images/capitals/attribution.json",
  import.meta.url,
);
const attribution = JSON.parse(await readFile(file, "utf8"));
const titles = Object.values(attribution).map(
  ({ fileTitle }) => `File:${fileTitle}`,
);

const url = new URL("https://commons.wikimedia.org/w/api.php");
url.searchParams.set("action", "query");
url.searchParams.set("format", "json");
url.searchParams.set("formatversion", "2");
url.searchParams.set("prop", "imageinfo");
url.searchParams.set(
  "iiprop",
  "canonicaltitle|url|extmetadata",
);
url.searchParams.set("titles", titles.join("|"));

const response = await fetch(url, {
  headers: { "User-Agent": "CaminhoMaisBarato/1.0 educational project" },
});
if (!response.ok) throw new Error(`Commons API failed: ${response.status}`);

const data = await response.json();
const metadataByFile = new Map(
  data.query.pages.map((page) => [
    page.title.replace(/^File:/, "").replace(/ /g, "_"),
    page.imageinfo?.[0],
  ]),
);

for (const entry of Object.values(attribution)) {
  const metadata = metadataByFile.get(entry.fileTitle.replace(/ /g, "_"));
  if (!metadata) continue;

  entry.commonsPage = metadata.descriptionurl;
  entry.artist = metadata.extmetadata?.Artist?.value;
  entry.license = metadata.extmetadata?.LicenseShortName?.value;
  entry.licenseUrl = metadata.extmetadata?.LicenseUrl?.value;
}

await writeFile(file, `${JSON.stringify(attribution, null, 2)}\n`);
console.log("Updated capital image attribution metadata.");

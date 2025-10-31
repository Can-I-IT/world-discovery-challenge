import fs from "fs";

const API =
  "https://restcountries.com/v3.1/all?fields=name,cca2,flags";

async function main() {
  try {
    const res = await fetch(API);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const data = await res.json();

    if (!Array.isArray(data)) {
      console.error("Unexpected API response:", data);
      throw new Error("API did not return an array");
    }

    const countries = data
      .filter((c) => c.cca2 && c.flags?.png && c.name?.common)
      .map((c) => ({
        name: c.name.common,
        code: c.cca2.toUpperCase(),
        flag: c.flags.png.replace("64", "320"), // higher-res flag
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    fs.writeFileSync(
      "./src/data/countries.json",
      JSON.stringify(countries, null, 2)
    );

    console.log(`✅ Generated ${countries.length} countries.`);
  } catch (err) {
    console.error("❌ Failed generating countries.json:", err);
  }
}

main();

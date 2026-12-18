// Netlify käivitab selle iga muudatuse peale: node build.js  →  valmis leht kausta dist/
const fs = require("fs");
const SITE = "https://andarendile.ee"; // <-- vajadusel muuda
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const raw = JSON.parse(fs.readFileSync("tooted.json", "utf8")).tooted;
const cats = [...new Set(raw.map(d => d.kategooria))];
const D = cats.flatMap(c => raw.filter(d => d.kategooria === c));

const FAQ = [
  ["Kui palju maksab tööriista rent?", "Rendihind on ööpäeva kohta ja algab 5 eurost. Iga seadme hind on kaardil. Hindadele käibemaksu ei lisandu. Pikema rendi kohta küsi pakkumist."],
  ["Kui pikk on üks rendiperiood?", "Ööpäev tähendab kella 09.00-st 09.00-ni. Täpsed tingimused on lehe all renditingimustes."],
  ["Kas te toote seadme kohale?", "Jah. Transport Muhu saare piires maksab 20 €, väljaspool saart 1,2 € kilomeetri kohta."],
  ["Kus asub Anda Rendile rendipunkt?", "Anda Rendile asub Muhu saarel Külasemal."],
  ["Millal olete avatud?", "Oleme avatud esmaspäevast reedeni kella 9.00–17.00."],
  ["Kuidas rendi broneerida?", "Helista +372 5699 9594 või kirjuta andarendile@gmail.com. Kinnitame seadme saadavuse ja leppime kokku kättesaamise aja."],
  ["Kas rendi eest tuleb maksta tagatisraha?", "Rendileandjal on õigus tagatisraha nõuda. Täpsemad tingimused leiad renditingimustest."]
];

const card = d => {
  const ph = d.foto ? `<img loading="lazy" alt="${esc(d.nimi)} rent" src="${esc(d.foto)}">` : '<span class="serif" style="font-size:44px;opacity:.5">A</span>';
  const pr = d.hind == null || d.hind === "" ? "<small>Hind küsimisel</small>" : `${esc(d.hind)} €<small> / ööpäev</small>`;
  return `<article class="item"><div class="ph">${ph}</div><div><div class="c">${esc(d.kategooria)}</div><h3>${esc(d.nimi)}</h3><div class="d">${esc(d.kirjeldus || "")}</div></div><div class="buy"><div class="price">${pr}</div><a class="ask" href="mailto:andarendile@gmail.com?subject=${encodeURIComponent("Rendipäring: " + d.nimi)}">Päring</a></div></article>`;
};

const business = {
  "@context": "https://schema.org", "@type": "LocalBusiness", "@id": SITE + "/#business",
  name: "Anda Rendile", legalName: "Rania OÜ", url: SITE + "/",
  description: "Ehitus-, remondi- ja aiatööriistade, mõõteseadmete ning üritusvarustuse rent Muhu saarel.",
  telephone: "+372 5699 9594", email: "andarendile@gmail.com", image: SITE + "/og.jpg", priceRange: "5–100 €",
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" }],
  address: { "@type": "PostalAddress", addressLocality: "Külasema", addressRegion: "Saare maakond", addressCountry: "EE" },
  areaServed: [{ "@type": "AdministrativeArea", name: "Muhu vald" }, { "@type": "Country", name: "Eesti" }]
};
const list = {
  "@context": "https://schema.org", "@type": "ItemList", name: "Rendiks olevad seadmed",
  itemListElement: D.map((d, i) => {
    const p = { "@type": "Product", name: d.nimi, category: d.kategooria };
    if (d.kirjeldus) p.description = d.kirjeldus;
    if (d.foto) p.image = SITE + d.foto;
    if (d.hind != null && d.hind !== "") p.offers = { "@type": "Offer", price: String(d.hind), priceCurrency: "EUR", availability: "https://schema.org/InStock", seller: { "@id": SITE + "/#business" }, priceSpecification: { "@type": "UnitPriceSpecification", price: d.hind, priceCurrency: "EUR", unitCode: "DAY", unitText: "ööpäev" } };
    return { "@type": "ListItem", position: i + 1, item: p };
  })
};
const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
const ld = [business, list, faq].map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n");

let html = fs.readFileSync("index.html", "utf8")
  .replace("<!--JSONLD-->", ld)
  .replace("<!--PRODUCTS-->", D.map(card).join(""))
  .replace("<!--FAQ-->", FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(""));

const today = new Date().toISOString().slice(0, 10);
const llms = `# Anda Rendile

> Tööriistade, mõõteseadmete ja üritusvarustuse rent Muhu saarel (Külasema), Eestis. Rent ööpäevaks alates 5 €.

- Veebileht: ${SITE}/
- Telefon: +372 5699 9594
- E-post: andarendile@gmail.com
- Ettevõte: Rania OÜ
- Lahtiolekuajad: E–R 9.00–17.00
- Rendiperiood: ööpäev, kell 09.00–09.00
- Transport: Muhu piires 20 €, väljaspool saart 1,2 € km kohta
- Hinnad: käibemaksu ei lisandu
- Renditingimused: ${SITE}/#renditingimused

## Rendiks olevad seadmed (hind ööpäeva kohta)

${cats.map(c => `### ${c}\n` + D.filter(d => d.kategooria === c).map(d => `- ${d.nimi}${d.kirjeldus ? " – " + d.kirjeldus : ""}${d.hind != null && d.hind !== "" ? ": " + d.hind + " €" : ""}`).join("\n")).join("\n\n")}
`;

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/index.html", html);
fs.writeFileSync("dist/llms.txt", llms);
fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url></urlset>\n`);
fs.writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);
for (const f of ["tooted.json", "favicon.svg", "og.jpg"]) if (fs.existsSync(f)) fs.copyFileSync(f, "dist/" + f);
for (const d of ["pildid", "admin"]) if (fs.existsSync(d)) fs.cpSync(d, "dist/" + d, { recursive: true });
console.log("Valmis: " + D.length + " seadet → dist/");

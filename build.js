// Käivitub GitHub Actionsis iga muudatuse peale: node build.js  →  valmis sait kaustas dist/
const fs = require("fs");
const SITE = "https://andarendile.ee"; // <-- vajadusel muuda
const PHONE = "+372 5699 9594", PHONE_LINK = "+37256999594", EMAIL = "andarendile@gmail.com", HOURS = "E–R 9.00–17.00";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = s => s.toLowerCase().replace(/[õö]/g, "o").replace(/ä/g, "a").replace(/ü/g, "u").replace(/š/g, "s").replace(/ž/g, "z").replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const jsonld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const hasTerms = fs.existsSync("tingimused.json");

const raw = JSON.parse(fs.readFileSync("tooted.json", "utf8")).tooted;
const cats = [...new Set(raw.map(d => d.kategooria))];
const D = cats.flatMap(c => raw.filter(d => d.kategooria === c));
const terms = hasTerms ? JSON.parse(fs.readFileSync("tingimused.json", "utf8")) : [];
const tpl = fs.readFileSync("index.html", "utf8");
const css = tpl.match(/<style>[\s\S]*?<\/style>/)[0];
const fontsLink = tpl.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/)[0];

const prices = D.map(d => Number(d.hind)).filter(n => n > 0);
const minPrice = prices.length ? Math.min(...prices) : 5;
const H1 = {
  "Saed & lõikamine": "Saagide ja lõikeseadmete rent", "Naelapüssid & kinnitus": "Naelapüsside ja kinnitustööriistade rent",
  "Puurid, lihvijad & freesid": "Puuride, lihvijate ja freeside rent", "Akud & valgustus": "Akude ja valgustite rent",
  "Plaat & torutööd": "Plaadi- ja torutööde seadmete rent", "Laserid & mõõtmine": "Laserite ja mõõteseadmete rent",
  "Redelid, lauad & tõstmine": "Redelite, laudade ja tõsteseadmete rent", "Segamine & puhastus": "Segamis- ja puhastusseadmete rent",
  "Küte & kuumus": "Küte- ja kuumutusseadmete rent", "Kompressorid": "Kompressorite rent",
  "Diagnostika": "Diagnostikaseadmete rent", "Üritus & vaba aeg": "Üritus- ja vabaajavarustuse rent"
};
const h1Of = c => H1[c] || c + " rent";
const list3 = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " ja " + a[a.length - 1];

const FAQ = [
  ["Kui palju maksab tööriista rent?", `Rendihind on ööpäeva kohta ja algab ${minPrice} eurost. Iga seadme hind on kaardil. Hindadele käibemaksu ei lisandu. Pikema rendi kohta küsi pakkumist.`],
  ["Kui pikk on üks rendiperiood?", "Ööpäev tähendab kella 09.00-st 09.00-ni. Füüsilisest isikust rentnikul on rendiperioodi maksimaalne pikkus 30 päeva, kui pole kokku lepitud teisiti. Täpsed tingimused on renditingimustes."],
  ["Kas te toote seadme kohale?", "Jah. Transport Muhu saare piires maksab 20 €, väljaspool saart 1,2 € kilomeetri kohta."],
  ["Kus asub Anda Rendile rendipunkt?", "Anda Rendile asub Muhu saarel Külasemal."],
  ["Millal olete avatud?", `Oleme avatud esmaspäevast reedeni kella 9.00–17.00.`],
  ["Kuidas rendi broneerida?", `Helista ${PHONE} või kirjuta ${EMAIL}. Kinnitame seadme saadavuse ja leppime kokku kättesaamise aja.`],
  ["Mida te rendite?", `Rendime ehitus-, remondi- ja aiatööriistu, mõõteseadmeid ning üritusvarustust. Kategooriad: ${cats.join(", ")}.`],
  ["Kas rendi eest tuleb maksta tagatisraha?", "Rendileandjal on õigus tagatisraha nõuda. Täpsemad tingimused leiad renditingimustest."],
  ["Kes vastutab seadme eest rendiperioodil?", "Rendiperioodi jooksul vastutab seadme kaotsimineku, hävimise ja kahjustumise eest rentnik, välja arvatud normaalne kulumine. Täpsemad tingimused küsi enne rentimist."]
];

const card = d => {
  const ph = d.foto ? `<img loading="lazy" alt="${esc(d.nimi)} rent" src="${esc(d.foto)}">` : '<span class="serif" style="font-size:44px;opacity:.5">A</span>';
  const pr = d.hind == null || d.hind === "" ? "<small>Hind küsimisel</small>" : `${esc(d.hind)} €<small> / ööpäev</small>`;
  return `<article class="item"><div class="ph">${ph}</div><div><div class="c">${esc(d.kategooria)}</div><h3>${esc(d.nimi)}</h3><div class="d">${esc(d.kirjeldus || "")}</div></div><div class="buy"><div class="price">${pr}</div><a class="ask" href="mailto:${EMAIL}?subject=${encodeURIComponent("Rendipäring: " + d.nimi)}">Päring</a></div></article>`;
};
const product = (d, i) => {
  const p = { "@type": "Product", name: d.nimi, category: d.kategooria };
  if (d.kirjeldus) p.description = d.kirjeldus;
  if (d.foto) p.image = new URL(d.foto, SITE).href;
  if (d.hind != null && d.hind !== "") p.offers = { "@type": "Offer", price: String(d.hind), priceCurrency: "EUR", businessFunction: "http://purl.org/goodrelations/v1#LeaseOut", seller: { "@id": SITE + "/#business" }, priceSpecification: { "@type": "UnitPriceSpecification", price: d.hind, priceCurrency: "EUR", unitCode: "DAY", unitText: "ööpäev" } };
  return { "@type": "ListItem", position: i + 1, item: p };
};
const crumbs = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) });
const catLinks = (skip) => cats.filter(c => c !== skip).map(c => `<a href="/rent/${slug(c)}/">${esc(c)}</a>`).join("");

const business = {
  "@context": "https://schema.org", "@type": "LocalBusiness", "@id": SITE + "/#business",
  name: "Anda Rendile", legalName: "Rania OÜ", url: SITE + "/", inLanguage: "et", knowsLanguage: "et",
  description: "Ehitus-, remondi- ja aiatööriistade, mõõteseadmete ning üritusvarustuse rent Muhu saarel.",
  telephone: PHONE, email: EMAIL, image: SITE + "/og.jpg", logo: SITE + "/favicon.svg", priceRange: `Alates ${minPrice} € ööpäev`,
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" }],
  address: { "@type": "PostalAddress", addressLocality: "Külasema", addressRegion: "Saare maakond", addressCountry: "EE" },
  areaServed: [{ "@type": "AdministrativeArea", name: "Muhu vald" }, { "@type": "Country", name: "Eesti" }],
  contactPoint: { "@type": "ContactPoint", telephone: PHONE, email: EMAIL, contactType: "customer service", availableLanguage: "et" },
  makesOffer: cats.map(c => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: h1Of(c), url: `${SITE}/rent/${slug(c)}/`, provider: { "@id": SITE + "/#business" } } }))
};
const website = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: "Anda Rendile", inLanguage: "et", publisher: { "@id": SITE + "/#business" } };
const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
const itemList = (name, arr) => ({ "@context": "https://schema.org", "@type": "ItemList", name, itemListElement: arr.map(product) });

const about = `Anda Rendile (Rania OÜ) on Muhu saarel Külasemal tegutsev tööriistade rendifirma. Rendime välja ehitus-, remondi- ja aiatööriistu, mõõteseadmeid ning üritusvarustust Muhus ja vajadusel ka mujal Eestis. Valikus on ${D.length} seadet, rent ööpäevaks alates ${minPrice} €, hindadele käibemaksu ei lisandu. Oleme avatud ${HOURS}, telefon ${PHONE}.`;


// ---- fotode suurendamine (lightbox)
const LB = `<style>.ph img{cursor:zoom-in}.lb{position:fixed;inset:0;background:rgba(30,26,20,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:100;padding:24px}.lb img{max-width:min(96vw,1100px);max-height:78vh;object-fit:contain;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.4)}.lb button{position:absolute;background:rgba(255,253,249,.12);color:#fff;border:1px solid rgba(255,253,249,.4);width:46px;height:46px;font-size:24px;cursor:pointer}.lb button:hover{background:rgba(176,141,87,.7)}.lbx{top:max(16px,env(safe-area-inset-top));right:16px}.lbp{left:12px;top:50%}.lbn{right:12px;top:50%}.lbc{color:#f1eadf;margin-top:14px;font-family:"Cormorant Garamond",Georgia,serif;font-size:22px;text-align:center}</style>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Foto suurelt" hidden><button class="lbx" aria-label="Sulge">✕</button><button class="lbp" aria-label="Eelmine">‹</button><img alt=""><button class="lbn" aria-label="Järgmine">›</button><div class="lbc"></div></div>
<script>(function(){const lb=document.getElementById("lb");if(!lb)return;const im=lb.querySelector("img"),cap=lb.querySelector(".lbc");let list=[],i=0,last=null;
function show(){const a=list[i],t=a.closest(".item")&&a.closest(".item").querySelector("h3");im.src=a.currentSrc||a.src;im.alt=a.alt;cap.textContent=t?t.textContent:a.alt}
function open(a){list=[...document.querySelectorAll(".ph img")];i=list.indexOf(a);last=document.activeElement;show();lb.hidden=false;document.body.style.overflow="hidden";lb.querySelector(".lbx").focus()}
function close(){lb.hidden=true;document.body.style.overflow="";im.removeAttribute("src");if(last&&last.focus)last.focus()}
function step(d){if(!list.length)return;i=(i+d+list.length)%list.length;show()}
document.addEventListener("click",e=>{const a=e.target.closest(".ph img");if(a){e.preventDefault();open(a);return}if(lb.hidden)return;if(e.target===lb||e.target.closest(".lbx"))close();else if(e.target.closest(".lbp"))step(-1);else if(e.target.closest(".lbn"))step(1)});
document.addEventListener("keydown",e=>{if(lb.hidden)return;if(e.key==="Escape")close();else if(e.key==="ArrowLeft")step(-1);else if(e.key==="ArrowRight")step(1)});
let sx=0;lb.addEventListener("touchstart",e=>{sx=e.touches[0].clientX},{passive:true});lb.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)step(dx<0?1:-1)});
})();</script>`;

// ---- avaleht
let home = tpl
  .replace("<!--JSONLD-->", [business, website, itemList("Rendiks olevad seadmed", D), faqLd].map(jsonld).join("\n"))
  .replaceAll("<!--MINPRICE-->", String(minPrice))
  .replace("<!--COUNT-->", String(D.length))
  .replace("<!--ABOUT-->", esc(about))
  .replace("<!--LIGHTBOX-->", LB)
  .replace("<!--PRODUCTS-->", D.map(card).join(""))
  .replace("<!--CATLINKS-->", catLinks(null))
  .replace("<!--FAQ-->", FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(""));

// ---- alamlehtede raam
const hdr = `<div class="wrap"><header><a class="logo serif" href="/">Anda<span>Rendile</span></a><nav><a href="/#rent">Rent</a><a href="/renditingimused/">Tingimused</a><a href="/#kontakt">Kontakt</a></nav></header></div>`;
const ftr = `<footer>© ${new Date().getFullYear()} Anda Rendile · <a href="/renditingimused/">Renditingimused</a> · <a href="/">Avaleht</a></footer>`;
const contact = `<section class="contact" style="margin-top:80px"><div class="eyebrow">Broneeri ja küsi</div><h2>Võta ühendust</h2><a class="tel" href="tel:${PHONE_LINK}">${PHONE}</a><a class="btn" href="tel:${PHONE_LINK}">Helista</a> <a class="btn" href="mailto:${EMAIL}">Kirjuta</a><p style="color:var(--mute);margin-top:26px">Avatud ${HOURS} · Külasema, Muhu</p></section>`;
function shell({ title, desc, path, body, ld = [], noindex = false }) {
  return `<!DOCTYPE html>
<html lang="et"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}"><meta name="robots" content="${noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}"><meta name="theme-color" content="#faf7f2">
<meta property="og:type" content="website"><meta property="og:locale" content="et_EE"><meta property="og:site_name" content="Anda Rendile"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${ld.map(jsonld).join("\n")}
${css}
${fontsLink}</head><body>${hdr}<main>${body}</main>${ftr}${LB}</body></html>`;
}
const pages = {};
const crumbHtml = (...parts) => `<nav class="crumbs" aria-label="Asukoht"><a href="/">Avaleht</a> › ${parts.join(" › ")}</nav>`;

for (const c of cats) {
  const items = D.filter(d => d.kategooria === c);
  const names = items.map(d => d.nimi);
  const pr = items.map(d => Number(d.hind)).filter(n => n > 0), mp = pr.length ? Math.min(...pr) : null;
  const priceSummary = mp === null ? "Hind küsimisel" : `Rent ööpäevaks alates ${mp} €`;
  const intro = `${h1Of(c)} Muhu saarel. Valikus on ${items.length} ${items.length === 1 ? "seade" : "seadet"}, näiteks ${list3(names.slice(0, 3))}. ${priceSummary}. Transport Muhu piires 20 €.`;
  const path = `/rent/${slug(c)}/`;
  pages[path] = shell({
    title: `${h1Of(c)} Muhus | Anda Rendile`,
    desc: `${h1Of(c)} Muhus: ${list3(names.slice(0, 3))}. ${priceSummary}. Külasema, Muhu.`,
    path,
    ld: [crumbs([["Avaleht", "/"], ["Rent", "/#rent"], [c, path]]), itemList(h1Of(c), items)],
    body: `<div class="wrap">${crumbHtml(`<a href="/#rent">Rent</a>`, esc(c))}<div class="sec-t" style="margin-top:40px"><div class="eyebrow">Muhu saar · rent</div><h1 class="serif" style="font-size:clamp(34px,5vw,56px);margin:8px 0 0;font-weight:400">${esc(h1Of(c))} Muhus</h1><p style="max-width:680px;margin:14px auto 0;color:var(--mute)">${esc(intro)}</p></div><div class="grid">${items.map(card).join("")}</div><div class="sec-t" style="margin-top:80px"><h2>Teised kategooriad</h2></div><div class="catlinks">${catLinks(c)}</div></div>${contact}`
  });
}
const docHtml = !hasTerms ? `<p>Kehtivate renditingimuste saamiseks helista <a href="tel:${PHONE_LINK}">${PHONE}</a> või kirjuta <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>` : terms.map(([t, txt]) => "<h3>" + esc(t) + "</h3>" + txt.split("\n").map(l => {
  const m = l.match(/^(\d+(?:\.\d+)*\.?)\s+([\s\S]*)$/);
  const d = m ? m[1].replace(/\.$/, "").split(".").length - 2 : 0;
  return `<p style="margin-left:${Math.max(d, 0) * 22}px"><b>${m ? m[1] : ""}</b>${esc(m ? m[2] : l)}</p>`;
}).join("")).join("");
pages["/renditingimused/"] = shell({
  title: "Renditingimused – seadmete rendi üldtingimused | Anda Rendile",
  desc: "Anda Rendile seadmete rendi üldtingimused: rendiperiood, renditasu, tagatisraha, tagastamine, vastutus ja lepingu lõpetamine.",
  path: "/renditingimused/",
  noindex: !hasTerms,
  ld: [crumbs([["Avaleht", "/"], ["Renditingimused", "/renditingimused/"]]), { "@context": "https://schema.org", "@type": "WebPage", name: "Seadmete rendi üldtingimused", url: SITE + "/renditingimused/", inLanguage: "et", isPartOf: { "@id": SITE + "/#website" }, about: { "@id": SITE + "/#business" } }],
  body: `<div class="wrap">${crumbHtml("Renditingimused")}<div class="sec-t" style="margin-top:40px"><div class="eyebrow">Rania OÜ</div><h1 class="serif" style="font-size:clamp(34px,5vw,52px);margin:8px 0 0;font-weight:400">Seadmete rendi üldtingimused</h1></div><div class="doc">${docHtml}</div></div>`
});
pages["/404.html"] = shell({ title: "Lehte ei leitud | Anda Rendile", desc: "Lehte ei leitud.", path: "/404.html", noindex: true,
  body: `<div class="wrap"><div class="sec-t" style="margin:90px 0"><h1 class="serif" style="font-size:48px;font-weight:400">Lehte ei leitud</h1><p style="color:var(--mute)">Vaata seadmeid <a href="/#rent" style="border-bottom:1px solid var(--gold)">avalehel</a> või helista ${PHONE}.</p></div></div>` });

// ---- faili väljund
fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist", { recursive: true });
const put = (p, t) => { const f = "dist" + p; fs.mkdirSync(f.replace(/\/[^/]*$/, ""), { recursive: true }); fs.writeFileSync(f, t); };
put("/index.html", home);
for (const [p, t] of Object.entries(pages)) put(p.endsWith("/") ? p + "index.html" : p, t);

const plain = s => s.replace(/\s+/g, " ").trim();
put("/llms.txt", `# Anda Rendile

> Tööriistade, mõõteseadmete ja üritusvarustuse rent Muhu saarel (Külasema), Eestis. Rent ööpäevaks alates ${minPrice} €, käibemaksu ei lisandu.

${about}

- Veebileht: ${SITE}/
- Telefon: ${PHONE}
- E-post: ${EMAIL}
- Ettevõte: Rania OÜ
- Lahtiolekuajad: ${HOURS}
- Rendiperiood: ööpäev, kell 09.00–09.00
- Transport: Muhu piires 20 €, väljaspool saart 1,2 € km kohta

## Lehed
- [Avaleht ja kõik seadmed](${SITE}/)
${hasTerms ? `- [Renditingimused](${SITE}/renditingimused/)` : ""}
${cats.map(c => `- [${h1Of(c)}](${SITE}/rent/${slug(c)}/)`).join("\n")}
- [Täielik tekst AI-le](${SITE}/llms-full.txt)
`);
put("/llms-full.txt", `# Anda Rendile – täielik teave

${about}

## Korduma kippuvad küsimused
${FAQ.map(([q, a]) => `**${q}** ${a}`).join("\n\n")}

## Rendiks olevad seadmed (hind ööpäeva kohta, käibemaksuta hinnad ilma lisanduva käibemaksuta)
${cats.map(c => `### ${h1Of(c)} (${SITE}/rent/${slug(c)}/)\n` + D.filter(d => d.kategooria === c).map(d => `- ${d.nimi}${d.kirjeldus ? " – " + d.kirjeldus : ""}${d.hind != null && d.hind !== "" ? ": " + d.hind + " €" : ""}`).join("\n")).join("\n\n")}

## Seadmete rendi üldtingimused
${hasTerms ? terms.map(([t, txt]) => `### ${t}\n${txt}`).join("\n\n") : "Kehtivad renditingimused küsi enne rentimist."}
`);
const bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot", "Bingbot"];
put("/robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin/\n\n${bots.map(b => `User-agent: ${b}\nAllow: /\nDisallow: /admin/\n`).join("\n")}\nSitemap: ${SITE}/sitemap.xml\n`);
const urls = [["/", D], ...cats.map(c => [`/rent/${slug(c)}/`, D.filter(d => d.kategooria === c)])];
if (hasTerms) urls.push(["/renditingimused/", []]);
const sitemapImages = items => [...new Set(items.map(d => d.foto).filter(Boolean))]
  .map(photo => `<image:image><image:loc>${esc(new URL(photo, SITE).href)}</image:loc></image:image>`).join("");
put("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map(([path, items]) => `<url><loc>${SITE}${path}</loc>${sitemapImages(items)}</url>`).join("\n")}\n</urlset>\n`);
for (const f of ["tooted.json", "favicon.svg", "og.jpg", "site.webmanifest", "apple-touch-icon.png"]) if (fs.existsSync(f)) fs.copyFileSync(f, "dist/" + f);
for (const d of ["pildid", "admin"]) if (fs.existsSync(d)) fs.cpSync(d, "dist/" + d, { recursive: true });
console.log(`Valmis: ${D.length} seadet, ${Object.keys(pages).length + 1} lehte → dist/`);

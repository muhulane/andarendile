# Anda Rendile – leht GitHub Pagesis (SEO-versioon)

## Kausta sisu
- `index.html` – lehe mall (kaardid, KKK ja otsingumasinate andmed lisab `build.js` automaatselt)
- `tooted.json` – kõik 67 seadet
- `build.js` – ehitab leht, sitemap.xml, robots.txt ja llms.txt
- `.github/workflows/pages.yml` – GitHub Actions: ehitab ja avaldab lehe iga salvestamise peale (koopia failis `PAGES-WORKFLOW.yml`)
- `admin/` – haldusleht `/admin` (Sveltia CMS, Decap CMS-iga ühilduv)
- `pildid/` – fotod (vt samm 1), `favicon.svg`, `og.jpg`

## 1. Fotod
Praegusel Clauden lehel: „✎ Muuda fotosid" → „⬇ Lae fotod alla (ZIP)". Paki lahti ja pane failid kausta `pildid/`.

## 2. GitHubi hoidla
1. Tee GitHubis **avalik** hoidla (nt `andarendile`). Tasuta GitHub Pages vajab avalikku hoidlat.
2. Ava `admin/config.yml` ja asenda `repo: KASUTAJANIMI/andarendile` oma kasutajanime ja hoidla nimega.
3. Lae kausta sisu GitHubi. **Pööra tähelepanu:** veebis lohistamine jätab sageli peidetud kausta `.github` välja. Siis tee fail käsitsi: „Add file → Create new file", nimeks `.github/workflows/pages.yml`, ja kleebi sisu failist `PAGES-WORKFLOW.yml`. (GitHub Desktop või `git push` võtab kõik kaasa.)

## 3. GitHub Pages sisse
1. Hoidla → Settings → Pages → **Source: GitHub Actions**.
2. Mine vahekaardile Actions ja veendu, et „Ehita ja avalda leht" töö on roheline. Leht on seejärel aadressil `https://KASUTAJANIMI.github.io/andarendile/`.
   Märkus: kuni oma domeen pole seadistatud, ei lae see aadress pilte ja kaarte õigesti, sest leht kasutab aadresse kujul `/pildid/…`. Domeeni sammu järel töötab kõik.

## 4. Domeen andarendile.ee
1. Osta domeen registripidajalt.
2. Hoidla → Settings → Pages → Custom domain → `andarendile.ee` → Save. Märgi „Enforce HTTPS", kui see võimalus ilmub.
3. Registripidaja DNS-is lisa GitHub Pagesi A-kirjed (apex-domeen) neljale aadressile 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 ja soovi korral `www` CNAME-kirje aadressile `KASUTAJANIMI.github.io`. Kontrolli värsket juhendit: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
4. Kui domeen on teine, muuda `SITE` rida failis `build.js` ning `canonical`, `og:url` ja `og:image` aadressid failis `index.html`.

## 5. Haldus: sisselogimine ilma serverita (token)
Haldusleht kasutab Sveltia CMS-i, kuhu saab GitHubi sisse logida **isikliku juurdepääsutokeniga** (Personal Access Token). See sobib hästi, kui haldad ise üksi.
1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Repository access: „Only select repositories" → vali oma hoidla. Permissions: **Contents: Read and write** (Metadata: Read tuleb ise). Täpsemad nõuded: https://github.com/sveltia/sveltia-cms
3. Kopeeri token ja salvesta see parooli­halduris. Seda näidatakse ainult korra.
4. Mine `andarendile.ee/admin` → „Sign in with token" → kleebi token.
Kui hiljem soovid sisselogimist ilma tokenita või mitmele inimesele, saab lisada Cloudflare Workeri (sveltia-cms-auth). Ütle, siis seadistan juhendi.

## 6. Igapäevane kasutus
`andarendile.ee/admin` → „Seadmed → Kõik seadmed" → lisa, muuda, lohista järjekorda → Publish. GitHub Actions ehitab lehe uuesti ja see uueneb umbes 1–2 minutiga. Fotod: vähenda enne üleslaadimist umbes 900 px laiuseks, 4:3 raam on parim.

## 7. Leitavus (pärast domeeni tööle hakkamist)
1. **Google Business Profile**: „Anda Rendile", kategooria „Tööriistade rent" (Equipment rental service), aadress Külasema, Muhu, telefon +372 5699 9594, koduleht https://andarendile.ee, lahtiolekuajad E–R 9.00–17.00. Nimi, aadress ja telefon peavad kõikjal täpselt samad olema.
2. **Google Search Console**: lisa domeen (kinnita DNS-kirjega) ja saada sisse `https://andarendile.ee/sitemap.xml`. Vajuta avalehel „Request indexing".
3. **Bing Webmaster Tools**: impordi sait Search Consolest.
4. Registreeri ettevõte Bing Places ja Apple Business Connectis ning kohalikes kataloogides, link andarendile.ee-le.
5. Palu rahulolevatel klientidel jätta Google'i arvustus.
6. Lisa vana Weebly lehele märge ja link uuele aadressile.
7. Kui Facebooki või Instagrami leht on olemas, lisa see `build.js` objekti `business` rea `sameAs: ["https://…"]` alla.

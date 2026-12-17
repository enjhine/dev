import fs from "node:fs";
import path from "node:path";
import { CFG, CATS, GROUPS, SERVICES, PORTFOLIO, POSTS } from "./data.mjs";

const SRC = "src", OUT = "dist";
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => CFG.siteUrl + p;
const today = new Date().toISOString().slice(0, 10);
const sitemap = [];
const dateID = (d) => new Date(d + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

/* ---------- icons ---------- */
const P = {
  web: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  design: '<path d="M12 3a9 9 0 100 18c1.7 0 2-1.2 1.3-2.2-.7-1 0-2.3 1.2-2.3H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  store: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 005.3 0 2.7 2.7 0 005.4 0A2.7 2.7 0 0020 9M10 20v-6h4v6"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/>',
  social: '<path d="M12 20s-8-4.7-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.3 12 20 12 20z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a6.5 6.5 0 013.5 6"/>',
  news: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  chart: '<path d="M4 20V4M4 20h16M8 15l4-4 3 3 5-6"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2M16 12v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  rocket: '<path d="M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5zM9 12l-3-1 2-3 3 .5M12 15l1 3 3-2-.5-3M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 11-3.5-3.5M14 3c.3 2.5 2 4.2 5 4.5"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5v5l4-2.5z"/>',
};
const ic = (k, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[k] || P.web}</svg>`;
const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 .9-2.3c.3-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.4.1.1.1.6-.1 1.1z"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5L5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const waLink = (msg) => `https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg)}`;
const affLink = () => (CFG.aff && CFG.aff[0]) || waLink("Halo Enjhine Digital Service, saya ingin konsultasi gratis.");
const svcUrl = (s) => `/layanan/${s.slug}/`;
const catName = (c) => CATS[c];

/* ---------- layout ---------- */
const ORG_LD = {
  "@context": "https://schema.org", "@type": "ProfessionalService", "@id": abs("/#org"),
  name: CFG.name, url: abs("/"), logo: abs("/assets/img/logo.png"), image: abs("/assets/img/og-image.png"),
  description: "Jasa pembuatan website, desain grafis, digital ads, SEO, dan social media management profesional.",
  email: CFG.email, telephone: "+" + CFG.wa, priceRange: "Rp",
  address: { "@type": "PostalAddress", addressLocality: "Yogyakarta", addressRegion: "DI Yogyakarta", addressCountry: "ID" },
  areaServed: [{ "@type": "City", name: "Yogyakarta" }, { "@type": "Country", name: "Indonesia" }],
  openingHours: "Mo-Sa 09:00-17:00", sameAs: Object.values(CFG.social),
};
const HOME_DESC = "Enjhine Digital Service - Solusi Jasa Pembuatan Website, Desain Grafis, Digital Ads, SEO, dan Social Media Management profesional.";

function head({ title, desc, p, ld = [], type = "website", noindex = false }) {
  const t = esc(title);
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${t}</title>
<link rel="icon" type="image/png" href="%BASE_URL%favicon.png" />
<link rel="apple-touch-icon" href="%BASE_URL%favicon.png" />
<meta name="description" content="${esc(desc)}" />
<meta name="google-adsense-account" content="ca-pub-9308517202792186" />
<meta name="google-site-verification" content="50ii_N7Eu3XjpjBhAQC2c0mCzG08ZrXQAeyofp_9hcs" />
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9308517202792186" crossorigin="anonymous" data-adsense-loader="true"></script>
<script async custom-element="amp-ad" src="https://cdn.ampproject.org/v0/amp-ad-0.1.js"></script>
<meta name="robots" content="${noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}" />
<meta name="theme-color" content="#00397c" />
<link rel="canonical" href="${abs(p)}" />
<meta property="og:site_name" content="${esc(CFG.name)}" />
<meta property="og:type" content="${type}" />
<meta property="og:locale" content="id_ID" />
<meta property="og:title" content="${t}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${abs(p)}" />
<meta property="og:image" content="${abs("/assets/img/og-image.png")}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/assets/css/style.css" />
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
</head>`;
}

function header(cur) {
  const mega = GROUPS.map((g) => `<div><h3>${esc(g.title)}</h3><ul>${SERVICES.filter((s) => s.cat === g.cat).map((s) => `<li><a href="${svcUrl(s)}">${esc(s.name)}</a></li>`).join("")}</ul></div>`).join("");
  const a = (href, label) => `<li><a href="${href}"${cur === href ? ' aria-current="page"' : ""}>${label}</a></li>`;
  return `<body data-wa="${CFG.wa}">
<a class="skip" href="#main">Lewati ke konten</a>
<header class="site-header">
<div class="container nav">
<a class="brand" href="/" aria-label="${esc(CFG.name)} - beranda"><img src="/assets/img/logo-sm.png" width="40" height="40" alt="Logo Enjhine" /><span>Enjhine<small>Digital Service</small></span></a>
<button class="menu-btn" id="menu-btn" aria-label="Buka menu" aria-expanded="false" aria-controls="nav-links"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<ul class="nav-links" id="nav-links">
${a("/", "Home")}
<li class="has-mega"><button type="button" aria-expanded="false" aria-haspopup="true">Services ${CHEV}</button>
<div class="mega"><div class="container"><div class="mega-grid">${mega}</div>
<div class="mega-foot"><span>Bingung memilih layanan? Ceritakan kebutuhan Anda, kami bantu tentukan.</span><a class="btn btn-cta btn-sm" href="/kontak/#konsultasi">Konsultasi Gratis</a></div></div></div></li>
${a("/portofolio/", "Portofolio")}
${a("/tentang-kami/", "About Us")}
${a("/partnership/", "Partnership")}
${a("/tools/", "Tools")}
${a("/kontak/", "Contact Us")}
<li class="m-cta"><a class="btn btn-cta btn-block" href="/kontak/#konsultasi">Konsultasi Gratis</a></li>
</ul>
<a class="btn btn-cta btn-sm nav-cta" href="/kontak/#konsultasi">Konsultasi Gratis</a>
</div>
</header>
<main id="main">`;
}

function footer() {
  const so = Object.entries(CFG.social).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer" aria-label="${k}">${ic(k)}</a>`).join("");
  const svcLinks = ["jasa-pembuatan-website-umkm-ukm", "jasa-seo", "jasa-facebook-instagram-ads", "jasa-kelola-instagram-social-media", "jasa-desain-grafis-profesional", "jasa-foto-produk-jogja-foto-makanan", "jasa-google-ads", "jasa-google-bisnisku"].map((s) => SERVICES.find((x) => x.slug === s));
  return `</main>
<footer class="site-footer">
<div class="container">
<div class="foot-grid">
<div><a class="brand" href="/"><img src="/assets/img/logo-sm.png" width="40" height="40" alt="Logo Enjhine" loading="lazy" /><span>Enjhine<small>Digital Service</small></span></a>
<p>Mitra digital untuk bisnis dan UMKM: website, desain, iklan, SEO, dan media sosial dalam satu tim, dari Yogyakarta untuk Indonesia.</p><div class="social">${so}</div></div>
<div><h3>Services</h3><ul>${svcLinks.map((s) => `<li><a href="${svcUrl(s)}">${esc(s.name.replace(/^Jasa /, "").replace(" (Tertarget)", ""))}</a></li>`).join("")}<li><a href="/layanan/">Semua layanan</a></li></ul></div>
<div><h3>Quick Links</h3><ul><li><a href="/blog/">Blog</a></li><li><a href="/kontak/">Contact Us</a></li><li><a href="/tentang-kami/#tim">Our Team</a></li><li><a href="/portofolio/">Portofolio</a></li><li><a href="/kontak/#konsultasi">Konsultasi</a></li><li><a href="/partnership/">Partnership</a></li><li><a href="/tools/">Tools</a></li></ul></div>
<div><h3>Kontak &amp; Legal</h3><ul><li>${esc(CFG.address)}</li><li><a href="${waLink("Halo Enjhine Digital Service, saya ingin bertanya.")}" target="_blank" rel="noopener">WhatsApp ${esc(CFG.waDisplay)}</a></li><li><a href="mailto:${CFG.email}">${CFG.email}</a></li><li>${esc(CFG.hours)}</li><li><a href="/kebijakan-privasi/">Kebijakan Privasi</a></li><li><a href="/ads.txt">ads.txt</a></li></ul></div>
</div>
<div class="foot-bottom"><span>&copy; ${CFG.year} ${esc(CFG.name)}. Seluruh hak cipta dilindungi.</span><span><a href="/kebijakan-privasi/">Kebijakan Privasi</a><a href="/ads.txt">ads.txt</a></span></div>
</div>
</footer>
<a class="wa-float" href="${affLink()}" target="_blank" rel="sponsored noopener" data-aff="1" aria-label="Konsultasi via WhatsApp">${WA_SVG}<span>Konsultasi WhatsApp</span></a>
<script src="/assets/js/main.js" defer></script>
</body>
</html>`;
}

function write(p, html) {
  const file = p.endsWith("/") ? path.join(OUT, p, "index.html") : path.join(OUT, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/%BASE_URL%/g, "/"));
}

function page({ p, title, desc, body, ld = [], type, noindex, nav = p, skipMap }) {
  write(p, head({ title, desc, p, ld, type, noindex }) + "\n" + header(nav) + body + footer());
  if (!noindex && !skipMap) sitemap.push(p);
}

const crumbLd = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it[0], item: abs(it[1]) })) });
const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map((it, i) => (i < items.length - 1 ? `<a href="${it[1]}">${esc(it[0])}</a><span aria-hidden="true">/</span>` : `<span>${esc(it[0])}</span>`)).join("")}</nav>`;
const pageHead = (items, h1, lead) => `<div class="page-head"><div class="container">${crumbs(items)}<h1>${esc(h1)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ""}</div></div>`;

const adSlot = () => `<aside class="ad-slot" aria-label="Iklan"><span class="lbl">Iklan</span><ins class="adsbygoogle" style="display:block" data-ad-client="${CFG.pub}" data-ad-slot="${CFG.adSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>`;

const svcOptions = (sel = "") => `<option value="">Pilih layanan</option>` + GROUPS.map((g) => `<optgroup label="${esc(g.title)}">${SERVICES.filter((s) => s.cat === g.cat).map((s) => `<option${s.name === sel ? " selected" : ""}>${esc(s.name)}</option>`).join("")}</optgroup>`).join("") + `<option>Belum tahu, perlu saran</option>`;

const consultForm = ({ sel = "", title = "Konsultasi gratis", id = "konsultasi", label = "Kirim lewat WhatsApp" } = {}) => `<div class="form-card" id="${id}"><h3>${title}</h3><p class="note" style="margin-bottom:16px">Isi singkat kebutuhan Anda. Pesan akan terbuka di WhatsApp dan dibalas pada jam operasional.</p>
<form data-wa-form>
<div class="field"><label for="${id}-nama">Nama</label><input id="${id}-nama" name="nama" required autocomplete="name" /></div>
<div class="field"><label for="${id}-wa">Nomor WhatsApp</label><input id="${id}-wa" name="whatsapp" type="tel" inputmode="tel" required autocomplete="tel" placeholder="08xxxxxxxxxx" /></div>
<div class="field"><label for="${id}-email">Email (opsional)</label><input id="${id}-email" name="email" type="email" autocomplete="email" /></div>
<div class="field"><label for="${id}-svc">Layanan</label><select id="${id}-svc" name="layanan">${svcOptions(sel)}</select></div>
<div class="field"><label for="${id}-msg">Ceritakan kebutuhan Anda</label><textarea id="${id}-msg" name="pesan" placeholder="Contoh: toko online baju, ingin website dan iklan Instagram"></textarea></div>
<button class="btn btn-cta btn-block" type="submit">${label}</button>
<p class="form-note">Kami hanya memakai data ini untuk membalas konsultasi Anda.</p>
</form></div>`;

const svcCard = (s) => `<article class="card svc" data-cat="${s.cat}"><span class="tag">${esc(catName(s.cat))}</span><div class="ico">${ic(s.icon)}</div><h3>${esc(s.name)}</h3><p>${esc(s.short)}</p><a class="btn btn-ghost btn-sm" href="${svcUrl(s)}" aria-label="Detail layanan ${esc(s.name)}">Detail Layanan</a></article>`;

const pfCard = (it) => `<article class="card pf" data-cat="${it.cat}"><div class="pf-vis" style="background:linear-gradient(135deg,${it.c[0]},${it.c[1]})">${ic(it.icon)}<span class="demo">Contoh tampilan</span></div><div class="pf-body"><span class="tag" style="font-size:.78rem;font-weight:700;color:var(--navy-700)">${esc(catName(it.cat))}</span><h3>${esc(it.title)}</h3><p>${esc(it.desc)}</p><div>${it.chips.map((c) => `<span class="metric">${esc(c)}</span>`).join("")}</div></div></article>`;

const filterBar = (target, cats) => `<div class="filters" role="group" aria-label="Filter kategori" data-filter-group="${target}"><button type="button" class="chip" data-cat="all" aria-pressed="true">Semua</button>${cats.map((c) => `<button type="button" class="chip" data-cat="${c}" aria-pressed="false">${esc(CATS[c])}</button>`).join("")}</div>`;

const ctaBanner = (h = "Konsultasi gratis sebelum memulai proyek", t = "Ceritakan tujuan bisnis Anda. Kami bantu memetakan langkah yang paling masuk akal, tanpa kewajiban.") => `<section class="cta-banner"><div class="container"><h2>${h}</h2><p>${t}</p><div class="acts"><a class="btn btn-cta" href="/kontak/#konsultasi">Konsultasi Gratis</a><a class="btn btn-light" href="${affLink()}" target="_blank" rel="sponsored noopener" data-aff="1">Chat WhatsApp</a></div></div></section>`;

/* ---------- HOME ---------- */
{
  const why = [["users", "Tim berpengalaman", "Strategis, kreatif, developer, dan spesialis iklan bekerja dalam satu tim, jadi Anda tidak perlu mengatur banyak vendor."], ["chart", "Strategi berbasis data", "Keputusan diambil dari angka: pelacakan konversi, laporan berkala, dan perbaikan yang jelas alasannya."], ["tag", "Harga transparan & ramah UMKM", "Paket dan rincian biaya disampaikan di awal. Anda bisa mulai kecil lalu berkembang bertahap."], ["headset", "Dukungan penuh", "Satu kontak yang responsif lewat WhatsApp, serta pendampingan setelah proyek selesai."]];
  const steps = [["Konsultasi", "Kami mendengarkan tujuan, target pasar, dan anggaran Anda."], ["Strategi", "Kami menyusun rencana, ruang lingkup, jadwal, dan penawaran tertulis."], ["Eksekusi", "Tim mengerjakan, Anda melihat progres dan memberi masukan."], ["Laporan", "Hasil dilaporkan dengan angka dan langkah lanjutan yang jelas."]];
  const body = `
<section class="hero"><div class="container hero-grid">
<div class="hero-load"><h1>Solusi digital end-to-end untuk bisnis dan UMKM Anda</h1>
<p class="lead">Dari website dan desain, iklan, SEO, hingga pengelolaan media sosial. Satu tim yang membantu bisnis Anda ditemukan, dipercaya, dan bertumbuh.</p>
<div class="hero-actions"><a class="btn btn-cta" href="/kontak/#konsultasi">Konsultasi Sekarang</a><a class="btn btn-ghost" href="/portofolio/">Lihat Portofolio</a></div>
<ul class="hero-proof"><li>Konsultasi awal gratis</li><li>Harga transparan</li><li>Melayani Jogja dan seluruh Indonesia</li></ul></div>
<div class="hero-load" style="animation-delay:.12s"><div class="dash" role="img" aria-label="Ilustrasi dashboard pertumbuhan bisnis">
<div class="dash-top"><i></i><i></i><i></i></div>
<div class="dash-kpis"><div class="kpi"><span>Pengunjung</span><b>12.480</b><em>+32%</em></div><div class="kpi"><span>Prospek</span><b>386</b><em>+18%</em></div><div class="kpi"><span>ROAS</span><b>4,2x</b><em>+0,8x</em></div></div>
<div class="dash-chart"><p>Pertumbuhan trafik organik (ilustrasi)</p><svg viewBox="0 0 320 120" width="100%" aria-hidden="true"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffc233" stop-opacity=".45"/><stop offset="1" stop-color="#ffc233" stop-opacity="0"/></linearGradient></defs><path d="M0 100 L40 92 L80 96 L120 72 L160 78 L200 50 L240 40 L280 22 L320 12 L320 120 L0 120Z" fill="url(#g)"/><polyline points="0,100 40,92 80,96 120,72 160,78 200,50 240,40 280,22 320,12" fill="none" stroke="#ffc233" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<div class="float-badge a"><span class="dot g">${ic("shield")}</span>Website aman &amp; cepat</div>
<div class="float-badge b"><span class="dot">${ic("target")}</span>Iklan tertarget</div>
</div></div>
</div></section>

<section class="why"><div class="container"><div class="sec-head"><h2>Mengapa memilih Enjhine</h2><p>Kami bekerja seperti bagian dari tim Anda: jelas, terukur, dan tidak membuat Anda bingung dengan istilah teknis.</p></div>
<div class="grid g4">${why.map((w) => `<div class="card"><div class="ico">${ic(w[0])}</div><h3>${w[1]}</h3><p>${w[2]}</p></div>`).join("")}</div></div></section>

<section class="alt" id="layanan"><div class="container"><div class="sec-head"><h2>Katalog layanan unggulan</h2><p>Pilih kategori untuk melihat layanan yang Anda butuhkan. Setiap layanan punya paket dan estimasi harga yang bisa dilihat di halaman detailnya.</p></div>
${filterBar("#svc-grid", Object.keys(CATS))}
<div class="grid g3" id="svc-grid">${SERVICES.map(svcCard).join("")}</div></div></section>

<section><div class="container"><div class="sec-head"><h2>Portofolio dan studi kasus</h2><p>Contoh jenis pekerjaan yang kami tangani, dari tampilan website sampai metrik iklan. Ganti dengan proyek klien Anda yang sebenarnya.</p></div>
<div class="grid g3">${PORTFOLIO.filter((_, i) => [0, 2, 3, 5, 7, 9].includes(i)).map(pfCard).join("")}</div>
<p style="margin-top:28px"><a class="btn btn-primary" href="/portofolio/">Lihat semua portofolio</a></p></div></section>

<section class="alt"><div class="container"><div class="sec-head"><h2>Alur kerja yang sederhana</h2><p>Empat tahap yang sama untuk hampir semua proyek, supaya Anda selalu tahu posisi pekerjaan.</p></div>
<ol class="steps">${steps.map((s) => `<li><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join("")}</ol>
<div class="partner-strip"><div><h3>Punya agensi atau komunitas bisnis? Mari berkolaborasi.</h3><p>Program afiliasi, white-label, dan kerja sama agensi untuk membantu klien Anda tanpa membangun tim dari nol.</p></div><a class="btn btn-cta" href="/partnership/">Pelajari Partnership</a></div></div></section>
${ctaBanner()}`;
  page({
    p: "/", title: "Enjhine Digital Service | Jasa Website, Desain, Ads, SEO & Social Media", desc: HOME_DESC, body,
    ld: [ORG_LD, { "@context": "https://schema.org", "@type": "WebSite", name: CFG.name, url: abs("/"), inLanguage: "id-ID" }],
  });
}

/* ---------- SERVICES INDEX ---------- */
page({
  p: "/layanan/", nav: "/", title: "Semua Layanan Digital | Enjhine Digital Service", desc: "Daftar lengkap layanan Enjhine Digital Service: pembuatan website, desain, foto produk, video, Facebook/Google/TikTok Ads, SEO, GEO, dan social media management.",
  ld: [crumbLd([["Beranda", "/"], ["Layanan", "/layanan/"]])],
  body: pageHead([["Beranda", "/"], ["Layanan", "/layanan/"]], "Semua layanan", "Website, desain, iklan, SEO, dan media sosial dalam satu tempat.") + `<section><div class="container">${GROUPS.map((g) => `<h2 style="font-size:1.4rem;margin-top:8px">${esc(g.title)}</h2><div class="grid g3" style="margin-bottom:40px">${SERVICES.filter((s) => s.cat === g.cat).map(svcCard).join("")}</div>`).join("")}</div></section>` + ctaBanner(),
});

/* ---------- SERVICE DETAIL ---------- */
for (const s of SERVICES) {
  const [b, pr] = s.t;
  const faqs = [
    ["Berapa lama pengerjaannya?", `Estimasi untuk ${s.name.replace(/^Jasa /, "").replace(/^Pembuatan /, "pembuatan ")}: ${s.time}. Jadwal pastinya kami konfirmasi setelah ruang lingkup disepakati.`],
    ["Apakah harga di halaman ini sudah final?", "Harga \"mulai dari\" adalah estimasi awal. Harga final mengikuti kebutuhan, jumlah pekerjaan, dan tingkat kerumitan, lalu disampaikan dalam penawaran tertulis."],
    s.faq,
    ["Bagaimana cara memulai?", "Isi formulir konsultasi atau hubungi kami lewat WhatsApp. Kami akan menanyakan tujuan dan anggaran Anda, lalu mengirim rekomendasi paket."],
  ];
  const tier = (name, price, feats, cta, pop) => `<div class="price${pop ? " pop" : ""}"><h3>${name}</h3><div class="amt">${price}${price.includes("/") ? "" : "<small>mulai dari</small>"}</div><ul>${feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul><a class="btn ${pop ? "btn-cta" : "btn-ghost"} btn-block" href="${waLink(`Halo Enjhine, saya tertarik paket ${name} untuk ${s.name}.`)}" target="_blank" rel="noopener">${cta}</a></div>`;
  const related = SERVICES.filter((x) => x.cat === s.cat && x.slug !== s.slug).concat(SERVICES.filter((x) => x.cat !== s.cat)).slice(0, 4);
  const body = pageHead([["Beranda", "/"], ["Layanan", "/layanan/"], [s.name, svcUrl(s)]], s.name, s.short) + `
<section><div class="container detail"><div>
<h2>Tentang layanan ini</h2><p>${esc(s.long)}</p>
<h2 style="margin-top:1.6em;font-size:1.4rem">Yang Anda dapatkan</h2><ul class="checks">${s.bullets.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
<h2 style="margin-top:1.6em;font-size:1.4rem">Cocok untuk</h2><p>${esc(s.for)}</p>
<h2 style="margin-top:1.6em;font-size:1.4rem" id="paket">Paket dan harga</h2>
<div class="prices">${tier("Basic", b[0], b[1].split("|"), "Pilih Basic")}${tier("Pro", pr[0], pr[1].split("|"), "Pilih Pro", true)}${tier("Custom", "Hubungi kami", ["Ruang lingkup disesuaikan", "Kombinasi beberapa layanan", "Penawaran tertulis"], "Minta penawaran")}</div>
<p class="note">Harga bersifat estimasi awal dan belum termasuk biaya pihak ketiga (misalnya anggaran iklan, domain, atau hosting). Penawaran final diberikan setelah konsultasi.</p>
<h2 style="margin-top:1.6em;font-size:1.4rem">Pertanyaan yang sering diajukan</h2>
<div class="faq">${faqs.map((f) => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}</div>
</div>
<aside class="aside">${consultForm({ sel: s.name, title: `Pesan atau konsultasi: ${s.name.replace(/^Jasa /, "")}`, id: "pesan" })}
<div class="card related" style="margin-top:20px"><h3>Layanan lain</h3>${related.map((r) => `<a href="${svcUrl(r)}">${esc(r.name)}</a>`).join("")}</div></aside></div></section>` + ctaBanner();
  const priceNum = (x) => (x.match(/[\d.]+/) || [""])[0].replace(/\./g, "");
  page({
    p: svcUrl(s), nav: "/", title: `${s.name} | Enjhine Digital Service`, desc: `${s.short} Paket mulai dari ${b[0].replace(" / bulan", "")}. Konsultasi gratis dengan Enjhine Digital Service.`, body, type: "website",
    ld: [crumbLd([["Beranda", "/"], ["Layanan", "/layanan/"], [s.name, svcUrl(s)]]),
      { "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.long, provider: { "@id": abs("/#org") }, areaServed: "ID", url: abs(svcUrl(s)), offers: { "@type": "Offer", priceCurrency: "IDR", price: priceNum(b[0]), url: abs(svcUrl(s)) } },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f[0], acceptedAnswer: { "@type": "Answer", text: f[1] } })) }],
  });
}

/* ---------- PORTFOLIO ---------- */
page({
  p: "/portofolio/", title: "Portofolio & Studi Kasus | Enjhine Digital Service", desc: "Contoh portofolio Enjhine Digital Service: website, desain grafis, foto produk, video, iklan digital, SEO, dan social media.",
  ld: [crumbLd([["Beranda", "/"], ["Portofolio", "/portofolio/"]])],
  body: pageHead([["Beranda", "/"], ["Portofolio", "/portofolio/"]], "Portofolio dan studi kasus", "Filter berdasarkan kategori untuk melihat jenis pekerjaan yang kami tangani.") + `<section><div class="container">${filterBar("#pf-grid", Object.keys(CATS))}<div class="grid g3" id="pf-grid">${PORTFOLIO.map(pfCard).join("")}</div>
<p class="note" style="margin-top:24px">Kartu bertanda "Contoh tampilan" adalah ilustrasi jenis pekerjaan. Angka metrik pada contoh bukan hasil klien tertentu.</p></div></section>` + ctaBanner("Ingin proyek Anda tampil di sini?", "Mulai dengan konsultasi gratis dan kami susun rencana kerja yang sesuai."),
});

/* ---------- ABOUT ---------- */
{
  const team = [["users", "Tim Strategi & Akun", "Memahami tujuan bisnis, menyusun rencana, dan menjadi kontak utama Anda."], ["code", "Tim Web & Teknologi", "Membangun website cepat, aman, dan mudah dikelola."], ["design", "Tim Kreatif & Produksi", "Desain, foto, video, dan animasi yang konsisten dengan brand."], ["target", "Tim Performance & SEO", "Iklan, SEO, dan analitik yang memantau hasil dan menyarankan perbaikan."]];
  page({
    p: "/tentang-kami/", title: "Tentang Kami & Tim | Enjhine Digital Service", desc: "Kenali Enjhine Digital Service, agensi digital dari Yogyakarta: visi, misi, nilai kerja, dan tim yang membantu bisnis dan UMKM bertumbuh.",
    ld: [crumbLd([["Beranda", "/"], ["Tentang Kami", "/tentang-kami/"]])],
    body: pageHead([["Beranda", "/"], ["Tentang Kami", "/tentang-kami/"]], "Tentang Enjhine Digital Service", "Agensi digital dari Yogyakarta yang membantu bisnis dan UMKM tampil, ditemukan, dan bertumbuh secara online.") + `
<section><div class="container split"><div><h2>Siapa kami</h2><p>Enjhine Digital Service adalah agensi digital yang menggabungkan pembuatan website, desain, produksi konten, iklan, dan optimasi pencarian. Kami berbasis di Yogyakarta dan melayani klien di seluruh Indonesia.</p><p>Banyak pemilik usaha harus mengatur banyak vendor untuk kebutuhan yang saling terkait. Kami menyatukannya agar strategi, kreatif, dan data berjalan searah.</p></div>
<div class="grid g2"><div class="card"><div class="ico">${ic("target")}</div><h3>Visi</h3><p>Menjadi mitra digital tepercaya bagi UMKM dan bisnis Indonesia yang ingin bertumbuh secara berkelanjutan.</p></div><div class="card"><div class="ico">${ic("rocket")}</div><h3>Misi</h3><p>Menghadirkan layanan digital yang jelas, terukur, dan terjangkau, dengan komunikasi terbuka di setiap tahap.</p></div></div></div></section>
<section class="alt"><div class="container"><div class="sec-head"><h2>Cara kami bekerja</h2></div><div class="grid g3">${[["shield", "Jujur dan realistis", "Kami tidak menjanjikan peringkat atau hasil tertentu. Kami menjanjikan proses yang rapi dan laporan yang terbuka."], ["chart", "Berbasis data", "Setiap keputusan dibandingkan dengan angka agar anggaran Anda dipakai efektif."], ["headset", "Mudah dihubungi", "Komunikasi lewat WhatsApp dengan jawaban yang jelas dan tanpa istilah yang membingungkan."]].map((w) => `<div class="card"><div class="ico">${ic(w[0])}</div><h3>${w[1]}</h3><p>${w[2]}</p></div>`).join("")}</div></div></section>
<section id="tim" class="team"><div class="container"><div class="sec-head"><h2>Tim inti</h2><p>Empat tim yang saling bekerja sama pada setiap proyek.</p></div><div class="grid g4">${team.map((t) => `<div class="card"><div class="avatar">${ic(t[0])}</div><h3>${t[1]}</h3><p>${t[2]}</p></div>`).join("")}</div></div></section>` + ctaBanner(),
  });
}

/* ---------- PARTNERSHIP ---------- */
page({
  p: "/partnership/", title: "Partnership: Afiliasi, White-Label & Kerja Sama Agensi | Enjhine", desc: "Program kemitraan Enjhine Digital Service: afiliasi/referral, white-label, dan kerja sama agensi untuk freelancer, agensi, komunitas, dan konsultan bisnis.",
  ld: [crumbLd([["Beranda", "/"], ["Partnership", "/partnership/"]])],
  body: pageHead([["Beranda", "/"], ["Partnership", "/partnership/"]], "Program partnership", "Tumbuh bersama lewat afiliasi, white-label, atau kerja sama agensi.") + `
<section><div class="container"><div class="grid g3">${[["users", "Afiliasi / Referral", "Rekomendasikan layanan kami kepada jaringan Anda dan dapatkan komisi untuk setiap proyek yang berjalan. Cocok untuk komunitas, content creator, dan konsultan."], ["tag", "White-label", "Kami mengerjakan website, desain, atau iklan atas nama brand Anda. Klien Anda tetap berhubungan dengan Anda, kami bekerja di belakang layar."], ["rocket", "Kerja sama agensi", "Kolaborasi proyek untuk agensi atau studio yang membutuhkan tambahan kapasitas atau keahlian khusus."]].map((x) => `<div class="card"><div class="ico">${ic(x[0])}</div><h3>${x[1]}</h3><p>${x[2]}</p></div>`).join("")}</div></div></section>
<section class="alt"><div class="container detail"><div><h2>Mengapa bermitra dengan kami</h2><ul class="checks"><li>Skema kerja sama dijelaskan tertulis sebelum dimulai</li><li>Standar kualitas dan komunikasi yang konsisten</li><li>Dukungan materi dan penawaran untuk memudahkan Anda menjual</li><li>Kerahasiaan klien dijaga, terutama untuk white-label</li></ul><p class="note" style="margin-top:14px">Besaran komisi atau tarif kerja sama dibahas saat diskusi karena bergantung pada jenis layanan dan volume.</p></div>
<aside>${consultForm({ title: "Ajukan kerja sama", id: "kemitraan", label: "Diskusi via WhatsApp" })}</aside></div></section>`,
});

/* ---------- TOOLS ---------- */
page({
  p: "/tools/", title: "Tools Gratis: Kalkulator ROAS, CPA & Generator UTM | Enjhine", desc: "Tools digital marketing gratis: kalkulator ROAS dan ROAS impas, kalkulator CPC/CTR/CPA, dan generator UTM link untuk melacak kampanye.",
  ld: [crumbLd([["Beranda", "/"], ["Tools", "/tools/"]])],
  body: pageHead([["Beranda", "/"], ["Tools", "/tools/"]], "Tools digital marketing gratis", "Hitung performa iklan dan buat tautan pelacakan kampanye langsung di browser. Data Anda tidak dikirim ke server.") + `
<section><div class="container">${adSlot()}
<div class="grid g2" style="margin-top:24px">
<div class="card tool" id="roas"><div class="ico">${ic("calc")}</div><h2>Kalkulator ROAS</h2><p>Hitung ROAS dan ROAS impas berdasarkan margin keuntungan.</p>
<form id="roas-form"><div class="field"><label for="r-spend">Biaya iklan (Rp)</label><input id="r-spend" type="number" min="0" step="any" inputmode="decimal" required /></div><div class="field"><label for="r-rev">Pendapatan dari iklan (Rp)</label><input id="r-rev" type="number" min="0" step="any" inputmode="decimal" required /></div><div class="field"><label for="r-margin">Margin kotor (%) <span class="note">opsional</span></label><input id="r-margin" type="number" min="1" max="100" step="any" inputmode="decimal" /></div><button class="btn btn-primary" type="submit">Hitung ROAS</button></form><div class="result" id="roas-out" aria-live="polite">Hasil akan tampil di sini.</div></div>
<div class="card tool" id="cpa"><div class="ico">${ic("chart")}</div><h2>Kalkulator CPC, CTR &amp; CPA</h2><p>Ukur efisiensi iklan dari biaya, klik, tayangan, dan konversi.</p>
<form id="cpa-form"><div class="field"><label for="c-spend">Biaya iklan (Rp)</label><input id="c-spend" type="number" min="0" step="any" inputmode="decimal" required /></div><div class="field"><label for="c-imp">Tayangan <span class="note">opsional</span></label><input id="c-imp" type="number" min="0" inputmode="numeric" /></div><div class="field"><label for="c-clicks">Klik</label><input id="c-clicks" type="number" min="1" inputmode="numeric" required /></div><div class="field"><label for="c-conv">Konversi <span class="note">opsional</span></label><input id="c-conv" type="number" min="0" inputmode="numeric" /></div><button class="btn btn-primary" type="submit">Hitung</button></form><div class="result" id="cpa-out" aria-live="polite">Hasil akan tampil di sini.</div></div>
</div>
<div class="card tool" id="utm" style="margin-top:22px"><div class="ico">${ic("link")}</div><h2>Generator UTM link</h2><p>Tambahkan parameter UTM agar sumber trafik terbaca jelas di Google Analytics.</p>
<form id="utm-form"><div class="grid g2"><div class="field"><label for="u-url">URL tujuan</label><input id="u-url" placeholder="https://contoh.com/promo" required /></div><div class="field"><label for="u-source">Source (mis. instagram)</label><input id="u-source" placeholder="instagram" /></div><div class="field"><label for="u-medium">Medium (mis. cpc, social)</label><input id="u-medium" placeholder="cpc" /></div><div class="field"><label for="u-campaign">Campaign</label><input id="u-campaign" placeholder="promo-akhir-tahun" /></div><div class="field"><label for="u-term">Term (opsional)</label><input id="u-term" /></div><div class="field"><label for="u-content">Content (opsional)</label><input id="u-content" /></div></div><button class="btn btn-primary" type="submit">Buat tautan</button></form>
<div class="copy-out"><div class="field" style="flex:1;margin:0"><label for="u-out" class="note">Hasil</label><input id="u-out" readonly /></div><button type="button" class="btn btn-ghost" id="u-copy" style="align-self:flex-end">Salin</button></div><div class="result" id="utm-note" aria-live="polite">Isi URL lalu klik "Buat tautan".</div></div>
${adSlot()}</div></section>` + ctaBanner("Butuh bantuan membaca hasilnya?", "Tim kami bisa membantu mengaudit iklan dan menentukan langkah perbaikan."),
});

/* ---------- BLOG ---------- */
page({
  p: "/blog/", title: "Blog Digital Marketing | Enjhine Digital Service", desc: "Artikel edukasi digital marketing untuk bisnis dan UMKM: ROAS, SEO, GEO, Google Bisnisku, landing page, dan foto produk.",
  ld: [crumbLd([["Beranda", "/"], ["Blog", "/blog/"]])],
  body: pageHead([["Beranda", "/"], ["Blog", "/blog/"]], "Blog", "Panduan praktis digital marketing untuk pemilik bisnis dan UMKM.") + `<section><div class="container">${adSlot()}<div class="grid g3" style="margin-top:24px">${POSTS.map((x) => `<article class="card post-card"><div class="pf-vis" style="background:linear-gradient(135deg,${x.c[0]},${x.c[1]})">${ic(x.icon)}</div><div class="pf-body"><div class="meta">${dateID(x.date)} &middot; ${x.min} menit baca</div><h3><a href="/blog/${x.slug}/">${esc(x.title)}</a></h3><p>${esc(x.desc)}</p><a class="btn btn-ghost btn-sm" href="/blog/${x.slug}/" style="align-self:flex-start;margin-top:auto">Baca artikel</a></div></article>`).join("")}</div>${adSlot()}</div></section>`,
});
for (const x of POSTS) {
  let n = 0;
  const html = x.body.map(([t, v]) => {
    if (t === "h2") return `<h2>${esc(v)}</h2>`;
    if (t === "ul") return `<ul>${v.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
    n++; return `<p>${esc(v)}</p>` + (n === 2 ? adSlot() : "");
  }).join("");
  page({
    p: `/blog/${x.slug}/`, nav: "/blog/", type: "article", title: `${x.title} | Enjhine`, desc: x.desc,
    ld: [crumbLd([["Beranda", "/"], ["Blog", "/blog/"], [x.title, `/blog/${x.slug}/`]]), { "@context": "https://schema.org", "@type": "Article", headline: x.title, description: x.desc, datePublished: x.date, dateModified: x.date, inLanguage: "id-ID", mainEntityOfPage: abs(`/blog/${x.slug}/`), image: abs("/assets/img/og-image.png"), author: { "@type": "Organization", name: CFG.name }, publisher: { "@type": "Organization", name: CFG.name, logo: { "@type": "ImageObject", url: abs("/assets/img/logo.png") } } }],
    body: pageHead([["Beranda", "/"], ["Blog", "/blog/"], [x.title, `/blog/${x.slug}/`]], x.title) + `<section><div class="narrow"><p class="meta">${dateID(x.date)} &middot; ${x.min} menit baca &middot; Oleh Tim ${esc(CFG.name)}</p><div class="article">${html}</div>${adSlot()}
<div class="card" style="margin-top:28px"><h3>Butuh bantuan menerapkannya?</h3><p style="margin-bottom:14px">Konsultasikan kebutuhan Anda dengan tim kami, gratis.</p><a class="btn btn-cta" href="/kontak/#konsultasi">Konsultasi Gratis</a></div></div></section>`,
  });
}

/* ---------- CONTACT ---------- */
page({
  p: "/kontak/", title: "Kontak & Konsultasi Gratis | Enjhine Digital Service", desc: "Hubungi Enjhine Digital Service di Yogyakarta lewat WhatsApp, email, atau formulir konsultasi gratis. Melayani Jogja dan seluruh Indonesia.",
  ld: [crumbLd([["Beranda", "/"], ["Kontak", "/kontak/"]]), { "@context": "https://schema.org", "@type": "ContactPage", name: "Kontak Enjhine Digital Service", url: abs("/kontak/") }],
  body: pageHead([["Beranda", "/"], ["Kontak", "/kontak/"]], "Hubungi kami", "Ceritakan kebutuhan Anda. Kami balas pada jam operasional.") + `
<section><div class="container detail"><div><h2>Informasi kontak</h2><ul class="info-list">
<li><div class="ico">${ic("phone")}</div><div><b>WhatsApp</b><a href="${waLink("Halo Enjhine Digital Service, saya ingin bertanya.")}" target="_blank" rel="noopener">${esc(CFG.waDisplay)}</a></div></li>
<li><div class="ico">${ic("mail")}</div><div><b>Email</b><a href="mailto:${CFG.email}">${CFG.email}</a></div></li>
<li><div class="ico">${ic("pin")}</div><div><b>Alamat</b><span>${esc(CFG.address)}. Fokus area Jogja dan melayani seluruh Indonesia secara online.</span></div></li>
<li><div class="ico">${ic("clock")}</div><div><b>Jam operasional</b><span>${esc(CFG.hours)}</span></div></li></ul>
<p class="note" style="margin-top:22px">Pertemuan tatap muka di Yogyakarta dapat dijadwalkan terlebih dahulu. Untuk klien di luar kota, konsultasi dilakukan lewat video call atau WhatsApp.</p></div>
<aside>${consultForm({})}</aside></div></section>`,
});

/* ---------- PRIVACY ---------- */
page({
  p: "/kebijakan-privasi/", title: "Kebijakan Privasi | Enjhine Digital Service", desc: "Kebijakan privasi Enjhine Digital Service: data yang dikumpulkan, penggunaan cookie, Google AdSense, dan hak Anda.",
  ld: [crumbLd([["Beranda", "/"], ["Kebijakan Privasi", "/kebijakan-privasi/"]])],
  body: pageHead([["Beranda", "/"], ["Kebijakan Privasi", "/kebijakan-privasi/"]], "Kebijakan privasi", `Terakhir diperbarui: ${dateID(today)}`) + `<section><div class="narrow prose">
<p>Kebijakan ini menjelaskan bagaimana ${esc(CFG.name)} ("kami") mengelola informasi saat Anda mengunjungi situs ini.</p>
<h2>Informasi yang kami kumpulkan</h2><p>Kami tidak menyimpan data formulir di server. Saat Anda mengisi formulir konsultasi, isi pesan dikirim langsung ke WhatsApp kami melalui perangkat Anda. Kami juga dapat menerima informasi yang Anda kirim lewat email atau WhatsApp.</p>
<h2>Cookie dan iklan</h2><p>Situs ini menampilkan iklan Google AdSense. Google dan mitranya dapat memakai cookie untuk menayangkan iklan berdasarkan kunjungan Anda ke situs ini atau situs lain. Anda dapat mengelola personalisasi iklan di <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a> dan mempelajari cara Google memakai data di <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">halaman kebijakan Google</a>.</p>
<h2>Analitik</h2><p>Kami dapat memakai layanan analitik untuk memahami penggunaan situs secara agregat, misalnya halaman yang paling sering dibuka.</p>
<h2>Tautan pihak ketiga</h2><p>Situs ini dapat memuat tautan ke situs lain. Kami tidak bertanggung jawab atas kebijakan privasi situs tersebut.</p>
<h2>Hak Anda</h2><p>Anda dapat meminta akses, koreksi, atau penghapusan informasi yang pernah Anda kirimkan kepada kami dengan menghubungi <a href="mailto:${CFG.email}">${CFG.email}</a>.</p>
<h2>Perubahan kebijakan</h2><p>Kami dapat memperbarui kebijakan ini dari waktu ke waktu. Tanggal pembaruan terbaru tercantum di bagian atas halaman.</p></div></section>`,
});

/* ---------- 404 ---------- */
page({ p: "/404.html", noindex: true, title: "Halaman tidak ditemukan | Enjhine Digital Service", desc: "Halaman yang Anda cari tidak ditemukan.", body: `<section><div class="container" style="text-align:center;padding:60px 0"><h1>Halaman tidak ditemukan</h1><p class="lead">Tautan mungkin salah atau halamannya sudah dipindahkan.</p><p><a class="btn btn-primary" href="/">Kembali ke beranda</a> <a class="btn btn-ghost" href="/layanan/">Lihat layanan</a></p></div></section>` });

/* ---------- static files ---------- */
fs.writeFileSync(path.join(OUT, "ads.txt"), "google.com, pub-9308517202792186, DIRECT, f08c47fec0942fa0\n");
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`);
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((u) => `  <url><loc>${abs(u)}</loc><lastmod>${today}</lastmod><priority>${u === "/" ? "1.0" : u.startsWith("/layanan/") ? "0.8" : "0.6"}</priority></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, ".htaccess"), `# Apache (cPanel / shared hosting)
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>
`);
fs.rmSync(path.join(OUT, "favicon-32.png"), { force: true });
fs.rmSync(path.join(OUT, "apple-touch-icon.png"), { force: true });
console.log("OK pages:", sitemap.length);

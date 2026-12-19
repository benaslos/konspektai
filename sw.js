const V = "smk-20ca0852", PRE = {"./": "efb47e0efe542db2", "index.html": "efb47e0efe542db2", "app.enc": "7bc8ef232ea8e75c", "manifest.webmanifest": "8a6bd1a66b5a0587", "icons/icon-192.png": "990684ffc93852ef", "icons/icon-180.png": "6cee88a85c5aa091", "data/atmintines.json.enc": "693b260b2e472832", "data/atvejai.json.enc": "ab2a13dd7f6a0e80", "data/egz-I.json.enc": "b3e40cba5378c0fa", "data/egz-II.json.enc": "4a8c50d3a4afea63", "data/egz-III.json.enc": "69f660ef971800a2", "data/k-akuserija-ir-ginekologija.json.enc": "f619dde666d1248a", "data/k-chirurgija.json.enc": "f6b8181b87dce1d5", "data/k-dermatologija.json.enc": "58c7a9118709142c", "data/k-endokrinologija.json.enc": "bd69f15bfd7f8e64", "data/k-gastroenterologija.json.enc": "80c238634becad96", "data/k-hematologija.json.enc": "a5a9260cc21e22b9", "data/k-infekcines-ligos.json.enc": "a4bb7912f30a7e62", "data/k-kardiologija.json.enc": "92273681c204900f", "data/k-lor.json.enc": "8d57e2e25b974c2c", "data/k-nefrologija.json.enc": "a43b1f8567547387", "data/k-neurologija.json.enc": "c7cbad58c40d0500", "data/k-oftalmologija.json.enc": "52f1be927665699f", "data/k-pediatrija.json.enc": "3f668734dfdc9c70", "data/k-psichiatrija-onkologija-ir-paliatyvi-pag.json.enc": "d3c20bf882f92e9e", "data/k-pulmonologija.json.enc": "0843d4112981896c", "data/k-reumatologija.json.enc": "02a2a2d0e518594d", "data/k-rezidenturos-uzrasai.json.enc": "863c476f9ad1a392", "data/k-sg-darbas-ir-sveika-gyvensena.json.enc": "49d2fd67f34b8d48", "data/k-traumatologija-ir-ortopedija.json.enc": "48a736713304e380", "data/k-urologija-ir-pasiruosimas-operacijai.json.enc": "b3e1e3f54457d29d", "data/ligos.json.enc": "56bd96a511c1551f", "data/normos.json.enc": "f0b7d1407f21b20f", "data/paskutine.json.enc": "c483fe8787b8f46f", "data/rekomendacijos.json.enc": "2cb00a4be7d88383", "data/sablonai.json.enc": "b196ec4d9f50969c", "data/santraukos.json.enc": "c882f6809197505b", "data/schemos.json.enc": "ce75cc4b70e2c5a7", "data/search.json.enc": "893ecd2fc9590883", "data/siuntimai.json.enc": "2633a05eafd15ddd", "data/testai.json.enc": "f5871984671b74b2", "data/tikrinti.json.enc": "5198510019cee080", "data/vaistai.json.enc": "487b2b41e4ef6102", "data/vakcinos.json.enc": "376b4efce488f338"};
const hex = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 16);
// Diegiant: nepasikeitę failai perkeliami iš senos talpyklos, pasikeitę siunčiami aplenkiant HTTP talpyklą ir tikrinami pagal maišos kodą.
self.addEventListener("install", e => { e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(Object.entries(PRE).map(async ([u, h]) => {
    const k = u + "?h=" + h;
    let r = await caches.match(k);
    if (!r) {
      r = await fetch(u, { cache: "reload" }); if (!r.ok) throw new Error(u + " " + r.status);
      if (await hex(await r.clone().arrayBuffer()) !== h) throw new Error("hash " + u);
    }
    await c.put(k, r);
  }));
  await self.skipWaiting();
})()); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => { const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { return (await c.match("index.html", { ignoreSearch: true })) || Response.error(); } }));
});

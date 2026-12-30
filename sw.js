const V = "smk-72e7fd3a", PRE = {"./": "efb47e0efe542db2", "index.html": "efb47e0efe542db2", "app.enc": "352a2fe36ee0d292", "manifest.webmanifest": "8a6bd1a66b5a0587", "icons/icon-192.png": "990684ffc93852ef", "icons/icon-180.png": "6cee88a85c5aa091", "data/anamneze.json.enc": "27201cd0444ea4c1", "data/atmintines.json.enc": "693b260b2e472832", "data/atvejai.json.enc": "ab2a13dd7f6a0e80", "data/egz-I.json.enc": "b3e40cba5378c0fa", "data/egz-II.json.enc": "4a8c50d3a4afea63", "data/egz-III.json.enc": "69f660ef971800a2", "data/judamasis.json.enc": "2774320b92a828d0", "data/k-akuserija-ir-ginekologija.json.enc": "f619dde666d1248a", "data/k-chirurgija.json.enc": "f6b8181b87dce1d5", "data/k-dermatologija.json.enc": "58c7a9118709142c", "data/k-endokrinologija.json.enc": "bd69f15bfd7f8e64", "data/k-gastroenterologija.json.enc": "793c35e274e1b1e5", "data/k-hematologija.json.enc": "a5a9260cc21e22b9", "data/k-infekcines-ligos.json.enc": "a4bb7912f30a7e62", "data/k-kardiologija.json.enc": "6e5f4c2928fb520b", "data/k-lor.json.enc": "8d57e2e25b974c2c", "data/k-nefrologija.json.enc": "a43b1f8567547387", "data/k-neurologija.json.enc": "0368f9d7338510c7", "data/k-oftalmologija.json.enc": "52f1be927665699f", "data/k-pediatrija.json.enc": "3f668734dfdc9c70", "data/k-psichiatrija-onkologija-ir-paliatyvi-pag.json.enc": "ffba8d2e777b68a1", "data/k-pulmonologija.json.enc": "0843d4112981896c", "data/k-reumatologija.json.enc": "a7567fc0824f01e2", "data/k-rezidenturos-uzrasai.json.enc": "54ffa83f54cab8b2", "data/k-sg-darbas-ir-sveika-gyvensena.json.enc": "d0c373b7ba812011", "data/k-traumatologija-ir-ortopedija.json.enc": "636d85c229376541", "data/k-urologija-ir-pasiruosimas-operacijai.json.enc": "b3e1e3f54457d29d", "data/katedros.json.enc": "534f6a49c07f0e7a", "data/ligos.json.enc": "e688661d7f8ee3bd", "data/normos.json.enc": "f0b7d1407f21b20f", "data/paskutine.json.enc": "c483fe8787b8f46f", "data/rekomendacijos.json.enc": "90e15de1fe4f8867", "data/sablonai.json.enc": "b196ec4d9f50969c", "data/santraukos.json.enc": "c882f6809197505b", "data/schemos.json.enc": "ce75cc4b70e2c5a7", "data/search.json.enc": "2bdcd97f572aa15f", "data/situacijos.json.enc": "917aac7c707027a3", "data/siuntimai.json.enc": "2633a05eafd15ddd", "data/testai.json.enc": "f5871984671b74b2", "data/tikrinti.json.enc": "5198510019cee080", "data/vaistai.json.enc": "487b2b41e4ef6102", "data/vakcinos.json.enc": "376b4efce488f338"};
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

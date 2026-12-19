"""Svetainės turinio iššifravimas / užšifravimas (AES-GCM, PBKDF2-SHA256).
  python3 tools/site.py decrypt <slaptažodis> <aplankas>   – app.enc + data/*.enc → <aplankas>/index.html, data/*
  python3 tools/site.py encrypt <slaptažodis> <aplankas>   – <aplankas> → app.enc + data/*.enc (druska ta pati, perrašomi tik pasikeitę failai, sw.js atnaujinamas)
Turinys repozitorijoje laikomas tik užšifruotas."""
import os, re, sys, base64, json
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
mode, pw, d = sys.argv[1], sys.argv[2].encode(), os.path.abspath(sys.argv[3])
idx = os.path.join(ROOT, "index.html"); h = open(idx).read()
ITER = int(re.search(r"ITER = (\d+)", h).group(1))
def key(salt): return AESGCM(PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(pw))
def write_sw():
    import hashlib
    hh = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), "rb").read()).hexdigest()[:16]
    files = {"./": hh("index.html")}
    for f in ["index.html", "app.enc", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-180.png"] + ["data/" + f for f in sorted(os.listdir(ROOT + "/data")) if not f.startswith("rez.pdf")]:
        files[f] = hh(f)
    ver = hashlib.sha256(json.dumps(files, sort_keys=True).encode()).hexdigest()[:8]
    open(ROOT + "/sw.js", "w").write("""const V = "smk-%s", PRE = %s;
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
""" % (ver, json.dumps(files)))
if mode == "decrypt":
    a = key(base64.b64decode(re.search(r'SALT = "([^"]+)"', h).group(1)))
    dec = lambda p: (lambda b: a.decrypt(b[:12], b[12:], None))(open(p, "rb").read())
    os.makedirs(d + "/data", exist_ok=True)
    open(d + "/index.html", "wb").write(dec(ROOT + "/app.enc"))
    for f in os.listdir(ROOT + "/data"):
        open(d + "/data/" + f[:-4], "wb").write(dec(ROOT + "/data/" + f))
elif mode == "encrypt":
    # Druska nekeičiama: seni ir nauji failai iššifruojami tuo pačiu raktu, todėl dalinis atnaujinimas nesugadina svetainės.
    # Perrašomi tik pasikeitę failai (mažesni git pakeitimai ir mažiau siuntimo naršyklei).
    src = open(d + "/index.html", "rb").read()
    assert b'fetch(file + ".enc")' in src, "Tai ne out_site versija (nėra .enc kroviklio) - šifruok out_site, ne out_plain"
    a = key(base64.b64decode(re.search(r'SALT = "([^"]+)"', h).group(1)))
    def put(path, plain):
        if os.path.exists(path):
            b = open(path, "rb").read()
            try:
                if a.decrypt(b[:12], b[12:], None) == plain: return 0
            except Exception: pass
        iv = os.urandom(12); open(path, "wb").write(iv + a.encrypt(iv, plain, None)); return 1
    n = put(ROOT + "/app.enc", src)
    names = set(os.listdir(d + "/data"))
    for f in os.listdir(ROOT + "/data"):
        if f[:-4] not in names: os.remove(ROOT + "/data/" + f)
    for f in sorted(names): n += put(ROOT + "/data/" + f + ".enc", open(d + "/data/" + f, "rb").read())
    print("pakeista failų:", n)
    write_sw()
if mode == "sw": write_sw()
print(mode, "ok")

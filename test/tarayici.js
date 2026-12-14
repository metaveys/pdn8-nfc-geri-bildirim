const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const kok = path.join(__dirname, "..");
const turler = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

const sunucu = http.createServer(function (req, res) {
  const adres = decodeURIComponent(req.url.split("?")[0]);
  const dosya = path.normalize(path.join(kok, adres === "/" ? "index.html" : adres));
  if (!dosya.startsWith(kok) || !fs.existsSync(dosya) || fs.statSync(dosya).isDirectory()) {
    res.statusCode = 404;
    res.end("yok");
    return;
  }
  res.setHeader("Content-Type", turler[path.extname(dosya)] || "text/plain");
  fs.createReadStream(dosya).pipe(res);
});

sunucu.listen(8766, "127.0.0.1", function () {
  const cocuk = spawn("python", ["-c", `
from playwright.sync_api import sync_playwright
import json
hedef = "http://127.0.0.1:8766/"
cihazlar = [
  ("iphone", 390, 844, "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1", 3),
  ("android", 412, 915, "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36", 2.625),
]
sonuclar = []
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for ad, w, h, ua, olcek in cihazlar:
        ctx = browser.new_context(viewport={"width": w, "height": h}, user_agent=ua, is_mobile=True, has_touch=True, device_scale_factor=olcek, locale="tr-TR")
        page = ctx.new_page()
        istekler = []
        page.on("request", lambda req: istekler.append(req.url))
        page.goto(hedef, wait_until="networkidle")
        page.screenshot(path=r"C:\\Users\\PC\\AppData\\Local\\Temp\\pdn8-" + ad + ".png", full_page=True)
        genislikler = page.locator(".kategoriler label").evaluate_all("els => els.map(el => Math.round(el.getBoundingClientRect().width))")
        bilgi = page.evaluate('''() => {
          const mesaj = document.getElementById("mesaj").value;
          return {
            h1: document.querySelector("h1").textContent.trim(),
            buyukSabim: !!document.querySelector(".btn-primary, a.btn"),
            baglanti: document.getElementById("sabimBaglanti").textContent.trim(),
            href: document.getElementById("sabimBaglanti").href,
            ad: document.getElementById("adSoyad").type,
            tel: document.getElementById("telefon").type,
            kvkk: document.querySelector(".kvkk").innerText.trim(),
            alt: Array.from(document.querySelectorAll(".sonuc")).map(el => el.textContent.trim()),
            tasma: document.documentElement.scrollWidth > window.innerWidth + 1,
            mesaj
          };
        }''')
        page.locator("#hizmetSaati").fill("16:20")
        page.locator("#hizmetSaati").dispatch_event("change")
        saatli = page.locator("#mesaj").input_value()
        page.locator("#mesaj").fill(saatli + " Ek not.")
        page.locator("#hizmetSaati").fill("18:00")
        page.locator("#hizmetSaati").dispatch_event("change")
        korunan = page.locator("#mesaj").input_value()
        page.locator("input[value=oneri]").check()
        oneri = page.locator("#mesaj").input_value()
        page.locator("input[value=sikayet]").check()
        sikayet = page.locator("#mesaj").input_value()
        def yanitla(route, status, ok):
            route.fulfill(status=status, content_type="application/json", body='{"ok": %s}' % ("true" if ok else "false"))
        page.route("**/api/gonder", lambda route: yanitla(route, 502, False))
        page.locator("#adSoyad").fill("Sentetik Kişi")
        page.locator("#telefon").fill("5551112233")
        page.locator("#kvkk").check()
        page.locator("button[type=submit]").click()
        page.wait_for_timeout(200)
        basarisiz = page.locator("#durum").inner_text()
        page.unroute("**/api/gonder")
        yakalanan = {}
        def yakala(route):
            yakalanan["url"] = route.request.url
            yakalanan["post"] = route.request.post_data or ""
            yanitla(route, 200, True)
        page.route("**/api/gonder", yakala)
        page.locator("button[type=submit]").click()
        page.wait_for_timeout(300)
        basarili = page.locator("#durum").inner_text()
        html = page.content()
        sonuclar.append({
            "ad": ad, "genislikler": genislikler, "bilgi": bilgi, "saatli": saatli,
            "korunan": korunan, "oneri": oneri, "sikayet": sikayet,
            "basarisiz": basarisiz, "basarili": basarili,
            "adres": yakalanan.get("url", ""),
            "govdeMesaj": "Sentetik" in yakalanan.get("post", ""),
            "tokenYok": "TELEGRAM" not in html and "sentetik-token" not in html
        })
        ctx.close()
    browser.close()
print(json.dumps(sonuclar, ensure_ascii=False, indent=2))
`], { stdio: "inherit" });
  cocuk.on("exit", function (kod) {
    sunucu.close();
    process.exit(kod || 0);
  });
});

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const KATEGORILER = ["tesekkur", "oneri", "sikayet"];
const KARARLAR = ["onaylandi", "reddedildi"];

function depoOlustur(secenek) {
  const ayar = secenek.ayar;
  const dosya = secenek.dosya;

  function kapali() {
    return ayar.canliKisiselVeriIslemi !== true;
  }

  function oku() {
    if (!fs.existsSync(dosya)) {
      return [];
    }
    return JSON.parse(fs.readFileSync(dosya, "utf8"));
  }

  function yaz(kayitlar) {
    fs.mkdirSync(path.dirname(dosya), { recursive: true });
    const gecici = dosya + ".tmp";
    fs.writeFileSync(gecici, JSON.stringify(kayitlar, null, 2));
    fs.renameSync(gecici, dosya);
  }

  function kaydet(girdi) {
    if (kapali()) {
      return { ok: false, kod: "kapali" };
    }
    const adSoyad = String(girdi.adSoyad || "").trim();
    const telefon = String(girdi.telefon || "").trim();
    const kategori = String(girdi.kategori || "");
    const hizmetTarihi = String(girdi.hizmetTarihi || "").trim();
    const hizmetSaati = String(girdi.hizmetSaati || "").trim();
    const orijinalMesaj = String(girdi.orijinalMesaj || "").trim();
    if (!adSoyad || adSoyad.length > 120 || !telefon || telefon.length > 20) {
      return { ok: false, kod: "gecersiz" };
    }
    if (KATEGORILER.indexOf(kategori) === -1) {
      return { ok: false, kod: "gecersiz" };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(hizmetTarihi) || !/^\d{2}:\d{2}$/.test(hizmetSaati)) {
      return { ok: false, kod: "gecersiz" };
    }
    if (!orijinalMesaj || orijinalMesaj.length > 2000 || girdi.kvkkOnay !== true) {
      return { ok: false, kod: "gecersiz" };
    }
    const simdi = new Date().toISOString();
    const kayit = {
      id: crypto.randomUUID(),
      olusturulma: simdi,
      durum: "onay_bekliyor",
      kategori: kategori,
      adSoyad: adSoyad,
      telefon: telefon,
      plaka: ayar.plaka,
      hizmetTarihi: hizmetTarihi,
      hizmetSaati: hizmetSaati,
      orijinalMesaj: orijinalMesaj,
      kvkkOnay: true,
      sabimIletildi: false,
      gecmis: [{ zaman: simdi, islem: "gonderildi", durum: "onay_bekliyor" }]
    };
    const kayitlar = oku();
    kayitlar.push(kayit);
    yaz(kayitlar);
    return { ok: true, id: kayit.id };
  }

  function listele() {
    if (kapali()) {
      return { ok: false, kod: "kapali", kayitlar: [] };
    }
    return { ok: true, kayitlar: oku() };
  }

  function incele(id, karar) {
    if (kapali()) {
      return { ok: false, kod: "kapali" };
    }
    if (KARARLAR.indexOf(karar) === -1) {
      return { ok: false, kod: "gecersiz" };
    }
    const kayitlar = oku();
    const kayit = kayitlar.find(function (oge) { return oge.id === id; });
    if (!kayit) {
      return { ok: false, kod: "yok" };
    }
    if (kayit.durum !== "onay_bekliyor") {
      return { ok: false, kod: "incelenmis" };
    }
    const mesaj = kayit.orijinalMesaj;
    kayit.durum = karar;
    kayit.sabimIletildi = false;
    kayit.gecmis.push({
      zaman: new Date().toISOString(),
      islem: karar,
      durum: karar
    });
    if (kayit.orijinalMesaj !== mesaj) {
      return { ok: false, kod: "mesaj" };
    }
    yaz(kayitlar);
    return { ok: true, kayit: kayit };
  }

  return { kaydet: kaydet, listele: listele, incele: incele };
}

module.exports = { depoOlustur, KATEGORILER, KARARLAR };

const KATEGORILER = ["tesekkur", "oneri", "sikayet"];

function metin(deger, sinir) {
  return String(deger || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, sinir);
}

function gecerliTarih(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const bolum = iso.split("-").map(Number);
  const gun = new Date(Date.UTC(bolum[0], bolum[1] - 1, bolum[2]));
  return gun.getUTCFullYear() === bolum[0] && gun.getUTCMonth() === bolum[1] - 1 && gun.getUTCDate() === bolum[2];
}

function tarihAralikta(iso, simdi) {
  const bolum = iso.split("-").map(Number);
  const gun = Date.UTC(bolum[0], bolum[1] - 1, bolum[2]);
  const bugun = new Date(simdi);
  const taban = Date.UTC(bugun.getUTCFullYear(), bugun.getUTCMonth(), bugun.getUTCDate());
  const fark = (gun - taban) / 86400000;
  return fark >= -365 && fark <= 1;
}

function telefonTemizle(deger) {
  const sade = String(deger || "").replace(/[\s()-]/g, "");
  const rakam = sade.replace(/\D/g, "");
  if (!/^\+?\d{10,15}$/.test(sade) || rakam.length < 10) return "";
  return sade;
}

function dogrula(girdi, simdi) {
  if (!girdi || typeof girdi !== "object" || Array.isArray(girdi)) {
    return { ok: false };
  }
  if (metin(girdi.website, 200) || metin(girdi.tuzak, 200)) {
    return { ok: false };
  }
  const acilis = Number(girdi.acilis);
  if (!Number.isFinite(acilis) || simdi - acilis < 2500 || simdi - acilis > 2 * 60 * 60 * 1000 || acilis > simdi + 60000) {
    return { ok: false };
  }
  const adSoyad = metin(girdi.adSoyad, 120);
  const telefon = telefonTemizle(girdi.telefon);
  const kategori = String(girdi.kategori || "");
  const hizmetTarihi = String(girdi.hizmetTarihi || "");
  const hizmetSaati = String(girdi.hizmetSaati || "");
  const mesaj = metin(girdi.mesaj || girdi.orijinalMesaj, 2000);
  if (adSoyad.length < 2 || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(adSoyad)) return { ok: false };
  if (!telefon) return { ok: false };
  if (KATEGORILER.indexOf(kategori) === -1) return { ok: false };
  if (!gecerliTarih(hizmetTarihi) || !tarihAralikta(hizmetTarihi, simdi)) return { ok: false };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hizmetSaati)) return { ok: false };
  if (mesaj.length < 2) return { ok: false };
  if (girdi.kvkkOnay !== true) return { ok: false };
  return {
    ok: true,
    veri: { adSoyad: adSoyad, telefon: telefon, kategori: kategori, hizmetTarihi: hizmetTarihi, hizmetSaati: hizmetSaati, mesaj: mesaj }
  };
}

module.exports = { dogrula };

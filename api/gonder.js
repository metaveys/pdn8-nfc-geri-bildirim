const path = require("path");
const { ayarlariOku } = require("../lib/ayar");
const { depoOlustur } = require("../lib/depo");
const { govdeOku, json } = require("../lib/http");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    json(res, 405, { ok: false });
    return;
  }
  const ayar = ayarlariOku();
  if (ayar.canliKisiselVeriIslemi !== true) {
    json(res, 403, { ok: false, kod: "kapali" });
    return;
  }
  let girdi;
  try {
    girdi = await govdeOku(req);
  } catch (err) {
    json(res, 400, { ok: false, kod: "gecersiz" });
    return;
  }
  const depo = depoOlustur({
    ayar: ayar,
    dosya: process.env.KAYIT_DOSYASI || path.join("/tmp", "pdn8-kayitlar.json")
  });
  const sonuc = depo.kaydet(girdi);
  json(res, sonuc.ok ? 201 : 400, { ok: sonuc.ok, kod: sonuc.kod || "", id: sonuc.id || "" });
};

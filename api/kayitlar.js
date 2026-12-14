const path = require("path");
const { ayarlariOku } = require("../lib/ayar");
const { depoOlustur } = require("../lib/depo");
const { json } = require("../lib/http");
const { oturumGecerli } = require("../lib/oturum");

module.exports = function handler(req, res) {
  if (req.method !== "GET") {
    json(res, 405, { ok: false });
    return;
  }
  const ayar = ayarlariOku();
  if (ayar.canliKisiselVeriIslemi !== true) {
    json(res, 403, { ok: false, kod: "kapali", kayitlar: [] });
    return;
  }
  if (!oturumGecerli(req)) {
    json(res, 401, { ok: false, kod: "yetkisiz" });
    return;
  }
  const depo = depoOlustur({
    ayar: ayar,
    dosya: process.env.KAYIT_DOSYASI || path.join("/tmp", "pdn8-kayitlar.json")
  });
  json(res, 200, depo.listele());
};

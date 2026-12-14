const { ayarlariOku } = require("../lib/ayar");
const { json } = require("../lib/http");

module.exports = function handler(req, res) {
  if (req.method !== "GET") {
    json(res, 405, { ok: false });
    return;
  }
  const ayar = ayarlariOku();
  json(res, 200, {
    ok: true,
    canliKisiselVeriIslemi: ayar.canliKisiselVeriIslemi,
    sabimIletimi: false,
    plaka: ayar.plaka
  });
};

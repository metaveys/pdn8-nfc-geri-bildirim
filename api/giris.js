const { ayarlariOku } = require("../lib/ayar");
const { govdeOku, json } = require("../lib/http");
const { sifre, oturumOlustur, cerez } = require("../lib/oturum");
const crypto = require("crypto");

function esit(a, b) {
  const sol = Buffer.from(String(a));
  const sag = Buffer.from(String(b));
  if (sol.length !== sag.length) {
    return false;
  }
  return crypto.timingSafeEqual(sol, sag);
}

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
  const token = oturumOlustur();
  if (!token || !esit(girdi.sifre || "", sifre())) {
    json(res, 401, { ok: false, kod: "yetkisiz" });
    return;
  }
  res.setHeader("Set-Cookie", cerez(token));
  json(res, 200, { ok: true });
};

const crypto = require("crypto");

function gizliAnahtar() {
  return process.env.ADMIN_GIZLI || "";
}

function sifre() {
  return process.env.ADMIN_SIFRE || "";
}

function imza(govde) {
  return crypto.createHmac("sha256", gizliAnahtar()).update(govde).digest("base64url");
}

function oturumOlustur() {
  if (!gizliAnahtar() || !sifre()) {
    return "";
  }
  const govde = Buffer.from(JSON.stringify({
    son: Date.now() + 8 * 60 * 60 * 1000
  })).toString("base64url");
  return govde + "." + imza(govde);
}

function oturumGecerli(req) {
  const baslik = String(req.headers.cookie || "");
  const eslesme = baslik.match(/(?:^|;\s*)oturum=([^;]+)/);
  if (!eslesme || !gizliAnahtar()) {
    return false;
  }
  const parcalar = eslesme[1].split(".");
  if (parcalar.length !== 2 || imza(parcalar[0]) !== parcalar[1]) {
    return false;
  }
  try {
    const veri = JSON.parse(Buffer.from(parcalar[0], "base64url").toString("utf8"));
    return typeof veri.son === "number" && veri.son > Date.now();
  } catch (err) {
    return false;
  }
}

function cerez(token) {
  const guvenli = process.env.VERCEL ? "; Secure" : "";
  return "oturum=" + token + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800" + guvenli;
}

module.exports = {
  sifre: sifre,
  oturumOlustur: oturumOlustur,
  oturumGecerli: oturumGecerli,
  cerez: cerez
};

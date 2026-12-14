const { ayarlariOku } = require("../lib/ayar");
const { dogrula } = require("../lib/dogrula");
const { limitKontrol, tekrarEngelli, tekrarKaydet } = require("../lib/limit");
const { bildirimMetni, telegramGonder } = require("../lib/telegram");
const { govdeOku, json } = require("../lib/http");

function istemciAdresi(req) {
  const baslik = req.headers["x-forwarded-for"];
  if (typeof baslik === "string" && baslik) return baslik.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "bilinmiyor";
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    json(res, 405, { ok: false });
    return;
  }
  const uzunluk = Number(req.headers["content-length"] || 0);
  if (uzunluk > 8000) {
    json(res, 413, { ok: false });
    return;
  }
  let girdi;
  try {
    girdi = await govdeOku(req);
  } catch (err) {
    json(res, 400, { ok: false });
    return;
  }
  const simdi = Date.now();
  const ip = istemciAdresi(req);
  if (!limitKontrol(ip, simdi)) {
    json(res, 429, { ok: false });
    return;
  }
  const sonuc = dogrula(girdi, simdi);
  if (!sonuc.ok) {
    json(res, 400, { ok: false });
    return;
  }
  const tekrarAnahtari = ip + "\n" + sonuc.veri.telefon + "\n" + sonuc.veri.kategori + "\n" + sonuc.veri.mesaj;
  if (tekrarEngelli(tekrarAnahtari, simdi)) {
    json(res, 429, { ok: false });
    return;
  }
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const chatId = process.env.TELEGRAM_CHAT_ID || "";
  if (!token || !chatId) {
    json(res, 503, { ok: false });
    return;
  }
  const metin = bildirimMetni({
    kategori: sonuc.veri.kategori,
    adSoyad: sonuc.veri.adSoyad,
    telefon: sonuc.veri.telefon,
    plaka: ayarlariOku().plaka,
    hizmetTarihi: sonuc.veri.hizmetTarihi,
    hizmetSaati: sonuc.veri.hizmetSaati,
    mesaj: sonuc.veri.mesaj
  });
  let gitti = false;
  try {
    gitti = await telegramGonder({ token: token, chatId: chatId, metin: metin });
  } catch (err) {
    gitti = false;
  }
  if (gitti) tekrarKaydet(tekrarAnahtari, simdi);
  json(res, gitti ? 200 : 502, { ok: gitti });
};

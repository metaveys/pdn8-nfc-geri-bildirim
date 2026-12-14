const SIMGELER = {
  tesekkur: "🙏",
  oneri: "💡",
  sikayet: "⚠️"
};

const BASLIKLAR = {
  tesekkur: "Teşekkür",
  oneri: "Öneri",
  sikayet: "Şikâyet"
};

function bildirimMetni(kayit) {
  return [
    SIMGELER[kayit.kategori] + " " + BASLIKLAR[kayit.kategori],
    "Ad soyad: " + kayit.adSoyad,
    "Telefon: " + kayit.telefon,
    "Plaka: " + kayit.plaka,
    "Hizmet tarihi: " + kayit.hizmetTarihi,
    "Hizmet saati: " + kayit.hizmetSaati,
    "Mesaj:",
    kayit.mesaj
  ].join("\n");
}

async function telegramGonder(secenek) {
  const istek = secenek.fetchImpl || fetch;
  const yanit = await istek("https://api.telegram.org/bot" + secenek.token + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: secenek.chatId,
      text: secenek.metin,
      disable_web_page_preview: true
    })
  });
  let veri = null;
  try {
    veri = await yanit.json();
  } catch (err) {
    veri = null;
  }
  return Boolean(yanit && yanit.ok && veri && veri.ok === true);
}

module.exports = { bildirimMetni: bildirimMetni, telegramGonder: telegramGonder };

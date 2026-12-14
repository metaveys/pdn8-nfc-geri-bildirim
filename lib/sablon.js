const AYLAR = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

function istanbulParcalari(an) {
  const parcalar = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(an);
  const deger = {};
  parcalar.forEach(function (parca) {
    deger[parca.type] = parca.value;
  });
  return {
    tarih: deger.year + "-" + deger.month + "-" + deger.day,
    saat: deger.hour + ":" + deger.minute
  };
}

function tarihYazisi(isoGun) {
  const bolum = String(isoGun || "").split("-");
  const yil = Number(bolum[0]);
  const ay = Number(bolum[1]);
  const gun = Number(bolum[2]);
  if (!yil || !ay || !gun) {
    return "";
  }
  return gun + " " + AYLAR[ay - 1] + " " + yil;
}

function sablonMetni(kategori, tarih, saat, plaka) {
  const giris = tarih + " tarihinde, saat " + saat + " civarında " + plaka + " plakalı ambulansla gelen ";
  if (kategori === "oneri") {
    return giris + "ekipten aldığım sağlık hizmetine ilişkin önerim aşağıdaki gibidir:";
  }
  if (kategori === "sikayet") {
    return giris + "ekipten aldığım sağlık hizmetine ilişkin şikâyetim aşağıdaki gibidir:";
  }
  return giris + "ekibe göstermiş oldukları ilgi ve alakadan dolayı teşekkür ederim.";
}

module.exports = { istanbulParcalari, tarihYazisi, sablonMetni };

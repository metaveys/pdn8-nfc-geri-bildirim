const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { istanbulParcalari, sablonMetni } = require("../lib/sablon");
const { depoOlustur } = require("../lib/depo");
const { ayarlariOku } = require("../lib/ayar");

const plaka = "34 DOU 545";
const tarih = "14 Aralık 2026";
const saat = "04:45";

assert.strictEqual(
  sablonMetni("tesekkur", tarih, saat, plaka),
  "14 Aralık 2026 tarihinde, saat 04:45 civarında 34 DOU 545 plakalı ambulansla gelen ekibe göstermiş oldukları ilgi ve alakadan dolayı teşekkür ederim."
);
assert.strictEqual(
  sablonMetni("oneri", tarih, saat, plaka),
  "14 Aralık 2026 tarihinde, saat 04:45 civarında 34 DOU 545 plakalı ambulansla gelen ekipten aldığım sağlık hizmetine ilişkin önerim aşağıdaki gibidir:"
);
assert.strictEqual(
  sablonMetni("sikayet", tarih, saat, plaka),
  "14 Aralık 2026 tarihinde, saat 04:45 civarında 34 DOU 545 plakalı ambulansla gelen ekipten aldığım sağlık hizmetine ilişkin şikâyetim aşağıdaki gibidir:"
);

const istanbul = istanbulParcalari(new Date("2026-12-14T01:45:00Z"));
assert.strictEqual(istanbul.tarih, "2026-12-14");
assert.strictEqual(istanbul.saat, "04:45");

const ayar = ayarlariOku();
assert.strictEqual(ayar.plaka, plaka);
assert.strictEqual(ayar.canliKisiselVeriIslemi, false);
assert.strictEqual(ayar.sabimIletimi, false);

const kapali = depoOlustur({ ayar: ayar, dosya: path.join(os.tmpdir(), "pdn8-kapali.json") });
assert.strictEqual(kapali.kaydet({ adSoyad: "Test", telefon: "555", kategori: "tesekkur", hizmetTarihi: "2026-12-14", hizmetSaati: "04:45", orijinalMesaj: "mesaj", kvkkOnay: true }).kod, "kapali");

const dosya = path.join(os.tmpdir(), "pdn8-acik-" + Date.now() + ".json");
const acikAyar = Object.assign({}, ayar, { canliKisiselVeriIslemi: true, sabimIletimi: true });
const depo = depoOlustur({ ayar: Object.assign({}, acikAyar, { sabimIletimi: false }), dosya: dosya });
const ornekler = ["tesekkur", "oneri", "sikayet"];
const idler = ornekler.map(function (kategori, sira) {
  const mesaj = "orijinal " + kategori;
  const sonuc = depo.kaydet({
    adSoyad: "Test Kişi",
    telefon: "555000000" + sira,
    kategori: kategori,
    hizmetTarihi: "2026-12-14",
    hizmetSaati: "04:45",
    orijinalMesaj: mesaj,
    kvkkOnay: true
  });
  assert.strictEqual(sonuc.ok, true);
  return { id: sonuc.id, mesaj: mesaj };
});

const liste = depo.listele().kayitlar;
assert.strictEqual(liste.length, 3);
liste.forEach(function (kayit) {
  assert.strictEqual(kayit.durum, "onay_bekliyor");
  assert.strictEqual(kayit.sabimIletildi, false);
  assert.strictEqual(kayit.gecmis.length, 1);
  assert.strictEqual(kayit.gecmis[0].islem, "gonderildi");
  assert.strictEqual(kayit.plaka, plaka);
});

const onay = depo.incele(idler[0].id, "onaylandi");
assert.strictEqual(onay.ok, true);
assert.strictEqual(onay.kayit.orijinalMesaj, idler[0].mesaj);
assert.strictEqual(onay.kayit.sabimIletildi, false);
assert.strictEqual(onay.kayit.gecmis.length, 2);
assert.strictEqual(onay.kayit.gecmis[1].islem, "onaylandi");

const ret = depo.incele(idler[2].id, "reddedildi");
assert.strictEqual(ret.ok, true);
assert.strictEqual(ret.kayit.orijinalMesaj, idler[2].mesaj);
assert.strictEqual(ret.kayit.gecmis[1].islem, "reddedildi");
assert.strictEqual(depo.incele(idler[1].id, "onaylandi").ok, true);
assert.strictEqual(depo.incele(idler[1].id, "reddedildi").kod, "incelenmis");

const yeniden = depo.listele().kayitlar.find(function (kayit) { return kayit.id === idler[0].id; });
assert.strictEqual(yeniden.orijinalMesaj, idler[0].mesaj);
fs.unlinkSync(dosya);
console.log("akisi tamam");

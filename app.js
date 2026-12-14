(function () {
  "use strict";

  var ayar = window.EKIP_AYARLARI || {};
  var plaka = String(ayar.plaka || "").trim();
  var otomatik = true;
  var dolduruluyor = false;
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var form = document.getElementById("form");
  var mesaj = document.getElementById("mesaj");
  var tarihAlani = document.getElementById("hizmetTarihi");
  var saatAlani = document.getElementById("hizmetSaati");
  var durum = document.getElementById("durum");
  var gonderDugmesi = document.getElementById("gonder");
  var acilis = Date.now();

  function istanbulSimdi() {
    var parcalar = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Istanbul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    var deger = {};
    parcalar.forEach(function (parca) { deger[parca.type] = parca.value; });
    return {
      tarih: deger.year + "-" + deger.month + "-" + deger.day,
      saat: deger.hour + ":" + deger.minute
    };
  }

  function tarihYazisi(isoGun) {
    var bolum = String(isoGun || "").split("-");
    var gun = Number(bolum[2]);
    var ay = Number(bolum[1]);
    var yil = Number(bolum[0]);
    if (!gun || !ay || !yil) return "";
    return gun + " " + AYLAR[ay - 1] + " " + yil;
  }

  function kategori() {
    var secili = form.querySelector("input[name=kategori]:checked");
    return secili ? secili.value : "tesekkur";
  }

  function sablon() {
    var giris = tarihYazisi(tarihAlani.value) + " tarihinde, saat " + saatAlani.value + " civarında " + plaka + " plakalı ambulansla gelen ";
    if (kategori() === "oneri") {
      return giris + "ekipten aldığım sağlık hizmetine ilişkin önerim aşağıdaki gibidir:";
    }
    if (kategori() === "sikayet") {
      return giris + "ekipten aldığım sağlık hizmetine ilişkin şikâyetim aşağıdaki gibidir:";
    }
    return giris + "ekibe göstermiş oldukları ilgi ve alakadan dolayı teşekkür ederim.";
  }

  function sablonuYaz() {
    dolduruluyor = true;
    mesaj.value = sablon();
    dolduruluyor = false;
    otomatik = true;
  }

  function durumuYaz(yazi) {
    durum.textContent = yazi;
  }

  document.getElementById("sabimBaglanti").href = ayar.sabimAdresi || "https://sabim.gov.tr/tesekkur/";

  var simdi = istanbulSimdi();
  tarihAlani.value = simdi.tarih;
  saatAlani.value = simdi.saat;
  sablonuYaz();

  form.addEventListener("change", function (olay) {
    if (olay.target.name === "kategori") {
      sablonuYaz();
    } else if ((olay.target === tarihAlani || olay.target === saatAlani) && otomatik) {
      sablonuYaz();
    }
  });

  mesaj.addEventListener("input", function () {
    if (!dolduruluyor) otomatik = false;
  });

  form.addEventListener("submit", function (olay) {
    olay.preventDefault();
    if (!form.reportValidity()) return;
    gonderDugmesi.disabled = true;
    durumuYaz("Gönderiliyor.");
    fetch("/api/gonder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        adSoyad: document.getElementById("adSoyad").value,
        telefon: document.getElementById("telefon").value,
        kategori: kategori(),
        hizmetTarihi: tarihAlani.value,
        hizmetSaati: saatAlani.value,
        mesaj: mesaj.value,
        kvkkOnay: document.getElementById("kvkk").checked,
        website: document.getElementById("website").value,
        acilis: acilis
      })
    }).then(function (yanit) {
      return yanit.json().then(function (veri) {
        return { tamam: yanit.ok, veri: veri };
      });
    }).then(function (sonuc) {
      if (sonuc.tamam && sonuc.veri && sonuc.veri.ok === true) {
        durumuYaz("Geri bildiriminiz ilgili ekibe ulaştı. Resmî başvuru oluşturulmadı.");
        form.reset();
        var yeniden = istanbulSimdi();
        tarihAlani.value = yeniden.tarih;
        saatAlani.value = yeniden.saat;
        form.querySelector("input[value=tesekkur]").checked = true;
        acilis = Date.now();
        sablonuYaz();
      } else {
        durumuYaz("Geri bildiriminiz ilgili ekibe ulaşmadı. Lütfen yeniden deneyin.");
      }
    }).catch(function () {
      durumuYaz("Geri bildiriminiz ilgili ekibe ulaşmadı. Lütfen yeniden deneyin.");
    }).then(function () {
      gonderDugmesi.disabled = false;
    });
  });
})();

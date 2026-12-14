(function () {
  "use strict";

  var kapali = document.getElementById("kapali");
  var giris = document.getElementById("giris");
  var liste = document.getElementById("liste");
  var girisDurum = document.getElementById("girisDurum");
  var adlar = { tesekkur: "Teşekkür", oneri: "Öneri", sikayet: "Şikâyet" };

  function saatYaz(iso) {
    return new Intl.DateTimeFormat("tr-TR", {
      timeZone: "Europe/Istanbul",
      dateStyle: "short",
      timeStyle: "short"
    }).format(new Date(iso));
  }

  function kart(kayit) {
    var oge = document.createElement("article");
    oge.className = "kayit";
    var baslik = document.createElement("h2");
    baslik.textContent = (adlar[kayit.kategori] || kayit.kategori) + " · " + kayit.durum;
    oge.appendChild(baslik);
    var bilgi = document.createElement("p");
    bilgi.textContent = kayit.adSoyad + " · " + kayit.telefon + " · " + kayit.plaka + " · " + kayit.hizmetTarihi + " " + kayit.hizmetSaati;
    oge.appendChild(bilgi);
    var mesaj = document.createElement("pre");
    mesaj.textContent = kayit.orijinalMesaj;
    oge.appendChild(mesaj);
    var gecmis = document.createElement("ol");
    kayit.gecmis.forEach(function (adim) {
      var li = document.createElement("li");
      li.textContent = saatYaz(adim.zaman) + " · " + adim.islem;
      gecmis.appendChild(li);
    });
    oge.appendChild(gecmis);
    if (kayit.durum === "onay_bekliyor") {
      ["onaylandi", "reddedildi"].forEach(function (karar) {
        var dugme = document.createElement("button");
        dugme.type = "button";
        dugme.className = "btn ikincil";
        dugme.textContent = karar === "onaylandi" ? "Onayla" : "Reddet";
        dugme.addEventListener("click", function () { kararVer(kayit.id, karar); });
        oge.appendChild(dugme);
      });
    }
    return oge;
  }

  function kayitlariCiz(kayitlar) {
    liste.hidden = false;
    liste.replaceChildren();
    var bekleyen = kayitlar.filter(function (kayit) { return kayit.durum === "onay_bekliyor"; });
    var diger = kayitlar.filter(function (kayit) { return kayit.durum !== "onay_bekliyor"; });
    bekleyen.concat(diger).forEach(function (kayit) { liste.appendChild(kart(kayit)); });
    if (!kayitlar.length) {
      var bos = document.createElement("p");
      bos.textContent = "Kayıt yok.";
      liste.appendChild(bos);
    }
  }

  function yukle() {
    return fetch("/api/kayitlar").then(function (yanit) {
      if (yanit.status === 401) {
        liste.hidden = true;
        giris.hidden = false;
        return null;
      }
      return yanit.json();
    }).then(function (veri) {
      if (veri && veri.ok) kayitlariCiz(veri.kayitlar);
    });
  }

  function kararVer(id, karar) {
    fetch("/api/incele", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, karar: karar })
    }).then(function () { return yukle(); });
  }

  giris.addEventListener("submit", function (olay) {
    olay.preventDefault();
    fetch("/api/giris", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sifre: document.getElementById("sifre").value })
    }).then(function (yanit) {
      if (!yanit.ok) {
        girisDurum.textContent = "Giriş yapılamadı.";
        return null;
      }
      giris.hidden = true;
      return yukle();
    });
  });

  fetch("/api/durum").then(function (yanit) { return yanit.json(); }).then(function (veri) {
    if (!veri.canliKisiselVeriIslemi || veri.sabimIletimi) {
      kapali.hidden = false;
      return;
    }
    yukle();
  }).catch(function () {
    kapali.hidden = false;
  });
})();

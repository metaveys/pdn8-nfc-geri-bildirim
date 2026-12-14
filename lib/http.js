function govdeOku(req) {
  return new Promise(function (resolve, reject) {
    const parcalar = [];
    req.on("data", function (parca) { parcalar.push(parca); });
    req.on("end", function () {
      const ham = Buffer.concat(parcalar).toString("utf8");
      if (!ham) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(ham));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function json(res, kod, veri) {
  res.statusCode = kod;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(veri));
}

module.exports = { govdeOku: govdeOku, json: json };

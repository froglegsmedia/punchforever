(function () {
  var config = window.SITE_CONFIG;
  if (!config) return;

  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });

  (config.products || []).forEach(function (product) {
    var nameEl = document.querySelector('[data-name-for="' + product.id + '"]');
    if (nameEl && product.name) nameEl.textContent = product.name;

    var image = document.querySelector('[data-image-for="' + product.id + '"]');
    if (image) {
      if (product.image) image.src = product.image;
      if (product.alt) image.alt = product.alt;
    }

    var priceEl = document.querySelector('[data-price-for="' + product.id + '"]');
    var amount = Number(product.price);
    if (priceEl && Number.isFinite(amount)) {
      priceEl.textContent = money.format(amount);
    }

    var slot = document.querySelector('[data-buy-for="' + product.id + '"]');
    if (!slot) return;

    var url = String(product.url == null ? "" : product.url).trim();
    slot.textContent = "";

    if (url && url !== "#") {
      var link = document.createElement("a");
      link.className = "buy";
      link.href = url;
      link.textContent = "Buy";
      slot.appendChild(link);
      return;
    }

    var button = document.createElement("button");
    button.type = "button";
    button.className = "buy is-soon";
    button.disabled = true;
    button.textContent = "Coming soon";
    slot.appendChild(button);
  });

  var charity = config.charity || {};
  var line = document.querySelector("[data-charity-line]");
  if (line && charity.name) {
    line.textContent =
      "Love Punch? Support rescued monkeys, including Japanese macaques like him, at " +
      charity.name +
      ".";
  }

  var donate = document.querySelector("[data-donate]");
  if (donate && charity.url) {
    donate.href = charity.url;
  }

  var pledge = document.querySelector("[data-pledge]");
  var pledgeText = String(charity.donationPledge == null ? "" : charity.donationPledge).trim();
  if (!pledge) return;
  if (pledgeText) {
    pledge.hidden = false;
    pledge.textContent = pledgeText;
    return;
  }
  pledge.hidden = true;
  pledge.textContent = "";
})();

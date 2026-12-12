(function () {
  var config = window.SITE_CONFIG;
  if (!config) return;

  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });

  var list = document.querySelector("[data-products]");
  if (list) {
    list.textContent = "";
    (config.products || []).forEach(function (product, index) {
      var article = document.createElement("article");
      article.className = "card";
      if (product.width && product.height && product.width > product.height) {
        article.className += " card-landscape";
      }

      var img = document.createElement("img");
      img.src = product.image || "";
      img.alt = product.alt || product.name || "";
      img.decoding = "async";
      if (product.width) img.width = product.width;
      if (product.height) img.height = product.height;
      if (index === 0) img.setAttribute("fetchpriority", "high");

      var body = document.createElement("div");
      body.className = "card-body";

      var title = document.createElement("h3");
      title.textContent = product.name || "";

      var note = document.createElement("p");
      note.className = "note";
      note.textContent = product.note || "";

      var price = document.createElement("p");
      price.className = "price";
      var amount = Number(product.price);
      if (Number.isFinite(amount)) price.textContent = money.format(amount);

      var slot = document.createElement("div");
      slot.className = "card-action";
      var url = String(product.url == null ? "" : product.url).trim();
      if (url && url !== "#") {
        var link = document.createElement("a");
        link.className = "buy";
        link.href = url;
        link.textContent = "Buy";
        slot.appendChild(link);
      } else {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "buy is-soon";
        button.disabled = true;
        button.textContent = "Coming soon";
        slot.appendChild(button);
      }

      article.appendChild(img);
      if (product.images && product.images.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        (function (el, list) {
          var i = 0;
          list.forEach(function (src) { var pre = new Image(); pre.src = src; });
          el.style.transition = "opacity 0.5s ease";
          setInterval(function () {
            el.style.opacity = "0";
            setTimeout(function () {
              i = (i + 1) % list.length;
              el.src = list[i];
              el.style.opacity = "1";
            }, 500);
          }, 3000);
        })(img, product.images);
      }
      body.appendChild(title);
      if (product.note) body.appendChild(note);
      body.appendChild(price);
      body.appendChild(slot);
      article.appendChild(body);
      list.appendChild(article);
    });
  }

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

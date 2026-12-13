(function () {
  var config = window.SITE_CONFIG;
  if (!config) return;

  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });

  var checkoutBase = String(config.checkoutBase || "https://shop.punchkunforever.com").replace(/\/+$/, "");
  var MAX_QTY = 10;

  function checkoutUrl(variantId, qty) {
    return checkoutBase + "/cart/" + encodeURIComponent(String(variantId)) + ":" + qty;
  }

  // Short label for a variant: the Size option if there is one, otherwise the title.
  function liveLabel(data, variant) {
    var options = data.options || [];
    for (var i = 0; i < options.length; i++) {
      var name = typeof options[i] === "string" ? options[i] : options[i] && options[i].name;
      if (String(name || "").toLowerCase() === "size") {
        var value = variant["option" + (i + 1)];
        if (value) return String(value);
      }
    }
    if (variant.options && variant.options.length === 1) return String(variant.options[0]);
    return String(variant.public_title || variant.title || "");
  }

  function fallbackVariants(product) {
    return (product.variants || []).map(function (v) {
      return {
        id: v.id,
        label: v.label || "",
        price: Number(v.price),
        available: v.available !== false
      };
    });
  }

  function fetchLiveVariants(product) {
    if (!product.handle || !window.fetch) return Promise.resolve(null);
    return fetch(checkoutBase + "/products/" + encodeURIComponent(product.handle) + ".js", {
      credentials: "omit",
      cache: "no-cache"
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        var variants = (data.variants || []).map(function (v) {
          return {
            id: v.id,
            label: liveLabel(data, v),
            price: Number(v.price) / 100,
            available: v.available !== false
          };
        });
        return variants.length ? variants : null;
      })
      .catch(function () {
        return null;
      });
  }

  function makeSelect(id, labelText, className) {
    var wrap = document.createElement("div");
    wrap.className = "pick " + className;
    var label = document.createElement("label");
    label.className = "pick-label";
    label.htmlFor = id;
    label.textContent = labelText;
    var select = document.createElement("select");
    select.id = id;
    select.className = "pick-select";
    wrap.appendChild(label);
    wrap.appendChild(select);
    return { wrap: wrap, select: select };
  }

  function buildBuyControls(product, index, slot, price) {
    var uid = "buy-" + (product.id || index);
    var state = { variants: fallbackVariants(product), variantId: null, qty: 1 };

    var picks = document.createElement("div");
    picks.className = "picks";

    var variantPick = makeSelect(uid + "-variant", product.variantLabel || "Option", "pick-variant");
    var qtyPick = makeSelect(uid + "-qty", "Qty", "pick-qty");
    for (var q = 1; q <= MAX_QTY; q++) {
      var opt = document.createElement("option");
      opt.value = String(q);
      opt.textContent = String(q);
      qtyPick.select.appendChild(opt);
    }
    picks.appendChild(variantPick.wrap);
    picks.appendChild(qtyPick.wrap);

    var link = document.createElement("a");
    link.className = "buy";
    link.textContent = "Buy now";

    function selectedVariant() {
      for (var i = 0; i < state.variants.length; i++) {
        if (String(state.variants[i].id) === String(state.variantId)) return state.variants[i];
      }
      return null;
    }

    function update() {
      var v = selectedVariant();
      var prices = state.variants.map(function (x) { return x.price; }).filter(Number.isFinite);
      if (v && Number.isFinite(v.price)) {
        price.textContent = money.format(v.price);
      } else if (prices.length) {
        var min = Math.min.apply(null, prices);
        var max = Math.max.apply(null, prices);
        price.textContent = min === max ? money.format(min) : money.format(min) + " to " + money.format(max);
      }
      if (v && v.available) {
        link.href = checkoutUrl(v.id, state.qty);
        link.classList.remove("is-soon");
        link.removeAttribute("aria-disabled");
        link.textContent = "Buy now";
      } else {
        link.removeAttribute("href");
        link.classList.add("is-soon");
        link.setAttribute("aria-disabled", "true");
        link.textContent = "Sold out";
      }
    }

    function renderVariants() {
      var previous = state.variantId;
      variantPick.select.textContent = "";
      state.variants.forEach(function (v) {
        var opt = document.createElement("option");
        opt.value = String(v.id);
        opt.textContent = v.available ? v.label : v.label + " (sold out)";
        opt.disabled = !v.available;
        variantPick.select.appendChild(opt);
      });
      var keep = state.variants.filter(function (v) { return String(v.id) === String(previous) && v.available; })[0];
      var first = keep || state.variants.filter(function (v) { return v.available; })[0] || state.variants[0];
      state.variantId = first ? first.id : null;
      if (first) variantPick.select.value = String(first.id);
      variantPick.wrap.hidden = state.variants.length < 2;
      update();
    }

    variantPick.select.addEventListener("change", function () {
      state.variantId = variantPick.select.value;
      update();
    });
    qtyPick.select.addEventListener("change", function () {
      var n = parseInt(qtyPick.select.value, 10);
      state.qty = Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_QTY) : 1;
      update();
    });

    if (!state.variants.length) {
      var soon = document.createElement("button");
      soon.type = "button";
      soon.className = "buy is-soon";
      soon.disabled = true;
      soon.textContent = "Coming soon";
      slot.appendChild(soon);
      return;
    }

    slot.appendChild(picks);
    slot.appendChild(link);
    renderVariants();

    fetchLiveVariants(product).then(function (live) {
      if (!live) return;
      state.variants = live;
      renderVariants();
    });
  }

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
      buildBuyControls(product, index, slot, price);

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

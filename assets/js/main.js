(function () {
  "use strict";
  var WA = document.body.getAttribute("data-wa") || "";

  /* mobile menu */
  var btn = document.getElementById("menu-btn");
  var links = document.getElementById("nav-links");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* mega menu toggle (keyboard + touch) */
  document.querySelectorAll(".has-mega > button").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = b.parentElement;
      var open = li.classList.toggle("open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".has-mega.open").forEach(function (li) {
      if (!li.contains(e.target)) {
        li.classList.remove("open");
        li.querySelector("button").setAttribute("aria-expanded", "false");
      }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.querySelectorAll(".has-mega.open").forEach(function (li) {
        li.classList.remove("open");
        li.querySelector("button").setAttribute("aria-expanded", "false");
      });
    }
  });

  /* category filters (services + portfolio) */
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var target = document.querySelector(group.getAttribute("data-filter-group"));
    if (!target) return;
    group.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
      chip.setAttribute("aria-pressed", "true");
      var cat = chip.getAttribute("data-cat");
      target.querySelectorAll("[data-cat]").forEach(function (item) {
        item.hidden = !(cat === "all" || item.getAttribute("data-cat") === cat);
      });
    });
  });

  /* consultation forms -> WhatsApp */
  document.querySelectorAll("form[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var lines = ["Halo Enjhine Digital Service, saya ingin konsultasi."];
      var map = { nama: "Nama", whatsapp: "No. WhatsApp", email: "Email", layanan: "Layanan", anggaran: "Perkiraan anggaran", pesan: "Kebutuhan" };
      Object.keys(map).forEach(function (k) {
        var v = (d.get(k) || "").toString().trim();
        if (v) lines.push(map[k] + ": " + v);
      });
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
    });
  });

  /* tools */
  function num(id) { var el = document.getElementById(id); return el ? parseFloat(el.value) : NaN; }
  function rp(n) { return "Rp" + Math.round(n).toLocaleString("id-ID"); }
  function f(n, d) { return n.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function out(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }

  var roas = document.getElementById("roas-form");
  if (roas) roas.addEventListener("submit", function (e) {
    e.preventDefault();
    var spend = num("r-spend"), rev = num("r-rev"), margin = num("r-margin");
    if (!(spend > 0) || !(rev >= 0)) return out("roas-out", "Isi biaya iklan dan pendapatan dengan angka yang valid.");
    var r = rev / spend, html = "ROAS: <b>" + f(r, 2) + "x</b><br>Setiap Rp1 iklan menghasilkan Rp" + f(r, 2) + " pendapatan.";
    if (margin > 0 && margin <= 100) {
      var be = 100 / margin;
      html += "<br>ROAS impas (break-even) dengan margin " + margin + "%: <b>" + f(be, 2) + "x</b>. " + (r >= be ? "Iklan Anda sudah di atas titik impas." : "Iklan Anda masih di bawah titik impas.");
    }
    out("roas-out", html);
  });

  var cpa = document.getElementById("cpa-form");
  if (cpa) cpa.addEventListener("submit", function (e) {
    e.preventDefault();
    var spend = num("c-spend"), clicks = num("c-clicks"), conv = num("c-conv"), imp = num("c-imp");
    if (!(spend > 0) || !(clicks > 0)) return out("cpa-out", "Isi biaya iklan dan jumlah klik dengan angka yang valid.");
    var h = "CPC: <b>" + rp(spend / clicks) + "</b>";
    if (imp > 0) h += "<br>CTR: <b>" + f(clicks / imp * 100, 2) + "%</b> &nbsp; CPM: <b>" + rp(spend / imp * 1000) + "</b>";
    if (conv > 0) h += "<br>CPA (biaya per konversi): <b>" + rp(spend / conv) + "</b><br>Conversion rate: <b>" + f(conv / clicks * 100, 2) + "%</b>";
    out("cpa-out", h);
  });

  var utm = document.getElementById("utm-form");
  if (utm) {
    var build = function (e) {
      if (e) e.preventDefault();
      var base = (document.getElementById("u-url").value || "").trim();
      if (!base) return out("utm-note", "Isi URL tujuan terlebih dahulu.");
      var u;
      try { u = new URL(/^https?:\/\//i.test(base) ? base : "https://" + base); } catch (err) { return out("utm-note", "URL tidak valid."); }
      ["source", "medium", "campaign", "term", "content"].forEach(function (k) {
        var v = (document.getElementById("u-" + k).value || "").trim();
        if (v) u.searchParams.set("utm_" + k, v);
      });
      document.getElementById("u-out").value = u.toString();
      out("utm-note", "Tautan siap dipakai. Salin lalu tempel di iklan atau postingan Anda.");
    };
    utm.addEventListener("submit", build);
    var cp = document.getElementById("u-copy");
    if (cp) cp.addEventListener("click", function () {
      var f = document.getElementById("u-out");
      if (!f.value) return;
      f.select();
      (navigator.clipboard ? navigator.clipboard.writeText(f.value) : Promise.reject()).then(function () {
        out("utm-note", "Tautan disalin.");
      }, function () { document.execCommand("copy"); out("utm-note", "Tautan disalin."); });
    });
  }

  /* AdSense slots: only push when a real slot id is set */
  document.querySelectorAll(".ad-slot ins.adsbygoogle").forEach(function (ins) {
    var id = ins.getAttribute("data-ad-slot");
    if (!id || id === "AD_SLOT_ID") return;
    ins.parentElement.classList.add("filled");
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (err) { /* ignore */ }
  });
})();

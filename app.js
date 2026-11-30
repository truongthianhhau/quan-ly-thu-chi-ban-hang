// Sổ Thu Chi Cửa Hàng — lưu dữ liệu bằng localStorage, không cần server.
(function () {
  "use strict";

  const STORAGE_KEY = "so-thu-chi-v1";
  const CATEGORIES = {
    thu: ["Bán hàng", "Thu nợ khách", "Thu khác"],
    chi: ["Nhập hàng", "Mặt bằng", "Điện nước", "Lương nhân viên", "Vận chuyển", "Chi khác"],
  };

  const $ = (id) => document.getElementById(id);
  const fmt = new Intl.NumberFormat("vi-VN");
  const money = (n) => fmt.format(n) + " ₫";

  // ---------- Lưu trữ ----------
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
    } catch (e) {
      alert("Không lưu được dữ liệu trên trình duyệt này.");
    }
  }

  let txs = load();
  let editingId = null;

  // ---------- Tiện ích ngày ----------
  const pad = (n) => String(n).padStart(2, "0");
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const viDate = (s) => s.split("-").reverse().join("/");
  const parseAmount = (s) => Number(String(s).replace(/[^\d]/g, "")) || 0;
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Form ----------
  const form = $("txForm");
  const currentType = () => form.querySelector('input[name="type"]:checked').value;

  function fillCategories(type, selected) {
    $("category").innerHTML = CATEGORIES[type]
      .map((c) => `<option ${c === selected ? "selected" : ""}>${c}</option>`)
      .join("");
  }

  form.querySelectorAll('input[name="type"]').forEach((r) =>
    r.addEventListener("change", () => fillCategories(currentType()))
  );

  // Tự thêm dấu chấm phân cách hàng nghìn khi gõ số tiền
  $("amount").addEventListener("input", (e) => {
    const n = parseAmount(e.target.value);
    e.target.value = n ? fmt.format(n) : "";
  });

  function resetForm() {
    editingId = null;
    form.reset();
    fillCategories("thu");
    $("date").value = todayStr();
    $("formTitle").textContent = "Thêm giao dịch";
    $("submitBtn").textContent = "Lưu";
    $("cancelEdit").hidden = true;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = parseAmount($("amount").value);
    if (amount <= 0) {
      alert("Vui lòng nhập số tiền lớn hơn 0.");
      return;
    }
    const tx = {
      id: editingId || Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      type: currentType(),
      amount,
      category: $("category").value,
      date: $("date").value,
      note: $("note").value.trim(),
    };
    if (editingId) {
      txs = txs.map((t) => (t.id === editingId ? tx : t));
    } else {
      txs.push(tx);
    }
    save();
    // Chuyển sang tháng của giao dịch vừa lưu để người dùng thấy ngay
    $("month").value = tx.date.slice(0, 7);
    resetForm();
    render();
  });

  $("cancelEdit").addEventListener("click", resetForm);

  function startEdit(id) {
    const t = txs.find((x) => x.id === id);
    if (!t) return;
    editingId = id;
    form.querySelector(`input[name="type"][value="${t.type}"]`).checked = true;
    fillCategories(t.type, t.category);
    $("amount").value = fmt.format(t.amount);
    $("date").value = t.date;
    $("note").value = t.note;
    $("formTitle").textContent = "Sửa giao dịch";
    $("submitBtn").textContent = "Cập nhật";
    $("cancelEdit").hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
  }

  function remove(id) {
    if (!confirm("Xóa giao dịch này?")) return;
    txs = txs.filter((t) => t.id !== id);
    save();
    if (editingId === id) resetForm();
    render();
  }

  // ---------- Hiển thị ----------
  function monthTxs() {
    const m = $("month").value;
    return txs.filter((t) => t.date.startsWith(m));
  }

  function setMoney(el, n, signed) {
    el.textContent = (signed && n > 0 ? "+" : "") + money(n);
    el.className = signed ? (n >= 0 ? "pos" : "neg") : "";
  }

  function renderCards(list) {
    const sum = (arr, type) => arr.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
    const inc = sum(list, "thu");
    const exp = sum(list, "chi");
    const today = txs.filter((t) => t.date === todayStr());
    setMoney($("sumIncome"), inc);
    setMoney($("sumExpense"), exp);
    setMoney($("sumProfit"), inc - exp, true);
    setMoney($("sumToday"), sum(today, "thu") - sum(today, "chi"), true);
  }

  function renderTable(list) {
    const type = $("filterType").value;
    const q = $("search").value.trim().toLowerCase();
    const rows = list
      .filter((t) => type === "all" || t.type === type)
      .filter((t) => !q || (t.note + " " + t.category).toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

    $("txBody").innerHTML = rows
      .map(
        (t) => `<tr>
          <td>${viDate(t.date)}</td>
          <td><span class="badge ${t.type}">${t.type === "thu" ? "Thu" : "Chi"}</span></td>
          <td>${escapeHtml(t.category)}</td>
          <td class="note">${escapeHtml(t.note)}</td>
          <td class="num ${t.type === "thu" ? "pos" : "neg"}">${t.type === "thu" ? "+" : "−"}${money(t.amount)}</td>
          <td><div class="row-actions">
            <button class="btn small" data-edit="${t.id}">Sửa</button>
            <button class="btn small danger" data-del="${t.id}">Xóa</button>
          </div></td>
        </tr>`
      )
      .join("");
    $("empty").hidden = rows.length > 0;
  }

  $("txBody").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.edit) startEdit(b.dataset.edit);
    if (b.dataset.del) remove(b.dataset.del);
  });

  function renderChart(list) {
    const canvas = $("dailyChart");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = 220;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const [y, m] = $("month").value.split("-").map(Number);
    const days = new Date(y, m, 0).getDate();
    const inc = new Array(days).fill(0);
    const exp = new Array(days).fill(0);
    list.forEach((t) => {
      const d = Number(t.date.slice(8, 10)) - 1;
      (t.type === "thu" ? inc : exp)[d] += t.amount;
    });
    const max = Math.max(1, ...inc, ...exp);

    const left = 8, bottom = 22, top = 10;
    const plotH = h - bottom - top;
    const slot = (w - left * 2) / days;
    const barW = Math.max(1, slot / 2 - 1);

    ctx.strokeStyle = "#e5e7eb";
    ctx.beginPath();
    ctx.moveTo(left, h - bottom + 0.5);
    ctx.lineTo(w - left, h - bottom + 0.5);
    ctx.stroke();

    for (let i = 0; i < days; i++) {
      const x = left + i * slot;
      const hi = (inc[i] / max) * plotH;
      const he = (exp[i] / max) * plotH;
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(x, h - bottom - hi, barW, hi);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(x + barW + 1, h - bottom - he, barW, he);
      if ((i + 1) % 5 === 0 || i === 0) {
        ctx.fillStyle = "#6b7280";
        ctx.font = "11px system-ui, sans-serif";
        ctx.fillText(String(i + 1), x, h - 6);
      }
    }
  }

  function renderCategories(list) {
    const totals = {};
    list.filter((t) => t.type === "chi").forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const max = entries.length ? entries[0][1] : 1;
    $("categoryBars").innerHTML = entries.length
      ? entries
          .map(
            ([c, v]) => `<div class="cat-row">
              <span>${escapeHtml(c)}</span>
              <div class="cat-track"><div class="cat-fill" style="width:${(v / max) * 100}%"></div></div>
              <span class="num">${money(v)}</span>
            </div>`
          )
          .join("")
      : '<p class="empty">Chưa có khoản chi nào.</p>';
  }

  function render() {
    const list = monthTxs();
    renderCards(list);
    renderTable(list);
    renderChart(list);
    renderCategories(list);
  }

  // ---------- Xuất / sao lưu ----------
  function download(name, content, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  $("exportCsv").addEventListener("click", () => {
    const list = monthTxs().sort((a, b) => a.date.localeCompare(b.date));
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const lines = [["Ngày", "Loại", "Danh mục", "Ghi chú", "Số tiền"].map(q).join(",")];
    list.forEach((t) =>
      lines.push([viDate(t.date), t.type === "thu" ? "Thu" : "Chi", t.category, t.note, t.type === "thu" ? t.amount : -t.amount].map(q).join(","))
    );
    // BOM để Excel đọc đúng tiếng Việt
    download(`thu-chi-${$("month").value}.csv`, "﻿" + lines.join("\r\n"), "text/csv;charset=utf-8");
  });

  $("backup").addEventListener("click", () => {
    download(`sao-luu-thu-chi-${todayStr()}.json`, JSON.stringify(txs, null, 2), "application/json");
  });

  $("restore").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data)) throw new Error();
        const valid = data.filter((t) => t && t.id && (t.type === "thu" || t.type === "chi") && t.amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(t.date));
        if (!confirm(`Khôi phục ${valid.length} giao dịch? Dữ liệu hiện tại sẽ bị thay thế.`)) return;
        txs = valid.map((t) => ({ ...t, note: String(t.note || ""), category: String(t.category || "") }));
        save();
        render();
      } catch (err) {
        alert("File sao lưu không hợp lệ.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  // ---------- Khởi động ----------
  $("month").value = todayStr().slice(0, 7);
  $("month").addEventListener("change", render);
  $("filterType").addEventListener("change", render);
  $("search").addEventListener("input", render);
  window.addEventListener("resize", () => renderChart(monthTxs()));

  resetForm();
  render();
})();

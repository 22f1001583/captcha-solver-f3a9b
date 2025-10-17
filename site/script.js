(function(){
  async function fetchWithTimeout(url, opts, timeoutMs){
    opts = opts || {};
    timeoutMs = timeoutMs || 15000;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, Object.assign({}, opts, { signal: controller.signal }));
      return res;
    } finally { clearTimeout(id); }
  }
  function getParam(name){ return new URLSearchParams(window.location.search).get(name); }

  async function maybeLoadMarkdown(src){
    const out = document.querySelector("#markdown-output");
    if (!out) return;
    const sourceEl = document.querySelector("#markdown-source");
    const labelEl = document.querySelector("#markdown-source-label");
    let text = "";
    if (src){
      const res = await fetchWithTimeout(src);
      text = await res.text();
      if (labelEl) labelEl.textContent = src;
    } else if (window.__ATTACHMENT_TEXT__){
      text = window.__ATTACHMENT_TEXT__;
      if (labelEl) labelEl.textContent = "attachment";
    }
    if (sourceEl) sourceEl.textContent = text;
    if (window.marked){ out.innerHTML = window.marked.parse(text); }
    else { out.textContent = text; }

    const wc = document.querySelector("#markdown-word-count");
    if (wc){
      const words = (text.trim().match(/\S+/g) || []).length;
      wc.textContent = new Intl.NumberFormat().format(words);
    }
    const tabs = document.querySelector("#markdown-tabs");
    if (tabs){
      tabs.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        const tgt = document.querySelector(btn.dataset.target);
        if (!tgt) return;
        document.querySelectorAll("#markdown-output, #markdown-source").forEach(el => el.style.display="none");
        tgt.style.display = "block";
      });
      if (sourceEl) sourceEl.style.display = "none";
    }
  }

  async function maybeComputeSales(src){
    const totalEl = document.querySelector("#total-sales");
    if (!totalEl) return;
    let csv = "";
    if (src){
      const res = await fetchWithTimeout(src);
      csv = await res.text();
    } else if (window.__ATTACHMENT_TEXT__){
      csv = window.__ATTACHMENT_TEXT__;
    }
    const lines = csv.trim().split(/\r?\n/);
    const header = (lines.shift() || "").split(",");
    const idxSales = header.findIndex(h => h.trim().toLowerCase() === "sales");
    const idxProduct = header.findIndex(h => h.trim().toLowerCase() === "product");
    let sum = 0;
    const byProduct = new Map();
    lines.forEach(row => {
      const cols = row.split(",");
      const val = parseFloat(cols[idxSales] || "0");
      sum += val;
      if (idxProduct >= 0){
        const p = cols[idxProduct] || "Unknown";
        byProduct.set(p, (byProduct.get(p) || 0) + val);
      }
    });
    totalEl.textContent = String(sum);
    const tbody = document.querySelector("#product-sales tbody");
    if (tbody && byProduct.size){
      tbody.innerHTML = "";
      for (const [p, v] of byProduct.entries()){
        const tr = document.createElement("tr");
        tr.innerHTML = "<td>"+p+"</td><td>"+v+"</td>";
        tbody.appendChild(tr);
      }
    }
  }

  async function maybeGithubLookup(){
    const out = document.querySelector("#github-created-at");
    if (!out) return;
    const status = document.querySelector("#github-status");
    const setStatus = (m)=>{ if(status) status.textContent = m; };
    const form = document.querySelector("form[id^='github-user-']");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = form.querySelector("input[name='username']").value.trim();
      if (!user) return;
      setStatus("Starting lookup");
      try {
        const token = new URLSearchParams(window.location.search).get("token");
        const headers = token ? { "Authorization": "Bearer " + token } : {};
        const res = await fetchWithTimeout("https://api.github.com/users/" + encodeURIComponent(user), { headers });
        if (!res.ok) throw new Error("GitHub lookup failed");
        const data = await res.json();
        const created = data.created_at;
        const dt = new Date(created);
        const yyyy = dt.getUTCFullYear();
        const mm = String(dt.getUTCMonth()+1).padStart(2,"0");
        const dd = String(dt.getUTCDate()).padStart(2,"0");
        out.textContent = yyyy+"-"+mm+"-"+dd;

        const yearsEl = document.querySelector("#github-account-age");
        if (yearsEl){
          const now = new Date();
          let years = now.getUTCFullYear() - yyyy;
          const mNow = now.getUTCMonth(), dNow = now.getUTCDate();
          if (mNow < dt.getUTCMonth() || (mNow === dt.getUTCMonth() && dNow < dt.getUTCDate())) years -= 1;
          yearsEl.textContent = String(years) + " years";
        }

        setStatus("Success");
        try { localStorage.setItem(form.id, JSON.stringify({ user, created: out.textContent })); } catch(_e){}
      } catch(err){ setStatus("Failed"); }
    });

    try {
      const data = localStorage.getItem(form.id);
      if (data){
        const obj = JSON.parse(data);
        form.querySelector("input[name='username']").value = obj.user || "";
      }
    } catch(_e){}
  }

  (async function init(){
    const urlParam = new URLSearchParams(window.location.search).get("url");
    await maybeLoadMarkdown(urlParam);
    await maybeComputeSales(urlParam);
    await maybeGithubLookup();
  })();
})();
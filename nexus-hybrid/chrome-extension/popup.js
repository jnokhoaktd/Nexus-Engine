let cachedProduct = { reviews: [], product_url: "" };

function showMsg(id, text, isErr = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("err", isErr);
  el.style.display = "block";
}

function callBackend(path, method = "GET", body = null) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "NEXUS_API_CALL", path, method, body }, (res) => {
      resolve(res || { ok: false, error: "Không nhận được phản hồi từ Service Worker." });
    });
  });
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

async function checkHealth() {
  const pill = document.getElementById("connPill");
  const res = await callBackend("/health", "GET");
  if (res.ok && res.data) {
    pill.textContent = `ONLINE • ${res.data.watchlist_count || 0} SKU`;
    pill.classList.add("online");
  } else {
    pill.textContent = "OFFLINE (Chạy Chay-Nexus-Hybrid.bat)";
    pill.classList.remove("online");
  }
}

async function scanActivePage() {
  const tab = await getActiveTab();
  if (!tab || !tab.id) return;
  chrome.tabs.sendMessage(tab.id, { type: "EXTRACT_PRODUCT" }, (res) => {
    if (chrome.runtime.lastError || !res || !res.ok) {
      showMsg("radarStatus", "Trang này chưa được mở trên Shopee/TikTok/Lazada, hoặc bạn hãy F5 trang rồi quét lại.", true);
      return;
    }
    const d = res.data;
    cachedProduct = d;
    document.getElementById("pTitle").value = d.title || "";
    document.getElementById("pPlatform").value = d.platform || "web";
    document.getElementById("pPrice").value = d.current_price || 0;
    document.getElementById("pRating").value = d.rating || 4.8;
    document.getElementById("pSold").value = d.sold_count || 0;
    showMsg("radarStatus", `✅ Đã quét trang (${d.platform.toUpperCase()}) • tìm thấy ${(d.reviews || []).length} review hiển thị.`);
  });
}

async function sendToWatchlist() {
  const payload = {
    sku_group: document.getElementById("pSkuGroup").value.trim() || "SKU-WATCH",
    platform: document.getElementById("pPlatform").value,
    title: document.getElementById("pTitle").value.trim() || "Sản phẩm đối thủ",
    product_url: cachedProduct.product_url || "",
    current_price: Number(document.getElementById("pPrice").value || 0),
    rating: Number(document.getElementById("pRating").value || 4.8),
    sold_count: Number(document.getElementById("pSold").value || 0),
    review_count: (cachedProduct.reviews || []).length,
    reviews: cachedProduct.reviews || [],
    source: "chrome_extension"
  };

  showMsg("radarStatus", "⏳ Đang gửi dữ liệu thật về Nexus Quant...");
  const res = await callBackend("/api/v1/extension/capture-product", "POST", payload);
  if (res.ok && res.data) {
    showMsg(
      "radarStatus",
      `🚀 Thành công! Đã lưu vào Watchlist (${res.data.quant_summary.tracked_products} SP đang theo dõi) + ${res.data.ingested_reviews} review.`
    );
    checkHealth();
  } else {
    showMsg("radarStatus", "❌ Lỗi: " + (res.error || "Hãy chạy Chay-Nexus-Hybrid.bat trước!"), true);
  }
}

async function grabTextFromPage() {
  const tab = await getActiveTab();
  if (!tab || !tab.id) return;
  chrome.tabs.sendMessage(tab.id, { type: "EXTRACT_CUSTOMER_TEXT" }, (res) => {
    if (chrome.runtime.lastError || !res || !res.ok || !res.data.text) {
      showMsg("replyStatus", "Hãy bôi đen bình luận hoặc tin nhắn khách trên trang rồi bấm lại nút Đọc.", true);
      return;
    }
    document.getElementById("rText").value = res.data.text;
    showMsg("replyStatus", "✅ Đã lấy nội dung từ trang! Bấm 'Phân Tích & Sinh Reply'.");
  });
}

async function generateReplies() {
  const text = document.getElementById("rText").value.trim();
  if (!text) return showMsg("replyStatus", "Vui lòng nhập hoặc đọc tin nhắn khách trước!", true);

  showMsg("replyStatus", "⏳ Nexus NLP đang phân tích tiếng lóng & sinh 3 phong cách...");
  const res = await callBackend("/api/v1/chatbot/customer-reply", "POST", { text });
  if (!res.ok || !res.data) {
    return showMsg("replyStatus", "❌ Không kết nối được Backend: " + (res.error || ""), true);
  }

  const d = res.data;
  const slangBar = document.getElementById("slangBar");
  const slangs = (d.detected_slangs || []).map(s => `<b>${s.slang}</b> → ${s.meaning}`).join(" | ");
  slangBar.innerHTML = `Khía cạnh: <b>${d.detected_aspect}</b> | Cảm xúc: <b>${d.detected_sentiment}</b>${slangs ? "<br>🔍 Tiếng lóng: " + slangs : ""}`;
  slangBar.style.display = "block";

  const styles = [
    { key: "professional", title: "👔 Chuyên Nghiệp (Khuyên dùng)", highlight: true },
    { key: "friendly_genz", title: "⚡ Thân Thiện Gen Z", highlight: false },
    { key: "crisis_recovery", title: "🛡️ Xử Lý Khủng Hoảng & Voucher", highlight: false }
  ];

  const box = document.getElementById("replyResults");
  box.innerHTML = "";
  styles.forEach((st) => {
    const rep = (d.suggested_replies && d.suggested_replies[st.key]) || "";
    const card = document.createElement("div");
    card.className = "reply-card" + (st.highlight ? " highlight" : "");
    card.innerHTML = `
      <div class="reply-head">
        <b>${st.title}</b>
        <div style="display:flex; gap:4px;">
          <button class="btn sm primary btn-inject">✍️ Điền</button>
          <button class="btn sm btn-copy">📋 Chép</button>
        </div>
      </div>
      <div class="reply-text"></div>
    `;
    card.querySelector(".reply-text").textContent = rep;
    card.querySelector(".btn-copy").onclick = () => {
      navigator.clipboard.writeText(rep).then(() => showMsg("replyStatus", "📋 Đã sao chép câu trả lời!"));
    };
    card.querySelector(".btn-inject").onclick = async () => {
      const tab = await getActiveTab();
      if (!tab || !tab.id) return;
      chrome.tabs.sendMessage(tab.id, { type: "INJECT_REPLY", text: rep }, (injRes) => {
        if (chrome.runtime.lastError || !injRes || !injRes.ok) {
          showMsg("replyStatus", (injRes && injRes.reason) || "Hãy bấm chuột vào ô trả lời trên trang rồi thử lại!", true);
        } else {
          showMsg("replyStatus", "✅ Đã điền tự động vào ô trả lời! Bạn chỉ cần kiểm tra và bấm Gửi.");
        }
      });
    };
    box.appendChild(card);
  });

  // Đồng thời lưu vào Hộp thư của Nexus Backend để thống kê
  callBackend("/api/v1/inbox/ingest", "POST", {
    platform: document.getElementById("pPlatform").value || "shopee",
    channel_type: "comment",
    sku_code: document.getElementById("pSkuGroup").value.trim() || "SKU-EXT",
    rating: d.detected_sentiment === "positive" ? 5 : 2,
    message_text: text,
    source: "chrome_extension"
  });

  showMsg("replyStatus", `✅ Đã sinh 3 câu trả lời (${d.engine_used})!`);
}

// Tab switching
document.querySelectorAll(".tab").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  };
});

document.getElementById("btnScanPage").onclick = scanActivePage;
document.getElementById("btnSendWatchlist").onclick = sendToWatchlist;
document.getElementById("btnGrabText").onclick = grabTextFromPage;
document.getElementById("btnGenReply").onclick = generateReplies;

document.getElementById("btnSaveCfg").onclick = async () => {
  const val = document.getElementById("cfgApiBase").value.trim().replace(/\/+$/, "");
  const keyVal = document.getElementById("cfgApiKey").value.trim();
  await chrome.storage.local.set({ nexusApiBase: val, nexusApiKey: keyVal });
  showMsg("cfgStatus", "✅ Đã lưu cấu hình bảo mật & URL Backend!");
  checkHealth();
};

document.getElementById("btnOpenHybrid").onclick = async () => {
  const res = await chrome.storage.local.get(["nexusApiBase"]);
  const base = (res.nexusApiBase || "http://127.0.0.1:8000").replace(/\/+$/, "");
  chrome.tabs.create({ url: base + "/nexus#hybrid_hub" });
};

document.getElementById("btnOpenNexus").onclick = async () => {
  const res = await chrome.storage.local.get(["nexusApiBase"]);
  const base = (res.nexusApiBase || "http://127.0.0.1:8000").replace(/\/+$/, "");
  chrome.tabs.create({ url: base + "/nexus" });
};

// Startup
(async () => {
  const res = await chrome.storage.local.get(["nexusApiBase", "nexusApiKey"]);
  if (res.nexusApiBase) document.getElementById("cfgApiBase").value = res.nexusApiBase;
  if (res.nexusApiKey) document.getElementById("cfgApiKey").value = res.nexusApiKey;
  checkHealth();
  scanActivePage();
})();

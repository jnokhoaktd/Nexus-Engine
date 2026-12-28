// Nexus Companion Content Script — Đọc dữ liệu sản phẩm/review thật trên Shopee, TikTok, Lazada, Facebook
// & tự động điền câu trả lời vào ô chat / trả lời đánh giá trên trình duyệt.

(function () {
  function detectPlatform(hostname) {
    const h = hostname.toLowerCase();
    if (h.includes("shopee")) return "shopee";
    if (h.includes("tiktok")) return "tiktok";
    if (h.includes("lazada")) return "lazada";
    if (h.includes("facebook")) return "facebook";
    return "web";
  }

  function parseVndNumber(raw) {
    if (!raw) return 0;
    const text = String(raw).toLowerCase().trim();
    // Xử lý dạng "1,2k", "3.5k", "12k"
    const kMatch = text.match(/([\d.,]+)\s*k/);
    if (kMatch) {
      return Math.round(parseFloat(kMatch[1].replace(",", ".")) * 1000);
    }
    // Lấy số giá đầu tiên nếu có khoảng giá "₫150.000 - ₫195.000"
    const firstPart = text.split("-")[0];
    const digits = firstPart.replace(/[^\d]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  function pickFirstText(selectors) {
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.innerText && el.innerText.trim()) {
        return el.innerText.trim();
      }
    }
    return "";
  }

  function extractProductData() {
    const platform = detectPlatform(location.hostname);
    const url = location.href;

    let title = pickFirstText([
      "h1",
      "[data-sqe='name'] span",
      ".pdp-mod-product-badge-title",
      "meta[property='og:title']"
    ]);
    if (!title) {
      const ogTitle = document.querySelector("meta[property='og:title']");
      title = (ogTitle && ogTitle.content) || document.title || "Sản phẩm chưa rõ tên";
    }

    // Tìm giá bán hiển thị nổi bật
    const priceRaw = pickFirstText([
      ".pqTWkA",
      ".G27FPf",
      ".pdp-price_type_normal",
      "[data-testid='pdp-price']",
      "[class*='price']",
      "[class*='Price']"
    ]);
    let currentPrice = parseVndNumber(priceRaw);
    if (!currentPrice) {
      // Quét fallback tìm ký hiệu ₫ hoặc đ trong vùng trên trang
      const bodySample = (document.body.innerText || "").slice(0, 4000);
      const vndMatch = bodySample.match(/[₫]\s*([\d.]{4,10})|([\d.]{4,10})\s*[đ₫]/);
      if (vndMatch) {
        currentPrice = parseVndNumber(vndMatch[1] || vndMatch[2]);
      }
    }

    // Rating
    const ratingRaw = pickFirstText([
      ".F9RHbS",
      ".score-average",
      "[class*='rating']",
      "[class*='Rating']"
    ]);
    let rating = 4.8;
    const ratMatch = ratingRaw.match(/([1-5][.,]\d)/);
    if (ratMatch) rating = parseFloat(ratMatch[1].replace(",", "."));

    // Lượt bán
    const bodyText = (document.body.innerText || "").slice(0, 6000);
    let soldCount = 0;
    const soldMatch = bodyText.match(/(?:Đã bán|sold)\s*([\d.,]+\s*k?)/i);
    if (soldMatch) soldCount = parseVndNumber(soldMatch[1]);

    // Trích xuất các đánh giá / bình luận đang hiển thị trên trang
    const reviewSelectors = [
      ".shopee-product-rating__main",
      "[class*='review-item']",
      "[class*='ReviewItem']",
      "[class*='comment-content']",
      ".item-content .content"
    ];
    const reviews = [];
    const seen = new Set();
    for (const sel of reviewSelectors) {
      document.querySelectorAll(sel).forEach((node) => {
        const txt = (node.innerText || "").replace(/\s+/g, " ").trim();
        if (txt.length >= 8 && txt.length <= 600 && !seen.has(txt) && reviews.length < 15) {
          seen.add(txt);
          reviews.push({ text: txt, rating: rating >= 4 ? 5 : 3, author: "khach_hang" });
        }
      });
    }

    return {
      platform,
      product_url: url,
      title: title.slice(0, 180),
      current_price: currentPrice,
      rating,
      sold_count: soldCount,
      review_count: reviews.length,
      reviews
    };
  }

  function extractSelectedOrLatestCustomerText() {
    // 1. Ưu tiên đoạn chữ người dùng đang bôi đen trên trang (rất chuẩn khi xem chat/review!)
    const selection = window.getSelection ? window.getSelection().toString().trim() : "";
    if (selection.length >= 3) {
      return { text: selection, source: "selected_text" };
    }
    // 2. Fallback: Lấy bình luận / tin nhắn mới nhất hiển thị trên trang
    const candidates = document.querySelectorAll(
      ".shopee-product-rating__main, [class*='message-text'], [class*='msg-content'], [class*='review-content'], [dir='auto']"
    );
    for (let i = candidates.length - 1; i >= 0; i--) {
      const txt = (candidates[i].innerText || "").trim();
      if (txt.length >= 10 && txt.length <= 400) {
        return { text: txt, source: "page_detected" };
      }
    }
    return { text: "", source: "none" };
  }

  function injectReplyIntoActiveBox(replyText) {
    // Tìm ô nhập đang focus hoặc textarea/contenteditable khả dụng trên trang Seller/Facebook
    let target = document.activeElement;
    const isEditable = (el) =>
      el &&
      (el.tagName === "TEXTAREA" ||
        (el.tagName === "INPUT" && ["text", "search"].includes(el.type)) ||
        el.isContentEditable);

    if (!isEditable(target)) {
      const allBoxes = Array.from(
        document.querySelectorAll("textarea, [contenteditable='true'][role='textbox'], [contenteditable='true']")
      ).filter((el) => el.offsetParent !== null);
      target = allBoxes[allBoxes.length - 1] || null;
    }

    if (!target) {
      return { ok: false, reason: "Không tìm thấy ô nhập tin nhắn/trả lời nào đang mở. Hãy bấm chuột vào ô trả lời trên trang trước!" };
    }

    target.focus();
    if (target.isContentEditable) {
      document.execCommand("selectAll", false, null);
      document.execCommand("insertText", false, replyText);
      target.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      const proto = target.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (setter) setter.call(target, replyText);
      else target.value = replyText;
      target.dispatchEvent(new Event("input", { bubbles: true }));
      target.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "EXTRACT_PRODUCT") {
      sendResponse({ ok: true, data: extractProductData() });
    } else if (msg.type === "EXTRACT_CUSTOMER_TEXT") {
      sendResponse({ ok: true, data: extractSelectedOrLatestCustomerText() });
    } else if (msg.type === "INJECT_REPLY") {
      sendResponse(injectReplyIntoActiveBox(msg.text || ""));
    }
  });
})();

// Nexus Companion Service Worker — Proxy gọi tới Nexus Hybrid Backend (tránh lỗi Mixed-Content)
const DEFAULT_API_BASE = "http://127.0.0.1:8000";

async function getApiBase() {
  const res = await chrome.storage.local.get(["nexusApiBase"]);
  return (res.nexusApiBase || DEFAULT_API_BASE).replace(/\/+$/, "");
}

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === "NEXUS_API_CALL") {
    (async () => {
      try {
        const base = await getApiBase();
        const url = `${base}${request.path}`;
        const options = {
          method: request.method || "GET",
          headers: { "Content-Type": "application/json" }
        };
        if (request.body) {
          options.body = JSON.stringify(request.body);
        }
        const response = await fetch(url, options);
        const data = await response.json();
        sendResponse({ ok: response.ok, status: response.status, data });
      } catch (err) {
        sendResponse({ ok: false, error: err.message || "Không thể kết nối Nexus Hybrid Backend." });
      }
    })();
    return true; // Giữ kênh async mở
  }
});

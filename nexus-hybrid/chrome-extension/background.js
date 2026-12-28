// Nexus Companion Service Worker — Proxy gọi tới Nexus Hybrid Backend (tránh lỗi Mixed-Content)
const DEFAULT_API_BASE = "http://127.0.0.1:8000";

async function getConfig() {
  const res = await chrome.storage.local.get(["nexusApiBase", "nexusApiKey"]);
  return {
    base: (res.nexusApiBase || DEFAULT_API_BASE).replace(/\/+$/, ""),
    apiKey: (res.nexusApiKey || "").trim()
  };
}

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === "NEXUS_API_CALL") {
    (async () => {
      try {
        const { base, apiKey } = await getConfig();
        const url = `${base}${request.path}`;
        const headers = { "Content-Type": "application/json" };
        if (apiKey) headers["X-Nexus-Api-Key"] = apiKey;
        const options = {
          method: request.method || "GET",
          headers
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

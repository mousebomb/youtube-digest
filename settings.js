/**
 * Shared, non-secret configuration helpers.
 *
 * API keys are stored in chrome.storage.local by options.js. This file contains
 * defaults and validation only, so it is safe to publish.
 */
var YTD_SETTINGS = (() => {
  const STORAGE_KEY = "ytd_settings";
  const DEFAULTS = Object.freeze({
    provider: "opencode-go",
    aiApiKey: "",
    aiBaseUrl: "https://opencode.ai/zen/go/v1",
    aiModel: "deepseek-v4.1-flash",
    supadataApiKey: "",
  });

  function isLegacyCustom(input) {
    return !!input && input.provider === "custom";
  }

  function normalize(input = {}) {
    return {
      provider: DEFAULTS.provider,
      aiApiKey: isLegacyCustom(input)
        ? ""
        : typeof input.aiApiKey === "string"
          ? input.aiApiKey.trim()
          : "",
      aiBaseUrl: DEFAULTS.aiBaseUrl,
      aiModel: normalizeModel(input.aiModel),
      supadataApiKey:
        typeof input.supadataApiKey === "string"
          ? input.supadataApiKey.trim()
          : "",
    };
  }

  // 模型 ID 由 OpenCode Go 提供，可能带点、横线、下划线和斜线。
  function normalizeModel(value) {
    const model = typeof value === "string" ? value.trim() : "";
    return /^[A-Za-z0-9._:\/-]{1,128}$/.test(model)
      ? model
      : DEFAULTS.aiModel;
  }

  function migrateLegacyCustom(input = {}) {
    const migrated = isLegacyCustom(input);
    // 旧自定义服务商的模型 ID 不属于 OpenCode Go，迁移时回退到默认模型。
    return {
      settings: normalize(migrated ? { ...input, aiModel: "" } : input),
      migrated,
    };
  }

  function chatCompletionsUrl() {
    return `${DEFAULTS.aiBaseUrl}/chat/completions`;
  }

  function modelsUrl() {
    return `${DEFAULTS.aiBaseUrl}/models`;
  }

  function canonicalYouTubeUrl(videoId) {
    const normalized = String(videoId || "").trim();
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(normalized)) {
      throw new Error("Invalid YouTube video ID.");
    }
    return `https://www.youtube.com/watch?v=${normalized}`;
  }

  return {
    STORAGE_KEY,
    DEFAULTS,
    isLegacyCustom,
    normalize,
    migrateLegacyCustom,
    chatCompletionsUrl,
    modelsUrl,
    normalizeModel,
    canonicalYouTubeUrl,
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = YTD_SETTINGS;
}

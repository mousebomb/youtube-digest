const test = require("node:test");
const assert = require("node:assert/strict");

const settings = require("../settings.js");

test("OpenCode Go defaults use V4.1 Flash", () => {
  const normalized = settings.normalize({
    provider: "unexpected",
    aiApiKey: "  example-key  ",
    aiBaseUrl: "https://api.example.com/v1",
    aiModel: "example-model",
    supadataApiKey: "  example-supadata  ",
  });

  assert.equal(normalized.provider, "opencode-go");
  assert.equal(normalized.aiBaseUrl, "https://opencode.ai/zen/go/v1");
  assert.equal(normalized.aiModel, "example-model");
  assert.equal(normalized.aiApiKey, "example-key");
  assert.equal(normalized.supadataApiKey, "example-supadata");
  assert.equal(
    settings.chatCompletionsUrl(),
    "https://opencode.ai/zen/go/v1/chat/completions",
  );
});

test("legacy custom migration clears only the AI key and is idempotent", () => {
  const legacy = {
    provider: "custom",
    aiApiKey: "custom-secret",
    aiBaseUrl: "https://api.example.com/v1",
    aiModel: "example-model",
    supadataApiKey: " supadata-secret ",
  };
  const first = settings.migrateLegacyCustom(legacy);

  assert.equal(first.migrated, true);
  assert.equal(first.settings.provider, "opencode-go");
  assert.equal(first.settings.aiBaseUrl, settings.DEFAULTS.aiBaseUrl);
  assert.equal(first.settings.aiModel, settings.DEFAULTS.aiModel);
  assert.equal(first.settings.aiApiKey, "");
  assert.equal(first.settings.supadataApiKey, "supadata-secret");

  const second = settings.migrateLegacyCustom(first.settings);
  assert.equal(second.migrated, false);
  assert.deepEqual(second.settings, first.settings);

  const configuredKey = settings.normalize({
    ...first.settings,
    aiApiKey: "new-deepseek-key",
  });
  assert.equal(configuredKey.aiApiKey, "new-deepseek-key");
});

test("a saved OpenCode Go model survives normalization", () => {
  assert.equal(settings.DEFAULTS.aiModel, "deepseek-v4.1-flash");
  assert.equal(
    settings.normalize({ aiModel: "  glm-5.3  " }).aiModel,
    "glm-5.3",
  );
  assert.equal(
    settings.normalize({ aiModel: "bad model with spaces" }).aiModel,
    settings.DEFAULTS.aiModel,
  );
  assert.equal(
    settings.modelsUrl(),
    "https://opencode.ai/zen/go/v1/models",
  );
});

test("Supadata receives a canonical YouTube URL", () => {
  assert.equal(
    settings.canonicalYouTubeUrl("ydTeb_I0b94"),
    "https://www.youtube.com/watch?v=ydTeb_I0b94",
  );
  assert.throws(
    () => settings.canonicalYouTubeUrl('"><script>'),
    /Invalid YouTube video ID/,
  );
});

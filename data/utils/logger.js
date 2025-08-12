// utils/logger.js

export const log = {
  success: (msg, tag = "") => {
    console.log(
      `%c✅ SUCCESS %c${formatTag(tag)}%c ${msg}`,
      "color: green; font-weight: bold;",
      "color: magenta;",
      "color: green;"
    );
  },

  error: (msg, tag = "") => {
    console.error(
      `%c❌ ERROR %c${formatTag(tag)}%c ${msg}`,
      "color: red; font-weight: bold;",
      "color: magenta;",
      "color: red;"
    );
  },

  warn: (msg, tag = "") => {
    console.warn(
      `%c⚠️ WARNING %c${formatTag(tag)}%c ${msg}`,
      "color: orange; font-weight: bold;",
      "color: magenta;",
      "color: orange;"
    );
  },

  info: (msg, tag = "") => {
    console.log(
      `%cℹ️ INFO %c${formatTag(tag)}%c ${msg}`,
      "color: blue; font-weight: bold;",
      "color: magenta;",
      "color: blue;"
    );
  },
};

function formatTag(tag) {
  return tag ? `[${tag}]\t` : "";
}

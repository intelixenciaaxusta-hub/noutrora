export class NoutroraHomeBridgeChild extends JSWindowActorChild {
  _isHomePage() {
    const href = (this.document && this.document.location && this.document.location.href) || "";
    const baseHref = href.split("?")[0].split("#")[0];
    return (
      baseHref.endsWith("/noutrora-overlay/content/home.html") ||
      baseHref === "chrome://noutrora-branding/content/home.html"
    );
  }

  _dispatchSyncMode(mode, translatorLang) {
    const win = this.contentWindow;
    if (!win) return;
    const payload = { mode: mode === "storm" ? "storm" : "calm" };
    if (typeof translatorLang === "string" && translatorLang) {
      payload.translatorLang = translatorLang;
    }
    const cloned =
      typeof Cu !== "undefined" && Cu.cloneInto
        ? Cu.cloneInto(payload, win)
        : payload;
    win.dispatchEvent(
      new win.CustomEvent("noutrora-sync-mode", {
        detail: cloned,
      })
    );
  }

  receiveMessage(message) {
    if (!this._isHomePage()) return;
    if (message.name === "Noutrora:SetPageMode") {
      const mode = message.data && message.data.mode;
      this._dispatchSyncMode(mode);
    }
  }

  _extractDetail(event) {
    let raw = null;
    try {
      raw = event.detail;
    } catch (_) {}
    if ((raw === null || raw === undefined) && typeof Cu !== "undefined" && Cu.waiveXrays) {
      try {
        raw = Cu.waiveXrays(event).detail;
      } catch (_) {}
    }
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw);
      } catch (_) {
        return {};
      }
    }
    return raw && typeof raw === "object" ? raw : {};
  }

  handleEvent(event) {
    if (!this._isHomePage()) {
      return;
    }

    if (event.type === "DOMContentLoaded") {
      this.sendQuery("Noutrora:GetTabMode", {})
        .then((res) => {
          if (res && res.mode) {
            this._dispatchSyncMode(res.mode, res.translatorLang);
          }
        })
        .catch(() => {});
      return;
    }

    const detail = this._extractDetail(event);

    if (event.type === "noutrora-open-storm") {
      this.sendQuery("Noutrora:OpenStorm", {
        url: typeof detail.url === "string" ? detail.url : "",
        inCurrentTab: Boolean(detail.inCurrentTab),
      }).catch(() => {});
      return;
    }

    if (event.type === "noutrora-toggle-mode") {
      const domMode = this.document && this.document.documentElement
        ? this.document.documentElement.getAttribute("data-noutrora-mode")
        : "";
      const targetMode = detail.mode || domMode;
      this.sendQuery("Noutrora:ToggleMode", {
        mode: targetMode === "storm" ? "storm" : "calm",
      }).catch(() => {});
      return;
    }

    if (event.type === "noutrora-set-translator-lang") {
      const lang = typeof detail.lang === "string" ? detail.lang : "gl";
      this.sendQuery("Noutrora:SetTranslatorLang", { lang }).catch(() => {});
      return;
    }

    if (event.type !== "noutrora-site-policy") return;
    if (typeof detail.url !== "string") return;

    this.sendQuery("Noutrora:ApplySitePolicy", {
      url: detail.url,
      allowTracking: Boolean(detail.allowTracking),
      allowAds: Boolean(detail.allowAds),
      allowCookiesBanner: Boolean(detail.allowCookiesBanner),
      allowNotifications: Boolean(detail.allowNotifications),
      allowNoTranslate: Boolean(detail.allowNoTranslate),
    })
      .then((res) => {
        const win = this.contentWindow;
        if (win) {
          const cloned =
            typeof Cu !== "undefined" && Cu.cloneInto
              ? Cu.cloneInto(res, win)
              : res;
          win.dispatchEvent(
            new win.CustomEvent("noutrora-site-policy-result", {
              detail: cloned,
            })
          );
        }
      })
      .catch(() => {});
  }
}

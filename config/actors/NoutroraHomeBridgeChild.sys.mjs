export class NoutroraHomeBridgeChild extends JSWindowActorChild {
  handleEvent(event) {
    if (event.type !== "noutrora-site-policy") return;
    const href = (this.document && this.document.location && this.document.location.href) || "";
    if (
      !href.endsWith("/noutrora-overlay/content/home.html") &&
      href !== "chrome://noutrora-branding/content/home.html"
    ) {
      return;
    }
    const detail = event.detail;
    if (!detail || typeof detail.url !== "string") return;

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

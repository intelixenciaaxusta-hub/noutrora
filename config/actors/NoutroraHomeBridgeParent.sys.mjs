const { AddonManager } = ChromeUtils.importESModule(
  "resource://gre/modules/AddonManager.sys.mjs"
);

function getProfileStorageFile(extId) {
  const file = Services.dirsvc.get("ProfD", Ci.nsIFile);
  file.append("browser-extension-data");
  file.append(extId);
  if (!file.exists()) {
    file.create(Ci.nsIFile.DIRECTORY_TYPE, 0o755);
  }
  file.append("storage.js");
  return file;
}

function readJsonFile(file) {
  if (!file.exists()) return {};
  try {
    const fstream = Cc["@mozilla.org/network/file-input-stream;1"].createInstance(
      Ci.nsIFileInputStream
    );
    const cstream = Cc["@mozilla.org/intl/converter-input-stream;1"].createInstance(
      Ci.nsIConverterInputStream
    );
    fstream.init(file, -1, 0, 0);
    cstream.init(fstream, "UTF-8", 0, 0);
    let data = "";
    const str = {};
    while (cstream.readString(0xffffffff, str) !== 0) {
      data += str.value;
    }
    cstream.close();
    return data.trim() ? JSON.parse(data) : {};
  } catch (_) {
    return {};
  }
}

function writeJsonFile(file, obj) {
  const foStream = Cc["@mozilla.org/network/file-output-stream;1"].createInstance(
    Ci.nsIFileOutputStream
  );
  foStream.init(file, 0x02 | 0x08 | 0x20, 0o644, 0);
  const converter = Cc["@mozilla.org/intl/converter-output-stream;1"].createInstance(
    Ci.nsIConverterOutputStream
  );
  converter.init(foStream, "UTF-8");
  converter.writeString(JSON.stringify(obj));
  converter.close();
}

function updateUblockWhitelist(host, allowAds) {
  const extId = "uBlock0@raymondhill.net";
  const file = getProfileStorageFile(extId);
  const data = readJsonFile(file);
  const currentRaw = typeof data.netWhitelist === "string" ? data.netWhitelist : "";
  const lines = currentRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasHost = lines.includes(host);

  if (allowAds && !hasHost) {
    lines.push(host);
  } else if (!allowAds && hasHost) {
    const filtered = lines.filter((l) => l !== host);
    lines.length = 0;
    lines.push(...filtered);
  } else {
    return false;
  }

  data.netWhitelist = lines.join("\n");
  writeJsonFile(file, data);
  return true;
}

function updateIdcacWhitelist(host, allowCookiesBanner) {
  const extId = "idcac-pub@guus.ninja";
  const file = getProfileStorageFile(extId);
  const data = readJsonFile(file);
  const current = Array.isArray(data.whitelistedDomains)
    ? data.whitelistedDomains.slice()
    : [];
  const hasHost = current.includes(host);

  if (allowCookiesBanner && !hasHost) {
    current.push(host);
  } else if (!allowCookiesBanner && hasHost) {
    const filtered = current.filter((d) => d !== host);
    current.length = 0;
    current.push(...filtered);
  } else {
    return false;
  }

  data.whitelistedDomains = current;
  writeJsonFile(file, data);
  return true;
}

function updateTwpNeverTranslate(host, allowNoTranslate) {
  const extId = "{036a55b4-5e72-4d05-a06c-cba2dfcc134a}";
  const file = getProfileStorageFile(extId);
  const data = readJsonFile(file);
  const current = Array.isArray(data.neverTranslateSites)
    ? data.neverTranslateSites.slice()
    : [];
  const hasHost = current.includes(host);

  if (allowNoTranslate && !hasHost) {
    current.push(host);
  } else if (!allowNoTranslate && hasHost) {
    const filtered = current.filter((d) => d !== host);
    current.length = 0;
    current.push(...filtered);
  } else {
    return false;
  }

  data.neverTranslateSites = current;
  writeJsonFile(file, data);
  return true;
}

async function reloadExtensionIfActive(extId) {
  try {
    const addon = await AddonManager.getAddonByID(extId);
    if (addon && addon.isActive) {
      await addon.reload();
    }
  } catch (_) {}
}

export class NoutroraHomeBridgeParent extends JSWindowActorParent {
  async receiveMessage(message) {
    if (message.name !== "Noutrora:ApplySitePolicy") return null;
    const payload = message.data || {};
    let uri;
    try {
      uri = Services.io.newURI(payload.url);
    } catch (_) {
      return { ok: false, error: "invalid_url" };
    }
    if (uri.scheme !== "http" && uri.scheme !== "https") {
      return { ok: false, error: "unsupported_scheme" };
    }

    const host = uri.host;
    const principal = Services.scriptSecurityManager.createContentPrincipal(uri, {});

    // 1. Escudo de Firefox (Tracking Protection)
    if (payload.allowTracking) {
      Services.perms.addFromPrincipal(
        principal,
        "trackingprotection",
        Services.perms.ALLOW_ACTION
      );
    } else {
      Services.perms.removeFromPrincipal(principal, "trackingprotection");
    }

    // 2. Notificacións do sitio
    if (payload.allowNotifications) {
      Services.perms.addFromPrincipal(
        principal,
        "desktop-notification",
        Services.perms.ALLOW_ACTION
      );
    } else {
      Services.perms.removeFromPrincipal(principal, "desktop-notification");
    }

    // 3. uBlock Origin
    const ublockChanged = updateUblockWhitelist(host, payload.allowAds);
    if (ublockChanged) {
      await reloadExtensionIfActive("uBlock0@raymondhill.net");
    }

    // 4. I Still Don't Care About Cookies
    const idcacChanged = updateIdcacWhitelist(host, payload.allowCookiesBanner);
    if (idcacChanged) {
      await reloadExtensionIfActive("idcac-pub@guus.ninja");
    }

    // 5. Translate Web Pages (TWP)
    const twpChanged = updateTwpNeverTranslate(host, payload.allowNoTranslate);
    if (twpChanged) {
      await reloadExtensionIfActive("{036a55b4-5e72-4d05-a06c-cba2dfcc134a}");
    }

    return { ok: true, host };
  }
}


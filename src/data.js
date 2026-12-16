const localKey = "mio:records:1";
let config, token;
export async function initialize() {
  try {
    const r = await fetch("/api/config");
    if (r.ok && r.headers.get("content-type")?.includes("application/json"))
      config = await r.json();
  } catch {}
}
export function online() {
  return Boolean(config?.supabaseUrl && config?.publishableKey);
}
let pendingSession;
function session() {
  if (!pendingSession)
    pendingSession = loadSession().finally(() => {
      pendingSession = null;
    });
  return pendingSession;
}
async function loadSession() {
  if (token && token.expires_at > Date.now() / 1000 + 60)
    return token.access_token;
  let saved = JSON.parse(localStorage.getItem("mio:session") || "null");
  if (saved?.expires_at > Date.now() / 1000 + 60) {
    token = saved;
    return token.access_token;
  }
  let refresh = Boolean(saved?.refresh_token);
  let path = refresh ? "token?grant_type=refresh_token" : "signup";
  let r = await fetch(config.supabaseUrl + "/auth/v1/" + path, {
    method: "POST",
    headers: {
      apikey: config.publishableKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(
      refresh ? { refresh_token: saved.refresh_token } : { data: {} },
    ),
  });
  if (!r.ok) throw Error("Не удалось открыть личную сессию. Попробуй ещё раз.");
  token = await r.json();
  localStorage.setItem("mio:session", JSON.stringify(token));
  return token.access_token;
}
export async function records(kind, entry) {
  if (online()) {
    const r = await fetch("/api/" + kind, {
      method: entry ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + (await session()),
        "Content-Type": "application/json",
      },
      body: entry ? JSON.stringify(entry) : undefined,
    });
    if (!r.ok)
      throw Error("Запись недоступна. Проверь соединение и попробуй снова.");
    return r.json();
  }
  const key = localKey + ":" + kind;
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  if (entry) {
    const item = {
      ...entry,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify([item, ...list]));
    return item;
  }
  return list;
}

// Keep media on this device even when a remote diary is configured.
export async function mediaEntries(item) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("mio-media", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("entries", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return new Promise((resolve, reject) => {
    const tx = db.transaction("entries", item ? "readwrite" : "readonly");
    const store = tx.objectStore("entries");
    if (item) store.add(item);
    const query = store.getAll();
    tx.oncomplete = () => {
      db.close();
      resolve(query.result);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}

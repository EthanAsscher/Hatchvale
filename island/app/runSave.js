// Only a locally completed input log is held. Every retry is verified against
// the server's own open run before any credit can be granted.
export const saveKey = (keeper, test) => 'vale:finish:' + (test ? 'test:' : 'live:') + keeper;
export function pendingReplay(entry, me) {
  const r = me?.run;
  return !!(
    r &&
    entry &&
    entry.keeper === me.i &&
    r.start === entry.start &&
    r.seed === entry.data?.seed &&
    r.id === entry.pet &&
    r.k === entry.k &&
    Number.isSafeInteger(entry.data.frames) &&
    Array.isArray(entry.data.inputs) &&
    !entry.data.quit &&
    typeof entry.request === 'string' &&
    /^[a-f0-9-]{36}$/.test(entry.request)
  );
}
export function makePending(keeper, r, data) {
  return {
    keeper,
    pet: r.id,
    k: r.k,
    start: r.start,
    request: crypto.randomUUID(),
    data: { seed: r.seed, frames: data.frames, inputs: data.inputs },
  };
}
export function remember(key, value) {
  try {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
export function loadReplay(key, me) {
  try {
    const entry = JSON.parse(sessionStorage.getItem(key));
    if (pendingReplay(entry, me)) return entry;
    if (entry) remember(key, null);
  } catch {}
  return null;
}

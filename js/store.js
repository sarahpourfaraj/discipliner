// The single source of truth. Modules mutate the object returned by get(), then call commit().
import { load, save } from "./storage.js";

let state = load();
const subscribers = new Set();

export const get = () => state;

/** Swap in a completely new state (restore a backup, start over). Call commit() afterwards. */
export const replace = (next) => {
  state = next;
};

/** Called after every commit with (messageKey, savedOk). */
export const subscribe = (fn) => subscribers.add(fn);

/** Persist the current state, then tell subscribers (UI re-renders, shows a toast). */
export function commit(messageKey) {
  const ok = save(state);
  subscribers.forEach((fn) => fn(messageKey, ok));
  return ok;
}

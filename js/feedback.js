// Tiny bits of UI feedback: toast message and confetti.
import { $, el } from "./utils.js";

let timer;

export function toast(text) {
  const box = $("toast");
  box.textContent = text;
  box.classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => box.classList.remove("on"), 2200);
}

const COLORS = ["#ffd84d", "#ff9149", "#f4478e", "#6d4aff", "#38c6d9"];

/** Confetti. Drawn inside an open dialog (top layer) if there is one, otherwise on the page. */
export function party() {
  const host = document.querySelector("dialog[open]") || document.body;
  for (let i = 0; i < 50; i++) {
    const piece = el("i", "confetti");
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = COLORS[i % COLORS.length];
    piece.style.animationDelay = Math.random() * 0.4 + "s";
    host.append(piece);
    setTimeout(() => piece.remove(), 2400);
  }
}

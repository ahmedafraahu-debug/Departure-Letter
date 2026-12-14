// ---------- Elements ----------
const ids = [
  "guest", "villa", "date", "luggage", "checkout",
  "departure", "flight", "host", "survey",
];
const el = {};
ids.forEach((id) => (el[id] = document.getElementById(id)));
const letterEl = document.getElementById("letter");
const toastEl = document.getElementById("toast");
const STORAGE_KEY = "departure-letter-v2";

// Resort names used in the letter text (change here if needed)
const RESORT_NAME = "Hurawalhi Maldives";
const RESORT_SHORT = "Hurawalhi";
const HOST_TITLE = "Island Host";

// ---------- Defaults ----------
function toISO(d) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function defaults() {
  const next = new Date();
  next.setDate(next.getDate() + 7);
  return {
    guest: "Ms. Julie",
    villa: "113",
    date: toISO(next),
    luggage: "15:00",
    checkout: "15:00",
    departure: "16:45",
    flight: "QR 675",
    host: "Afrah",
    survey: true,
  };
}

// ---------- Formatting ----------
function formatDate(iso) {
  if (!iso) return "[date]";
  const [y, m, d] = iso.split("-").map(Number);
  const month = new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long" });
  return `${month} ${String(d).padStart(2, "0")}, ${y}`;
}

function formatTime(t) {
  return t ? `${t}hrs` : "[time]";
}

// ---------- Letter model ----------
// Blocks: title, line, p, table (rows of [label, value]), sign (lines)
function buildBlocks() {
  const v = (id, fallback) => el[id].value.trim() || fallback;
  const resort = RESORT_NAME;
  const short = RESORT_SHORT;

  const blocks = [
    { type: "title", text: "DEPARTURE INFORMATION" },
    { type: "line", bold: true, text: `Villa: ${v("villa", "[Villa]")}` },
    { type: "line", bold: true, text: `Dear ${v("guest", "[Guest]")}` },
    { type: "line", text: `Warm greetings from ${resort}.` },
    {
      type: "p",
      text: `As your time with us comes to an end, we would like to thank you sincerely for choosing to stay with us. It has been a true pleasure having you at ${short}, and we hope you leave with many wonderful memories of your time on the island.`,
    },
    { type: "p", text: "To ensure a smooth and relaxed departure, please find your arrangements below." },
    {
      type: "table",
      rows: [
        ["Departure date:", formatDate(el.date.value)],
        ["Luggage Pick-up:", formatTime(el.luggage.value)],
        ["Villa Check-out:", formatTime(el.checkout.value)],
        [`Scheduled departure from ${short}:`, formatTime(el.departure.value)],
        ["International flight:", v("flight", "[Flight]")],
      ],
    },
  ];

  // Fixed time reminder (airport time is one hour behind the resort)
  blocks.push({
    type: "p",
    text: `A gentle reminder that upon arrival at the airport, you will need to adjust your watch to local time, which is one hour behind ${short} time.`,
  });

  if (el.survey.checked) {
    blocks.push({
      type: "p",
      text: "As we are committed to perfecting our guest experience, we would be deeply grateful if you could share your feedback through a brief survey sent to your email.",
    });
  }

  blocks.push({
    type: "p",
    text: `As you continue your journey, we wish you safe and pleasant travels. We hope you take with you fond memories of ${short} and the warmth of the island. It has been wonderful having you with us, and we look forward to welcoming you back to your island home in the future.`,
  });

  blocks.push({
    type: "sign",
    lines: ["Warm regards,", v("host", "[Host name]").toUpperCase(), HOST_TITLE],
  });

  return blocks;
}

// ---------- Render ----------
function render() {
  const blocks = buildBlocks();
  letterEl.textContent = "";

  // Logo as the letterhead
  const logo = document.createElement("img");
  logo.className = "letter-logo";
  logo.src = "images/image-1-2.jpg";
  logo.alt = "Resort logo";
  letterEl.appendChild(logo);

  blocks.forEach((b) => {
    if (b.type === "table") {
      const wrap = document.createElement("div");
      wrap.className = "schedule";
      b.rows.forEach(([label, value]) => {
        const row = document.createElement("div");
        row.className = "schedule-row";
        const l = document.createElement("span");
        l.textContent = label;
        const r = document.createElement("strong");
        r.textContent = value;
        row.append(l, r);
        wrap.appendChild(row);
      });
      letterEl.appendChild(wrap);
      return;
    }

    const node = document.createElement(b.type === "title" ? "h2" : "p");
    node.className = `letter-${b.type}`;
    if (b.bold) node.classList.add("is-bold");
    if (b.type === "sign") {
      // Host name (second line) is bold
      b.lines.forEach((line, i) => {
        if (i > 0) node.appendChild(document.createTextNode("\n"));
        if (i === 1) {
          const strong = document.createElement("strong");
          strong.textContent = line;
          node.appendChild(strong);
        } else {
          node.appendChild(document.createTextNode(line));
        }
      });
    } else {
      node.textContent = b.text;
    }
    letterEl.appendChild(node);
  });

  // Footer image at the bottom of the letter
  const footer = document.createElement("img");
  footer.className = "letter-footer";
  footer.src = "images/Image-1-3.jpeg";
  footer.alt = "";
  letterEl.appendChild(footer);

  save();
}

// Plain-text version for copy and download
function plainText() {
  return buildBlocks()
    .map((b) => {
      if (b.type === "table") return b.rows.map(([l, v]) => `${l}\t${v}`).join("\n");
      if (b.type === "sign") return b.lines.join("\n");
      return b.text;
    })
    .join("\n\n");
}

// ---------- State ----------
function save() {
  const data = {};
  ids.forEach((id) => {
    data[id] = el[id].type === "checkbox" ? el[id].checked : el[id].value;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function fill(data) {
  ids.forEach((id) => {
    if (el[id].type === "checkbox") el[id].checked = !!data[id];
    else el[id].value = data[id] ?? "";
  });
}

function load() {
  let data = defaults();
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored) data = { ...data, ...stored };
  } catch (e) {}
  fill(data);
}

function toast(msg) {
  toastEl.textContent = msg;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.textContent = ""), 2200);
}

// ---------- Events ----------
ids.forEach((id) => {
  el[id].addEventListener("input", render);
  el[id].addEventListener("change", render);
});

// Share link: the letter data is stored in the link itself
document.getElementById("share").addEventListener("click", async () => {
  const data = {};
  ids.forEach((id) => {
    data[id] = el[id].type === "checkbox" ? el[id].checked : el[id].value;
  });
  const encoded = encodeURIComponent(btoa(encodeURIComponent(JSON.stringify(data))));
  // Base URL without any old hash (works even when origin is "null")
  const base = location.href.split("#")[0];
  const url = `${base}#letter=${encoded}`;

  // Always show the link so it can be copied by hand
  shareUrlEl.value = url;
  shareBoxEl.hidden = false;
  await copyText(url);
});

const shareBoxEl = document.getElementById("shareBox");
const shareUrlEl = document.getElementById("shareUrl");

// Copy with the clipboard API, fall back to selecting the text
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Link copied. Send it to the guest.");
    return;
  } catch (e) {}
  try {
    shareUrlEl.focus();
    shareUrlEl.select();
    shareUrlEl.setSelectionRange(0, text.length);
    if (document.execCommand("copy")) {
      toast("Link copied. Send it to the guest.");
      return;
    }
  } catch (e) {}
  toast("Link created. Select it and copy.");
}

document.getElementById("copyLink").addEventListener("click", () => {
  copyText(shareUrlEl.value);
});

document.getElementById("print").addEventListener("click", () => window.print());

// ---------- Download as image ----------
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Split text into lines that fit the width
function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

// Draws the whole letter; returns its height (dry run = measure only)
function paintLetter(ctx, W, logo, footer, dry) {
  const PAD = 110;
  const CW = W - PAD * 2;
  const FONT = '"Calibri", "Carlito", "Segoe UI", Arial, sans-serif';
  const SIZE = 28;
  const LH = 42;
  const GAP = 26;
  let y = 90;

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#14212e";

  // Letterhead logo
  if (logo) {
    const s = 220;
    if (!dry) ctx.drawImage(logo, (W - s) / 2, y, s, s);
    y += s + 50;
  }

  buildBlocks().forEach((b) => {
    if (b.type === "title") {
      ctx.font = `700 36px ${FONT}`;
      ctx.textAlign = "center";
      if (!dry) ctx.fillText(b.text, W / 2, y + 30);
      ctx.textAlign = "left";
      y += 36 + GAP + 10;
    } else if (b.type === "table") {
      ctx.textAlign = "left";
      const valueX = PAD + 640;
      b.rows.forEach(([label, value]) => {
        ctx.font = `400 ${SIZE}px ${FONT}`;
        const labelLines = wrapText(ctx, label, 590);
        if (!dry) {
          labelLines.forEach((l, i) => ctx.fillText(l, PAD, y + 30 + i * LH));
          ctx.font = `700 ${SIZE}px ${FONT}`;
          ctx.fillText(value, valueX, y + 30);
        }
        y += labelLines.length * LH + 8;
      });
      y += GAP - 8;
    } else if (b.type === "sign") {
      b.lines.forEach((line, i) => {
        ctx.font = `${i === 1 ? 700 : 400} ${SIZE}px ${FONT}`;
        if (!dry) ctx.fillText(line, PAD, y + 30);
        y += LH;
      });
      y += GAP;
    } else {
      ctx.font = `${b.bold ? 700 : 400} ${SIZE}px ${FONT}`;
      wrapText(ctx, b.text, CW).forEach((l) => {
        if (!dry) ctx.fillText(l, PAD, y + 30);
        y += LH;
      });
      y += b.type === "line" ? 8 : GAP;
    }
  });

  // Footer image
  if (footer) {
    y += 20;
    const h = (footer.height / footer.width) * CW;
    if (!dry) ctx.drawImage(footer, PAD, y, CW, h);
    y += h;
  }

  return y + 90;
}

document.getElementById("download").addEventListener("click", async () => {
  const W = 1240;
  const [logo, footer] = await Promise.all([
    loadImage("images/image-1-2.jpg"),
    loadImage("images/Image-1-3.jpeg"),
  ]);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = W;
  canvas.height = paintLetter(ctx, W, logo, footer, true);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paintLetter(ctx, W, logo, footer, false);

  const villa = el.villa.value.trim().replace(/[^\w-]+/g, "") || "guest";
  const name = `departure-letter-villa-${villa}.png`;

  try {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("no blob");

    // Phones: open the share sheet so the image can be saved
    const file = new File([blob], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Departure letter" });
        toast("Image ready.");
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }

    // Desktop: normal file download
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast("Image downloaded.");
  } catch (e) {
    // Last resort: show the image in a new tab to save it by hand
    try {
      const w = window.open("", "_blank");
      if (!w) throw e;
      w.document.write(`<img src="${canvas.toDataURL("image/png")}" style="max-width:100%">`);
      toast("Image opened in a new tab.");
    } catch (err) {
      toast("Could not create the image.");
    }
  }
});

document.getElementById("reset").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  fill(defaults());
  render();
});

// ---------- Switch between edit page and letter ----------
const introEl = document.querySelector(".intro");
const formEl = document.getElementById("form");
const previewEl = document.getElementById("preview");

function showLetter(show) {
  introEl.hidden = show;
  formEl.hidden = show;
  previewEl.hidden = !show;
  window.scrollTo(0, 0);
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  render();
  showLetter(true);
});

document.getElementById("back").addEventListener("click", () => showLetter(false));

// One click from the edit page: build the letter and open the print dialog
document.getElementById("quickPrint").addEventListener("click", () => {
  render();
  showLetter(true);
  setTimeout(() => window.print(), 150);
});

// ---------- Start ----------
load();
render();

// Opened from a shared link: show the letter straight away
if (location.hash.startsWith("#letter=")) {
  try {
    const raw = location.hash.slice("#letter=".length);
    const data = JSON.parse(decodeURIComponent(atob(decodeURIComponent(raw))));
    fill({ ...defaults(), ...data });
    render();
    showLetter(true);
  } catch (e) {}
}

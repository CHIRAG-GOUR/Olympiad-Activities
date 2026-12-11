/**
 * One look for every Olympiad email: navy header, coloured status tag, white card, real button, plain-text twin.
 * Tables and inline styles only, because Gmail and Outlook strip <style> blocks and flexbox.
 */
const APP_URL = (process.env.APP_URL || "https://the-olympiad-dashboard.web.app").replace(/\/$/, "");
const APP_HOST = APP_URL.replace(/^https?:\/\//, "");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const TONES = {
  blue: { bg: "#EAF2FC", fg: "#1C5190", bar: "#2468B2" },
  green: { bg: "#E8F6EF", fg: "#1F7A4F", bar: "#55B987" },
  amber: { bg: "#FEF6E7", fg: "#93590B", bar: "#F0A92E" },
  slate: { bg: "#EEF2F6", fg: "#475467", bar: "#98A2B3" },
};

/** A bulletproof button: works in Outlook (table cell) and on phones (big tap target). */
function button(href, label) {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 22px 0"><tr>
<td style="border-radius:12px;background:#2468B2;box-shadow:0 2px 0 #1C5190"><a href="${esc(href)}" target="_blank" style="display:inline-block;padding:15px 30px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px">${esc(label)} &rarr;</a></td>
</tr></table>
<p style="font-size:12px;line-height:1.5;color:#98A2B3;word-break:break-all;margin:0 0 6px 0">Button not working? Paste this link into your browser:<br><a href="${esc(href)}" style="color:#2468B2">${esc(href)}</a></p>`;
}

/** Label/value rows, e.g. [["Email", "a@b.c"]]. Values are escaped here. */
function details(rows) {
  const tr = rows
    .map(
      ([k, v], i) =>
        `<tr><td style="padding:10px 14px;color:#667085;font-size:13px;width:110px;${i ? "border-top:1px solid #EEF2F6;" : ""}">${esc(k)}</td><td style="padding:10px 14px;font-size:14px;font-weight:700;color:#182338;${i ? "border-top:1px solid #EEF2F6;" : ""}">${esc(v)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #E1E7EF;border-radius:12px;border-collapse:separate;margin:18px 0;background:#FBFCFE">${tr}</table>`;
}

/** Numbered next steps. Items are trusted HTML built by the caller. */
function steps(items) {
  const rows = items
    .map(
      (html, i) =>
        `<tr><td valign="top" style="padding:7px 12px 7px 0;width:26px"><span style="display:inline-block;width:24px;height:24px;line-height:24px;border-radius:12px;background:#EAF2FC;color:#1C5190;font-size:12px;font-weight:800;text-align:center">${i + 1}</span></td><td style="padding:9px 0;font-size:14px;line-height:1.5;color:#344054">${html}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 4px 0">${rows}</table>`;
}

/** A quiet boxed note, for safety or "what this means" lines. Trusted HTML. */
function note(html, tone = "slate") {
  const t = TONES[tone] || TONES.slate;
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0 4px 0"><tr><td style="background:${t.bg};border-left:4px solid ${t.bar};border-radius:8px;padding:12px 14px;font-size:13px;line-height:1.55;color:${t.fg}">${html}</td></tr></table>`;
}

/**
 * `title` is escaped by the caller when it holds user input; `body` is trusted HTML built by the caller.
 * `preheader` is the grey preview line inboxes show next to the subject. `reason` says why this person got the email.
 */
function layout({ title, body, tag, tone = "blue", preheader = "", reason = "" }) {
  const t = TONES[tone] || TONES.blue;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#F4F7FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#182338;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F4F7FB">${esc(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4F7FB;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #E1E7EF;border-radius:20px;overflow:hidden">
<tr><td style="background:#182338;padding:22px 28px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
<td style="width:52px"><img src="${APP_URL}/assets/olympiad-icon.png" width="40" height="40" alt="Olympiad" style="display:block;border-radius:11px;border:0"></td>
<td><div style="font-size:17px;font-weight:800;color:#ffffff;letter-spacing:-0.2px">Olympiad Dashboard</div><div style="font-size:12px;color:#94A3B8;margin-top:2px">Digital Olympiad &middot; Practice &amp; Reports</div></td>
</tr></table></td></tr>
<tr><td style="height:4px;background:${t.bar};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:30px 30px 10px 30px">
${tag ? `<div style="display:inline-block;background:${t.bg};color:${t.fg};font-size:11px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;padding:5px 10px;border-radius:999px;margin-bottom:14px">${esc(tag)}</div>` : ""}
<h1 style="margin:0 0 14px 0;font-size:22px;line-height:1.3;font-weight:800;color:#182338;letter-spacing:-0.3px">${title}</h1>
<div style="font-size:15px;line-height:1.65;color:#344054">${body}</div>
</td></tr>
<tr><td style="padding:22px 30px 26px 30px;border-top:1px solid #EEF2F6;font-size:12px;line-height:1.6;color:#98A2B3">
${reason ? `${esc(reason)}<br>` : ""}Sent by the Olympiad Dashboard &middot; <a href="${APP_URL}" style="color:#2468B2;text-decoration:none">${APP_HOST}</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

/** Plain-text twin of an email's HTML. Mail without one is more often marked as spam. */
function toText(html) {
  const decode = (s) =>
    s.replace(/&nbsp;|&#8203;/g, " ").replace(/&middot;/g, "·").replace(/&rarr;/g, "→").replace(/&mdash;/g, "—")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return decode(
    String(html)
      .replace(/<head[\s\S]*?<\/head>/i, "")
      .replace(/<div style="display:none[\s\S]*?<\/div>/i, "")
      .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
        const l = label.replace(/<[^>]+>/g, "").replace(/\s*&rarr;$/, "").trim();
        return l === href || l === href.replace(/^https?:\/\//, "") ? href : `${l}: ${href}`;
      })
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|h1|tr|div)>/gi, "\n")
      .replace(/<\/td>/gi, " ")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

module.exports = { layout, button, details, steps, note, toText, esc, APP_URL };

/**
 * One look for every Olympiad email: dashboard navy header, blue accent, white card, real button.
 * Tables and inline styles only, because Gmail and Outlook strip <style> blocks and flexbox.
 */
const APP_URL = (process.env.APP_URL || "https://the-olympiad-dashboard.web.app").replace(/\/$/, "");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** A bulletproof button: works in Outlook (table cell) and on phones (big tap target). */
function button(href, label) {
  return `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0"><tr>
<td style="border-radius:12px;background:#2468B2"><a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px">${esc(label)}</a></td>
</tr></table>
<p style="font-size:12px;color:#98A2B3;word-break:break-all;margin:0">Button not working? Paste this link into your browser:<br><a href="${esc(href)}" style="color:#2468B2">${esc(href)}</a></p>`;
}

/** `title` is escaped by the caller when it holds user input; `body` is trusted HTML built by the caller. */
function layout({ title, body }) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#F4F7FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#182338">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4F7FB;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #E1E7EF;border-radius:20px;overflow:hidden">
<tr><td style="background:#182338;padding:24px 28px;border-bottom:3px solid #2468B2">
<table role="presentation" cellspacing="0" cellpadding="0"><tr>
<td style="padding-right:12px"><img src="${APP_URL}/assets/olympiad-icon.png" width="40" height="40" alt="" style="display:block;border-radius:11px;border:0"></td>
<td><div style="font-size:17px;font-weight:800;color:#ffffff">Olympiad Dashboard</div><div style="font-size:12px;color:#94A3B8">Grade 6 Digital Olympiad</div></td>
</tr></table></td></tr>
<tr><td style="padding:28px 28px 8px 28px">
<h1 style="margin:0 0 14px 0;font-size:20px;line-height:1.3;font-weight:800;color:#182338">${title}</h1>
<div style="font-size:15px;line-height:1.6;color:#344054">${body}</div>
</td></tr>
<tr><td style="padding:20px 28px 26px 28px;border-top:1px solid #EEF2F6;font-size:12px;color:#98A2B3">Sent by the Olympiad Dashboard · <a href="${APP_URL}" style="color:#2468B2;text-decoration:none">${APP_URL.replace(/^https?:\/\//, "")}</a></td></tr>
</table></td></tr></table></body></html>`;
}

module.exports = { layout, button, esc };

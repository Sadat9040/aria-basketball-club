/**
 * Aria Basketball Club — transactional email gateway.
 * Deploy as a Web App that executes as the script owner.
 * Store ARIA_EMAIL_GATEWAY_TOKEN in Script Properties; never put it in source.
 */
const OWNER_EMAIL = "asdat21@gmail.com";
const TOKEN_PROPERTY = "ARIA_EMAIL_GATEWAY_TOKEN";

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function safeEqual_(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function validEmail_(value) {
  const email = String(value || "").trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function escapeHtml_(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
  });
}

function sendOnce_(key, seconds, recipient, subject, body, htmlBody) {
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (cache.get(key)) return { ok: false, throttled: true };
    if (MailApp.getRemainingDailyQuota() < 1) {
      return { ok: false, quotaExceeded: true };
    }
    cache.put(key, "1", seconds);
  } finally {
    lock.releaseLock();
  }
  MailApp.sendEmail({
    to: recipient,
    subject: subject,
    body: body,
    htmlBody: htmlBody,
    name: "Aria Basketball Club"
  });
  return { ok: true };
}

function doPost(e) {
  try {
    const expected = PropertiesService.getScriptProperties().getProperty(TOKEN_PROPERTY);
    if (!expected) return json_({ ok: false, error: "gateway_not_configured" });

    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!raw || raw.length > 12000) return json_({ ok: false, error: "invalid_request" });

    const data = JSON.parse(raw);
    if (!safeEqual_(data.token, expected)) {
      return json_({ ok: false, error: "unauthorized" });
    }

    if (data.action === "send_login_code") {
      const recipient = validEmail_(data.email);
      const code = String(data.code || "");
      if (!recipient || !/^\d{6,8}$/.test(code)) {
        return json_({ ok: false, error: "invalid_message" });
      }
      const minutes = Math.min(10, Math.max(3, Number(data.expiresMinutes) || 5));
      const result = sendOnce_(
        "otp:" + recipient,
        60,
        recipient,
        "کد ورود پنل مدیریت کلپ بسکتبال آریا",
        "کد ورود شما: " + code + "\nاین کد تا " + minutes + " دقیقه اعتبار دارد. اگر شما درخواست نداده‌اید، این ایمیل را نادیده بگیرید.",
        "<div style=\"font-family:Arial,sans-serif;line-height:1.8\"><h2>کلپ بسکتبال آریا</h2><p>کد ورود شما:</p><p style=\"font-size:28px;font-weight:bold;letter-spacing:6px\">" + code + "</p><p>این کد تا " + minutes + " دقیقه اعتبار دارد.</p><p>اگر شما درخواست نداده‌اید، این ایمیل را نادیده بگیرید.</p></div>"
      );
      return json_(result);
    }

    if (data.action === "notify_owner_login") {
      const editorEmail = validEmail_(data.editorEmail);
      const role = String(data.role || "").slice(0, 40);
      const timestamp = String(data.timestamp || "").slice(0, 80);
      if (!editorEmail || !timestamp || !["owner", "editor"].includes(role)) {
        return json_({ ok: false, error: "invalid_message" });
      }
      const result = sendOnce_(
        "owner-notice:" + editorEmail,
        5,
        OWNER_EMAIL,
        "ورود مدیر به پنل کلپ بسکتبال آریا",
        "ورود موفق به پنل مدیریت ثبت شد.\nحساب: " + editorEmail + "\nنقش: " + role + "\nتاریخ و ساعت کابل: " + timestamp,
        "<div style=\"font-family:Arial,sans-serif;line-height:1.8\"><h2>ورود موفق به پنل مدیریت</h2><p><b>حساب:</b> " + escapeHtml_(editorEmail) + "</p><p><b>نقش:</b> " + escapeHtml_(role) + "</p><p><b>تاریخ و ساعت کابل:</b> " + escapeHtml_(timestamp) + "</p></div>"
      );
      return json_(result);
    }

    return json_({ ok: false, error: "unsupported_action" });
  } catch (err) {
    return json_({ ok: false, error: "send_failed" });
  }
}


/**
 * Safe manual smoke test. Sends one test email only to the fixed owner address.
 * Select testEmailGateway in the Apps Script editor and click Run.
 * Throttled to one test message every five minutes.
 */
function testEmailGateway() {
  const now = Utilities.formatDate(new Date(), "Asia/Kabul", "yyyy-MM-dd HH:mm:ss");
  const result = sendOnce_(
    "gateway-self-test:" + OWNER_EMAIL,
    300,
    OWNER_EMAIL,
    "آزمایش ارسال ایمیل — کلپ بسکتبال آریا",
    "این یک ایمیل آزمایشی از دروازه ایمیل کلپ بسکتبال آریا است.\nزمان کابل: " + now + "\nاگر این پیام را دریافت کرده‌اید، ارسال ایمیل از Google Apps Script موفق است.",
    "<div style=\\"font-family:Arial,sans-serif;line-height:1.8\\"><h2>کلپ بسکتبال آریا</h2><p>این یک ایمیل آزمایشی است.</p><p>اگر این پیام را دریافت کرده‌اید، ارسال ایمیل از Google Apps Script موفق است.</p><p>زمان کابل: " + now + "</p></div>"
  );
  if (!result.ok) {
    throw new Error(result.throttled ? "A test email was already sent recently. Please wait five minutes." : "Email quota is unavailable.");
  }
  return "Test email sent to " + OWNER_EMAIL;
}

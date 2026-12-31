# Google Apps Script email gateway

This small gateway sends only two transactional email types for the Aria Basketball Club admin login:
- A one-time login code to the account email supplied by the authenticated Cloudflare Worker.
- A successful-login notification to the fixed owner address `asdat21@gmail.com`.

It does not store OTP values. The Cloudflare Worker must generate, hash, expire, rate-limit, and verify login codes.

## Setup (performed by the owner)

1. Sign in to Google using the Gmail account that should send the messages: `asdat21@gmail.com`.
2. Open [Google Apps Script](https://script.google.com/) and create a new standalone project.
3. Copy the contents of `Code.gs` into the editor's `Code.gs` file.
4. In **Project Settings → Script Properties**, add:
   - Property: `ARIA_EMAIL_GATEWAY_TOKEN`
   - Value: a newly generated random secret of at least 32 bytes. Keep it private.
5. In **Project Settings**, enable **Show "appsscript.json" manifest file in editor**. Replace its contents with the repository's `appsscript.json`.
6. Save. To verify email permission and delivery before connecting the website, choose `testEmailGateway` from the function selector and click **Run** once. This sends a single test message only to the fixed owner address `asdat21@gmail.com` (maximum once every five minutes). Confirm it arrives in Inbox or Spam. Then deploy the project as a **Web app**:
   - Execute as: **Me** (the owner account).
   - Who has access: **Anyone** (anonymous access is required because the Cloudflare Worker calls it server-to-server).
7. Google will request permission to send email. Review and authorize it while signed in as the owner.
8. Copy the deployed Web app URL. It should end in `/exec`.

## Important security notes

- Never put the token in this repository, a browser page, or a chat message.
- The same token will later be entered by the owner as a Cloudflare Worker secret named `ARIA_EMAIL_GATEWAY_TOKEN`; the Apps Script URL will be configured as a Worker variable named `ARIA_EMAIL_GATEWAY_URL`.
- Do not send the token to anyone. If it is exposed, replace it in both Script Properties and Cloudflare Worker secrets.
- Keep the project owned by the same Google account that sends the messages. The deployment runs as that account.
- Apps Script and consumer Gmail have daily sending quotas. The gateway fails closed when its daily mail quota is exhausted.
- This gateway is not a newsletter sender and should only be called by the server-side Worker.

## Worker request contract

The Worker sends JSON POST requests to the deployed URL. The token is checked server-side.

Login code:
```json
{
  "token": "<server-side secret>",
  "action": "send_login_code",
  "email": "authorized-account@example.com",
  "code": "123456",
  "expiresMinutes": 5
}
```

Owner notification:
```json
{
  "token": "<server-side secret>",
  "action": "notify_owner_login",
  "editorEmail": "authorized-account@example.com",
  "role": "editor",
  "timestamp": "30/12/2026 23:45:00"
}
```

The Worker must treat a non-`ok` response, a throttle response, or an HTTP/network error as a delivery failure and must not issue a login session until the OTP email has been accepted by the gateway.

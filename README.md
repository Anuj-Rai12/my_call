# Agora Caller (web)

A tiny single-page web app that **places an outgoing audio call through Agora RTC**.
Your Android app joins the same Agora channel and receives the call — no phone numbers, no PSTN.

```
┌─────────────────┐        Agora RTC channel "VT-9082"       ┌──────────────────┐
│  This web app   │  ──────────  audio (mic)  ───────────────▶  │  Your Android    │
│  (caller, UID 1)│  ◀──────────  audio (mic)  ───────────────  │  app (UID 2)     │
└─────────────────┘                                            └──────────────────┘
```

## What you need

| Thing | Notes |
|---|---|
| Agora App ID | Agora Console → your project → **App ID** |
| Temp token | Only if **App Certificate** is enabled on the project. Console → project → **Config** → **Temp Token**. Expires (~24 h). |
| Channel name | Must match the Android app's channel: `VT-9082`. |
| Two different UIDs | e.g. web caller `1`, Android `2`. Duplicate UIDs are rejected. |

## Run it

From this folder:

```powershell
python -m http.server 5173
```

Then open <http://localhost:5173>.

`localhost` counts as a secure origin, so the microphone works there. For any other
host (including your phone over Wi-Fi) the page **must be served over HTTPS**.

### Test from your phone

Easiest is a tunnel that gives you HTTPS:

```powershell
npx --yes localtunnel --port 5173
# or
ngrok http 5173
```

Open the HTTPS URL it prints on the phone's browser.

## Use it

1. Open the page and expand **Connection settings** (it is prefilled with the Android app's
   constant App ID and channel **VT-9082**).
2. Confirm the **App ID**, **channel**, and **temp token** (leave the token empty if your
   project has no App Certificate).
3. Optionally set a **UID** for the web caller (must differ from the Android app's UID).
4. Tap **Start call** and allow microphone access.
5. Status goes `Connecting…` → `Ringing…` (with a soft ringback tone).
6. Open your Android app and have it join the **same channel** with a **different UID**.
7. When its audio arrives the status turns **Connected**, the timer starts, and the
   "Them" level meter moves. Use **Mute** / **Hang up** as needed.

Settings are remembered in `localStorage` (the token is not). You can also prefill
everything from the URL:

```
index.html?appId=YOUR_APP_ID&channel=test-call&uid=1&token=YOUR_TOKEN
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Microphone access was blocked" | Allow mic permission for the site; on phones the page must be **HTTPS**. |
| "Token is invalid or expired" | Generate a new **Temp Token** in the console, or turn off App Certificate for testing. |
| "UID conflict" | Use a UID that is not already in the channel. |
| Ringing forever | The Android app is not in the **same channel**, is using a **different App ID**, or has no mic published. |
| No sound on the phone | Phone volume / silent mode; browsers may block autoplay until you tap the page. |
| Works on desktop, not on phone | You are on `http://` — switch to `https://` (localhost tunnel). |
| "Could not reach Agora" | VPN, firewall, or corporate proxy blocking UDP/WebRTC. |

## Notes

- Audio only. Video would need a camera track and a `<video>` element.
- The temp token is pasted in the browser, so only use it for development. For production,
  generate tokens on a small server instead.
- The page uses Agora RTC SDK `4.24.10` from jsDelivr; no build step and no dependencies.

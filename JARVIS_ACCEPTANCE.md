# JARVIS acceptance checklist

Before public deployment, review legacy auth, client-side Gemini credentials and PC control routes. Run locally with supported model credentials. Never commit tokens. Use HTTPS or localhost.

1. Run frontend build: npm ci && npm run build. In server: npm ci && npm run test:jarvis.
2. Enable owner token as described in JARVIS_SETUP.md. Ask a complex typed question; confirm specialist IDs appear. Restart live voice session and ask a similar question. Verify audio response and specialist trace.
3. With voice idle, enable Hey Aura, grant mic permission and speak the phrase. Verify it stops recognition and starts voice. Test denial and unsupported browsers. This is browser-dependent recognition, not an offline OS-wide wake word.
4. Choose a window for screen capture, review preview, explicitly send it; verify analysis. Discard another preview and verify no upload. Capture is single frame, not continuous streaming.
5. Schedule an advisory task two minutes ahead, refresh results after due time, cancel a second job. Restart backend before a pending job is due. Scheduler requires a running single backend instance and uses SQLite. No live research or external actions are automatically executed.
6. Set AURA_HOME_URL, AURA_HOME_TOKEN, AURA_HOME_ENTITIES on backend, e.g. light.office. Use a dedicated restricted Home Assistant credential and only safe devices. Load list, check state, confirm on/off, verify physical state. Decline confirmation and verify no action. Locks, alarms and other sensitive domains excluded. Do not allowlist switches controlling hazardous equipment.
7. Build and serve via HTTPS; on mobile use browser Add to Home Screen if available. Verify layout, token entry and chat. This is a web app, not a signed native iOS/Android package. No offline caching or background microphone support.
8. Test invalid owner token, denied screen access and failed providers. Verify no credentials in logs or voice context. Review all legacy routes before exposing to internet.

Status: checklist and automated mock tests authored; live acceptance not yet executed.

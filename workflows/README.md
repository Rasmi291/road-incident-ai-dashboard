# n8n Workflows

This folder contains importable n8n workflow JSON files for the Road Incident Analytics Dashboard.

## Files

- `daily_report_workflow.json`: scheduled daily report workflow.
- `high_risk_alert_workflow.json`: high-risk pattern alert workflow.
- `webhook_test_workflow.json`: manual POST test workflow.

## Import Into n8n

1. Open n8n.
2. Go to **Workflows**.
3. Click **Import from File**.
4. Select one JSON file from this folder.
5. Save the imported workflow.
6. Keep it inactive until credentials and URLs are configured.

## Update Localhost URLs

The workflows currently call:

```text
http://127.0.0.1:8010
```

If n8n runs on the same Windows machine, this should work.

If n8n runs in Docker, replace `127.0.0.1` with the host address n8n can reach, commonly:

```text
http://host.docker.internal:8010
```

If FastAPI runs on another machine, replace it with that machine's LAN IP or deployed backend URL.

## Configure Gmail Credentials

The Gmail nodes are disabled and use placeholder credentials.

1. Open the imported workflow.
2. Click the Gmail node.
3. Create or select your Gmail OAuth2 credential.
4. Replace `your-email@example.com` with the real recipient.
5. Enable the Gmail node.
6. Run the workflow manually before activating the schedule.

## Configure Telegram Credentials

The Telegram alert node is disabled and uses placeholder credentials.

1. Create a Telegram bot with BotFather.
2. Add Telegram credentials in n8n.
3. Open the Telegram node.
4. Select your Telegram credential.
5. Replace `PLACEHOLDER_TELEGRAM_CHAT_ID` with your chat ID.
6. Enable the Telegram node.

## Test Each Workflow

### Daily Report

1. Start FastAPI:

```powershell
cd D:\OneDrive\Desktop\road-incident-ai-dashboard\backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8010
```

2. Test the endpoint in a browser:

```text
http://127.0.0.1:8010/automation/daily-report
```

3. In n8n, run the workflow manually from the schedule trigger or execute the HTTP Request node.

### High-Risk Alerts

1. Test the endpoint:

```text
http://127.0.0.1:8010/automation/high-risk-alerts
```

2. Run the workflow manually.
3. Check the IF node output.
4. Enable Gmail or Telegram after credentials are configured.

### Webhook Test

1. Import `webhook_test_workflow.json`.
2. Run the manual trigger.
3. Confirm the HTTP Request node receives:

```json
{
  "status": "received",
  "message": "FastAPI received the n8n webhook test payload."
}
```

## Notes

- Credentials are placeholders only.
- Do not commit real API keys, Gmail OAuth secrets, Telegram tokens, or production URLs.
- Keep FastAPI running before testing local n8n workflows.

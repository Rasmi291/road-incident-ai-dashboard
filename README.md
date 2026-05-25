# Road Incident AI Dashboard

Production-style AI-assisted road incident analytics dashboard using FastAPI, PostgreSQL, React, machine learning, and n8n automation.

## Current Phase

Phase 4 adds ML risk prediction on top of the AI and automation dashboard:

- PostgreSQL database connection
- SQLAlchemy model for incidents
- FastAPI health-check route
- Basic create/list incident APIs
- AI summary endpoint at `/ai/summary`
- Live AI insight card in the React dashboard
- n8n daily report endpoint at `/automation/daily-report`
- n8n high-risk alert endpoint at `/automation/high-risk-alerts`
- n8n webhook test endpoint at `/automation/webhook-test`
- ML risk prediction endpoint at `/ml/predict-risk`
- Trained model saved at `models/risk_model.pkl`
- Experiment notebook at `notebooks/risk_prediction_experiment.ipynb`

## Project Structure

```text
backend/    FastAPI API, database models, schemas, services
frontend/   React dashboard
data/       Local sample CSV/Excel files
models/     Trained ML model files
notebooks/  ML experiments and exploration notebooks
workflows/  n8n workflow exports
```

## Backend Quick Start

```powershell
cd D:\OneDrive\Desktop\road-incident-ai-dashboard\backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Edit `.env` and set your real PostgreSQL password.
For AI summaries, also set:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-5.2
```

If `OPENAI_API_KEY` is empty, the backend returns a safe rule-based fallback summary.

```powershell
uvicorn app.main:app --reload --port 8010
```

Open:

- http://127.0.0.1:8010/
- http://127.0.0.1:8010/health/db
- http://127.0.0.1:8010/ai/summary
- http://127.0.0.1:8010/automation/daily-report
- http://127.0.0.1:8010/automation/high-risk-alerts
- http://127.0.0.1:8010/docs

Train the ML risk model:

```powershell
cd D:\OneDrive\Desktop\road-incident-ai-dashboard\backend
.\venv\Scripts\Activate.ps1
python scripts\train_risk_model.py
```

Test ML prediction from Swagger:

- http://127.0.0.1:8010/docs

Use:

```text
POST /ml/predict-risk
```

Example JSON:

```json
{
  "city": "Kolkata",
  "road_type": "Highway",
  "weather_condition": "Rain",
  "light_condition": "Night"
}
```

Example response:

```json
{
  "predicted_risk_level": "High Risk",
  "confidence": 0.73,
  "explanation": "Kolkata is predicted as high risk because Rain conditions, Night lighting, and Highway road context match known risky patterns."
}
```

### ML Approach and Limitations

The Phase 4 model uses these categorical features:

- city
- road_type
- weather_condition
- light_condition

Because the project does not yet have a real target column such as `severity_score`, `claim_amount`, or verified `risk_level`, the training script creates a rule-based label:

- Rain + Night = High Risk
- Fog + Low Light = High Risk
- Highway + bad weather = High Risk
- Other bad weather = Medium Risk
- Otherwise = Low Risk

The model is useful for demonstrating a production ML workflow, but it should not be treated as a real safety model until trained on a larger labeled dataset with validated outcomes.

## Frontend Quick Start

```powershell
cd D:\OneDrive\Desktop\road-incident-ai-dashboard\frontend
npm install
copy .env.example .env
npm run dev
```

Open:

- http://127.0.0.1:5173

The frontend reads analytics from the FastAPI backend through `VITE_API_BASE_URL`.
For local development, keep the backend running at `http://127.0.0.1:8010`.

## n8n Automation Workflows

Use these FastAPI endpoints from n8n:

- `GET http://127.0.0.1:8010/automation/daily-report`
- `GET http://127.0.0.1:8010/automation/high-risk-alerts`
- `POST http://127.0.0.1:8010/automation/webhook-test`

### Daily Report Email Workflow

1. Add a **Schedule Trigger** node.
2. Set it to run daily, for example every morning at 8:00.
3. Add an **HTTP Request** node.
4. Set method to `GET`.
5. Set URL to `http://127.0.0.1:8010/automation/daily-report`.
6. Add a **Gmail** node.
7. Use fields from the HTTP response:
   - `report.total_incidents`
   - `report.top_affected_city`
   - `report.most_common_weather_condition`
   - `report.most_common_road_type`
   - `report.ai_summary`
   - `report.ai_recommendations`
8. Send the email to the dashboard owner or operations team.

### High-Risk Alert Workflow

1. Add a **Schedule Trigger** node.
2. Run it every 15 minutes, hourly, or daily depending on your use case.
3. Add an **HTTP Request** node.
4. Set method to `GET`.
5. Set URL to `http://127.0.0.1:8010/automation/high-risk-alerts`.
6. Add an **IF** node.
7. Check whether `summary.active_alert_count` is greater than `0`.
8. If true, send alerts with a **Gmail**, **Telegram**, Slack, or SMS node.
9. Include alert fields:
   - `alerts[0].title`
   - `alerts[0].severity`
   - `alerts[0].message`
   - `alerts[0].recommended_action`

### Webhook Test Workflow

1. Add a manual or webhook-style n8n test node.
2. Add an **HTTP Request** node.
3. Set method to `POST`.
4. Set URL to `http://127.0.0.1:8010/automation/webhook-test`.
5. Send a JSON body such as:

```json
{
  "source": "n8n",
  "workflow": "test",
  "message": "hello from n8n"
}
```

6. Confirm the FastAPI response includes `status: received` and echoes the payload.

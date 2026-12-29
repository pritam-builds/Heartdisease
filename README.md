# HeartHealth

HeartHealth is an educational Flask web application for an existing K-Nearest
Neighbors heart disease classifier. The saved model, scaler, feature columns,
and `/predict` API remain in use.

## Model files

Keep these trusted files in the project root beside `app.py`:

- `KNN_heart.pkl`
- `scaler.pkl`
- `columns.pkl`

The app loads the existing model artifacts when `/predict` is called. Do not
load pickle/joblib files from an untrusted source.

## Run locally

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py app.py
```

Open `http://127.0.0.1:5000`. The application includes Home, Assessment,
Dashboard, About, and Contact pages.

## Browser behavior

- The assessment form posts to the existing `/predict` endpoint.
- The dashboard counts only successful model responses in the current tab's
  `sessionStorage`. It stores the result class and timestamp, not form values.
- Theme choice is saved in `localStorage`.
- The contact form performs client-side validation only. No message is sent or
  stored because the project has no email or contact backend.
- Chart.js is loaded from its public CDN for the dashboard chart.

This educational estimate is not a diagnosis or a substitute for professional
medical advice.

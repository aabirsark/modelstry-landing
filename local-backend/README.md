# Local Waitlist Export Backend

A **localhost-only** Python backend (`127.0.0.1:8001`) and CLI script that fetches the last 3 days of Firebase Firestore `waitlist` registrations and generates an Excel (`.xlsx`) spreadsheet with summary tables and embedded charts.

## Setup

1. Create a virtual environment and install dependencies:
   ```bash
   cd local-backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Add your Firebase Admin SDK service account key:
   - In the Firebase Console (**Project Settings → Service Accounts → Generate new private key**) for project `modelstry-b0354`, download the JSON key.
   - Save it as `local-backend/serviceAccountKey.json` (gitignored), **or** set `FIREBASE_SERVICE_ACCOUNT_PATH=/path/to/key.json`.

## Usage

### Option A: Run as a Local HTTP Backend Function
```bash
cd local-backend
source .venv/bin/activate
python server.py
```
Then open or curl:
- `http://127.0.0.1:8001/export-waitlist` (defaults to last 3 days)
- `http://127.0.0.1:8001/export-waitlist?days=7` (custom day window)
- `http://127.0.0.1:8001/health`

### Option B: Run Directly via CLI
```bash
cd local-backend
source .venv/bin/activate
python export_waitlist.py --days 3 --out waitlist-last-3-days.xlsx
```

To test the spreadsheet & charts without Firebase credentials:
```bash
python export_waitlist.py --mock --out sample-waitlist.xlsx
```

## Spreadsheet Contents
- **`Registrations` sheet**: All waitlist submissions from the last `N` days (`ID`, `Registered At (UTC)`, `Date (UTC)`, `Full Name`, `Phone`, `State`, `City`, `Instagram`, `How They Heard`, `Status`).
- **`Summary & Plots` sheet**:
  - KPI summary (`Total Registrations`, `Unique States`, `Unique Cities`)
  - **Daily Registrations** table + Bar Chart
  - **Acquisition Channels** table + Pie Chart
  - **Top States** table + Bar Chart
  - **Top Cities** table + Bar Chart


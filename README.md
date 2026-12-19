# Pova — free, account-free cycle tracking

Next.js 15 / TypeScript. No sign-in, registration, OAuth or Supabase credentials are required for the public tracker.

## Run

```sh
npm install
npm run dev
```

## Features

- Responsive dashboard with light/dark theme.
- Period start/end dates, flow, edit/delete history, and calendar.
- Daily check-ins: symptoms, pain, energy, mood, flow, and journal.
- Cycle interval and symptom-frequency charts, plus estimates based on recent recorded intervals or default settings.
- Daily care checklist saved per date.
- Export local records as JSON and clear all data.

Data stays in this browser's localStorage. It is not synced or encrypted at rest by this app; anyone using the same browser profile may access it. Exports contain sensitive health information. Clearing browser data may erase records.

Legacy Supabase schema and row-level security remain untouched. Prior account records are not made public or imported. Care Circle and simulated AI chat are not part of the public dashboard. Estimates cannot establish fertility or serve as contraception or medical advice.

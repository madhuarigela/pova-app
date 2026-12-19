# Pova — free, account-free cycle tracking

Next.js 15 / TypeScript. Open the dashboard directly. No sign-in, registration, OAuth or Supabase credentials are required for the public tracker.

## Run

```sh
npm install
npm run dev
```

Log a period or edit cycle parameters in Cycle settings. Profile, period and symptom records are saved in the current browser's localStorage. Data is not synced, not encrypted at rest by this app, and may be accessible to anyone using the same browser profile. Clear local data from the dashboard footer. Clearing browser data may also erase records.

Legacy Supabase schema and row-level security remain untouched; prior account records are not made public or automatically migrated. Care Circle sharing is unavailable in account-free mode. Cycle predictions are estimates, not medical advice or contraception.

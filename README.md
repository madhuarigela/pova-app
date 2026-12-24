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
- Optional sleep and water logs, custom symptoms, rolling 30-day summaries, history search and month filters.
- In-app daily and estimated-period reminders, plus generic iCalendar event exports (import into a calendar app for alerts).
- JSON backup and validated restore, CSV report export, and clear all data.

Data stays in this browser's localStorage. It is not synced or encrypted at rest by this app; anyone using the same browser profile may access it. Exports contain sensitive health information. Clearing browser data may erase records.

Legacy Supabase schema and row-level security remain untouched. Prior account records are not made public or imported. Care Circle and simulated AI chat are not part of the public dashboard. Estimates cannot establish fertility or serve as contraception or medical advice.

## App experience

Today, Calendar, Journal, Insights and Settings are distinct app views. Period end logging, recorded/estimated calendar ranges, optional temperature/fluid/LH observations, product-change counts and medication notes are user-entered. The appointment summary can be printed or saved as PDF. It excludes private journal and medication notes unless explicitly included. Fertility observations are not interpreted as confirmed ovulation or safe days. The interface links to NHS cycle information.

## Android APK

The Android package bundles the same tracker components as the web app, without a remote website or login. Android 8.0+ is required. The app has no Internet permission, no cloud backup and stores its records in its own WebView storage. Existing browser records can be transferred via JSON export/restore. Native file pickers support JSON restore and CSV, JSON and calendar export. The report uses the Android print dialog. Reminders remain in-app, not background notifications.

Build a test-signed APK using a JDK, Node.js, Android SDK platform 35 and build-tools 35.0.0:

```sh
npm ci
sdkmanager "platforms;android-35" "build-tools;35.0.0"
bash android-app/build.sh
```

Output: `android-app/build/Pova.apk`. The script creates a test keystore outside the repo. Preserve the same key for test updates; use a separately secured production signing key and release process before Play Store distribution. Never commit private signing keys.

## Contributing

Issues and pull requests are welcome. Use a local installation with fictional test data. Before proposing changes, run `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`. The responsive browser tests can be run with `npm run test:e2e` after installing Playwright's required browsers. Describe the behavior you changed and how you tested it. Do not include real cycle records, medical details, credentials, or private exports in issues or contributions. The public account-free tracker does not require backend credentials; for any work on legacy Supabase functionality, use your own isolated test project, not the existing deployment.

## License

Pova's original project source and documentation are available under the [MIT License](LICENSE). Third-party dependencies and components remain governed by their respective licenses. The license does not grant access to any hosted service, user data, or credentials.

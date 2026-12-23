# BioSync Stack

An offline-first supplement cabinet: dose tracking, an on-device interaction
rules engine, local reminders, barcode scanning and affiliate reorder.

![BioSync on Android: Today, Profile, Settings and Stack Insights](design/app-build-android.png)

_The current Android build._

The repository holds two applications.

| Path      | What it is                                                        |
| --------- | ----------------------------------------------------------------- |
| `src/`    | The original web app — TanStack Start + React + Tailwind (started in Lovable) |
| `mobile/` | The native app — Expo SDK 58 + React Native, built for App Store and Play |

They share no runtime code. The mobile app carries a platform-neutral copy of
the domain logic (`mobile/src/domain`) ported from the web `src/lib` and
`src/utils`; everything else — storage, UI, navigation, notifications — is
native.

## Mobile (the shipping app)

```sh
cd mobile
npm install
npm start
```

- [`mobile/README.md`](mobile/README.md) — architecture and scripts
- [`mobile/docs/UX-UI-AUDIT.md`](mobile/docs/UX-UI-AUDIT.md) — how the shadcn/Tailwind design system was rebuilt natively, and the accessibility issues fixed along the way
- [`mobile/docs/LAUNCH-CHECKLIST.md`](mobile/docs/LAUNCH-CHECKLIST.md) — what remains before a store submission

Monetization is RevenueCat (`react-native-purchases`) with a `pro` entitlement.
The app runs fine without keys configured — it just stays on the free tier.

## Web

```sh
npm i
npm run dev
```

Built with TanStack Start, TypeScript, React and Tailwind CSS. Originally
scaffolded in [Lovable](https://lovable.dev); it is no longer connected, and
the repo is now developed locally and hosted on GitHub.

## Privacy

The web app keeps everything in the browser (IndexedDB) and has no accounts.

The mobile app is local-first: data lives on the device in AsyncStorage and
every feature works without signing in. Accounts are optional and use Supabase.
When someone signs in, their cabinet, dose history, rule settings and reminders
are backed up and synced. Builds without Supabase keys keep accounts switched
off.

Neither app includes analytics.

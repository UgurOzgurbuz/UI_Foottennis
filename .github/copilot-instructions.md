## Quick context for AI coding agents

This is an Expo + React Native app using the Expo Router (file-based routing) and TypeScript.
Keep changes conservative and follow existing folder-level patterns (components, constants, hooks, app/ routing).

Key facts (very short):
- Entry/runtime: `expo-router/entry` is the app main (see `package.json`).
- File-based routing: all app screens live under `app/`. Grouping uses parentheses (eg: `(tabs)`), and `modal.tsx` is registered at the root layout.
- Tabs layout: `app/(tabs)/_layout.tsx` defines tabs. Use `HapticTab` (components/haptic-tab.tsx) as tabBarButton and `IconSymbol` for icons.
- Theming: `constants/theme.ts` defines `Colors` and `Fonts`. `use-color-scheme` hooks are used throughout to pick light/dark values.
- Aliases: imports use `@/` mapped to project root (see `tsconfig.json` -> `paths: { "@/*": ["./*"] }`).

Conventions and concrete examples
- Routing: add a screen file under `app/` to register a route. Example: `app/new-screen.tsx` -> route `/new-screen`. For a tab, add `app/(tabs)/your.tsx` and add a `Tabs.Screen` entry in `app/(tabs)/_layout.tsx` if you need custom options.
- Modal screens: add `app/modal.tsx` (already referenced by `app/_layout.tsx`) to expose a modal route.
- Icons: use `components/ui/icon-symbol.tsx` — pass SF Symbol style names (e.g. `house.fill`) and update the `MAPPING` in that file for Android/web fallbacks.
- Haptics: `components/haptic-tab.tsx` uses `process.env.EXPO_OS` and `expo-haptics` — follow its pattern for platform-conditional behaviour.
- Theming: change colors in `constants/theme.ts`. Components read theme via `use-color-scheme` hook (see `hooks/`).

Build, run and developer workflows
- Install: `npm install`
- Start dev server: `npm start` (alias for `expo start`) or `npx expo start`.
- Platform shortcuts: `npm run android`, `npm run ios`, `npm run web`.
- Reset starter: `npm run reset-project` runs `scripts/reset-project.js`.
- Lint: `npm run lint` (runs `expo lint`). There are no tests in the repo root—avoid creating global test assumptions.

Project patterns to respect
- Keep simple UI primitives in `components/ui/` (IconSymbol, etc.) and higher-level composites in `components/` (e.g., `parallax-scroll-view.tsx`).
- Use `@/` imports (not relative deep paths) to keep refs consistent.
- Root layout imports `react-native-reanimated` side-effect at top of `app/_layout.tsx`; preserve that import when moving code around.
- TypeScript is strict (`tsconfig.json`), so annotate props and avoid implicit any.

Integration points & external deps to be mindful of
- Expo ecosystem: `expo`, `expo-router`, `expo-splash-screen`, `expo-haptics`, `expo-symbols`, `expo-image`.
- React Native Reanimated: imported at root; follow its installation rules if modifying native modules.
- Vector icons & symbol mapping: icons rely on `@expo/vector-icons` and manual mapping in `components/ui/icon-symbol.tsx`.

If you propose a change that touches native or build config, call out these checks explicitly:
- Does it require native build / a dev client? (If yes: document steps to create a dev build.)
- Does it require updating `expo` SDK or `react-native-reanimated` setup? (If yes: include migration steps and verify `app/_layout.tsx` reanimated import.)

Where to look for examples
- Tab + icon usage: `app/(tabs)/_layout.tsx` and `components/ui/icon-symbol.tsx`.
- Theming and color usage: `constants/theme.ts` and `hooks/use-color-scheme.ts`.
- Haptics pattern: `components/haptic-tab.tsx`.

When in doubt, keep changes minimal and add tests or docs in a follow-up PR. Ask the maintainer for environment details (Expo dev client vs Expo Go) if native changes are required.

---
Please review this draft and tell me if you'd like more details on build matrices (CI), platform-specific dev flows, or additional code examples to include.

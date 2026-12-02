# Goated

Goated is an app for tracking your video games.

## Stack

- [Mobile app](apps/mobile) uses Expo, React Native, and TypeScript. Expo Router handles file-based navigation.
- [Shared package](packages/shared) contains TypeScript code shared across the workspace.
- pnpm manages dependencies and links the workspace packages. ESLint and Prettier handle linting and formatting.

## Run locally

Use Node.js 27 (as specified in `.nvmrc`) and pnpm 12.18.0. From the repository root, run the following commands:

```bash
pnpm install
pnpm mobile
```

`pnpm mobile` starts the Expo development server. Press `i` for an iOS simulator or `a` for an Android emulator if you have one set up.

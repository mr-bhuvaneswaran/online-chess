# Online chess

![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)

Two-player chess in the browser. Play both sides on one screen, or send a friend a game code and play online.

## What it does

- **On one screen:** two boards side by side, one for each player. A move on one shows up on the other.
- **Online:** the host gets a six-character code, the guest joins with it or with the link, and each player moves only their own pieces.
- **Refresh-safe:** the position is saved, so reloading the page does not lose the game.
- **Checkmate:** the game ends and offers a new one.

## How it works

```mermaid
sequenceDiagram
  participant H as Host
  participant D as Firebase Realtime Database
  participant G as Guest
  H->>D: Create a game, get a code
  G->>D: Join with the code
  H->>D: Move, saved as the new position
  D-->>G: New position
  G->>D: Move
  D-->>H: New position
```

- On one screen, each board is its own iframe. They pass moves through the page with `postMessage`, and each message is checked before it is used.
- Online, the whole position is stored as one FEN string, so a player who reconnects gets the board as it is now.
- The rules of chess and the checkmate check come from the `ngx-chess-board` library.

The online part is in `src/app/core/services/online-game.service.ts`.

## Run it

Built in 2025 with Angular 16. Needs Node.js 20.

```bash
npm install --force
cp src/environments/firebase.config.example.ts src/environments/firebase.config.ts
npm start
```

Then open http://localhost:4200. `--force` is needed because the Firebase package expects a newer Angular.

Chess on one screen works with the example file as it is. Online games need a Firebase project of your own.

### Add your Firebase details

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a web app to it.
2. Turn on **Realtime Database**.
3. Put the web app's values into `src/environments/firebase.config.ts`. Git ignores this file, so they stay on your machine.
4. Set the database rules. The app has no sign-in, so anyone who knows a game code can read and change that game, and nothing else is open:

```json
{
  "rules": {
    "games": {
      "$code": { ".read": true, ".write": true }
    }
  }
}
```

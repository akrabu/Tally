# Tally

An installable, color-based scorekeeper for 1–12 people. A buildless PWA with no runtime dependencies or server-side personal data.

## Features

The main view is one viewport: two corner controls, a centered player-count shortcut, large colored totals, a draggable ring, and a compact timer. History, games, templates, settings, and manual scoring open in dialogs. The page body does not scroll; longer management dialogs scroll internally. Portrait and landscape layouts accommodate 1–12 players. New scorecards default to three vivid colors; existing saved player colors and scores are preserved.

- Drag any player’s colored dot clockwise around the ring to add, or counterclockwise to subtract. The dot and colored trail follow the pointer, with a live change preview. Release to save one history entry; canceled gestures discard the preview. Taps, +/− buttons, and keyboard shortcuts also work.
- Follow the system light/dark appearance by default, with saved Light and Dark overrides.
- Tap a colored dot to edit its name, exact score, or color. Save applies the edit together; Cancel leaves the game unchanged. Manual scores create undoable score history, while renaming and recoloring preserve earlier event details.
- Tap the centered player count to choose 1–12. New dots receive fresh identities and zero scores. When switching to one player, every dot is shown and the current dot is preselected. For other reductions, choose the departing players and confirm. Removed players remain available in history, undo, and exports.
- Configure score step and negative scores.
- Automatic browser-local saving of multiple games and their complete score histories.
- Audit-friendly undo and per-color history summaries; export history to CSV.
- Save reusable templates with player colors, rules, starting score, and timer duration.
- Import/export settings and full, versioned JSON backups, with validation and confirmation before replacing data.
- A persisted, deadline-based countdown for each game, with pause/reset and a repeating alarm.
- Installable web manifest, app icons, and an offline application shell, including bundled fonts.

## Data and timer behavior

Data lives in localStorage on the current device/browser. Export a full backup to transfer games or protect against cleared browser storage. An unreadable on-device save stays available to download in Settings until a valid backup is explicitly restored. If storage fills up, export the in-memory session before closing. Completed games remain saved and can be reopened. Optional archivedPlayers records preserve removed players; old saves without this field load with an empty archive. Normal scoring targets current players, and score undo can still target removed players.

The countdown derives remaining time from a saved end timestamp, so interval throttling and page refreshes do not accumulate drift. The alarm needs an open app, user-enabled sound, and a browser able to run audio. Mobile operating systems may suspend a background or locked app; an overdue alarm is shown on return. An alarm that arrives during editing opens above the draft. No background notification guarantee is made.

## Development and checks

Serve `dist/` as static files. The hosting manifest selects that directory. No build step is required.

Run `node tests.mjs` for core scoring, persistence, backup validation, timer boundaries, and a seeded sequence of 1,800 mixed player and scoring actions. JavaScript syntax was checked with `node --check`. Additional DOM interaction checks were run in temporary Happy DOM fixtures for the single-screen layout structure, overlays, 1–12 player configurations, direct circular dragging, forms, tap-versus-drag editing, exact manual scores, confirmed roster removal, archived history, concurrent score changes, template creation, game switching, and timer alarm dismissal. Managed preview could not start because the local port was blocked, so real-browser visual and device audio verification remain unverified.

Fonts: DM Sans and Manrope, licensed under SIL Open Font License. License copies are included in `dist/fonts/`.

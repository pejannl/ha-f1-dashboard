# Release notes

## 1.2.2 – 2026-12-28

### Added
- **Favorite driver.** Tap a driver's code in any card to make him the favorite driver; tap him
  again to clear it. The favorite's code is shown in green in all cards, also inside race control
  messages. Works in races, sprints, qualifying and practice.
- Uses F1 Sensor's own favorite driver setting (`select.f1_favorite_driver`, card option `favorite`).
  **Favorite Driver must be enabled in F1 Sensor**; it is off by default.

### Upgrading from 1.2.1
- Replace `f1-dashboard-cards.js` and enable Favorite Driver in F1 Sensor.
  The dashboard configuration does not change.

## 1.2.1 – 2026-12-10

### Changed
- **New font: Barlow Condensed** for all cards (regular to extra bold), a condensed typeface in the style of
  F1 graphics. Table text is slightly larger (15 px) and card titles 16 px, so the narrower letters stay easy
  to read on a 10" tablet.
- The font files ship with the cards in a new `fonts/` folder next to `f1-dashboard-cards.js`
  (Barlow Condensed, SIL Open Font License 1.1, see `fonts/OFL.txt`). If the folder is missing, the cards
  fall back to the device's own font.

### Upgrading from 1.2.0
- Replace `f1-dashboard-cards.js` and add the `fonts` folder (5 font files and `OFL.txt`) next to it.
  The dashboard configuration does not change.

## 1.2.0 – 2026-12-10

### Added
- **Minisectors in the qualifying table.** Under each S1 / S2 / S3 time, `f1-dash-qualifying` now shows a strip of
  small blocks, one per minisector of that sector: purple diamond = fastest overall, green dot = personal best,
  yellow square = recorded, grey = not driven yet. Works live and with F1 Sensor's Replay.
- The data comes straight from F1 Sensor's minisector stream (`f1_sensor/minisectors/subscribe`); no extra entities
  or helpers are needed. The F1 Sensor entry is found automatically; set `f1_entry_id` on the card only if you have
  more than one F1 Sensor entry.
- New card option `minisectors: false` hides the strips.

### Upgrading from 1.1.1
- Replace `f1-dashboard-cards.js`. The dashboard configuration does not change.

## 1.1.1 – 2026-11-29

### Fixed
- **The layout no longer changes after the chequered flag.** F1 Sensor drops the session name as soon as a
  session ends (e.g. *Qualifying* → *unknown* right after Q3), while the dashboard stays in session mode for
  another 15 minutes. During those minutes it fell back to the general layout. The dashboard now keeps the
  layout of the session that just ended until it switches to the between-sessions view.

### Added
- Text helper `input_text.f1_last_session` (*F1 Last Session*) and automation *F1 Last Session* in
  `homeassistant/f1_dashboard_package.yaml`: they keep the name of the last session.

### Changed
- `homeassistant/dashboard.yaml`: the layout conditions use `input_text.f1_last_session` instead of
  `sensor.f1_session_f1_current_session`.

### Upgrading from 1.1.0
- Add the new helper and automation (package users: replace the package file and restart Home Assistant).
- Replace the dashboard configuration with the new `homeassistant/dashboard.yaml`.
- The cards themselves did not change.

## 1.1.0 – 2026-11-12

### Added
- **Kiosk mode toggle.** Tap the main title of the dashboard (the Grand Prix name in the race / qualifying /
  practice header, the session card, or *Upcoming Grand Prix* between sessions) to hide or show Home Assistant's
  top bar and sidebar. New card option `kiosk_toggle: <input_boolean>` on `f1-dash-race-header`,
  `f1-dash-quali-header`, `f1-dash-session` and `f1-dash-next-race`.
- Before switching, the card checks that the [Kiosk Mode](https://github.com/NemesisRE/kiosk-mode) card is
  installed; if not, a short message appears and nothing changes. A missing helper is reported the same way.
- Helper `input_boolean.f1_kiosk_mode` (*F1 Kiosk Mode*) in `homeassistant/f1_dashboard_package.yaml`.
- `homeassistant/dashboard.yaml`: `kiosk_mode` setting (Kiosk Mode v9 template syntax) and `kiosk_toggle`
  on the main column cards.

### Notes
- Kiosk Mode v9 removed `entity_settings`; use the template form shown in the README.
- The helper is shared: every screen showing the dashboard enters / leaves kiosk mode together.
- Tested on Home Assistant 2026.11.

## 1.0.0

- First release installable through HACS / the Marketplace.
- Free Practice view: FP1/FP2/FP3 header, practice timing, tyre statistics and tyres in the side column.
- Race, Qualifying / Sprint Qualifying and between-sessions views, Settings tab (calibration, replay).

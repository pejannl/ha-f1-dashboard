# F1 Dashboard Cards for Home Assistant

[![Open in Marketplace](https://img.shields.io/badge/Open%20in-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://my.home-assistant.io/redirect/hacs_repository/?owner=pejannl&repository=ha-f1-dashboard&category=plugin) [![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/pejannl)

A complete Formula 1 dashboard for Home Assistant, built on the data of the
[F1 Sensor](https://github.com/Nicxe/f1_sensor) integration. All cards share one dark theme, so the
dashboard looks like one piece instead of a collection of different cards.

The dashboard was designed for use on **10" tablets**.

The dashboard switches by itself between:

- **Between sessions** – upcoming Grand Prix with countdown and weekend schedule, season calendar,
  driver and constructor standings, last race results, and the results of the sessions held so far this weekend.
- **Free Practice** – header with FP1/FP2/FP3, time left, track status and weather; timing sorted on
  best lap with gap to P1, interval, laps, sectors of the current lap, last lap and tyre; race control,
  investigations & penalties, team radio, tyre statistics and tyres (current set new/used, tyre of the best lap).
- **Qualifying / Sprint Qualifying** – live timing with Q1–Q3 times, sectors of the current lap
  (purple / green / yellow), last lap, tyres, deleted lap times and a chequered flag once a driver
  has finished his last lap.
- **Race / Sprint** – compact header (lap, track status, weather), race standings with places
  gained/lost, interval and gap, sectors, last and best lap, tyre and age, pit stops, pit lane times
  and penalties; race control, investigations & penalties, team radio (playable, with a team/driver
  filter) and a tyre strategy chart.

A **Settings** tab holds the live delay calibration and the replay controls of F1 Sensor.

Tap the main title (the Grand Prix name, or *Upcoming Grand Prix*) to hide or show Home Assistant's top bar
and sidebar – handy on a TV or a wall tablet (optional, see *Kiosk mode*).

| Race | Qualifying | Free Practice | Between sessions |
|---|---|---|---|
| ![Race](images/race-view.png) | ![Qualifying](images/qualifying.png) | ![Free Practice](images/practice.png) | ![Between sessions](images/between-sessions.png) |

## Requirements

- Home Assistant 2026.1 or newer (tested on 2026.10 and 2026.11).
- [F1 Sensor](https://github.com/Nicxe/f1_sensor) **6.1.0 or newer**, with live data switched on.
  Team radio, pit stop details and replay need F1TV access in F1 Sensor (see *F1 account* below).
- For the favorite driver: **Favorite Driver must be enabled in F1 Sensor** (it is off by default),
  see *Favorite driver* below.
- The helpers `input_boolean.f1_session_active` and `input_text.f1_last_session`, and the automations
  *F1 Session Active Window* and *F1 Last Session* (see `homeassistant/f1_dashboard_package.yaml`).
- The template sensor `sensor.f1_weekend_phase` (see `homeassistant/f1_weekend_phase.yaml`),
  which picks the session results shown between sessions.

No other custom cards (card-mod etc.) are needed. The optional kiosk mode uses the
[Kiosk Mode](https://github.com/NemesisRE/kiosk-mode) card (see *Kiosk mode* below).

## F1 account (optional)

Most of the dashboard works on F1 Sensor's public live timing, without any account:
session, lap counter, track status, safety car, weather, race standings (positions, interval,
gap, sectors, lap times, tyres), qualifying timing, race control, investigations & penalties,
tyre strategy, and everything shown between sessions.

A few parts only get data when F1 Sensor has **F1TV access** (a free Formula 1 account is enough
for these):

- **Team radio** – without access the card shows *No team radio yet*.
- **Pit stop details** – stop count, stationary time and pit lane time in the race standings, and
  the pit stops card. The *Pit* marker itself works without access.
- **Replay** – downloading and playing finished sessions.

Access is set up in F1 Sensor itself, not in this dashboard. See
[F1 Sensor – F1TV Auth](https://nicxe.github.io/f1_sensor/features/f1tv-auth) for how to connect,
what each access level provides, and how the token is renewed. According to that page these
access levels are observations from tests, not guarantees from Formula 1, and the sign-in lasts
about 30 days.

## Favorite driver

Tap a driver's three-letter code in any card (race standings, qualifying, practice, tyres,
results, standings, penalties) to make him your favorite driver; tap him again to clear it.
The favorite's code is shown in green everywhere, also inside the race control messages. This
works in races, sprints, qualifying and practice.

The dashboard uses F1 Sensor's own favorite driver setting (`select.f1_favorite_driver`), so the
same choice is available to your automations.

> **Favorite Driver must be enabled in F1 Sensor.** It is an opt-in feature of F1 Sensor and is
> off by default. Until it is enabled, the codes are shown as normal and tapping one shows the
> message *Favorite driver is not available in F1 Sensor*.

## Installation

Upgrading from 1.1.0? See *Upgrading from 1.1.0* in `CHANGELOG.md`: add the new helper and automation
(step 2) and paste the new dashboard (step 4).

### 1. The cards

**Marketplace (HACS) – one click**

[![Open in Marketplace](https://img.shields.io/badge/Open%20in-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://my.home-assistant.io/redirect/hacs_repository/?owner=pejannl&repository=ha-f1-dashboard&category=plugin)

1. Click the button above. It opens your own Home Assistant on this repository in the Marketplace
   (Home Assistant 2026.11 or newer; HACS on older versions). Confirm adding it as a custom repository
   of type **Dashboard** if asked.
2. Click *Download* and reload the browser. The Marketplace registers the card resource for you
   and offers every new release as an update.
3. Do **not** also add the manual loader below; use one way or the other.

**Manual**
1. Copy `dist/f1-dashboard-cards.js` and `extras/f1-dashboard-loader.js` to
   `/config/www/f1-dashboard-cards/`.
2. Settings → Dashboards → ⋮ → *Resources* → *Add resource*:
   URL `/local/f1-dashboard-cards/f1-dashboard-loader.js`, type **JavaScript module**.
   The loader makes the browser fetch a fresh copy of the cards on every page load, so updates
   show up without clearing the cache.

### 2. Helpers and automations

Use `homeassistant/f1_dashboard_package.yaml` as a package (put it in `/config/packages/` and restart
Home Assistant), or create these in the UI:

1. Settings → Devices & services → Helpers → *Create helper* → **Toggle**, name **F1 Session Active**.
2. *Create helper* → **Text**, name **F1 Last Session** (maximum length 50).
3. Settings → Automations → *Create automation* → ⋮ → *Edit in YAML*: paste the automation
   *F1 Session Active Window* from the package file and save.
4. Do the same for the second automation in that file, *F1 Last Session*.

*F1 Session Active* keeps the dashboard in session mode during a session and for 15 minutes after it.
*F1 Last Session* remembers which session that was, because F1 Sensor drops the session name as soon as
the session ends; without it the layout would change after the chequered flag.

### 3. Weekend phase sensor

Already included if you used the package in step 2. Otherwise add the template sensor from
`homeassistant/f1_weekend_phase.yaml` to `configuration.yaml` (if you already have a `template:`
line, put the sensor under it) and restart Home Assistant.

The sensor shows which session of the Grand Prix weekend has started last: `before_weekend`,
`after_fp1`, `after_fp2`, `after_fp3`, `after_sprint_qualifying`, `after_sprint`,
`after_qualifying` or `after_race`. Between sessions the dashboard uses it to show the results
of that session in the side column.

### 4. The dashboard

Create a new dashboard, open the raw configuration editor and paste `homeassistant/dashboard.yaml`.

### 5. Kiosk mode (optional)

Hides Home Assistant's top bar and sidebar on this dashboard with a tap on the main title.

1. Install **Kiosk Mode** (version 9 or newer) from HACS / the Marketplace.
2. Create the toggle helper **F1 Kiosk Mode** (`input_boolean.f1_kiosk_mode`) – already included in the package of step 2.
3. `homeassistant/dashboard.yaml` already contains the rest:
   ```yaml
   kiosk_mode:
     kiosk: '[[[ is_state("input_boolean.f1_kiosk_mode", "on") ]]]'
   ```
   and `kiosk_toggle: input_boolean.f1_kiosk_mode` on the cards of the main column.

A single tap on the title switches the helper; tap again to bring the bars back. The helper is shared, so every
screen showing the dashboard switches together. If Kiosk Mode is not installed, the tap shows a short message and
changes nothing.

## Entity names

F1 Sensor names its entities in one of two ways, depending on the install:
`sensor.f1_drivers_f1_driver_positions` or `sensor.f1_driver_positions`.
The cards find either one by themselves. The **automations and the weekend phase sensor** use the first style; if yours are the second style,
replace `sensor.f1_session_f1_current_session`, `sensor.f1_session_f1_session_status` and
`sensor.f1_race_f1_next_race` in `homeassistant/f1_dashboard_package.yaml` and
`homeassistant/f1_weekend_phase.yaml`. The dashboard itself only uses the helpers, so it needs no change.

Any card can also be pointed at a specific entity, e.g.:

```yaml
type: custom:f1-dash-race-tower
positions: sensor.my_driver_positions
```

Option names: `session`, `status`, `lap_count`, `track_status`, `weather`, `formation_start`,
`time_remaining`, `safety_car`, `overtake`, `positions`, `drivers`, `tyres`, `pitstops`,
`tyre_stats`, `race_control`, `investigations`, `team_radio`, `three_hour`, `next_race`, `season`,
`season_results`, `last_race`, `sprint_results`, `starting_grid`, `driver_standings`,
`constructor_standings`, `favorite`, plus the calibration and replay entities.

## Cards

| Card | Options |
|---|---|
| `custom:f1-dash-next-race` | `title`, `kiosk_toggle` |
| `custom:f1-dash-calendar` | `title` |
| `custom:f1-dash-standings` | `kind: drivers \| constructors`, `title` |
| `custom:f1-dash-results` | `source: last_race \| sprint`, `title` |
| `custom:f1-dash-grid` | `title` (qualifying result / starting grid) |
| `custom:f1-dash-session` | session header for practice, `kiosk_toggle` |
| `custom:f1-dash-timing` | `mode: race \| results`, `history` (number of earlier laps), `title` |
| `custom:f1-dash-conditions` | `title` |
| `custom:f1-dash-qualifying` | `title` |
| `custom:f1-dash-quali-header` | header for qualifying (Q1–Q3 / SQ1–SQ3) and free practice (FP1–FP3), with time left, `kiosk_toggle` |
| `custom:f1-dash-practice` | `title` (free practice timing) |
| `custom:f1-dash-tyres` | `title` (current tyre, and the tyre of the best lap / each qualifying part) |
| `custom:f1-dash-race-header` | `kiosk_toggle` |
| `custom:f1-dash-race-tower` | `title` |
| `custom:f1-dash-race-control` | `max` (messages kept, default 10), `visible` (shown before scrolling), `title` |
| `custom:f1-dash-investigations` | `max_height` (px, then scrolls), `title` |
| `custom:f1-dash-team-radio` | `max` (default 10), `visible` (default 4), `title` |
| `custom:f1-dash-strategy` | `title` |
| `custom:f1-dash-pitstops` | `title` |
| `custom:f1-dash-tyre-stats` | `title` |
| `custom:f1-dash-banner` | safety car / red flag banner (not used in the default dashboard) |
| `custom:f1-dash-calibration` | `title` |
| `custom:f1-dash-replay` | `title` |

## Good to know

- `kiosk_toggle: <input_boolean>` (on the cards marked above): tapping the card's title switches that helper.
  Used for kiosk mode; it checks first that the Kiosk Mode card is installed.

- F1 Sensor only keeps the last few race control messages and team radio clips, and it only
  reports the current tyre. The cards therefore collect messages, clips, tyre stints, sector times
  and pit stops **in the browser** (local storage) during a session. A browser that opens the
  dashboard halfway through a race starts with what F1 Sensor still has; earlier stints show as
  hatched bars.
- Live data stays on screen for 15 minutes after a session ends, in the layout of that session.
- Places gained/lost use the grid position F1 Sensor reports. When a replay is started halfway a
  race, F1 Sensor has not seen the start and the column shows no changes.
- The cards use the **Barlow Condensed** font, which ships with the cards in the `fonts/` folder
  next to `f1-dashboard-cards.js` (SIL Open Font License 1.1, see `fonts/OFL.txt`). If that folder
  is missing, the cards fall back to the device's own font.

## Support

If you enjoy this dashboard, you can buy me a coffee:

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/pejannl)

## Disclaimer

This is an unofficial project. It is not associated with Formula 1 companies.
F1, FORMULA ONE, FORMULA 1, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are
trade marks of Formula One Licensing B.V. All timing data, images and audio come from the
F1 Sensor integration at runtime; none are included in this repository.

## Credits

Data: [F1 Sensor](https://github.com/Nicxe/f1_sensor) by Nicxe.

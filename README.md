# F1 Dashboard Cards for Home Assistant

A complete Formula 1 dashboard for Home Assistant, built on the data of the
[F1 Sensor](https://github.com/Nicxe/f1_sensor) integration. All cards share one dark theme, so the
dashboard looks like one piece instead of a collection of different cards.

The dashboard switches by itself between:

- **Between sessions** – upcoming Grand Prix with countdown and weekend schedule, season calendar,
  driver and constructor standings, last race results, and the results of the sessions held so far this weekend.
- **Practice** – session header, lap times, track conditions, race control, pit stops and tyre statistics.
- **Qualifying / Sprint Qualifying** – live timing with Q1–Q3 times, sectors of the current lap
  (purple / green / yellow), last lap, tyres, deleted lap times and a chequered flag once a driver
  has finished his last lap.
- **Race / Sprint** – compact header (lap, track status, weather), race standings with places
  gained/lost, interval and gap, sectors, last and best lap, tyre and age, pit stops, pit lane times
  and penalties; race control, investigations & penalties, team radio (playable, with a team/driver
  filter) and a tyre strategy chart.

A **Settings** tab holds the live delay calibration and the replay controls of F1 Sensor.

| Race | Qualifying | Between sessions |
|---|---|---|
| ![Race](images/race-view.png) | ![Qualifying](images/qualifying.png) | ![Between sessions](images/between-sessions.png) |

## Requirements

- Home Assistant 2026.1 or newer (tested on 2026.10).
- [F1 Sensor](https://github.com/Nicxe/f1_sensor) **6.1.0 or newer**, with live data switched on.
  Team radio, pit stop details and replay need F1TV access in F1 Sensor (see *F1 account* below).
- The helper `input_boolean.f1_session_active` and the automation *F1 Session Active Window*
  (see `homeassistant/f1_dashboard_package.yaml`).
- The template sensor `sensor.f1_weekend_phase` (see `homeassistant/f1_weekend_phase.yaml`),
  which picks the session results shown between sessions.

No other custom cards (card-mod etc.) are needed.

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

## Installation

### 1. The cards

**HACS (custom repository)**
1. HACS → ⋮ → *Custom repositories* → add this repository's URL, type **Dashboard**.
2. Install *F1 Dashboard Cards*. HACS registers the resource for you.

**Manual**
1. Copy `dist/f1-dashboard-cards.js` and `extras/f1-dashboard-loader.js` to
   `/config/www/f1-dashboard-cards/`.
2. Settings → Dashboards → ⋮ → *Resources* → *Add resource*:
   URL `/local/f1-dashboard-cards/f1-dashboard-loader.js`, type **JavaScript module**.
   The loader makes the browser fetch a fresh copy of the cards on every page load, so updates
   show up without clearing the cache.

### 2. Helper and automation

Use `homeassistant/f1_dashboard_package.yaml` as a package, or create the toggle helper
*F1 Session Active* and the automation from that file in the UI.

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

## Entity names

F1 Sensor names its entities in one of two ways, depending on the install:
`sensor.f1_drivers_f1_driver_positions` or `sensor.f1_driver_positions`.
The cards find either one by themselves. The **dashboard conditions, the automation and the weekend phase sensor** use
the first style; if yours are the second style, replace `sensor.f1_session_f1_current_session`,
`sensor.f1_session_f1_session_status` and `sensor.f1_race_f1_next_race` in those files.

Any card can also be pointed at a specific entity, e.g.:

```yaml
type: custom:f1-dash-race-tower
positions: sensor.my_driver_positions
```

Option names: `session`, `status`, `lap_count`, `track_status`, `weather`, `formation_start`,
`time_remaining`, `safety_car`, `overtake`, `positions`, `drivers`, `tyres`, `pitstops`,
`tyre_stats`, `race_control`, `investigations`, `team_radio`, `three_hour`, `next_race`, `season`,
`season_results`, `last_race`, `sprint_results`, `starting_grid`, `driver_standings`,
`constructor_standings`, plus the calibration and replay entities.

## Cards

| Card | Options |
|---|---|
| `custom:f1-dash-next-race` | `title` |
| `custom:f1-dash-calendar` | `title` |
| `custom:f1-dash-standings` | `kind: drivers \| constructors`, `title` |
| `custom:f1-dash-results` | `source: last_race \| sprint`, `title` |
| `custom:f1-dash-grid` | `title` (qualifying result / starting grid) |
| `custom:f1-dash-session` | session header for practice |
| `custom:f1-dash-timing` | `mode: race \| results`, `history` (number of earlier laps), `title` |
| `custom:f1-dash-conditions` | `title` |
| `custom:f1-dash-qualifying` | `title` |
| `custom:f1-dash-race-header` | – |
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

- F1 Sensor only keeps the last few race control messages and team radio clips, and it only
  reports the current tyre. The cards therefore collect messages, clips, tyre stints, sector times
  and pit stops **in the browser** (local storage) during a session. A browser that opens the
  dashboard halfway through a race starts with what F1 Sensor still has; earlier stints show as
  hatched bars.
- Live data stays on screen for 15 minutes after a session ends.
- Places gained/lost use the grid position F1 Sensor reports. When a replay is started halfway a
  race, F1 Sensor has not seen the start and the column shows no changes.
- The dashboard uses the *Formula1* font when it is available in the browser and falls back to a
  standard font otherwise. The font is not included.

## Disclaimer

This is an unofficial project. It is not associated with Formula 1 companies.
F1, FORMULA ONE, FORMULA 1, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are
trade marks of Formula One Licensing B.V. All timing data, images and audio come from the
F1 Sensor integration at runtime; none are included in this repository.

## Credits

Data: [F1 Sensor](https://github.com/Nicxe/f1_sensor) by Nicxe.

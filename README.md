# ha-outdoor-panel

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-outdoor-panel/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-outdoor-panel/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-outdoor-panel/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-outdoor-panel/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-outdoor-panel/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-outdoor-panel/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-outdoor-panel)](https://github.com/juju35/ha-outdoor-panel/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-outdoor-panel/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/custom_components/outdoor_panel/brand/icon.png" alt="Outdoor Panel" width="120"></p>

Home Assistant integration that adds an **Outdoor** panel to the sidebar: the vegetable garden, the greenhouse, the compost, the chicken coop, the beehives, the pool, the mower, the pumps, the watering and the frost on one page, with an illustrated plan of the garden and what there is to do today. It reads the entities you already have and needs no account of its own.

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-overview.png" alt="Overview tab" width="600"></p>

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-outdoor-panel&category=integration)

## Features

### Overview

- **The plan of the garden**, drawn with the zones found at your home, each placed by itself with its state in one line; a click opens its tab. The drawings follow the devices: the coop's door, the greenhouse's vent, the pool's cover, the mower at work. By night with a dark theme
- **The day outside**: what ran since midnight, hour by hour (mower, pool pump, vent, coop door, watering, pumps), and what is known to come (the sunset for the coop's door, the mower's next start)
- **Today outside**: what there is to do, the alerts first, each with its action
- **Watering**, rain tank and the **weather** of the next days

### Garden

- The vegetable garden, the greenhouse and the compost, illustrated, with their measures and their buttons
- A **season calendar** of the crops you pick (18 crops; six months later in the southern hemisphere), your garden's to-do list, the soil moisture of each sensor, the outdoor plants and the harvest

### Animals

- The **chicken coop**: its door, the eggs of the day and of the week, the feed and water levels
- The **beehives**: the weight of each hive and its curve over 30 days, the temperature, the humidity and the activity

### Pool

- The water against its ideal ranges (pH, ORP, free chlorine, salt), its temperature over 7 days, today's filtration against its target, the heat pump, the electrolyser, the robot, the light and the cover

### Equipment

- The mower, the water pumps, the outdoor lights and the batteries, the lowest first

### Alerts

They come first in **Today outside**, are counted on the panel's sidebar item, and can be sent to your phones, once each, in the language of Home Assistant:

| Alert | When |
|---|---|
| Frost tonight | The forecast's low of the night is at or below your threshold (1 °C) |
| Coop still open | The door is open 30 minutes after sunset (adjustable) |
| Possible swarm | A hive lost 1.5 kg or more within 24 hours |
| Mower stuck | The mower reports an error |
| High water | A pump's alarm is on, or its pit is 85 % full or more |
| Pump running without a stop | Its running sensor has been on for 30 minutes |
| Dry soil | A soil sensor of the garden is under your threshold (30 %) |

The compost to turn, a dry greenhouse and a pool out of its ranges are listed too, without a notification.

## Supported integrations

The panel is not tied to a brand: it works with any integration providing these entities.

| Zone | Entities |
|---|---|
| Vegetable garden | Soil moisture `sensor`, `todo` list, harvest `input_number` or `counter` |
| Greenhouse | Temperature, humidity, soil and light `sensor`, vent (`cover`, `fan`, `switch`), watering (`switch`, `valve`) |
| Compost | Core temperature and moisture `sensor`, last turn (`input_datetime`, `input_button`), start (`input_datetime`) |
| Chicken coop | Door (`cover`, `switch`, `lock`, `binary_sensor`), eggs (`counter`, `input_number`, `sensor`), feed and water `sensor` in % |
| Beehives | One device per hive with a weight `sensor`, and its temperature, humidity and activity |
| Pool | Water `sensor` (temperature, pH, ORP, chlorine, salt), pump, `climate`, light, `cover`, robot, electrolyser, power |
| Mower | [`lawn_mower`](https://www.home-assistant.io/integrations/lawn_mower/) and the sensors of its device |
| Water pumps | Pump `switch`, running `binary_sensor` or power `sensor`, and the pressure, flow and level of its device |
| Watering | [`valve`](https://www.home-assistant.io/integrations/valve/) and irrigation `switch` |
| Plants | [`plant`](https://www.home-assistant.io/integrations/plant/) entities in an outdoor area |
| Weather | [`weather`](https://www.home-assistant.io/integrations/weather/) entity with forecasts |

## Prerequisites

Home Assistant 2026.11 or later. The panel shows what it finds and leaves the rest out. The curves and the day outside need the [recorder](https://www.home-assistant.io/integrations/recorder/) (on by default).

## Installation

<!-- ha-marketplace:exclude-start -->
### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-outdoor-panel&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-outdoor-panel` — Type: **Integration**
3. Open **Outdoor Panel** and click **Install**, then restart Home Assistant
<!-- ha-marketplace:exclude-end -->

Then **Settings → Devices & services → Add integration → Outdoor Panel**: the **Outdoor** entry appears in the sidebar. The integration serves the panel itself; nothing to add under `/local/community/` or in the dashboard resources.

<!-- ha-marketplace:exclude-start -->
### Manual

1. Download `outdoor_panel.zip` from the [latest release](https://github.com/juju35/ha-outdoor-panel/releases/latest)
2. Extract it to `/config/custom_components/outdoor_panel/`
3. Restart Home Assistant and add the **Outdoor Panel** integration
<!-- ha-marketplace:exclude-end -->

## Configuration

Nothing to write: an entity belongs to a zone when its **area**, its **device** or its **own name** says so (Garden, Pool, Greenhouse, Chicken coop…), in any of the 22 languages of the panel. Give your outdoor devices such an area and they appear.

To choose them yourself, open **Settings → Devices & services → Outdoor Panel → Configure**: one step for the garden and the weather, the greenhouse and the compost, the animals, the pool, and the equipment. A field left empty keeps what the panel finds.

The panel's **Settings** tab, for administrators:

| Setting | Default | What it does |
|---|---|---|
| Zones | all shown | Hides a zone from the plan, the tabs and the alerts |
| Crops | none | The crops of the season calendar and of the drawn beds |
| Dry soil below | 30 % | The threshold of the soil and greenhouse alerts |
| Frost at or below | 1 °C (33.8 °F) | The threshold of the frost alert |
| Coop still open after sunset | 30 min | The delay before the alert |
| Send the alerts to | no phone | The phones with the Home Assistant app |
| Header picture | follows the theme | Always day, or always night |
| Badge in the sidebar | on | The number of things to do on the sidebar item, red with an alert |
| Administrators only | off | Hides the panel from the other users |

### Sensor

`sensor.outdoor_panel_to_do` counts the things to do, for your own automations. Its `alerts` attribute counts the urgent ones, `tasks` lists them all:

```yaml
automation:
  - alias: "Coop still open"
    triggers:
      - trigger: template
        value_template: >-
          {{ state_attr('sensor.outdoor_panel_to_do', 'tasks')
             | selectattr('kind', 'eq', 'coop_open') | list | count > 0 }}
    actions:
      - action: cover.close_cover
        target:
          entity_id: cover.coop_door
```

## Screenshots

The **Outdoor** entry of the sidebar, at `/outdoor`.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-overview.png" alt="Overview tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-overview-dark.png" alt="Overview tab, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-garden.png" alt="Garden tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-garden-dark.png" alt="Garden tab, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-animals.png" alt="Animals tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-animals-dark.png" alt="Animals tab, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-pool.png" alt="Pool tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-pool-dark.png" alt="Pool tab, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-equipment.png" alt="Equipment tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-equipment-dark.png" alt="Equipment tab, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-settings.png" alt="Settings tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-settings-dark.png" alt="Settings tab, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-alerts.png" alt="Overview tab with alerts" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-alerts-dark.png" alt="Overview tab with alerts, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-phone.png" alt="Overview tab on a phone" width="240"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-phone-dark.png" alt="Overview tab on a phone, dark" width="240"> |

## How it works

The integration reads the area, device and entity registries, gives each outdoor entity its zone and its role from its names, its device class and its unit, and hands the panel this inventory over a WebSocket command; it is made again when a registry or an option changes. It evaluates the alerts when one of these entities changes and every five minutes, and keeps in Home Assistant's storage what must survive a restart: the hives' weights of the last day, the tasks put aside, the last turn of the compost and the alerts already sent.

The panel reads the states in the browser, asks the recorder for the day's history and the daily means, and acts through the services of the other integrations, with the permissions of the user. Closing the pool cover or the coop's door asks for a second press.

To debug:

```yaml
logger:
  logs:
    custom_components.outdoor_panel: debug
```

## Development

```bash
npm ci
npm run build          # assembles src/ into custom_components/outdoor_panel/frontend/
npm test               # node --test test/*.test.mjs
npm run screenshots    # renders screenshots/ with the mock data of scripts/mock-states.mjs
pip install -r requirements_test.txt && pytest
```

The panel is made of ES modules in `src/outdoor-panel/` (the drawings in `art-*.js`), the sidebar's badge in `src/outdoor-badge/`; both are assembled at build time and not committed. The Screenshots workflow renders the captures on the pull requests.

### Releasing

1. Set the version in `custom_components/outdoor_panel/manifest.json`, `custom_components/outdoor_panel/const.py`, `src/outdoor-panel/core.js` (`OUTDOOR_PANEL_VERSION`), `package.json` and `package-lock.json`, and add its section to `CHANGELOG.md`
2. Merge the `feat` or `fix` pull request: the Release workflow builds `outdoor_panel.zip`, tags and publishes it

## Translations

The panel, its options and its notifications follow the language of Home Assistant.

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Regional variants fall back to the base language (`it-IT` → `it`, `nl-BE` → `nl`); Brazilian Portuguese (`pt-BR`) uses the European Portuguese translation.

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-outdoor-panel/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>

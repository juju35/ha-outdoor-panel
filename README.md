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

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-outdoor-panel">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.husqvarna.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/husqvarna.png" alt="Husqvarna Automower" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.worx.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/landroid.png" alt="Landroid Cloud" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.ecovacs.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/ecovacs.png" alt="Ecovacs" height="48"></a>&nbsp;&nbsp;
  <a href="https://mammotion.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/mammotion.png" alt="Mammotion" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.gardena.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/gardena.png" alt="Gardena Bluetooth" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.hydrawise.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/hydrawise.png" alt="Hunter Hydrawise" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.link-tap.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/linktap.png" alt="LinkTap" height="48"></a>&nbsp;&nbsp;
  <a href="https://bhyve.orbitonline.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/bhyve.png" alt="Orbit B-hyve" height="48"></a>&nbsp;&nbsp;
  <a href="https://iopool.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/iopool.png" alt="iopool" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.pentair.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/screenlogic.png" alt="Pentair ScreenLogic" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.hayward.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/omnilogic.png" alt="Hayward OmniLogic" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.iaqualink.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/iaqualink.png" alt="Jandy iAquaLink" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.maytronics.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/mydolphin_plus.png" alt="MyDolphin Plus" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.ecowitt.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/ecowitt.png" alt="Ecowitt" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.mi.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/xiaomi_ble.png" alt="Xiaomi BLE" height="48"></a>&nbsp;&nbsp;
  <a href="https://esphome.io"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="ESPHome" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.shelly.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/shelly.png" alt="Shelly" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/zha/"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zha.png" alt="ZHA" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.zigbee2mqtt.io"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zigbee2mqtt.png" alt="Zigbee2MQTT" height="48"></a>&nbsp;&nbsp;
  <a href="https://meteofrance.com"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/meteo_france.png" alt="Météo-France" height="48"></a>&nbsp;&nbsp;
  <a href="https://openweathermap.org"><img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/openweathermap.png" alt="OpenWeatherMap" height="48"></a>
</p>

Home Assistant integration that adds an **Outdoor** panel to the sidebar: the vegetable garden, the greenhouse, the compost, the chicken coop, the beehives, the pool, the mower, the pumps, the watering and the frost on one page, with an illustrated plan of the garden and what there is to do today. It reads the entities you already have and needs no account of its own.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-outdoor-panel&category=integration)

| Overview | Overview, dark |
| --- | --- |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-overview.png" alt="Overview tab" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-overview-dark.png" alt="Overview tab, dark" width="400"> |

## Features

### Illustrated top bar and sidebar

- **The top bar** draws your own zones, by day or by night with the theme, with the number of things to do; it folds into a compact bar while scrolling and on a phone
- **The sidebar** carries the number of things to do on every page of Home Assistant, in red with an alert
- 22 languages, light and dark themes, phone and desktop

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

The panel is not tied to a brand: it works with any integration providing these entities. Apart from the mower and the weather, an entity is found when its area, its device or its name says which zone it belongs to (see [Configuration](#configuration)).

| Zone | Entities | Integrations, among others |
|---|---|---|
| Mower | [`lawn_mower`](https://www.home-assistant.io/integrations/lawn_mower/) and the battery, progress, next start and blades of its device | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/husqvarna.png" alt="" width="16"> [Husqvarna Automower](https://www.home-assistant.io/integrations/husqvarna_automower/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/landroid.png" alt="" width="16"> [Landroid Cloud](https://github.com/MTrab/landroid_cloud), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/ecovacs.png" alt="" width="16"> [Ecovacs](https://www.home-assistant.io/integrations/ecovacs/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/mammotion.png" alt="" width="16"> [Mammotion](https://github.com/mikey0000/Mammotion-HA) |
| Pool | Water `sensor` (temperature, pH, ORP, chlorine, salt), pump `switch`, heat pump `climate`, light, `cover`, robot `vacuum` or `switch`, electrolyser, power | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/iopool.png" alt="" width="16"> [iopool](https://github.com/mguyard/hass-iopool), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/screenlogic.png" alt="" width="16"> [Pentair ScreenLogic](https://www.home-assistant.io/integrations/screenlogic/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/omnilogic.png" alt="" width="16"> [Hayward OmniLogic](https://www.home-assistant.io/integrations/omnilogic/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/iaqualink.png" alt="" width="16"> [Jandy iAquaLink](https://www.home-assistant.io/integrations/iaqualink/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/mydolphin_plus.png" alt="" width="16"> [MyDolphin Plus](https://github.com/sh00t2kill/dolphin-robot), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) |
| Watering | [`valve`](https://www.home-assistant.io/integrations/valve/) and irrigation `switch` | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/gardena.png" alt="" width="16"> [Gardena Bluetooth](https://www.home-assistant.io/integrations/gardena_bluetooth/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/hydrawise.png" alt="" width="16"> [Hunter Hydrawise](https://www.home-assistant.io/integrations/hydrawise/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/linktap.png" alt="" width="16"> [LinkTap](https://github.com/sh00t2kill/linktap_local_http_component), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/bhyve.png" alt="" width="16"> [Orbit B-hyve](https://github.com/sebr/bhyve-home-assistant), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/shelly.png" alt="" width="16"> [Shelly](https://www.home-assistant.io/integrations/shelly/) |
| Vegetable garden | Soil moisture `sensor`, [`todo`](https://www.home-assistant.io/integrations/todo/) list, harvest `input_number` or `counter` | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/ecowitt.png" alt="" width="16"> [Ecowitt](https://www.home-assistant.io/integrations/ecowitt/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/xiaomi_ble.png" alt="" width="16"> [Xiaomi BLE](https://www.home-assistant.io/integrations/xiaomi_ble/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zha.png" alt="" width="16"> [ZHA](https://www.home-assistant.io/integrations/zha/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zigbee2mqtt.png" alt="" width="16"> [Zigbee2MQTT](https://www.zigbee2mqtt.io), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) |
| Greenhouse | Temperature, humidity, soil and light `sensor`, vent (`cover`, `fan`, `switch`), watering (`switch`, `valve`) | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zha.png" alt="" width="16"> [ZHA](https://www.home-assistant.io/integrations/zha/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zigbee2mqtt.png" alt="" width="16"> [Zigbee2MQTT](https://www.zigbee2mqtt.io), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/shelly.png" alt="" width="16"> [Shelly](https://www.home-assistant.io/integrations/shelly/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) |
| Compost | Core temperature and moisture `sensor`, last turn (`input_datetime`, `input_button`), start (`input_datetime`) | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/ecowitt.png" alt="" width="16"> [Ecowitt](https://www.home-assistant.io/integrations/ecowitt/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zha.png" alt="" width="16"> [ZHA](https://www.home-assistant.io/integrations/zha/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) |
| Chicken coop | Door (`cover`, `switch`, `lock`, `binary_sensor`), eggs (`counter`, `input_number`, `sensor`), feed and water `sensor` in % | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zha.png" alt="" width="16"> [ZHA](https://www.home-assistant.io/integrations/zha/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zigbee2mqtt.png" alt="" width="16"> [Zigbee2MQTT](https://www.zigbee2mqtt.io) |
| Beehives | One device per hive with a weight `sensor`, and its temperature, humidity and activity | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) |
| Water pumps | Pump `switch`, running `binary_sensor` or power `sensor`, and the pressure, flow and level of its device | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/shelly.png" alt="" width="16"> [Shelly](https://www.home-assistant.io/integrations/shelly/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zha.png" alt="" width="16"> [ZHA](https://www.home-assistant.io/integrations/zha/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/zigbee2mqtt.png" alt="" width="16"> [Zigbee2MQTT](https://www.zigbee2mqtt.io) |
| Rain tank | Level `sensor` in %, or volume in L, m³ or gal | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) |
| Plants | [`plant`](https://www.home-assistant.io/integrations/plant/) entities in an outdoor area | [Plant](https://www.home-assistant.io/integrations/plant/), with <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/xiaomi_ble.png" alt="" width="16"> [Xiaomi BLE](https://www.home-assistant.io/integrations/xiaomi_ble/) |
| Lights and batteries | `light` entities and battery `sensor`s outside | Any |
| Weather | [`weather`](https://www.home-assistant.io/integrations/weather/) entity with forecasts | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/meteo_france.png" alt="" width="16"> [Météo-France](https://www.home-assistant.io/integrations/meteo_france/), <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/images/openweathermap.png" alt="" width="16"> [OpenWeatherMap](https://www.home-assistant.io/integrations/openweathermap/) |

## Prerequisites

- Home Assistant 2026.11 or later
- At least one outdoor device; the panel shows what it finds and leaves the rest out
- The [recorder](https://www.home-assistant.io/integrations/recorder/) (on by default), for the curves and the day outside
- The [Home Assistant app](https://companion.home-assistant.io/) on the phones to notify

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-outdoor-panel&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-outdoor-panel` — Type: **Integration**
3. Open **Outdoor Panel** and click **Install**
4. Restart Home Assistant

### Manual

1. Download `outdoor_panel.zip` from the [latest release](https://github.com/juju35/ha-outdoor-panel/releases/latest)
2. Extract it to `/config/custom_components/outdoor_panel/`
3. Restart Home Assistant
<!-- ha-marketplace:exclude-end -->

## Configuration

[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=outdoor_panel)

**Settings → Devices & services → Add integration → Outdoor Panel**: the **Outdoor** entry appears in the sidebar. The integration serves the panel itself; nothing to add under `/local/community/` or in the dashboard resources.

Nothing to write: an entity belongs to a zone when its **area**, its **device** or its **own name** says so (Garden, Pool, Greenhouse, Chicken coop…), in any of the 22 languages of the panel. Give your outdoor devices such an area and they appear.

### Entities by hand

To choose them yourself, open **Settings → Devices & services → Outdoor Panel → Configure**. A field left empty keeps what the panel finds.

| Step | What it sets |
|---|---|
| Garden, weather | Soil moisture, watering, plants, to-do list, harvest, weather, outdoor temperature |
| Greenhouse, compost | Greenhouse: temperature, humidity, soil moisture, light, vent, watering. Compost: core temperature, moisture, last turned, started on |
| Animals | Chicken coop: door, eggs today, feed, water, temperature. Beehives: the weight of each hive |
| Pool | Water temperature, pH, ORP, free chlorine, salt, pump, heat pump, electrolyser, light, cover, robot, filtration today and its target, power, energy |
| Equipment | Mowers, water pumps, level and volume of the rain tank, lights, batteries |

### Settings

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

### Diagnostics

To report a problem, download the diagnostics from **Settings → Devices & services → Outdoor Panel → ⋮ → Download diagnostics** and attach them to the issue. They hold the zones and the entities found, the settings and the things to do, but no name of a phone.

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

### Animations

The drawings follow the devices.

**The plan**: the hens peck, the bees fly around the hives, the wheels of the mower turn while it mows, and so does the fan of the heat pump.

| Light | Dark |
| --- | --- |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-plan.gif" alt="The plan" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-plan-dark.gif" alt="The plan, dark" width="400"> |

**Greenhouse**: the drops fall while the watering is on. **Chicken coop**: the door slides while it opens or closes. **Pump**: the water runs while it is on. **Beehives**: the bees are out by day only.

| Light | Dark |
| --- | --- |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-greenhouse-watering.gif" alt="Greenhouse, watering on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-greenhouse-watering-dark.gif" alt="Greenhouse, watering on, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-coop-opening.gif" alt="The door of the chicken coop opens" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-coop-opening-dark.gif" alt="The door of the chicken coop opens, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-pump-running.gif" alt="The pump runs" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-pump-running-dark.gif" alt="The pump runs, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-outdoor-panel/main/screenshots/panel-hives-bees.gif" alt="The bees around the hives" width="400"> |  |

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
npm run screenshots    # renders screenshots/ with the mock data of scripts/mock-states.mjs (the GIFs need ffmpeg)
pip install -r requirements_test.txt && pytest
```

The panel is made of ES modules in `src/outdoor-panel/` (the drawings in `art-*.js`), the sidebar's badge in `src/outdoor-badge/`; both are assembled at build time and not committed. The Screenshots workflow renders the captures on the pull requests.

### Releasing

1. Set the version in `custom_components/outdoor_panel/manifest.json`, `custom_components/outdoor_panel/const.py`, `src/outdoor-panel/core.js` (`OUTDOOR_PANEL_VERSION`), `package.json` and `package-lock.json` (`npm install`)
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-outdoor-panel/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds `outdoor_panel.zip`, creates the tag and the GitHub release with the changelog sections as notes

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

"""Constants for the Outdoor Panel integration."""

from typing import Final

DOMAIN = "outdoor_panel"
VERSION: Final = "1.0.0"

# Files served by the integration, and the sidebar panel (its own path, not /outdoor_panel, so the frontend's panel
# route never shadows the files)
URL_BASE = f"/{DOMAIN}"
PANEL_URL = f"{URL_BASE}/outdoor-panel.js"
BADGE_URL = f"{URL_BASE}/outdoor-badge.js"
I18N_URL = f"{URL_BASE}/i18n"
PANEL_PATH = "outdoor"
PANEL_TITLE = "Outdoor"
PANEL_ICON = "mdi:tree"

# The zones, in the order they are shown
ZONES = (
    "garden",
    "greenhouse",
    "compost",
    "coop",
    "hives",
    "pool",
    "mower",
    "pump",
    "tank",
    "watering",
    "plants",
    "lights",
)

# Settings edited in the panel's Settings tab
CONF_ADMIN_ONLY = "admin_only"
CONF_ILLUSTRATION_THEME = "illustration_theme"
CONF_BADGE = "badge"
CONF_HIDDEN = "hidden"
CONF_CROPS = "crops"
CONF_NOTIFY = "notify"
CONF_SOIL_MIN = "soil_min"
CONF_FROST = "frost"
CONF_COOP_GRACE = "coop_grace"
THEMES = ("auto", "day", "night")
CROPS = (
    "tomato",
    "carrot",
    "lettuce",
    "courgette",
    "bean",
    "pea",
    "radish",
    "potato",
    "onion",
    "garlic",
    "leek",
    "spinach",
    "pepper",
    "cucumber",
    "pumpkin",
    "strawberry",
    "beetroot",
    "cabbage",
)
DEFAULTS = {
    CONF_ADMIN_ONLY: False,
    CONF_ILLUSTRATION_THEME: "auto",
    CONF_BADGE: True,
    CONF_HIDDEN: [],
    CONF_CROPS: [],
    CONF_NOTIFY: [],
    CONF_SOIL_MIN: 30,
    CONF_FROST: 1,
    CONF_COOP_GRACE: 30,
}

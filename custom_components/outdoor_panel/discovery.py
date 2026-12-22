"""What is outside, found among the entities of Home Assistant.

Nothing is asked: an entity belongs to a zone (the pool, the greenhouse, the chicken coop…) when its area, its device or
its own name says so, in any of the panel's languages, and it is given a role there (``door``, ``ph``, ``last_turned``…)
from its domain, its device class, its unit and its name. The entities picked in the integration's options win over the
ones found.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from functools import lru_cache
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN

# Every entity of the house goes through here at each scan
ACCENTS = re.compile("[\u0300-\u036f]")
GAPS = re.compile(r"[\W_]+")


def norm(text: str) -> str:
    """Lower case, without accents, words separated by one space (an entity id's underscores too)."""
    plain = text.lower()
    if not plain.isascii():
        plain = ACCENTS.sub("", unicodedata.normalize("NFD", plain))
    return GAPS.sub(" ", plain).strip()


def _words(*words: str) -> re.Pattern[str]:
    """Any of these words, or word beginnings (``word*``)."""
    parts = [w[:-1] + r"\w*" if w.endswith("*") else w for w in words]
    return re.compile(rf"(?<!\w)(?:{'|'.join(parts)})(?!\w)")


# The words that name each zone, without accents (see norm: й is written и)
NAMES = {
    "greenhouse": _words(
        "greenhouse*",
        "serre",
        "serres",
        "serra",
        "gewachshaus*",
        "invernadero*",
        "estufa*",
        "kas",
        "szklarni*",
        "drivhus*",
        "vaxthus*",
        "sera",
        "solar pentru plante",
        "uveghaz*",
        "sklenik*",
        "sklenik*",
        "rastlinjak*",
        "siltumnic*",
        "теплиц*",
        "пластеник*",
        "стакленик*",
        "staklenik*",
        "оранжери*",
        "θερμοκηπι*",
    ),
    "coop": _words(
        "coop",
        "chicken*",
        "hen",
        "hens",
        "henhouse",
        "poulailler*",
        "poule",
        "poules",
        "huhner*",
        "huhn*",
        "gallin*",
        "pollaio",
        "kippen*",
        "galinh*",
        "kurnik*",
        "kokos*",
        "hons*",
        "kyckling*",
        "høns*",
        "tyuk*",
        "slepic*",
        "sliepk*",
        "cotet*",
        "vistu*",
        "курятник*",
        "курник*",
        "кокош*",
        "κοτετσ*",
    ),
    "hives": _words(
        "hive",
        "hives",
        "beehive*",
        "bees",
        "ruche*",
        "bienen*",
        "beute",
        "colmena*",
        "arnia",
        "arnie",
        "alveare*",
        "bijenkast*",
        "bijen",
        "colmeia*",
        "ule",
        "ul pszczel*",
        "stup",
        "stupi",
        "bistad*",
        "bikupa*",
        "bikupor",
        "kosnic*",
        "kaptar*",
        "ulj",
        "ulu",
        "strop*",
        "улеи",
        "улья",
        "вулик*",
        "кошер*",
        "κυψελ*",
    ),
    "compost": _words("compost*", "kompost*", "komposzt*", "компост*", "κομποστ*"),
    "pool": _words(
        "pool",
        "piscine*",
        "piscina*",
        "swimming*",
        "schwimmbad*",
        "schwimmbecken*",
        "zwembad*",
        "basen*",
        "simbassang*",
        "svommebass*",
        "svømmebass*",
        "medence*",
        "bazen*",
        "plavaln*",
        "peldbasein*",
        "бассеин*",
        "басеин*",
        "базен*",
        "πισιν*",
    ),
    "garden": _words(
        "garden",
        "vegetable*",
        "raised bed*",
        "potager*",
        "jardin",
        "jardins",
        "garten",
        "gemuse*",
        "hochbeet*",
        "huerto*",
        "huerta*",
        "jardin*",
        "orto",
        "giardino*",
        "moestuin*",
        "tuin",
        "horta*",
        "jardim*",
        "ogrod*",
        "warzyw*",
        "gradin*",
        "have",
        "haven",
        "køkkenhave*",
        "tradgard*",
        "odling*",
        "kert",
        "kiskert*",
        "zahrad*",
        "vrt",
        "darz*",
        "огород*",
        "город",
        "сад",
        "градин*",
        "башт*",
        "κηπ*",
        "lawn*",
        "pelouse*",
        "gazon*",
        "rasen*",
        "cesped*",
        "prato*",
        "trawnik*",
        "bed \\d+",
    ),
    "tank": _words(
        "rain tank*",
        "rainwater*",
        "water butt*",
        "rain barrel*",
        "cistern*",
        "citerne*",
        "recuperateur*",
        "eau de pluie",
        "regenton*",
        "regenwasser*",
        "zisterne*",
        "aljibe*",
        "agua de lluvia",
        "regenwater*",
        "deszczow*",
        "destov*",
        "dazdov*",
        "дождев*",
        "дощов*",
        "дъждов*",
    ),
}
OUTSIDE = _words(
    "outdoor*",
    "outside*",
    "exterior*",
    "exterieur*",
    "aussen*",
    "draussen",
    "esterno*",
    "buiten*",
    "terrace*",
    "terrasse*",
    "terraza*",
    "terrazza*",
    "terras",
    "patio*",
    "yard",
    "backyard*",
    "driveway*",
    "allee",
    "ude",
    "utomhus*",
    "zewnatrz*",
    "taras*",
    "улиц*",
    "двор*",
    "террас*",
    "зовн*",
    "външн*",
    "спољ*",
    "spolj*",
    "εξωτερικ*",
)
IRRIGATION = _words(
    "irrigat*",
    "sprinkler*",
    "watering*",
    "drip*",
    "arros*",
    "goutte*",
    "bewasser*",
    "beregn*",
    "riego*",
    "irrigaz*",
    "sproei*",
    "rega",
    "nawadnian*",
    "podlewan*",
    "irigat*",
    "vanding*",
    "bevattn*",
    "ontoz*",
    "zavlah*",
    "zavlaz*",
    "namakan*",
    "laistis*",
    "laistisan*",
    "полив*",
    "напояв*",
    "ποτισμ*",
    "заливањ*",
    "zalivanj*",
)
PUMP = _words(
    "pump",
    "pumps",
    "pompe*",
    "pumpe*",
    "bomba*",
    "pompa*",
    "pomp",
    "pumpen*",
    "szivatty*",
    "cerpadl*",
    "crpalk*",
    "sukn*",
    "surpresseur*",
    "booster*",
    "hydrophore*",
    "well pump*",
    "насос*",
    "помп*",
    "αντλι*",
)
NOT_PUMP = _words(
    "heat*",
    "chaleur*",
    "pac",
    "warme*",
    "heiz*",
    "circulat*",
    "circolaz*",
    "umwalz*",
    "boiler*",
    "chauff*",
    "calor*",
    "dos*",
    "vacuum*",
    "aquarium*",
    "coffee*",
    "varme*",
    "varme*",
    "teplo*",
    "teplot*",
    "breast*",
    "tire*",
    "insulin*",
)
VENT = _words(
    "vent",
    "vents",
    "window*",
    "roof*",
    "ouvrant*",
    "fenetre*",
    "lucarne*",
    "aerat*",
    "fenster*",
    "luft*",
    "ventana*",
    "finestra*",
    "raam",
    "okno*",
    "okn*",
    "fereastr*",
    "vindue*",
    "fonster*",
    "ablak*",
    "logs",
    "окн*",
    "вікн*",
    "прозор*",
    "prozor*",
    "παραθυρ*",
)
DOOR = _words(
    "door*",
    "porte",
    "trappe*",
    "hatch*",
    "pop hole",
    "tur",
    "klappe*",
    "puerta*",
    "porta",
    "deur*",
    "luik*",
    "drzwi*",
    "vrata",
    "dvere",
    "dvierk*",
    "dor",
    "dør",
    "dorr",
    "ajto*",
    "durvis",
    "usa",
    "двер*",
    "врат*",
    "πορτ*",
)
EGGS = _words(
    "egg",
    "eggs",
    "oeuf*",
    "œuf*",
    "ei",
    "eier",
    "huevo*",
    "uov*",
    "eieren",
    "ovo",
    "ovos",
    "jaj*",
    "oua",
    "æg",
    "agg",
    "tojas*",
    "vajc*",
    "vejc*",
    "jajc*",
    "olas",
    "яиц*",
    "яєц*",
    "јаја",
    "αυγ*",
)
FEED = _words(
    "feed*",
    "food*",
    "grain*",
    "nourriture*",
    "aliment*",
    "mangeoire*",
    "futter*",
    "pienso*",
    "comida*",
    "mangime*",
    "voer*",
    "racao",
    "pasza*",
    "karma",
    "hrana*",
    "krmiv*",
    "foder*",
    "takarmany*",
    "bariba*",
    "корм*",
    "храна*",
    "τροφ*",
)
WATER = _words(
    "water*",
    "eau",
    "abreuvoir*",
    "drinker*",
    "wasser*",
    "tranke*",
    "agua*",
    "bebedero*",
    "acqua*",
    "abbeverat*",
    "drinkbak*",
    "bebedouro*",
    "woda",
    "poidl*",
    "voda",
    "vode",
    "apa",
    "adapa*",
    "vand*",
    "vatten*",
    "viz",
    "udens",
    "вода",
    "води",
    "νερο*",
)
TURN = _words(
    "turn*",
    "retourn*",
    "wend*",
    "volte*",
    "gira*",
    "rivolt*",
    "keer*",
    "omgezet*",
    "przerzuc*",
    "intors*",
    "vend*",
    "vand*",
    "forgat*",
    "prehod*",
    "obrac*",
    "apgriez*",
    "перевор*",
    "перевер*",
    "обрат*",
    "обрн*",
    "okren*",
)
STARTED = _words("start*", "debut*", "begin*", "begun", "since", "inicio*", "inizio*", "poczat*", "zacat*")
HARVEST = _words(
    "harvest*",
    "recolte*",
    "ernte*",
    "cosecha*",
    "raccolt*",
    "oogst*",
    "colheita*",
    "zbior*",
    "recolt*",
    "høst*",
    "skord*",
    "termes*",
    "urod*",
    "sklizen*",
    "pridelek*",
    "raza",
    "урожа*",
    "берба*",
    "berba*",
    "реколт*",
    "συγκομιδ*",
)
# The pool's equipment
POOL_ELECTRO = re.compile(r"electroly|elektroly|chlorinat|salt cell")
POOL_COVER = re.compile(r"cover|volet|couverture|shutter|rollladen|abdeckung|bache|persiana|copertura")
POOL_ROBOT = re.compile(r"robot|cleaner|nettoyeur|dolphin|maytronic|zodiac|polaris|aiper|beatbot|wybot")
POOL_LIGHT = re.compile(r"light|lumi|eclairage|lamp|licht|beleucht|luz|luce")
POOL_FILTER = re.compile(r"pump|pompe|filtr|bomba|pumpe|depurad|pomp")
POOL_NOT_PUMP = re.compile(
    r"heat ?pump|pompe a chaleur|warmepumpe|bomba de calor|dos(?:e|ing|age)|peristalt|chlor|acid|boost|mode|winter"
)
# A measure that is not the water's: a set point, a dosing, a tank…
POOL_NOT_MEASURE = re.compile(
    r"set ?point|consigne|target|sollwert|desired|cible|dos(?:e|ing)|tank|bidon|volume|status|alarm|limit"
)
POOL_NOT_WATER = re.compile(r"internal|cpu|chip|esp32|board|cabinet|solar|roof|panel|exchanger|setpoint")
AIR = _words("air", "outdoor*", "outside*", "exterieur*", "ambient*", "aussen*", "luft*")
LEVEL = re.compile(r"level|niveau|fullstand|nivel|livello|peil|poziom|szint|hladin|nivo|limen|уров|рів|ниво|σταθμ")
ACTIVITY = re.compile(r"activ|traffic|flight|count|vols|flug|vuelo|volo")
BLADE = re.compile(r"blade|lame|messer|cuchill|lama|mes(?: |$)|ostrz|kniv")
PROGRESS = re.compile(r"progress|avancement|fortschritt|progres|voortgang|postep")
NEXT_START = re.compile(r"next start|prochain|nachster|proxim|prossim|volgende|nastepn")


def _first_words(*lists: re.Pattern[str]) -> re.Pattern[str]:
    """The word each entry of these lists starts with, as a whole word of a name."""
    entries = (e for words in lists for e in words.pattern.split("(?:", 1)[1].rsplit(")(?!", 1)[0].split("|"))
    return re.compile("|".join(sorted({e.split(" ")[0] for e in entries})))


# What places an entity: a name without any of these words belongs to no zone. Asked of each word once, the names of a
# house being made of the same ones: far quicker than every list over every name.
CLUES = _first_words(*NAMES.values(), OUTSIDE, PUMP, IRRIGATION)


@lru_cache(maxsize=8192)
def _clue(word: str) -> bool:
    return CLUES.fullmatch(word) is not None


@lru_cache(maxsize=8192)
def _holds(words: re.Pattern[str], text: str) -> bool:
    """The same for a device or an area, whose entities ask it again and again."""
    return bool(words.search(text))


@dataclass(slots=True)
class Item:
    """An entity as the rules read it."""

    id: str
    domain: str
    own: str
    device: str
    area: str
    device_id: str | None
    device_name: str
    category: str | None
    device_class: str | None
    unit: str

    def says(self, words: re.Pattern[str]) -> bool:
        """Does its own name, its device's or its area's hold one of these words?"""
        return bool(words.search(self.own)) or _holds(words, self.device) or _holds(words, self.area)

    def placed(self) -> bool:
        """May one of the lists that place an entity say something of it?"""
        return any(_clue(word) for text in (self.own, self.device, self.area) for word in text.split())


@dataclass(slots=True)
class Zone:
    """What was found of a zone."""

    kind: str
    name: str = ""
    entities: dict[str, Any] = field(default_factory=dict)

    def give(self, role: str, item: Item) -> None:
        """Keep the first entity of a role."""
        self.entities.setdefault(role, item.id)

    def as_dict(self, zone_id: str | None = None) -> dict[str, Any]:
        return {"id": zone_id or self.kind, "kind": self.kind, "name": self.name, "entities": self.entities}


@callback
def _items(hass: HomeAssistant) -> list[Item]:
    """Every visible entity, with the names that place it."""
    entities, devices, areas = er.async_get(hass), dr.async_get(hass), ar.async_get(hass)
    out = []
    for state in hass.states.async_all():
        entry = entities.async_get(state.entity_id)
        if entry and (entry.hidden_by or entry.disabled_by or entry.platform == DOMAIN):
            continue
        device = devices.async_get(entry.device_id) if entry and entry.device_id else None
        area_id = (entry and entry.area_id) or (device and device.area_id)
        area = areas.async_get_area(area_id) if area_id else None
        device_name = (device and (device.name_by_user or device.name)) or ""
        out.append(
            Item(
                id=state.entity_id,
                domain=state.domain,
                own=norm(f"{state.entity_id.split('.', 1)[1]} {state.attributes.get('friendly_name') or ''}"),
                device=norm(device_name),
                area=norm(area.name) if area else "",
                device_id=entry.device_id if entry else None,
                device_name=device_name,
                category=entry.entity_category if entry else None,
                device_class=state.attributes.get("device_class"),
                unit=str(state.attributes.get("unit_of_measurement") or "").strip(),
            )
        )
    # A stable order, whatever the order the integrations were loaded in
    return sorted(out, key=lambda i: i.id)


def _pool_role(i: Item) -> str | None:  # noqa: PLR0911, PLR0912
    """The role of an entity of the pool."""
    text = f"{i.own} {i.device}"
    unit = i.unit.lower().replace(" ", "")
    match i.domain:
        case "climate" | "water_heater":
            return "heat_pump"
        case "vacuum":
            return "robot"
        case "cover":
            return "cover"
        case "light":
            return "light"
        case "switch" | "input_boolean" | "fan":
            own = i.own
            for role, words in (("light", POOL_LIGHT), ("electrolyser", POOL_ELECTRO), ("cover", POOL_COVER)):
                if words.search(own):
                    return role
            if POOL_ROBOT.search(text):
                return "robot"
            return "pump" if POOL_FILTER.search(own) and not POOL_NOT_PUMP.search(own) else None
        case "sensor":
            if i.device_class == "power":
                return "power"
            if i.device_class == "energy":
                return "energy"
            if "filtr" in i.own and unit in ("h", "min", "s"):
                return "filtration_target" if re.search(r"target|recom|objecti|cible", i.own) else "filtration_time"
            if POOL_NOT_MEASURE.search(i.own):
                return None
            if i.device_class == "temperature":
                if AIR.search(i.own):
                    return "air_temperature"
                return None if POOL_NOT_WATER.search(i.own) else "water_temperature"
            if i.device_class == "ph" or re.search(r"(?<!\w)ph(?!\w)", i.own):
                return "ph"
            if re.search(r"(?<!\w)(?:orp|redox)(?!\w)", i.own) and unit in ("", "mv"):
                return "orp"
            if re.search(r"(?<!\w)(?:salt|salinit\w*|sel|sal|salz)(?!\w)", i.own) and unit in ("g/l", "ppm", "mg/l"):
                return "salt"
            if POOL_ELECTRO.search(i.own) and unit == "%":
                return "electrolyser_output"
            if re.search(r"chlor|cloro", i.own) and unit in ("mg/l", "ppm"):
                return "chlorine"
    return None


def _coop(zone: Zone, i: Item) -> None:
    percent = i.unit == "%"
    if (i.domain == "cover") or (i.domain in ("switch", "lock") and DOOR.search(i.own)):
        zone.give("door", i)
    elif i.domain == "binary_sensor" and i.device_class in ("door", "opening", "garage_door", None):
        if DOOR.search(i.own):
            zone.entities.setdefault("door_sensor", i.id)
    elif i.domain in ("counter", "input_number", "number", "sensor") and EGGS.search(i.own) and not percent:
        zone.give("eggs", i)
    elif i.domain == "sensor":
        if i.device_class == "temperature":
            zone.give("temperature", i)
        elif percent and i.device_class not in ("humidity", "battery"):
            if FEED.search(i.own):
                zone.give("feed", i)
            elif WATER.search(i.own):
                zone.give("water", i)
    elif i.domain == "light":
        zone.give("light", i)


def _greenhouse(zone: Zone, i: Item) -> None:
    if i.domain == "sensor":
        role = {
            "temperature": "temperature",
            "humidity": "humidity",
            "moisture": "soil_moisture",
            "illuminance": "illuminance",
        }.get(i.device_class or "")
        if role:
            zone.give(role, i)
    elif i.domain in ("cover", "fan") or (i.domain in ("switch", "valve") and VENT.search(i.own)):
        zone.give("vent", i)
    elif i.domain in ("switch", "valve") and (IRRIGATION.search(i.own) or WATER.search(i.own) or PUMP.search(i.own)):
        zone.give("watering", i)


def _compost(zone: Zone, i: Item) -> None:
    if i.domain == "sensor":
        if i.device_class == "temperature":
            zone.give("temperature", i)
        elif i.device_class in ("moisture", "humidity"):
            zone.give("moisture", i)
    elif i.domain in ("input_datetime", "input_button", "button"):
        if STARTED.search(i.own) and i.domain == "input_datetime":
            zone.give("started", i)
        elif TURN.search(i.own) or i.domain != "button":
            zone.give("last_turned", i)


def _hive(hives: dict[str, dict[str, Any]], i: Item) -> None:
    """One hive per device holding a weight sensor, with that device's other sensors."""
    if i.domain != "sensor" or i.category:
        return
    hive = hives.setdefault(i.device_id or i.id, {"name": i.device_name})
    if i.device_class == "weight" or i.unit in ("kg", "g", "lb"):
        hive.setdefault("weight", i.id)
    elif i.device_class in ("temperature", "humidity"):
        hive.setdefault(i.device_class, i.id)
    elif ACTIVITY.search(i.own):
        hive.setdefault("activity", i.id)


def _mower(i: Item, mates: list[Item]) -> Zone:
    """A mower with the sensors of its device."""
    zone = Zone("mower", i.device_name, {"mower": i.id})
    for m in mates:
        if m.domain == "sensor":
            if m.device_class == "battery":
                zone.give("battery", m)
            elif m.device_class == "timestamp" and NEXT_START.search(m.own):
                zone.give("next_start", m)
            elif m.unit == "%" and PROGRESS.search(m.own):
                zone.give("progress", m)
            elif BLADE.search(m.own):
                zone.give("blades", m)
        elif m.domain == "camera":
            zone.give("camera", m)
    return zone


def _pump(i: Item, mates: list[Item]) -> Zone:
    """A pump with the sensors of its device; ``i`` tells whether it runs (its switch first)."""
    zone = Zone("pump", i.device_name, {})
    for m in [i, *mates]:
        if m.domain in ("switch", "input_boolean"):
            zone.give("switch", m)
        elif m.domain == "binary_sensor":
            alarm = m.device_class in ("problem", "moisture", "safety") or re.search(
                r"alarm|high|haut|hoch|alto", m.own
            )
            zone.give("alarm" if alarm else "running", m)
        elif m.domain == "sensor":
            if m.device_class == "power":
                zone.give("power", m)
            elif m.device_class == "pressure":
                zone.give("pressure", m)
            elif m.device_class == "volume_flow_rate" or m.unit.lower().endswith(("/min", "/h")):
                zone.give("flow", m)
            elif m.unit == "%" and LEVEL.search(m.own):
                zone.give("level", m)
    return zone


@callback
def async_inventory(hass: HomeAssistant, options: dict[str, Any]) -> dict[str, Any]:  # noqa: PLR0912, PLR0915
    """The zones and their entities, the ones picked in the options first."""
    items = _items(hass)
    mates: dict[str, list[Item]] = {}
    for i in items:
        if i.device_id:
            mates.setdefault(i.device_id, []).append(i)
    zones = {kind: Zone(kind) for kind in ("garden", "greenhouse", "compost", "coop", "pool", "tank")}
    hives: dict[str, dict[str, Any]] = {}
    lists: dict[str, list[str]] = {k: [] for k in ("soil", "watering", "plants", "lights", "batteries")}
    mowers: list[Zone] = []
    pumps: dict[str, tuple[int, Item]] = {}
    weather: list[str] = []
    todo: str | None = None
    outside_temperature: str | None = None

    for i in items:
        if i.domain not in ("weather", "lawn_mower") and not i.placed():
            continue
        battery = i.domain == "sensor" and i.device_class == "battery"
        where = next(
            (k for k in ("greenhouse", "coop", "hives", "compost", "pool") if i.says(NAMES[k])),
            None,
        )
        outside = where is not None or i.says(NAMES["garden"]) or i.says(OUTSIDE)
        if i.domain == "weather":
            weather.append(i.id)
        elif i.domain == "lawn_mower":
            mowers.append(_mower(i, mates.get(i.device_id or "", [])))
        elif battery:
            if outside or i.says(NAMES["tank"]) or i.says(PUMP):
                lists["batteries"].append(i.id)
        elif i.category == "config" or (i.category and where != "pool"):
            continue
        elif where == "pool":
            if role := _pool_role(i):
                zones["pool"].give(role, i)
        elif where == "coop":
            _coop(zones["coop"], i)
        elif where == "greenhouse":
            _greenhouse(zones["greenhouse"], i)
        elif where == "compost":
            _compost(zones["compost"], i)
        elif where == "hives":
            _hive(hives, i)
        elif i.domain == "sensor" and i.says(NAMES["tank"]) and (i.unit == "%" or i.unit in ("L", "m³", "gal")):
            zones["tank"].give("level" if i.unit == "%" else "volume", i)
        elif (
            i.domain in ("switch", "input_boolean", "binary_sensor", "sensor")
            and (PUMP.search(i.own) or PUMP.search(i.device))
            and not i.says(NOT_PUMP)
        ):
            rank = {"switch": 0, "input_boolean": 0, "binary_sensor": 1}.get(
                i.domain, 2 if i.device_class == "power" else 9
            )
            key = i.device_id or i.id
            if rank < 9 and rank < pumps.get(key, (9,))[0]:
                pumps[key] = (rank, i)
        elif i.domain == "plant":
            if outside:
                lists["plants"].append(i.id)
        elif i.domain in ("valve", "switch") and (i.says(IRRIGATION) or (i.domain == "valve" and outside)):
            lists["watering"].append(i.id)
        elif i.domain == "todo":
            if i.says(NAMES["garden"]):
                todo = todo or i.id
        elif not outside:
            continue
        elif i.domain == "sensor" and i.device_class == "moisture":
            lists["soil"].append(i.id)
        elif i.domain == "sensor" and i.device_class == "temperature":
            outside_temperature = outside_temperature or i.id
        elif i.domain in ("input_number", "counter") and HARVEST.search(i.own):
            zones["garden"].give("harvest", i)
        elif i.domain == "light":
            lists["lights"].append(i.id)

    # A switch, a lock or a cover drives the coop's door; a door sensor alone still tells whether it is open
    coop = zones["coop"].entities
    sensor = coop.pop("door_sensor", None)
    if sensor and "door" not in coop:
        coop["door"] = sensor
    found_hives = [h for h in hives.values() if h.get("weight")][:4]
    pump_zones = [_pump(i, [m for m in mates.get(i.device_id or "", []) if m.id != i.id]) for _, i in pumps.values()]
    return _with_options(
        zones,
        {
            "hives": found_hives,
            "mowers": mowers,
            "pumps": [p for p in pump_zones if p.entities.keys() & {"switch", "running", "power"}],
            "lists": lists,
            "weather": weather[0] if weather else None,
            "todo": todo,
            "outside": outside_temperature,
        },
        options,
        mates,
        items,
    )


def _with_options(
    zones: dict[str, Zone],
    found: dict[str, Any],
    options: dict[str, Any],
    mates: dict[str, list[Item]],
    items: list[Item],
) -> dict[str, Any]:
    """The found zones with the options' entities put over them, as sent to the panel."""
    by_id = {i.id: i for i in items}
    for key, value in options.items():
        kind, _, role = key.partition("__")
        if value and role and kind in zones:
            zones[kind].entities[role] = value
    lists = {k: list(options.get(f"list__{k}") or v) for k, v in found["lists"].items()}
    zones["garden"].entities["soil"] = lists["soil"]
    if todo := options.get("todo") or found["todo"]:
        zones["garden"].entities["todo"] = todo

    def around(entity_id: str) -> tuple[Item, list[Item]] | None:
        item = by_id.get(entity_id)
        return (item, [m for m in mates.get(item.device_id or "", []) if m.id != entity_id]) if item else None

    hives, mowers, pumps = found["hives"], found["mowers"], found["pumps"]
    if picked := options.get("list__hives"):
        hives = []
        for entity_id in picked:
            if pair := around(entity_id):
                hive: dict[str, dict[str, Any]] = {}
                for m in (pair[0], *pair[1]):
                    _hive(hive, m)
                one = next(iter(hive.values()), {})
                hives.append({**one, "name": one.get("name") or "", "weight": entity_id})
    if picked := options.get("list__mowers"):
        mowers = [_mower(*pair) for entity_id in picked if (pair := around(entity_id))]
    if picked := options.get("list__pumps"):
        pumps = [_pump(*pair) for entity_id in picked if (pair := around(entity_id))]

    out = [z.as_dict() for k, z in zones.items() if any(z.entities.values()) and k != "tank"]
    if hives:
        out.append({"id": "hives", "kind": "hives", "name": "", "entities": {"hives": hives}})
    for group in (mowers, pumps):
        out.extend(z.as_dict(f"{z.kind}_{n}" if n else z.kind) for n, z in enumerate(group))
    if zones["tank"].entities:
        out.append(zones["tank"].as_dict())
    out.extend(
        {"id": k, "kind": k, "name": "", "entities": {"items": lists[k]}}
        for k in ("watering", "plants", "lights")
        if lists[k]
    )
    return {
        "zones": out,
        "batteries": lists["batteries"],
        "weather": options.get("weather") or found["weather"],
        "outside": options.get("outside") or found["outside"],
    }

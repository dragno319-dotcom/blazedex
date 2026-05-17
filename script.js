let encounterData = {};
let pokedexData = [];
let pokemonDetails = {};
let specialEncounterData = {};
let evolutionData = {};
let caughtPokemon = JSON.parse(localStorage.getItem("caughtPokemon")) || {};
let dexFilter = "all";
let showMissingOnly = false;

const app = document.querySelector(".app");
const routeList = document.getElementById("routeList");
const routeTitle = document.getElementById("routeTitle");
const encounterContainer = document.getElementById("encounterContainer");
const searchInput = document.getElementById("searchInput");
const seasonFilter = document.getElementById("seasonFilter");
const dexButton = document.getElementById("dexButton");
const giftButton = document.getElementById("giftButton");
const tradeButton = document.getElementById("tradeButton");
const legendaryButton = document.getElementById("legendaryButton");
const exportButton = document.getElementById("exportButton");
const importInput = document.getElementById("importInput");
const showRoutesButton = document.getElementById("showRoutesButton");
const routePickerButton = document.getElementById("routePickerButton");
const missingOnlyToggle = document.getElementById("missingOnlyToggle");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarOpenButton = document.getElementById("sidebarOpenButton");

async function loadData() {
  const encounterResponse = await fetch("data/encounters.json");
  encounterData = await encounterResponse.json();

  const pokedexResponse = await fetch("data/pokedex.json");
  pokedexData = await pokedexResponse.json();

  const detailsResponse = await fetch("data/pokemon-details.json");
  pokemonDetails = await detailsResponse.json();
  hydrateDetailAliases();

  try {
    const specialResponse = await fetch("data/special-encounters.json");
    specialEncounterData = await specialResponse.json();
  } catch {
    specialEncounterData = {};
  }

  try {
    const evolutionResponse = await fetch("data/evolutions.json");
    const evolutionPayload = await evolutionResponse.json();
    evolutionData = evolutionPayload.pokemon || evolutionPayload || {};
  } catch {
    evolutionData = {};
  }

  renderRouteButtons();
}


const formData = {
  "Rotom": {
    summary: "Change forms by interacting with the appliances in Shopping Mall Nine. Each appliance gives Rotom a different battle form.",
    forms: [
      { name: "Normal Form", sprite: "rotom", method: "Default form." },
      { name: "Heat Rotom", sprite: "rotom-heat", method: "Use the microwave appliance." },
      { name: "Wash Rotom", sprite: "rotom-wash", method: "Use the washing machine appliance." },
      { name: "Frost Rotom", sprite: "rotom-frost", method: "Use the refrigerator appliance." },
      { name: "Fan Rotom", sprite: "rotom-fan", method: "Use the electric fan appliance." },
      { name: "Mow Rotom", sprite: "rotom-mow", method: "Use the lawn mower appliance." }
    ]
  },
  "Shaymin": {
    summary: "Shaymin can switch between Land and Sky Forme with the Gracidea, though Redux notes form-change items have technical limitations.",
    forms: [
      { name: "Land Forme", sprite: "shaymin", method: "Default form." },
      { name: "Sky Forme", sprite: "shaymin-sky", method: "Use the Gracidea during the day where supported." }
    ]
  },
  "Giratina": {
    summary: "Giratina changes between Altered and Origin Forme depending on whether it is holding the Griseous Orb.",
    forms: [
      { name: "Altered Forme", sprite: "giratina", method: "Default form when not holding the Griseous Orb." },
      { name: "Origin Forme", sprite: "giratina-origin", method: "Hold the Griseous Orb." }
    ]
  },
  "Meloetta": {
    summary: "Meloetta changes form during battle after using Relic Song.",
    forms: [
      { name: "Aria Forme", sprite: "meloetta", method: "Default form." },
      { name: "Pirouette Forme", sprite: "meloetta-pirouette", method: "Use Relic Song in battle." }
    ]
  },
  "Darmanitan": {
    summary: "Darmanitan changes to Zen Mode during battle when its Zen Mode ability activates.",
    forms: [
      { name: "Standard Mode", sprite: "darmanitan", method: "Default form." },
      { name: "Zen Mode", sprite: "darmanitan-zen", method: "Zen Mode ability activates at low HP in battle." }
    ]
  },
  "Keldeo": {
    summary: "Keldeo changes into Resolute Form when it knows Secret Sword.",
    forms: [
      { name: "Ordinary Form", sprite: "keldeo", method: "Default form." },
      { name: "Resolute Form", sprite: "keldeo-resolute", method: "Have Keldeo know Secret Sword." }
    ]
  },
  "Deoxys": {
    summary: "Deoxys changes form by interacting with meteorites, such as the ones in Nacrene Museum.",
    forms: [
      { name: "Normal Forme", sprite: "deoxys", method: "Default form / meteorite cycle." },
      { name: "Attack Forme", sprite: "deoxys-attack", method: "Use a meteorite to change form." },
      { name: "Defense Forme", sprite: "deoxys-defense", method: "Use a meteorite to change form." },
      { name: "Speed Forme", sprite: "deoxys-speed", method: "Use a meteorite to change form." }
    ]
  },
  "Tornadus": {
    summary: "Use the Reveal Glass to switch between Incarnate and Therian Forme.",
    forms: [
      { name: "Incarnate Forme", sprite: "tornadus", method: "Default form." },
      { name: "Therian Forme", sprite: "tornadus-therian", method: "Use the Reveal Glass." }
    ]
  },
  "Thundurus": {
    summary: "Use the Reveal Glass to switch between Incarnate and Therian Forme.",
    forms: [
      { name: "Incarnate Forme", sprite: "thundurus", method: "Default form." },
      { name: "Therian Forme", sprite: "thundurus-therian", method: "Use the Reveal Glass." }
    ]
  },
  "Landorus": {
    summary: "Use the Reveal Glass to switch between Incarnate and Therian Forme.",
    forms: [
      { name: "Incarnate Forme", sprite: "landorus", method: "Default form." },
      { name: "Therian Forme", sprite: "landorus-therian", method: "Use the Reveal Glass." }
    ]
  },
  "Kyurem": {
    summary: "Kyurem can fuse with Reshiram or Zekrom using the DNA Splicers.",
    forms: [
      { name: "Kyurem", sprite: "kyurem", method: "Default form." },
      { name: "White Kyurem", sprite: "kyurem-white", method: "Use DNA Splicers with Reshiram." },
      { name: "Black Kyurem", sprite: "kyurem-black", method: "Use DNA Splicers with Zekrom." }
    ]
  },
  "Basculin": {
    summary: "Basculin's stripe forms are separate encounter forms rather than a manual form switch.",
    forms: [
      { name: "Red-Striped Form", sprite: "basculin", method: "Encounter form." },
      { name: "Blue-Striped Form", sprite: "basculin-bluestriped", method: "Encounter form." },
      { name: "White-Striped Form", sprite: "basculin-whitestriped", method: "Alternate sprite present; not normally a Gen 5 BW2 form." }
    ]
  },
  "Deerling": {
    summary: "Deerling's appearance changes with the season.",
    forms: [
      { name: "Spring Form", sprite: "deerling", method: "Spring." },
      { name: "Summer Form", sprite: "deerling-summer", method: "Summer." },
      { name: "Autumn Form", sprite: "deerling-autumn", method: "Autumn." },
      { name: "Winter Form", sprite: "deerling-winter", method: "Winter." }
    ]
  },
  "Sawsbuck": {
    summary: "Sawsbuck's appearance changes with the season.",
    forms: [
      { name: "Spring Form", sprite: "sawsbuck", method: "Spring." },
      { name: "Summer Form", sprite: "sawsbuck-summer", method: "Summer." },
      { name: "Autumn Form", sprite: "sawsbuck-autumn", method: "Autumn." },
      { name: "Winter Form", sprite: "sawsbuck-winter", method: "Winter." }
    ]
  },
  "Cherrim": {
    summary: "Cherrim changes form in battle depending on weather.",
    forms: [
      { name: "Overcast Form", sprite: "cherrim", method: "Default form." },
      { name: "Sunshine Form", sprite: "cherrim-sunshine", method: "Activates in sunshine." }
    ]
  },
  "Wormadam": {
    summary: "Wormadam's cloak is determined by Burmy's cloak when it evolves.",
    forms: [
      { name: "Plant Cloak", sprite: "wormadam", method: "Evolve female Burmy with Plant Cloak." },
      { name: "Sandy Cloak", sprite: "wormadam-sandy", method: "Evolve female Burmy with Sandy Cloak." },
      { name: "Trash Cloak", sprite: "wormadam-trash", method: "Evolve female Burmy with Trash Cloak." }
    ]
  },
  "Castform": {
    summary: "Castform changes form in battle depending on weather.",
    forms: [
      { name: "Normal Form", sprite: "castform", method: "Default / neutral weather." },
      { name: "Sunny Form", sprite: "castform-sunny", method: "Harsh sunlight." },
      { name: "Rainy Form", sprite: "castform-rainy", method: "Rain." },
      { name: "Snowy Form", sprite: "castform-snowy", method: "Hail." }
    ]
  },
  "Shellos": {
    summary: "Shellos has regional colour forms; this is not a manual form switch.",
    forms: [
      { name: "West Sea", sprite: "shellos", method: "Encounter form." },
      { name: "East Sea", sprite: "shellos-east", method: "Encounter form." }
    ]
  },
  "Gastrodon": {
    summary: "Gastrodon has regional colour forms; this is not a manual form switch.",
    forms: [
      { name: "West Sea", sprite: "gastrodon", method: "Encounter form." },
      { name: "East Sea", sprite: "gastrodon-east", method: "Encounter form." }
    ]
  },
  "Frillish": {
    summary: "Frillish has male and female forms; this is not a manual form switch.",
    forms: [
      { name: "Male", sprite: "frillish", method: "Encounter form." },
      { name: "Female", sprite: "frillish-f", method: "Encounter form." }
    ]
  },
  "Jellicent": {
    summary: "Jellicent has male and female forms; this is not a manual form switch.",
    forms: [
      { name: "Male", sprite: "jellicent", method: "Encounter form." },
      { name: "Female", sprite: "jellicent-f", method: "Encounter form." }
    ]
  }
};

function hydrateDetailAliases() {
  const detailAliases = {
    "Basculin": "Basculin-Red-Striped",
    "Darmanitan": "Darmanitan-Standard",
    "Deoxys": "Deoxys-Normal",
    "Frillish": "Frillish-Male",
    "Giratina": "Giratina-Altered",
    "Jellicent": "Jellicent-Male",
    "Keldeo": "Keldeo-Ordinary",
    "Landorus": "Landorus-Incarnate",
    "Meloetta": "Meloetta-Aria",
    "Shaymin": "Shaymin-Land",
    "Thundurus": "Thundurus-Incarnate",
    "Tornadus": "Tornadus-Incarnate"
  };

  Object.entries(detailAliases).forEach(([alias, source]) => {
    if (!pokemonDetails[alias] && pokemonDetails[source]) {
      pokemonDetails[alias] = { ...pokemonDetails[source] };
    }
  });
}

function normalisePokemonName(name) {
  const fixes = {
    "Nidoran♂": "Nidoran-M",
    "Nidoran♀": "Nidoran-F",
    "Basculin-R": "Basculin-Red",
    "Basculin-B": "Basculin-Blue",
    "Shellos-W": "Shellos-West",
    "Shellos-E": "Shellos-East",
    "Gastrodon-W": "Gastrodon-West",
    "Gastrodon-E": "Gastrodon-East",
    "Basculin-R": "Basculin-Red-Striped",
    "Basculin-B": "Basculin-Red-Striped",
    "Basculin-Red": "Basculin-Red-Striped",
    "Basculin-Blue": "Basculin-Red-Striped",
    "Shellos-W": "Shellos",
    "Shellos-E": "Shellos",
    "Shellos-West": "Shellos",
    "Shellos-East": "Shellos",
    "Gastrodon-W": "Gastrodon",
    "Gastrodon-E": "Gastrodon",
    "Gastrodon-West": "Gastrodon",
    "Gastrodon-East": "Gastrodon",
    "Darmanitan-Z": "Darmanitan-Standard",
    "Darmanitan-Zen": "Darmanitan-Standard",
    "Darmanitan-Standard": "Darmanitan-Standard",
    "Frillish-M": "Frillish-Male",
    "Frillish-F": "Frillish-Male",
    "Frillish-Male": "Frillish-Male",
    "Frillish-Female": "Frillish-Male",
    "Jellicent-M": "Jellicent-Male",
    "Jellicent-F": "Jellicent-Male",
    "Jellicent-Male": "Jellicent-Male",
    "Jellicent-Female": "Jellicent-Male",
    "Cherrim -S": "Cherrim",
    "Cherrim-S": "Cherrim",
    "Cherrim-Sunshine": "Cherrim",
    "Unown-!": "Unown",
    "Unown-?": "Unown",
    "Unown-A": "Unown",
    "Unown-B": "Unown",
    "Unown-C": "Unown",
    "Unown-D": "Unown",
    "Unown-E": "Unown",
    "Unown-F": "Unown",
    "Unown-G": "Unown",
    "Unown-H": "Unown",
    "Unown-I": "Unown",
    "Unown-J": "Unown",
    "Unown-K": "Unown",
    "Unown-L": "Unown",
    "Unown-M": "Unown",
    "Unown-N": "Unown",
    "Unown-O": "Unown",
    "Unown-P": "Unown",
    "Unown-Q": "Unown",
    "Unown-R": "Unown",
    "Unown-S": "Unown",
    "Unown-T": "Unown",
    "Unown-U": "Unown",
    "Unown-V": "Unown",
    "Unown-W": "Unown",
    "Unown-X": "Unown",
    "Unown-Y": "Unown",
    "Unown-Z": "Unown",
    "Farfetch'd": "Farfetchd",
    "Whiripede": "Whirlipede",
    "Mr. Mime": "Mr-Mime",
    "Mime Jr.": "Mime-Jr",
    "Wormadam": "Wormadam-Plant"
  };

  return fixes[name] || name;
}

function getSpriteName(pokemonName) {
  const cleanName = normalisePokemonName(pokemonName);

  const fixes = {
    "Nidoran-M": "nidoranm",
    "Nidoran-F": "nidoranf",
    "Mr. Mime": "mrmime",
    "Mr-Mime": "mrmime",
    "Mime Jr.": "mimejr",
    "Mime-Jr": "mimejr",
    "Farfetch'd": "farfetchd",
    "Ho-Oh": "hooh",
    "Porygon-Z": "porygonz",
    "Wormadam-Plant": "wormadam",
    "Basculin": "basculin",
    "Basculin-Red-Striped": "basculin",
    "Basculin-Red": "basculin",
    "Basculin-Blue": "basculin",
    "Shellos-West": "shellos",
    "Shellos-East": "shellos",
    "Gastrodon-West": "gastrodon",
    "Gastrodon-East": "gastrodon",
    "Darmanitan": "darmanitan",
    "Darmanitan-Standard": "darmanitan",
    "Darmanitan-Zen": "darmanitan-zen",
    "Cherrim": "cherrim",
    "Cherrim-Sunshine": "cherrim-sunshine",
    "Deoxys": "deoxys",
    "Deoxys-Normal": "deoxys",
    "Frillish": "frillish",
    "Frillish-Male": "frillish",
    "Giratina": "giratina",
    "Giratina-Altered": "giratina",
    "Jellicent": "jellicent",
    "Jellicent-Male": "jellicent",
    "Keldeo": "keldeo",
    "Keldeo-Ordinary": "keldeo",
    "Landorus": "landorus",
    "Landorus-Incarnate": "landorus",
    "Meloetta": "meloetta",
    "Meloetta-Aria": "meloetta",
    "Shaymin": "shaymin",
    "Shaymin-Land": "shaymin",
    "Thundurus": "thundurus",
    "Thundurus-Incarnate": "thundurus",
    "Tornadus": "tornadus",
    "Tornadus-Incarnate": "tornadus",
    "Unown-!": "unown-exclamation",
    "Unown-?": "unown-question"
  };

  return fixes[cleanName] || cleanName.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function createSprite(pokemonName, large = false) {
  const displayName = normalisePokemonName(pokemonName);
  const spriteName = getSpriteName(displayName);

  return `
    <div class="${large ? "sprite-box large-sprite-box" : "sprite-box"}">
      <img
        src="Sprites/gen5ani/${spriteName}.gif"
        alt="${displayName}"
        title="${displayName}"
        onerror="this.style.display='none'; this.parentElement.classList.add('sprite-missing'); this.parentElement.textContent='?';"
      />
    </div>
  `;
}

function saveCaughtPokemon() {
  localStorage.setItem("caughtPokemon", JSON.stringify(caughtPokemon));
}

function capitalizePokemonName(name) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("-");
}

function getDisplayName(pokemon) {
  return capitalizePokemonName(pokemon.name);
}

function getCaughtStats() {
  const total = pokedexData.length;
  const caught = pokedexData.filter((pokemon) => caughtPokemon[getDisplayName(pokemon)]).length;
  const percentage = total === 0 ? 0 : ((caught / total) * 100).toFixed(1);

  return { caught, total, percentage, complete: total > 0 && caught === total };
}

function createProgressBar(caught, total) {
  const percent = total === 0 ? 0 : Math.round((caught / total) * 100);
  const completeClass = percent === 100 ? "progress-complete" : "";

  return `
    <div class="progress-bar ${completeClass}">
      <div class="progress-fill" style="width: ${percent}%"></div>
    </div>
  `;
}

function createProgressCard(label, caught, total) {
  const percent = total === 0 ? 0 : ((caught / total) * 100).toFixed(1);
  const complete = total > 0 && caught === total;

  return `
    <div class="progress-card ${complete ? "gold-complete" : ""}">
      <div class="progress-card-top">
        <div><strong>${label}:</strong> ${caught} / ${total}</div>
        <div>${complete ? "Complete ✓" : `${percent}%`}</div>
      </div>
      ${createProgressBar(caught, total)}
    </div>
  `;
}

function createDexOpenButton(rawPokemonName, label = "Dex Entry") {
  const pokemonName = normalisePokemonName(rawPokemonName);

  return `
    <button class="dex-open-button" type="button" data-dex-target="${pokemonName}" title="Open ${pokemonName}'s Dex entry">
      ${label}
    </button>
  `;
}

function createPokemonCheckbox(rawPokemonName) {
  const pokemonName = normalisePokemonName(rawPokemonName);

  return `
    <label class="pokemon-check">
      <input type="checkbox" data-pokemon="${pokemonName}" ${caughtPokemon[pokemonName] ? "checked" : ""} />
      <span class="pokemon-name pokemon-dex-link" data-dex-target="${pokemonName}" title="Open ${pokemonName}'s Dex entry">${pokemonName}</span>
    </label>
  `;
}

function attachCheckboxListeners() {
  document.querySelectorAll("input[data-pokemon]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const pokemonName = checkbox.dataset.pokemon;
      caughtPokemon[pokemonName] = checkbox.checked;
      saveCaughtPokemon();

      const currentTitle = routeTitle.textContent;

      if (currentTitle === "Full Dex") {
        renderFullDex();
      } else if (currentTitle.startsWith("Search:")) {
        const searchTerm = searchInput.value.toLowerCase().trim();
        renderRouteButtons(searchTerm);
        renderSearchResults(searchTerm);
      } else if (pokemonDetails[currentTitle]) {
        renderPokemonDetail(currentTitle);
      } else if (isSpecialRoute(currentTitle)) {
        renderRouteButtons();
        renderSpecialRoute(currentTitle);
      } else {
        renderRouteButtons();
        renderRoute(currentTitle);
      }
    });
  });
}

function attachDexOpenListeners() {
  document.querySelectorAll("[data-dex-target]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      renderPokemonDetail(button.dataset.dexTarget);
      closeSidebarOnMobile();
    });
  });
}

function getRouteSeasons(routeName) {
  const allSeasons = ["Spring", "Summer", "Autumn", "Winter"];
  const foundSeasons = allSeasons.filter((season) =>
    routeName.toLowerCase().includes(season.toLowerCase())
  );

  return foundSeasons.length > 0 ? foundSeasons : ["All"];
}

function getBaseRouteName(routeName) {
  return routeName
    .replace(/ - (Spring|Summer|Autumn|Winter)(, (Spring|Summer|Autumn|Winter))*$/i, "")
    .trim();
}

function formatSeasonText(seasons) {
  const allSeasons = ["Spring", "Summer", "Autumn", "Winter"];

  if (!seasons || seasons.includes("All")) return "All seasons";

  const hasAllSeasons = allSeasons.every((season) => seasons.includes(season));

  return hasAllSeasons ? "All seasons" : seasons.join(", ");
}

function getAllBaseRoutes() {
  return [...new Set(Object.keys(encounterData).map(getBaseRouteName))];
}

function baseRouteMatchesSeason(baseRouteName) {
  const selectedSeason = seasonFilter.value;

  if (selectedSeason === "all") return true;

  return Object.keys(encounterData).some((routeName) => {
    if (getBaseRouteName(routeName) !== baseRouteName) return false;

    const routeSeasons = getRouteSeasons(routeName).map((season) =>
      season.toLowerCase()
    );

    return routeSeasons.includes("all") || routeSeasons.includes(selectedSeason.toLowerCase());
  });
}

function getMergedRouteData(baseRouteName) {
  const merged = {};

  Object.entries(encounterData).forEach(([routeName, routeData]) => {
    if (getBaseRouteName(routeName) !== baseRouteName) return;

    const routeSeasons = getRouteSeasons(routeName);

    Object.entries(routeData).forEach(([methodName, pokemonList]) => {
      if (!merged[methodName]) merged[methodName] = {};

      pokemonList.forEach((entry) => {
        const cleanName = normalisePokemonName(entry.pokemon);
        const key = `${cleanName}|${entry.level}|${entry.rate}`;

        if (!merged[methodName][key]) {
          merged[methodName][key] = {
            pokemon: cleanName,
            level: entry.level,
            rate: entry.rate,
            seasons: []
          };
        }

        routeSeasons.forEach((season) => {
          if (!merged[methodName][key].seasons.includes(season)) {
            merged[methodName][key].seasons.push(season);
          }
        });
      });
    });
  });

  const finalData = {};

  Object.entries(merged).forEach(([methodName, entries]) => {
    finalData[methodName] = Object.values(entries);
  });

  return finalData;
}

function getUniquePokemonForRoute(baseRouteName) {
  const routeData = getMergedRouteData(baseRouteName);
  const pokemonSet = new Set();

  Object.values(routeData).forEach((pokemonList) => {
    pokemonList.forEach((entry) => pokemonSet.add(normalisePokemonName(entry.pokemon)));
  });

  return Array.from(pokemonSet);
}

function getRouteProgress(baseRouteName) {
  const pokemonList = getUniquePokemonForRoute(baseRouteName);
  const total = pokemonList.length;
  const caught = pokemonList.filter((pokemonName) => caughtPokemon[pokemonName]).length;

  return { caught, total, complete: total > 0 && caught === total };
}

function isSpecialRoute(routeName) {
  return !!specialEncounterData[routeName];
}

function getSpecialRouteNames() {
  return Object.keys(specialEncounterData);
}

function getSpecialRoutePokemon(routeName) {
  const route = specialEncounterData[routeName];
  if (!route) return [];

  const pokemonSet = new Set();

  route.groups.forEach((group) => {
    group.entries.forEach((entry) => {
      entry.pokemon.forEach((pokemonName) => pokemonSet.add(normalisePokemonName(pokemonName)));
    });
  });

  return Array.from(pokemonSet);
}

function getSpecialRouteProgress(routeName) {
  const pokemonList = getSpecialRoutePokemon(routeName);
  const total = pokemonList.length;
  const caught = pokemonList.filter((pokemonName) => caughtPokemon[pokemonName]).length;

  return { caught, total, complete: total > 0 && caught === total };
}

function getSpecialEntriesForPokemon(pokemonName) {
  const cleanPokemonName = normalisePokemonName(pokemonName);
  const matches = [];

  Object.entries(specialEncounterData).forEach(([routeName, route]) => {
    route.groups.forEach((group) => {
      group.entries.forEach((entry) => {
        const entryPokemon = entry.pokemon.map(normalisePokemonName);
        if (!entryPokemon.includes(cleanPokemonName)) return;

        matches.push({
          route: routeName,
          group: group.name,
          title: entry.title,
          location: entry.location,
          level: entry.level,
          kind: entry.kind,
          requirements: entry.requirements || [],
          notes: entry.notes || ""
        });
      });
    });
  });

  return matches;
}

function createRouteButton(routeName, progress, onClick, extraClass = "") {
  const percent = progress.total === 0 ? 0 : Math.round((progress.caught / progress.total) * 100);

  const button = document.createElement("button");
  button.className = `route-button ${extraClass} ${progress.complete ? "route-complete" : ""}`;
  button.dataset.routeName = routeName;

  button.innerHTML = `
    <div class="route-button-main">
      <span>${progress.complete ? "★ " : ""}${routeName}</span>
      <small>${progress.caught}/${progress.total}</small>
    </div>
    <div class="mini-progress-bar ${progress.complete ? "progress-complete" : ""}">
      <div class="mini-progress-fill" style="width: ${percent}%"></div>
    </div>
  `;

  button.addEventListener("click", () => {
    searchInput.value = "";
    onClick();
    setActiveRouteButton(button);
    closeSidebarOnMobile();
  });

  return button;
}

function createRouteSectionHeading(text) {
  const heading = document.createElement("div");
  heading.className = "route-section-heading";
  heading.textContent = text;
  return heading;
}

function getRarityClass(rate) {
  const number = parseInt(String(rate).replace("%", ""), 10);

  if (Number.isNaN(number)) return "rarity-special";
  if (number <= 2) return "rarity-ultra-rare";
  if (number <= 5) return "rarity-rare";
  if (number <= 10) return "rarity-uncommon";
  if (number >= 50) return "rarity-common";

  return "rarity-standard";
}

function createRateBadge(rate) {
  return `<span class="rate-badge ${getRarityClass(rate)}">${rate}</span>`;
}

function createTypeBadges(types = []) {
  return `
    <div class="type-badge-container">
      ${types.map((type) => `
        <div class="type-badge type-${type.toLowerCase()}">${type}</div>
      `).join("")}
    </div>
  `;
}

function createAbilities(abilities = []) {
  return `
    <div class="detail-section">
      <h4>Abilities</h4>
      <div class="ability-list">
        ${abilities.map((ability) => `
          <div class="ability-pill ${ability.hidden ? "hidden-ability" : ""}">
            ${ability.name}${ability.hidden ? " (HA)" : ""}
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function createEvolutionChain(chain = []) {
  return "";
}

function getEvolutionRecord(pokemonName) {
  return evolutionData[normalisePokemonName(pokemonName)] || evolutionData[pokemonName] || null;
}

function isReduxEvolution(edge = {}) {
  return !!(edge.source && edge.source.includes("Redux"));
}

function getEvolutionFamilyData(pokemonName) {
  const cleanPokemonName = normalisePokemonName(pokemonName);
  const record = getEvolutionRecord(cleanPokemonName);
  if (!record) return null;

  const familyCandidates = new Set([cleanPokemonName, ...(record.family || [])].map(normalisePokemonName));
  const edgesByKey = new Map();

  familyCandidates.forEach((familyName) => {
    const familyRecord = getEvolutionRecord(familyName);
    if (!familyRecord) return;

    (familyRecord.family || []).forEach((member) => familyCandidates.add(normalisePokemonName(member)));

    (familyRecord.evolvesTo || []).forEach((edge) => {
      const from = normalisePokemonName(edge.from);
      const to = normalisePokemonName(edge.to);
      const key = `${from}|${to}|${edge.method || ""}`;
      edgesByKey.set(key, { ...edge, from, to });
      familyCandidates.add(from);
      familyCandidates.add(to);
    });
  });

  const edges = [...edgesByKey.values()].filter((edge) => edge.from && edge.to);
  const connectedNames = new Set();
  edges.forEach((edge) => {
    connectedNames.add(edge.from);
    connectedNames.add(edge.to);
  });

  const family = [...familyCandidates].filter((name) => connectedNames.has(name) || name === cleanPokemonName);
  const incomingTargets = new Set(edges.map((edge) => edge.to));
  const roots = family.filter((name) => !incomingTargets.has(name));

  return {
    current: cleanPokemonName,
    roots: roots.length ? roots : [cleanPokemonName],
    edges,
    family
  };
}

function createEvolutionMethodCards(pokemonName) {
  const familyData = getEvolutionFamilyData(pokemonName);
  if (!familyData || familyData.edges.length === 0) return "";

  const outgoing = {};
  familyData.edges.forEach((edge) => {
    if (!outgoing[edge.from]) outgoing[edge.from] = [];
    outgoing[edge.from].push(edge);
  });

  Object.keys(outgoing).forEach((name) => {
    outgoing[name].sort((a, b) => a.to.localeCompare(b.to));
  });

  const renderNode = (name, visited = new Set()) => {
    const cleanName = normalisePokemonName(name);
    const children = outgoing[cleanName] || [];
    const isCurrent = cleanName === familyData.current;
    const nextVisited = new Set(visited);
    nextVisited.add(cleanName);

    return `
      <div class="evolution-tree-node ${isCurrent ? "current-evolution-node" : ""}">
        <button class="evolution-pokemon-card" data-evo="${cleanName}" title="Open ${cleanName}">
          ${createSprite(cleanName)}
          <span>${cleanName}</span>
          ${isCurrent ? '<em>Current</em>' : ""}
        </button>
        ${children.length ? `
          <div class="evolution-branches">
            ${children.map((edge) => {
              if (nextVisited.has(edge.to)) return "";
              return `
                <div class="evolution-branch ${isReduxEvolution(edge) ? "redux-evolution" : "vanilla-evolution"}">
                  <div class="evolution-connector" aria-hidden="true">→</div>
                  <div class="evolution-branch-content">
                    <div class="evolution-method-chip">${edge.method || "Method not listed"}</div>
                    ${renderNode(edge.to, nextVisited)}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : ""}
      </div>
    `;
  };

  const hasRedux = familyData.edges.some(isReduxEvolution);

  return `
    <div class="detail-section evolution-family-card ${hasRedux ? "has-redux-evolution" : ""}">
      <div class="evolution-family-heading">
        <h4>Evolution Path</h4>
      </div>
      <div class="evolution-tree">
        ${familyData.roots.map((root) => renderNode(root)).join("")}
      </div>
    </div>
  `;
}

function pokemonHasDirectEncounter(pokemonName) {
  const cleanPokemonName = normalisePokemonName(pokemonName);

  const hasWild = Object.values(encounterData).some((routeData) =>
    Object.values(routeData).some((pokemonList) =>
      pokemonList.some((entry) => normalisePokemonName(entry.pokemon) === cleanPokemonName)
    )
  );

  return hasWild || getSpecialEntriesForPokemon(cleanPokemonName).length > 0;
}

function getEvolutionDescendants(pokemonName, visited = new Set()) {
  const cleanPokemonName = normalisePokemonName(pokemonName);
  if (visited.has(cleanPokemonName)) return [];
  visited.add(cleanPokemonName);

  const record = getEvolutionRecord(cleanPokemonName);
  if (!record || !record.evolvesTo) return [];

  return record.evolvesTo.flatMap((edge) => {
    const child = normalisePokemonName(edge.to);
    return [child, ...getEvolutionDescendants(child, visited)];
  });
}

function createObtainedByBreedingCard(pokemonName) {
  const cleanPokemonName = normalisePokemonName(pokemonName);
  const record = getEvolutionRecord(cleanPokemonName);

  if (!record || (record.evolvesFrom || []).length > 0 || !(record.evolvesTo || []).length) return "";

  const sources = [...new Set(getEvolutionDescendants(cleanPokemonName))]
    .filter((name) => pokemonHasDirectEncounter(name));

  if (sources.length === 0) return "";

  return `
    <h4 class="location-subheading">Obtained by Breeding</h4>
    <div class="special-encounter-card breeding-obtain-card">
      <div class="special-sprite-strip">
        ${createSprite(cleanPokemonName)}
        <span class="evo-arrow">←</span>
        ${sources.slice(0, 3).map((name) => createSprite(name)).join("")}
      </div>
      <div class="special-encounter-main">
        <div class="special-encounter-title">
          <h3>Breed ${sources.join(" / ")} to hatch ${cleanPokemonName}</h3>
          <span class="rate-badge rarity-special">Breeding</span>
        </div>
        <div class="special-meta-grid single-meta">
          <div><strong>Method</strong><span>Obtain one of its evolved forms first, then breed it to hatch ${cleanPokemonName}.</span></div>
        </div>
      </div>
    </div>
  `;
}

function createObtainedByEvolutionCard(pokemonName) {
  const record = getEvolutionRecord(pokemonName);
  const incoming = record?.evolvesFrom || [];
  if (!incoming.length) return "";

  return `
    <h4 class="location-subheading">Obtained by Evolution</h4>
    <div class="evolution-obtain-list">
      ${incoming.map((edge) => `
        <div class="special-encounter-card evolution-obtain-card">
          <div class="special-sprite-strip">
            ${createSprite(edge.from)}
            <span class="evo-arrow">→</span>
            ${createSprite(edge.to)}
          </div>
          <div class="special-encounter-main">
            <div class="special-encounter-title">
              <h3>${edge.from} → ${edge.to}</h3>
              <span class="rate-badge ${edge.source && edge.source.includes("Redux") ? "rarity-redux" : "rarity-special"}">Evolution</span>
            </div>
            <div class="special-meta-grid single-meta">
              <div><strong>Method</strong><span>${edge.method || "Method not listed"}</span></div>
            </div>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function attachEvolutionListeners() {
  document.querySelectorAll("[data-evo]").forEach((button) => {
    button.addEventListener("click", () => {
      renderPokemonDetail(button.dataset.evo);
    });
  });
}


function createFormSprite(form) {
  const displayName = form.name || form.sprite || "Form";
  const spriteName = form.sprite || getSpriteName(displayName);

  return `
    <div class="form-sprite-box">
      <img
        src="Sprites/gen5ani/${spriteName}.gif"
        alt="${displayName}"
        title="${displayName}"
        onerror="this.style.display='none'; this.parentElement.classList.add('sprite-missing'); this.parentElement.textContent='?';"
      />
    </div>
  `;
}

function getFormsForPokemon(pokemonName) {
  const cleanPokemonName = normalisePokemonName(pokemonName);
  return formData[cleanPokemonName] || null;
}

function createFormsSection(pokemonName) {
  const forms = getFormsForPokemon(pokemonName);
  if (!forms || !forms.forms || forms.forms.length === 0) return "";

  return `
    <div class="detail-section forms-card">
      <div class="forms-heading">
        <h4>Forms</h4>
      </div>
      ${forms.summary ? `<p class="forms-summary">${forms.summary}</p>` : ""}
      <div class="forms-grid">
        ${forms.forms.map((form) => `
          <div class="form-card">
            ${createFormSprite(form)}
            <div class="form-info">
              <strong>${form.name}</strong>
              <span>${form.method || "Form details not listed."}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function sortLocations(locations) {
  return locations.sort((a, b) => {
    const aNum = parseInt(a.route.match(/\d+/)?.[0] || 9999);
    const bNum = parseInt(b.route.match(/\d+/)?.[0] || 9999);
    return aNum - bNum;
  });
}

function renderRouteButtons(filterText = "", selectedRouteName = "", autoOpenFirst = true) {
  routeList.innerHTML = "";

  const matchingRoutes = getAllBaseRoutes().filter((baseRouteName) => {
    const matchesText = baseRouteName.toLowerCase().includes(filterText.toLowerCase());
    const matchesSeason = baseRouteMatchesSeason(baseRouteName);
    return matchesText && matchesSeason;
  });

  if (matchingRoutes.length > 0) {
    routeList.appendChild(createRouteSectionHeading("Routes / Areas"));
  }

  matchingRoutes.forEach((baseRouteName) => {
    const button = createRouteButton(
      baseRouteName,
      getRouteProgress(baseRouteName),
      () => renderRoute(baseRouteName),
      getRouteAreaClass(baseRouteName)
    );

    routeList.appendChild(button);
  });

  const selectedButton = selectedRouteName
    ? Array.from(routeList.querySelectorAll(".route-button")).find((button) => button.dataset.routeName === selectedRouteName)
    : null;

  if (selectedButton) {
    selectedButton.classList.add("active");
  }

  const firstButton = routeList.querySelector(".route-button");
  if (!selectedButton && firstButton && filterText === "" && autoOpenFirst) {
    firstButton.classList.add("active");
    renderRoute(matchingRoutes[0]);
  }

  if (!firstButton) {
    routeList.innerHTML = `<div class="empty-message">No matching routes</div>`;
  }
}

function getRouteAreaClass(routeName) {
  const name = routeName.toLowerCase();

  if (name.includes("hidden grotto")) return "route-area-hidden-grotto";
  if (name.includes("sewer") || name.includes("drain")) return "route-area-sewer";
  if (name.includes("forest") || name.includes("woods") || name.includes("grove")) return "route-area-forest";
  if (name.includes("cave") || name.includes("tunnel") || name.includes("mountain") || name.includes("cliff") || name.includes("rock") || name.includes("reversal mountain") || name.includes("wellspring")) return "route-area-cave";
  if (name.includes("city") || name.includes("town") || name.includes("village") || name.includes("gate")) return "route-area-city";
  if (name.includes("castle") || name.includes("tower") || name.includes("ruins") || name.includes("temple") || name.includes("shrine") || name.includes("lab") || name.includes("museum")) return "route-area-structure";
  if (name.includes("bridge")) return "route-area-bridge";
  if (name.includes("sea") || name.includes("bay") || name.includes("ocean") || name.includes("beach") || name.includes("marine") || name.includes("water") || name.includes("pond")) return "route-area-water";
  if (name.includes("desert") || name.includes("resort")) return "route-area-desert";
  if (name.includes("route")) return "route-area-route";

  return "route-area-other";
}

function renderRoutePicker(filterText = "") {
  searchInput.value = filterText;
  routeTitle.textContent = "Routes";
  encounterContainer.innerHTML = "";
  routeList.innerHTML = "";

  const matchingRoutes = getAllBaseRoutes().filter((baseRouteName) => {
    const matchesText = baseRouteName.toLowerCase().includes(filterText.toLowerCase());
    const matchesSeason = baseRouteMatchesSeason(baseRouteName);
    return matchesText && matchesSeason;
  });

  const picker = document.createElement("div");
  picker.className = "route-picker-grid";

  matchingRoutes.forEach((baseRouteName) => {
    const progress = getRouteProgress(baseRouteName);
    const percent = progress.total === 0 ? 0 : Math.round((progress.caught / progress.total) * 100);
    const card = document.createElement("button");
    card.className = `route-picker-card ${getRouteAreaClass(baseRouteName)} ${progress.complete ? "route-complete" : ""}`;
    card.type = "button";
    card.innerHTML = `
      <span>${progress.complete ? "★ " : ""}${baseRouteName}</span>
      <small>${progress.caught}/${progress.total}</small>
      <div class="mini-progress-bar ${progress.complete ? "progress-complete" : ""}">
        <div class="mini-progress-fill" style="width: ${percent}%"></div>
      </div>
    `;
    card.addEventListener("click", () => openRouteFromPicker(baseRouteName));
    picker.appendChild(card);
  });

  if (matchingRoutes.length === 0) {
    encounterContainer.innerHTML = `<div class="empty-message">No matching routes</div>`;
    return;
  }

  encounterContainer.appendChild(picker);
}

function openRouteFromPicker(routeName) {
  searchInput.value = "";
  renderRouteButtons("", routeName, false);
  renderRoute(routeName);
  closeSidebarOnMobile();
}

function setActiveRouteButton(activeButton) {
  document.querySelectorAll(".route-button").forEach((button) => {
    button.classList.remove("active");
  });

  activeButton.classList.add("active");
}

function renderRoute(routeName) {
  routeTitle.textContent = routeName;
  encounterContainer.innerHTML = "";

  const progress = getRouteProgress(routeName);

  encounterContainer.innerHTML = createProgressCard("Route Progress", progress.caught, progress.total);

  const routeData = getMergedRouteData(routeName);

  Object.entries(routeData).forEach(([methodName, pokemonList]) => {
    let visiblePokemon = pokemonList;

    if (showMissingOnly) {
      visiblePokemon = pokemonList.filter((entry) => !caughtPokemon[normalisePokemonName(entry.pokemon)]);
    }

    if (visiblePokemon.length === 0) return;

    const card = document.createElement("div");
    card.className = "encounter-card";

    const heading = document.createElement("button");
    heading.className = "method-header";
    heading.textContent = `▼ ${methodName}`;
    card.appendChild(heading);

    const body = document.createElement("div");
    body.className = "method-body";
    card.appendChild(body);

    heading.addEventListener("click", () => {
      body.classList.toggle("collapsed");
      heading.textContent = body.classList.contains("collapsed")
        ? `▶ ${methodName}`
        : `▼ ${methodName}`;
    });

    visiblePokemon.forEach((entry) => {
      const pokemonName = normalisePokemonName(entry.pokemon);
      const isCaught = !!caughtPokemon[pokemonName];

      const row = document.createElement("div");
      row.className = `pokemon-row route-pokemon-row ${isCaught ? "caught-row" : "missing-row"}`;

      row.innerHTML = `
        ${createSprite(pokemonName)}
        ${createPokemonCheckbox(pokemonName)}
        <span class="pokemon-level">Lv. ${entry.level}<br><small>${formatSeasonText(entry.seasons)}</small></span>
        <span class="pokemon-rate">${createRateBadge(entry.rate)}</span>
      `;

      body.appendChild(row);
    });

    encounterContainer.appendChild(card);
  });

  if (encounterContainer.children.length === 1 && showMissingOnly) {
    encounterContainer.innerHTML += `
      <div class="encounter-card empty-state-card">
        <h3>Route complete 🎉</h3>
        <p>Everything here is already ticked off.</p>
      </div>
    `;
  }

  attachCheckboxListeners();
  attachDexOpenListeners();
}

function createSpecialEncounterCard(entry, options = {}) {
  const visiblePokemon = (options.visiblePokemon || entry.pokemon || []).map(normalisePokemonName);
  const showChecks = options.showChecks !== false;
  const contextLabel = options.contextLabel || entry.kind || "Special Encounter";
  const allCaught = (entry.pokemon || visiblePokemon).every((pokemonName) => caughtPokemon[normalisePokemonName(pokemonName)]);
  const kindClass = `special-kind-${String(entry.kind || contextLabel || "special").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

  return `
    <div class="special-encounter-card ${kindClass} ${allCaught ? "caught-row" : "missing-row"}">
      <div class="special-sprite-strip">
        ${visiblePokemon.map((pokemonName) => createSprite(pokemonName)).join("")}
      </div>
      <div class="special-encounter-main">
        <div class="special-encounter-title">
          <h3>${entry.title}</h3>
          <span class="rate-badge rarity-special">${contextLabel}</span>
        </div>
        ${showChecks ? `
          <div class="special-pokemon-checks">
            ${visiblePokemon.map((pokemonName) => createPokemonCheckbox(pokemonName)).join("")}
          </div>
        ` : ""}
        <div class="special-meta-grid">
          <div><strong>Location</strong><span>${entry.location || "—"}</span></div>
          <div><strong>Level</strong><span>${entry.level || "—"}</span></div>
        </div>
        ${entry.requirements && entry.requirements.length ? `
          <div class="special-notes"><strong>Requirements / Tips</strong><ul>${entry.requirements.map((tip) => `<li>${tip}</li>`).join("")}</ul></div>
        ` : ""}
        ${entry.notes ? `<div class="special-notes"><strong>Notes</strong><p>${entry.notes}</p></div>` : ""}
      </div>
    </div>
  `;
}

function renderSpecialRoute(routeName) {
  routeTitle.textContent = routeName;
  encounterContainer.innerHTML = "";

  const route = specialEncounterData[routeName];
  if (!route) {
    renderRoute(routeName);
    return;
  }

  const progress = getSpecialRouteProgress(routeName);
  encounterContainer.innerHTML = `
    ${createProgressCard(`${routeName} Progress`, progress.caught, progress.total)}
    <div class="encounter-card special-intro-card">
      <h3>${routeName}</h3>
      <p>${route.description || ""}</p>
    </div>
  `;

  route.groups.forEach((group) => {
    const card = document.createElement("div");
    card.className = "encounter-card special-group-card";

    const heading = document.createElement("button");
    heading.className = "method-header";
    heading.textContent = `▼ ${group.name}`;
    card.appendChild(heading);

    const body = document.createElement("div");
    body.className = "method-body special-method-body";
    card.appendChild(body);

    heading.addEventListener("click", () => {
      body.classList.toggle("collapsed");
      heading.textContent = body.classList.contains("collapsed")
        ? `▶ ${group.name}`
        : `▼ ${group.name}`;
    });

    group.entries.forEach((entry) => {
      const visiblePokemon = entry.pokemon
        .map(normalisePokemonName)
        .filter((pokemonName) => !showMissingOnly || !caughtPokemon[pokemonName]);

      if (visiblePokemon.length === 0) return;

      body.insertAdjacentHTML("beforeend", createSpecialEncounterCard(entry, { visiblePokemon }));
    });

    if (body.children.length > 0) {
      encounterContainer.appendChild(card);
    }
  });

  if (encounterContainer.children.length === 2 && showMissingOnly) {
    encounterContainer.innerHTML += `
      <div class="encounter-card empty-state-card">
        <h3>Special route complete 🎉</h3>
        <p>Everything here is already ticked off.</p>
      </div>
    `;
  }

  attachCheckboxListeners();
  attachDexOpenListeners();
}

searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.toLowerCase().trim();

  if (routeTitle.textContent === "Routes") {
    renderRoutePicker(searchTerm);
    return;
  }

  if (searchTerm === "") {
    renderRouteButtons();
    return;
  }

  renderRouteButtons(searchTerm);
  renderSearchResults(searchTerm);
});

function renderSearchResults(searchTerm) {
  routeTitle.textContent = `Search: ${searchTerm}`;
  encounterContainer.innerHTML = "";

  const groupedResults = {};

  Object.entries(encounterData).forEach(([routeName, routeData]) => {
    Object.entries(routeData).forEach(([methodName, pokemonList]) => {
      pokemonList.forEach((entry) => {
        const cleanName = normalisePokemonName(entry.pokemon);

        if (!cleanName.toLowerCase().includes(searchTerm)) return;
        if (showMissingOnly && caughtPokemon[cleanName]) return;

        if (!groupedResults[cleanName]) groupedResults[cleanName] = {};

        const cleanRouteName = getBaseRouteName(routeName);
        const routeSeasons = getRouteSeasons(routeName);
        const key = `${cleanRouteName}|${methodName}|${entry.level}|${entry.rate}`;

        if (!groupedResults[cleanName][key]) {
          groupedResults[cleanName][key] = {
            route: cleanRouteName,
            method: methodName,
            level: entry.level,
            rate: entry.rate,
            seasons: []
          };
        }

        routeSeasons.forEach((season) => {
          if (!groupedResults[cleanName][key].seasons.includes(season)) {
            groupedResults[cleanName][key].seasons.push(season);
          }
        });
      });
    });
  });


  Object.entries(specialEncounterData).forEach(([routeName, route]) => {
    route.groups.forEach((group) => {
      group.entries.forEach((entry) => {
        entry.pokemon.forEach((rawPokemonName) => {
          const cleanName = normalisePokemonName(rawPokemonName);

          if (!cleanName.toLowerCase().includes(searchTerm)) return;
          if (showMissingOnly && caughtPokemon[cleanName]) return;

          if (!groupedResults[cleanName]) groupedResults[cleanName] = {};

          const key = `${routeName}|${group.name}|${entry.title}|${entry.location}`;
          groupedResults[cleanName][key] = {
            route: routeName,
            method: `${group.name} — ${entry.kind || "Special Encounter"}`,
            level: entry.level || "—",
            rate: "Special",
            seasons: [entry.location]
          };
        });
      });
    });
  });

  if (Object.keys(groupedResults).length === 0) {
    encounterContainer.innerHTML = `
      <div class="encounter-card empty-state-card">
        <h3>No Pokémon results found</h3>
      </div>
    `;
    return;
  }

  Object.entries(groupedResults).forEach(([pokemonName, locationGroups]) => {
    const isCaught = !!caughtPokemon[pokemonName];

    const card = document.createElement("div");
    card.className = `encounter-card ${isCaught ? "caught-row" : "missing-row"}`;

    const heading = document.createElement("h3");
    heading.innerHTML = createPokemonCheckbox(pokemonName);
    card.appendChild(heading);

    card.insertAdjacentHTML("beforeend", createSprite(pokemonName, true));

    sortLocations(Object.values(locationGroups)).forEach((location) => {
      const row = document.createElement("div");
      row.className = "pokemon-row";

      row.innerHTML = `
        <span class="pokemon-name">${location.route}</span>
        <span class="pokemon-level">${location.method}<br><small>${formatSeasonText(location.seasons)}</small></span>
        <span class="pokemon-rate">Lv. ${location.level} / ${createRateBadge(location.rate)}</span>
      `;

      card.appendChild(row);
    });

    encounterContainer.appendChild(card);
  });

  attachCheckboxListeners();
  attachDexOpenListeners();
}

function renderPokemonDetail(pokemonName) {
  searchInput.value = "";
  routeList.innerHTML = "";

  const cleanPokemonName = normalisePokemonName(pokemonName);
  const details = pokemonDetails[cleanPokemonName] || {};

  routeTitle.textContent = cleanPokemonName;
  encounterContainer.innerHTML = "";

  const topCard = document.createElement("div");
  topCard.className = `encounter-card pokemon-hero ${caughtPokemon[cleanPokemonName] ? "caught-row" : "missing-row"}`;

  topCard.innerHTML = `
    <div class="pokemon-hero-top">
      ${createSprite(cleanPokemonName, true)}
      <div class="pokemon-hero-info">
        <h3>${createPokemonCheckbox(cleanPokemonName)}</h3>
        ${createTypeBadges(details.types || [])}
        ${createAbilities(details.abilities || [])}
        ${createEvolutionMethodCards(cleanPokemonName)}
        ${createFormsSection(cleanPokemonName)}
      </div>
    </div>
  `;

  encounterContainer.appendChild(topCard);

  const results = {};

  Object.entries(encounterData).forEach(([routeName, routeData]) => {
    Object.entries(routeData).forEach(([methodName, pokemonList]) => {
      pokemonList.forEach((entry) => {
        const cleanName = normalisePokemonName(entry.pokemon);

        if (cleanName !== cleanPokemonName) return;

        const cleanRouteName = getBaseRouteName(routeName);
        const routeSeasons = getRouteSeasons(routeName);
        const key = `${cleanRouteName}|${methodName}|${entry.level}|${entry.rate}`;

        if (!results[key]) {
          results[key] = {
            route: cleanRouteName,
            method: methodName,
            level: entry.level,
            rate: entry.rate,
            seasons: []
          };
        }

        routeSeasons.forEach((season) => {
          if (!results[key].seasons.includes(season)) {
            results[key].seasons.push(season);
          }
        });
      });
    });
  });

  const locationsCard = document.createElement("div");
  locationsCard.className = "encounter-card pokemon-detail-locations";
  locationsCard.innerHTML = `<h3>Locations</h3>`;

  const wildLocations = sortLocations(Object.values(results));
  const specialLocations = getSpecialEntriesForPokemon(cleanPokemonName);

  if (wildLocations.length > 0) {
    locationsCard.insertAdjacentHTML("beforeend", `<h4 class="location-subheading">Wild Encounters</h4>`);

    wildLocations.forEach((location) => {
      const row = document.createElement("div");
      row.className = "pokemon-row";

      row.innerHTML = `
        <span class="pokemon-name">${location.route}</span>
        <span class="pokemon-level">${location.method}<br><small>${formatSeasonText(location.seasons)}</small></span>
        <span class="pokemon-rate">Lv. ${location.level} / ${createRateBadge(location.rate)}</span>
      `;

      locationsCard.appendChild(row);
    });
  }

  if (specialLocations.length > 0) {
    locationsCard.insertAdjacentHTML("beforeend", `<h4 class="location-subheading">Gift / Trade / Legendary / Special Encounter Info</h4>`);

    specialLocations.forEach((location) => {
      locationsCard.insertAdjacentHTML("beforeend", createSpecialEncounterCard({
        title: location.title,
        pokemon: [cleanPokemonName],
        location: location.location,
        level: location.level,
        kind: location.kind,
        requirements: location.requirements,
        notes: location.notes
      }, {
        visiblePokemon: [cleanPokemonName],
        showChecks: false,
        showDexButtons: false,
        contextLabel: `${location.route} — ${location.kind || "Special Encounter"}`
      }));
    });
  }

  if (wildLocations.length === 0 && specialLocations.length === 0) {
    const evolutionObtainCard = createObtainedByEvolutionCard(cleanPokemonName);
    if (evolutionObtainCard) {
      locationsCard.insertAdjacentHTML("beforeend", evolutionObtainCard);
    } else {
      const breedingObtainCard = createObtainedByBreedingCard(cleanPokemonName);
      if (breedingObtainCard) {
        locationsCard.insertAdjacentHTML("beforeend", breedingObtainCard);
      } else {
        locationsCard.innerHTML += `<p>No wild, gift, trade, legendary, evolution or breeding encounter data found.</p>`;
      }
    }
  }

  encounterContainer.appendChild(locationsCard);

  attachCheckboxListeners();
  attachEvolutionListeners();
}

function renderFullDex() {
  searchInput.value = "";
  routeList.innerHTML = "";

  routeTitle.textContent = "Full Dex";
  encounterContainer.innerHTML = "";

  const stats = getCaughtStats();

  const controls = document.createElement("div");
  controls.className = "dex-controls";

  controls.innerHTML = `
    ${createProgressCard("Dex Progress", stats.caught, stats.total)}
    <div class="dex-filter-buttons">
      <button class="dex-filter-button ${dexFilter === "all" ? "active" : ""}" data-filter="all">All</button>
      <button class="dex-filter-button ${dexFilter === "caught" ? "active" : ""}" data-filter="caught">Caught</button>
      <button class="dex-filter-button ${dexFilter === "missing" ? "active" : ""}" data-filter="missing">Missing</button>
    </div>
    <input id="dexSearchInput" class="dex-search" type="text" placeholder="Search Full Dex..." />
  `;

  encounterContainer.appendChild(controls);

  document.getElementById("dexSearchInput").addEventListener("input", (event) => {
    drawDexGrid(event.target.value);
  });

  drawDexGrid("");
}

function drawDexGrid(filterText) {
  const oldGrid = document.querySelector(".dex-grid");
  if (oldGrid) oldGrid.remove();

  const dexGrid = document.createElement("div");
  dexGrid.className = "dex-grid";

  pokedexData.forEach((pokemon) => {
    const displayName = getDisplayName(pokemon);
    const isCaught = !!caughtPokemon[displayName];

    if (dexFilter === "caught" && !isCaught) return;
    if (dexFilter === "missing" && isCaught) return;

    const displayNumber = String(pokemon.number).padStart(3, "0");
    const searchBlob = `${displayName} ${displayNumber} ${pokemon.number}`.toLowerCase();

    if (!searchBlob.includes(filterText.toLowerCase().trim())) return;

    const card = document.createElement("div");
    card.className = `dex-card ${isCaught ? "caught" : "missing-dex-card"}`;

    card.innerHTML = `
      <div class="dex-number">#${displayNumber}</div>
      ${createSprite(displayName)}
      ${createPokemonCheckbox(displayName)}
    `;

    card.addEventListener("click", (event) => {
      if (event.target.tagName.toLowerCase() === "input") return;
      renderPokemonDetail(displayName);
      closeSidebarOnMobile();
    });

    dexGrid.appendChild(card);
  });

  encounterContainer.appendChild(dexGrid);

  document.querySelectorAll(".dex-filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      dexFilter = button.dataset.filter;
      renderFullDex();
    });
  });

  attachCheckboxListeners();
  attachDexOpenListeners();
}

function exportChecklist() {
  const data = JSON.stringify(caughtPokemon, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "blazedex-checklist-backup.json";
  link.click();

  URL.revokeObjectURL(url);
}

function importChecklist(file) {
  const reader = new FileReader();

  reader.onload = () => {
    try {
      const importedData = JSON.parse(reader.result);
      const importedChecklist = importedData && typeof importedData === "object" && importedData.caughtPokemon
        ? importedData.caughtPokemon
        : importedData;

      if (typeof importedChecklist !== "object" || importedChecklist === null || Array.isArray(importedChecklist)) {
        alert("That backup file does not look valid.");
        return;
      }

      caughtPokemon = Object.fromEntries(
        Object.entries(importedChecklist).map(([pokemonName, checked]) => [normalisePokemonName(pokemonName), !!checked])
      );
      saveCaughtPokemon();
      alert("Checklist imported successfully!");

      if (routeTitle.textContent === "Routes") {
        renderRoutePicker(searchInput.value.toLowerCase().trim());
      } else if (routeTitle.textContent === "Full Dex") {
        renderFullDex();
      } else if (pokemonDetails[routeTitle.textContent]) {
        renderPokemonDetail(routeTitle.textContent);
      } else if (isSpecialRoute(routeTitle.textContent)) {
        renderSpecialRoute(routeTitle.textContent);
      } else {
        renderRouteButtons();
      }
    } catch {
      alert("Could not import that file.");
    }
  };

  reader.readAsText(file);
}

function closeSidebarOnMobile() {
  // Mobile now keeps the navigation panel at the top of the page instead of hiding it.
  if (window.innerWidth <= 800 && app) {
    app.classList.remove("sidebar-collapsed");
  }
}

function toggleSidebar() {
  if (!app) return;
  app.classList.toggle("sidebar-collapsed");
}

function openSidebar() {
  if (!app) return;
  app.classList.remove("sidebar-collapsed");
}

if (sidebarToggle) {
  sidebarToggle.addEventListener("click", toggleSidebar);
}

if (sidebarOpenButton) {
  sidebarOpenButton.addEventListener("click", openSidebar);
}

seasonFilter.addEventListener("change", () => {
  searchInput.value = "";

  if (routeTitle.textContent === "Routes") {
    renderRoutePicker();
  } else {
    renderRouteButtons();
  }
});

missingOnlyToggle.addEventListener("change", () => {
  showMissingOnly = missingOnlyToggle.checked;

  if (routeTitle.textContent === "Routes") {
    renderRoutePicker(searchInput.value.toLowerCase().trim());
  } else if (routeTitle.textContent.startsWith("Search:")) {
    renderSearchResults(searchInput.value.toLowerCase().trim());
  } else if (routeTitle.textContent === "Full Dex") {
    renderFullDex();
  } else if (pokemonDetails[routeTitle.textContent]) {
    renderPokemonDetail(routeTitle.textContent);
  } else if (isSpecialRoute(routeTitle.textContent)) {
    renderSpecialRoute(routeTitle.textContent);
  } else {
    renderRoute(routeTitle.textContent);
  }
});

dexButton.addEventListener("click", () => {
  renderFullDex();
  closeSidebarOnMobile();
});

giftButton.addEventListener("click", () => {
  searchInput.value = "";
  renderSpecialRoute("Gift Pokémon");
  closeSidebarOnMobile();
});

tradeButton.addEventListener("click", () => {
  searchInput.value = "";
  renderSpecialRoute("Trade Pokémon");
  closeSidebarOnMobile();
});

legendaryButton.addEventListener("click", () => {
  searchInput.value = "";
  renderSpecialRoute("Legendary Pokémon");
  closeSidebarOnMobile();
});

routePickerButton.addEventListener("click", () => {
  searchInput.value = "";
  renderRoutePicker();
  closeSidebarOnMobile();
});

showRoutesButton.addEventListener("click", () => {
  searchInput.value = "";
  renderRouteButtons();

  if (app) {
    app.classList.remove("sidebar-collapsed");
  }
});

exportButton.addEventListener("click", exportChecklist);

importInput.addEventListener("change", () => {
  const file = importInput.files[0];
  if (file) importChecklist(file);
  importInput.value = "";
});

loadData();
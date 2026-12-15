/*
 * Cartes Imprimantes pour Home Assistant : imprimantes 3D (custom:printers-card) et imprimantes
 * de bureau (custom:printers-office-card, plus bas dans ce fichier). Carte Imprimantes 3D, au style des cartes
 * MyElectricalData new et des Cartes Serveur HA.
 *
 * Une imprimante par onglet : état, impression en cours (aperçu, progression, temps restant,
 * fin prévue, couches), caméra, températures, commandes (pause, reprise, annulation, arrêt
 * d'urgence confirmés) et statistiques.
 *
 * Intégrations reconnues : Moonraker (Klipper, HACS), OctoPrint, PrusaLink, Bambu Lab (HACS),
 * Anycubic local (HACS, chrisfore/anycubic_ha_local), avec les filaments de l'ACE Pro.
 * Une imprimante déclarée deux fois (Ethernet et Wi-Fi) n'apparaît qu'une fois.
 *
 *   type: custom:printers-card
 */

(() => {
const CARD_VERSION = "0.8.1";

/** Patch the existing tree so sensor updates do not discard WebView scroll anchors,
 * focused controls, or the live camera. No scrolling or focus restoration is needed. */
function updateCard(root, html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const cameraSlot = (node) => node.nodeType === 1 &&
    (node.classList.contains("pc-cam-slot") || node.classList.contains("pc-cam"));
  const same = (a, b) => {
    if (cameraSlot(a) && cameraSlot(b)) return true;
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false;
    if (a.nodeType !== 1) return true;
    // The first class identifies a component; subsequent classes describe its state.
    return (a.localName === "ha-card" ||
      (a.getAttribute("class") || "").split(/\s+/)[0] === (b.getAttribute("class") || "").split(/\s+/)[0]) &&
      ["data-entity", "data-tab", "data-press", "data-power", "data-toggle"].every(
        (key) => a.getAttribute(key) === b.getAttribute(key));
  };
  const patch = (parent, next) => {
    let current = parent.firstChild;
    for (const wanted of Array.from(next.childNodes)) {
      let match = current;
      while (match && !same(match, wanted)) match = match.nextSibling;
      if (!match) {
        parent.insertBefore(wanted, current);
        continue;
      }
      // Remove obsolete siblings rather than detach/reinsert an existing anchor.
      while (current !== match) {
        const obsolete = current;
        current = current.nextSibling;
        obsolete.remove();
      }
      if (match.nodeType === 1) {
        // _camMount owns this image, its URL, and retry handler.
        if (!cameraSlot(wanted)) {
          for (const attr of Array.from(match.attributes)) {
            if (!wanted.hasAttribute(attr.name)) match.removeAttribute(attr.name);
          }
          for (const attr of Array.from(wanted.attributes)) {
            if (match.getAttribute(attr.name) !== attr.value) match.setAttribute(attr.name, attr.value);
          }
          patch(match, wanted);
        }
      } else if (match.nodeValue !== wanted.nodeValue) match.nodeValue = wanted.nodeValue;
      current = match.nextSibling;
    }
    while (current) {
      const obsolete = current;
      current = current.nextSibling;
      obsolete.remove();
    }
  };
  patch(root, template.content);
}

// Normalize each entity independently: number targets and sensors can use different units.
function temperatureC(state) {
  const raw = state?.state;
  if (raw === undefined || raw === null || String(raw).trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  switch (state.attributes?.unit_of_measurement) {
    case "°F": return (value - 32) * 5 / 9;
    case "K": return value - 273.15;
    case "°C": return value;
    // Legacy integrations sometimes omit units on known nozzle/bed entities.
    case undefined: case null: case "": return value;
    default: return null;
  }
}
const displayTemperature = (value, unit) => unit === "fahrenheit" ? value * 9 / 5 + 32 : value;

/* ------------------------------------------------------------- langues */

/**
 * Textes des cartes en français, anglais et allemand. La langue est celle du profil Home Assistant
 * (hass.locale.language) ; une langue sans traduction affiche l'anglais. Une valeur { one, other }
 * s'accorde avec {n} (Intl.PluralRules).
 */
const I18N = {
  fr: {
    // états
    st_printing: "Impression en cours", st_paused: "En pause", st_complete: "Impression terminée", st_cancelled: "Impression annulée",
    st_error: "Erreur", st_idle: "Prête", st_offline: "Hors ligne", st_off: "Éteinte", st_booting: "Démarrage…", st_sleep: "En veille",
    st_stopped: "Arrêtée",
    // en-tête
    title_3d: "Imprimantes 3D", title_office: "Imprimantes", printer: "Imprimante",
    n_printers: "{n} imprimantes", n_printing: "{n} en impression", all_idle: "au repos",
    n_attention: "{n} à surveiller", all_good: "tout va bien",
    none_found: "Aucune imprimante trouvée",
    none_hint_3d: "Ajoutez l'intégration Moonraker (Klipper, via HACS), OctoPrint, PrusaLink, Bambu Lab ou Anycubic (via HACS), puis rechargez la page.",
    none_hint_office: "Ajoutez l'intégration Internet Printing Protocol (IPP) ou Brother, puis rechargez la page.",
    colon: "{a} : {b}",
    // impression
    job_active: "Impression", job_last: "Dernière impression", elapsed: "Écoulé", duration: "Durée", remaining: "Restant",
    eta: "Fin prévue", res_cancelled: "Annulée", res_error: "Arrêtée", res_complete: "Terminée", layer: "Couche",
    filament: "Filament", speed: "Vitesse", u_day: "j",
    // caméra et températures
    camera: "Caméra", camera_alt: "Caméra de l'imprimante", temps: "Températures", nozzle: "Buse", bed: "Plateau",
    chamber: "Caisson", target: "Consigne {t} {unit}", cooling: "Refroidissement", heater_off: "Arrêt", heating: "chauffe {p} %",
    host: "Hôte", board: "Carte", fan: "Ventilateur",
    // commandes
    controls: "Commandes", confirm_q: "Confirmer ?", click_again: "{label} : cliquez encore pour confirmer",
    power_on: "Allumer", power_on_title: "Allumer l'imprimante", power_off: "Éteindre", power_off_title: "Éteindre l'imprimante",
    turn_on_lc: "allumer", turn_off_lc: "éteindre", pause: "Pause", resume: "Reprendre", cancel: "Annuler", home: "Origine",
    estop: "Arrêt d'urgence", light_frame: "Lumière cadre", light_nozzle: "Lumière buse", light: "Lumière",
    light_chamber: "Lumière caisson", light_camera: "Lumière caméra",
    // filaments (ACE Pro)
    filaments: "Filaments", slot: "Emplacement {n}", empty: "Vide", spool_ext: "Ext.", spool_ext_long: "Bobine externe",
    humidity: "Humidité", drying: "Séchage", in_use: "en cours d'utilisation",
    // statistiques
    stats: "Statistiques", jobs: "Impressions", total_time: "Temps total", longest: "Plus longue",
    // appareil
    device: "Appareil", address: "Adresse", open_page: "Ouvrir la page de l'imprimante", firmware: "Micrologiciel",
    open_to_install: "Ouvrir pour installer la mise à jour", update: "mise à jour", up_to_date: "à jour",
    // bureau
    ink_photo_black: "Noir photo", ink_black: "Noir", ink_light_cyan: "Cyan clair", ink_photo_cyan: "Cyan photo", ink_cyan: "Cyan",
    ink_light_magenta: "Magenta clair", ink_photo_magenta: "Magenta photo", ink_magenta: "Magenta", ink_yellow: "Jaune",
    ink_color: "Couleur", ink_light_gray: "Gris clair", ink_gray: "Gris", ink_red: "Rouge", ink_blue: "Bleu",
    part_drum: "Tambour", part_fuser: "Unité de fixation", part_belt: "Courroie", part_laser: "Laser", part_pf_kit: "Kit papier",
    part_maintenance: "Réservoir de maintenance", part_color: "{part} {color_lc}",
    r_no_paper: "Plus de papier", r_jam: "Bourrage papier", r_cover: "Capot ouvert", r_supply_empty: "Consommable vide : à remplacer",
    r_supply_low: "Encre ou toner bas",
    kind_toner: "Toner", kind_ink: "Encre", kind_both: "Encre et toner", replace: "À remplacer", replace_lc: "à remplacer",
    low: "Bas", almost_empty: "bientôt vide", parts: "Pièces d'usure", counters: "Compteurs", pages: "Pages",
    bw: "Noir et blanc", color: "Couleur", duplex: "Recto verso", uptime: "Allumée depuis",
    // éditeurs
    ed_title_3d: "Titre (vide = nom de l'imprimante, ou Imprimantes 3D)", ed_title_office: "Titre (vide = nom de l'imprimante, ou Imprimantes)",
    ed_icon: "Icône", ed_icon_color: "Couleur de l'icône", ed_printers: "Imprimantes affichées, dans cet ordre (vide = toutes)",
    ed_camera: "Caméra (vide = celle de l'imprimante)", ed_camera_mode: "Affichage de la caméra",
    ed_camera_refresh: "Rafraîchissement en mode image par image", ed_show_job: "Impression en cours", ed_show_camera: "Caméra",
    ed_temperature_unit: "Unité de température", ed_show_temps: "Températures", ed_show_controls: "Commandes (pause, reprise, annulation, arrêt d'urgence, lumières)",
    ed_show_filaments: "Filaments (ACE Pro, bobine externe)", ed_show_stats: "Statistiques", ed_show_device: "Appareil (adresse IP, micrologiciel, mises à jour)", ed_theme: "Couleurs de la carte",
    ed_low_level: "Alerte quand l'encre ou le toner descend sous", ed_show_supplies: "Encre et toner",
    ed_supplies_sort: "Ordre des cartouches", ed_show_parts: "Pièces d'usure (tambour, unité de fixation…)",
    ed_show_counters: "Compteurs de pages",
    opt_unit_auto: "Comme Home Assistant", opt_live: "Vidéo en direct", opt_snapshot: "Image par image (moins de réseau)", opt_v2: "Style MyElectricalData (bleu nuit)",
    opt_auto: "Style MyElectricalData, clair ou sombre selon Home Assistant", opt_ha: "Thème Home Assistant (clair ou sombre)",
    opt_sort_color: "Par couleur (noir, cyan, magenta, jaune)", opt_sort_level: "Par niveau, de la plus vide à la plus pleine",
    card_3d_name: "Carte Imprimantes 3D",
    card_3d_desc: "État, impression en cours, caméra, températures, commandes et statistiques des imprimantes 3D (Moonraker, OctoPrint, PrusaLink, Bambu Lab, Anycubic).",
    card_office_name: "Carte Imprimantes de bureau",
    card_office_desc: "État, encre ou toner, pièces d'usure et compteurs de pages des imprimantes de bureau (IPP, Brother).",
  },
  en: {
    st_printing: "Printing", st_paused: "Paused", st_complete: "Print complete", st_cancelled: "Print cancelled",
    st_error: "Error", st_idle: "Ready", st_offline: "Offline", st_off: "Off", st_booting: "Starting…", st_sleep: "Sleeping",
    st_stopped: "Stopped",
    title_3d: "3D printers", title_office: "Printers", printer: "Printer",
    n_printers: { one: "{n} printer", other: "{n} printers" }, n_printing: "{n} printing", all_idle: "idle",
    n_attention: { one: "{n} needs attention", other: "{n} need attention" }, all_good: "all good",
    none_found: "No printers found",
    none_hint_3d: "Add the Moonraker (Klipper, via HACS), OctoPrint, PrusaLink, Bambu Lab or Anycubic (via HACS) integration, then reload the page.",
    none_hint_office: "Add the Internet Printing Protocol (IPP) or Brother integration, then reload the page.",
    colon: "{a}: {b}",
    job_active: "Print job", job_last: "Last print", elapsed: "Elapsed", duration: "Duration", remaining: "Remaining",
    eta: "Finishes", res_cancelled: "Cancelled", res_error: "Stopped", res_complete: "Finished", layer: "Layer",
    filament: "Filament", speed: "Speed", u_day: "d",
    camera: "Camera", camera_alt: "Printer camera", temps: "Temperatures", nozzle: "Nozzle", bed: "Bed",
    chamber: "Chamber", target: "Target {t} {unit}", cooling: "Cooling down", heater_off: "Off", heating: "Heating {p} %",
    host: "Host", board: "Board", fan: "Fan",
    controls: "Controls", confirm_q: "Confirm?", click_again: "{label}: click again to confirm",
    power_on: "Turn on", power_on_title: "Turn the printer on", power_off: "Turn off", power_off_title: "Turn the printer off",
    turn_on_lc: "turn on", turn_off_lc: "turn off", pause: "Pause", resume: "Resume", cancel: "Cancel", home: "Home",
    estop: "Emergency stop", light_frame: "Frame light", light_nozzle: "Nozzle light", light: "Light",
    light_chamber: "Chamber light", light_camera: "Camera light",
    filaments: "Filaments", slot: "Slot {n}", empty: "Empty", spool_ext: "Ext.", spool_ext_long: "External spool",
    humidity: "Humidity", drying: "Drying", in_use: "in use",
    stats: "Statistics", jobs: "Prints", total_time: "Total time", longest: "Longest",
    device: "Device", address: "Address", open_page: "Open the printer's web page", firmware: "Firmware",
    open_to_install: "Open to install the update", update: "update", up_to_date: "up to date",
    ink_photo_black: "Photo black", ink_black: "Black", ink_light_cyan: "Light cyan", ink_photo_cyan: "Photo cyan", ink_cyan: "Cyan",
    ink_light_magenta: "Light magenta", ink_photo_magenta: "Photo magenta", ink_magenta: "Magenta", ink_yellow: "Yellow",
    ink_color: "Color", ink_light_gray: "Light gray", ink_gray: "Gray", ink_red: "Red", ink_blue: "Blue",
    part_drum: "Drum", part_fuser: "Fuser", part_belt: "Belt", part_laser: "Laser", part_pf_kit: "Paper feed kit",
    part_maintenance: "Maintenance box", part_color: "{color} {part_lc}",
    r_no_paper: "Out of paper", r_jam: "Paper jam", r_cover: "Cover open", r_supply_empty: "Supply empty: replace it",
    r_supply_low: "Ink or toner low",
    kind_toner: "Toner", kind_ink: "Ink", kind_both: "Ink and toner", replace: "Replace", replace_lc: "replace",
    low: "Low", almost_empty: "almost empty", parts: "Wear parts", counters: "Counters", pages: "Pages",
    bw: "Black & white", color: "Color", duplex: "Duplex", uptime: "Uptime",
    ed_title_3d: "Title (empty = printer name, or 3D printers)", ed_title_office: "Title (empty = printer name, or Printers)",
    ed_icon: "Icon", ed_icon_color: "Icon color", ed_printers: "Printers shown, in this order (empty = all)",
    ed_camera: "Camera (empty = the printer's own)", ed_camera_mode: "Camera display",
    ed_camera_refresh: "Refresh interval in snapshot mode", ed_show_job: "Current print", ed_show_camera: "Camera",
    ed_temperature_unit: "Temperature unit", ed_show_temps: "Temperatures", ed_show_controls: "Controls (pause, resume, cancel, emergency stop, lights)",
    ed_show_filaments: "Filaments (ACE Pro, external spool)", ed_show_stats: "Statistics", ed_show_device: "Device (IP address, firmware, updates)", ed_theme: "Card colors",
    ed_low_level: "Warn when ink or toner drops below", ed_show_supplies: "Ink and toner",
    ed_supplies_sort: "Cartridge order", ed_show_parts: "Wear parts (drum, fuser…)",
    ed_show_counters: "Page counters",
    opt_unit_auto: "Same as Home Assistant", opt_live: "Live video", opt_snapshot: "Snapshots (less network traffic)", opt_v2: "MyElectricalData style (midnight blue)",
    opt_auto: "MyElectricalData style, light or dark following Home Assistant", opt_ha: "Home Assistant theme (light or dark)",
    opt_sort_color: "By color (black, cyan, magenta, yellow)", opt_sort_level: "By level, emptiest first",
    card_3d_name: "3D printers card",
    card_3d_desc: "Status, current print, camera, temperatures, controls and statistics of 3D printers (Moonraker, OctoPrint, PrusaLink, Bambu Lab, Anycubic).",
    card_office_name: "Office printers card",
    card_office_desc: "Status, ink or toner, wear parts and page counters of office printers (IPP, Brother).",
  },
  de: {
    st_printing: "Druckt", st_paused: "Pausiert", st_complete: "Druck abgeschlossen", st_cancelled: "Druck abgebrochen",
    st_error: "Fehler", st_idle: "Bereit", st_offline: "Offline", st_off: "Ausgeschaltet", st_booting: "Startet…", st_sleep: "Ruhemodus",
    st_stopped: "Angehalten",
    title_3d: "3D-Drucker", title_office: "Drucker", printer: "Drucker",
    n_printers: "{n} Drucker", n_printing: "{n} im Druck", all_idle: "alle bereit",
    n_attention: { one: "{n} braucht Aufmerksamkeit", other: "{n} brauchen Aufmerksamkeit" }, all_good: "alles in Ordnung",
    none_found: "Keine Drucker gefunden",
    none_hint_3d: "Füge die Integration Moonraker (Klipper, über HACS), OctoPrint, PrusaLink, Bambu Lab oder Anycubic (über HACS) hinzu und lade die Seite neu.",
    none_hint_office: "Füge die Integration Internet Printing Protocol (IPP) oder Brother hinzu und lade die Seite neu.",
    colon: "{a}: {b}",
    job_active: "Druckauftrag", job_last: "Letzter Druck", elapsed: "Vergangen", duration: "Dauer", remaining: "Verbleibend",
    eta: "Fertig um", res_cancelled: "Abgebrochen", res_error: "Gestoppt", res_complete: "Fertig", layer: "Schicht",
    filament: "Filament", speed: "Geschwindigkeit", u_day: "T",
    camera: "Kamera", camera_alt: "Druckerkamera", temps: "Temperaturen", nozzle: "Düse", bed: "Druckbett",
    chamber: "Bauraum", target: "Soll {t} {unit}", cooling: "Kühlt ab", heater_off: "Aus", heating: "Heizleistung {p} %",
    host: "Host", board: "Platine", fan: "Lüfter",
    controls: "Steuerung", confirm_q: "Bestätigen?", click_again: "{label}: zum Bestätigen erneut klicken",
    power_on: "Einschalten", power_on_title: "Drucker einschalten", power_off: "Ausschalten", power_off_title: "Drucker ausschalten",
    turn_on_lc: "einschalten", turn_off_lc: "ausschalten", pause: "Pause", resume: "Fortsetzen", cancel: "Abbrechen", home: "Referenzfahrt",
    estop: "Not-Aus", light_frame: "Rahmenlicht", light_nozzle: "Düsenlicht", light: "Licht",
    light_chamber: "Bauraumlicht", light_camera: "Kameralicht",
    filaments: "Filamente", slot: "Slot {n}", empty: "Leer", spool_ext: "Ext.", spool_ext_long: "Externe Spule",
    humidity: "Feuchte", drying: "Trocknung", in_use: "in Verwendung",
    stats: "Statistik", jobs: "Drucke", total_time: "Gesamtzeit", longest: "Längster Druck",
    device: "Gerät", address: "Adresse", open_page: "Weboberfläche des Druckers öffnen", firmware: "Firmware",
    open_to_install: "Öffnen, um das Update zu installieren", update: "Update", up_to_date: "aktuell",
    ink_photo_black: "Fotoschwarz", ink_black: "Schwarz", ink_light_cyan: "Hell-Cyan", ink_photo_cyan: "Foto-Cyan", ink_cyan: "Cyan",
    ink_light_magenta: "Hell-Magenta", ink_photo_magenta: "Foto-Magenta", ink_magenta: "Magenta", ink_yellow: "Gelb",
    ink_color: "Farbe", ink_light_gray: "Hellgrau", ink_gray: "Grau", ink_red: "Rot", ink_blue: "Blau",
    part_drum: "Trommel", part_fuser: "Fixiereinheit", part_belt: "Transferband", part_laser: "Laser", part_pf_kit: "Papiereinzugskit",
    part_maintenance: "Wartungsbox", part_color: "{part} {color}",
    r_no_paper: "Kein Papier", r_jam: "Papierstau", r_cover: "Abdeckung offen", r_supply_empty: "Verbrauchsmaterial leer: ersetzen",
    r_supply_low: "Tinte oder Toner niedrig",
    kind_toner: "Toner", kind_ink: "Tinte", kind_both: "Tinte und Toner", replace: "Ersetzen", replace_lc: "ersetzen",
    low: "Niedrig", almost_empty: "fast leer", parts: "Verschleißteile", counters: "Zähler", pages: "Seiten",
    bw: "Schwarzweiß", color: "Farbe", duplex: "Duplex", uptime: "Betriebszeit",
    ed_title_3d: "Titel (leer = Druckername oder 3D-Drucker)", ed_title_office: "Titel (leer = Druckername oder Drucker)",
    ed_icon: "Symbol", ed_icon_color: "Symbolfarbe", ed_printers: "Angezeigte Drucker, in dieser Reihenfolge (leer = alle)",
    ed_camera: "Kamera (leer = die des Druckers)", ed_camera_mode: "Kameraanzeige",
    ed_camera_refresh: "Aktualisierung im Einzelbildmodus", ed_show_job: "Aktueller Druck", ed_show_camera: "Kamera",
    ed_temperature_unit: "Temperatureinheit", ed_show_temps: "Temperaturen", ed_show_controls: "Steuerung (Pause, Fortsetzen, Abbrechen, Not-Aus, Licht)",
    ed_show_filaments: "Filamente (ACE Pro, externe Spule)", ed_show_stats: "Statistik", ed_show_device: "Gerät (IP-Adresse, Firmware, Updates)", ed_theme: "Kartenfarben",
    ed_low_level: "Warnen, wenn Tinte oder Toner unter diesen Wert fällt", ed_show_supplies: "Tinte und Toner",
    ed_supplies_sort: "Reihenfolge der Patronen", ed_show_parts: "Verschleißteile (Trommel, Fixiereinheit…)",
    ed_show_counters: "Seitenzähler",
    opt_unit_auto: "Wie Home Assistant", opt_live: "Live-Video", opt_snapshot: "Einzelbilder (weniger Netzwerklast)", opt_v2: "MyElectricalData-Stil (Nachtblau)",
    opt_auto: "MyElectricalData-Stil, hell oder dunkel wie Home Assistant", opt_ha: "Home-Assistant-Design (hell oder dunkel)",
    opt_sort_color: "Nach Farbe (Schwarz, Cyan, Magenta, Gelb)", opt_sort_level: "Nach Füllstand, leerste zuerst",
    card_3d_name: "3D-Drucker-Karte",
    card_3d_desc: "Status, aktueller Druck, Kamera, Temperaturen, Steuerung und Statistik von 3D-Druckern (Moonraker, OctoPrint, PrusaLink, Bambu Lab, Anycubic).",
    card_office_name: "Bürodrucker-Karte",
    card_office_desc: "Status, Tinte oder Toner, Verschleißteile und Seitenzähler von Bürodruckern (IPP, Brother).",
  },
};
let LANG = "fr", LOCALE = "fr-FR", NUM_LOCALE = "fr-FR", HOUR12;
const validLocale = (l) => { try { return l ? Intl.getCanonicalLocales(l)[0] : null; } catch (e) { return null; } };
/** Langue et formats (nombres, heure 12 ou 24 h) d'après le profil Home Assistant de l'utilisateur. */
const setLang = (hass) => {
  const loc = hass?.locale || {};
  const raw = validLocale(loc.language || hass?.language) || validLocale(globalThis.navigator?.language) || "en";
  const lang = raw.split("-")[0].toLowerCase();
  LANG = I18N[lang] ? lang : "en";
  LOCALE = raw;
  const nf = loc.number_format;
  NUM_LOCALE = nf === "system" ? undefined : { comma_decimal: "en-US", decimal_comma: "de-DE", space_comma: "fr-FR" }[nf] || raw;
  HOUR12 = loc.time_format === "12" ? true : loc.time_format === "24" ? false : undefined;
};
/** Texte traduit ; {nom} est remplacé par vars.nom. */
const t = (key, vars = {}) => {
  let s = I18N[LANG][key] ?? I18N.en[key] ?? key;
  if (typeof s === "object") s = s[new Intl.PluralRules(LANG).select(Number(vars.n))] ?? s.other;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
};
setLang(null);

/* ------------------------------------------------------------- affichage */

const fmt = (n, digits = 0) =>
  n === null || n === undefined || !Number.isFinite(Number(n))
    ? "—"
    : Number(n).toLocaleString(NUM_LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits });
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const themeClass = (theme, hass) => {
  const light = hass?.themes?.darkMode === false;
  if (theme === "ha") return `th-ha${light ? " light" : ""}`;
  if (theme === "auto") return `th-v2${light ? " light" : ""}`;
  return "th-v2";
};
/** Durée en secondes → « 2 h 05 min », « 12 min », « 3 j 4 h » (« 3 d 4 h » en anglais). */
const dur = (s) => {
  if (s === null || !Number.isFinite(s) || s < 0) return null;
  const m = Math.round(s / 60), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mn = m % 60;
  return d ? `${d} ${t("u_day")} ${h} h` : h ? `${h} h ${String(mn).padStart(2, "0")} min` : `${mn} min`;
};
/** « 496h 34m 42s » (Moonraker) → secondes. */
const parseHms = (v) => {
  const m = /(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?\s*(?:(\d+)\s*s)?/i.exec(String(v || "").trim());
  if (!m || !m[0].trim()) return null;
  return (Number(m[1] || 0) * 86400) + (Number(m[2] || 0) * 3600) + (Number(m[3] || 0) * 60) + Number(m[4] || 0);
};
// heure sur deux chiffres en 24 h (« 09:07 »), sans zéro en 12 h (« 9:07 PM »)
// heure sur deux chiffres en 24 h (« 06 h 40 » en français, « 06:40 » ailleurs), sans zéro en 12 h (« 6:40 AM »)
const hm = (d) => {
  const h12 = HOUR12 ?? new Intl.DateTimeFormat(LOCALE, { hour: "numeric" }).resolvedOptions().hour12;
  // en français, à la française : « 06 h 35 »
  if (LANG === "fr" && !h12) return `${String(d.getHours()).padStart(2, "0")} h ${String(d.getMinutes()).padStart(2, "0")}`;
  return d.toLocaleTimeString(LOCALE, { hour: h12 ? "numeric" : "2-digit", minute: "2-digit", hour12: HOUR12 });
};
const when = (d) => (d.toDateString() === new Date().toDateString() ? hm(d)
  : `${d.toLocaleDateString(LOCALE, { weekday: "short", day: "numeric" })} ${hm(d)}`);

/* --------------------------------------------------------- détection */

const PLATFORMS = { moonraker: "Moonraker", octoprint: "OctoPrint", prusalink: "PrusaLink", bambu_lab: "Bambu Lab", anycubic: "Anycubic" };
/** Rôle d'une entité : fin de son nom (identique en français et en anglais pour ces intégrations). */
const ROLES = [
  // les noms les plus précis d'abord (emergency_stop avant stop, totals_print_time avant print_time, target_bed_temperature avant bed_temperature)
  ["pstate", "sensor", /_(printer_state)$/],
  // avant « cancel » : emergency_stop se termine aussi par _stop
  ["estop", "button", /_(emergency_stop)$/],
  ["jobs", "sensor", /_(totals_jobs)$/],
  ["total_time", "sensor", /_(totals_print_time)$/],
  ["total_filament", "sensor", /_(totals_filament_used)$/],
  ["longest", "sensor", /_(longest_print)$/],
  ["ext_target_s", "sensor", /_(target_tool0_temp|target_nozzle_temperature|nozzle_target_temperature)$/],
  ["bed_target_s", "sensor", /_(target_bed_temp|target_bed_temperature|bed_target_temperature)$/],
  ["state", "sensor", /_(current_print_state|current_state|print_status|stage|state)$/],
  ["message", "sensor", /_(printer_message|current_display_message|print_error)$/],
  ["progress", "sensor", /_(progress|job_percentage|print_progress)$/],
  ["filename", "sensor", /_(filename|gcode_filename|task_name|job_name)$/],
  ["elapsed", "sensor", /_(print_duration|print_time|elapsed_time)$/],
  ["left", "sensor", /_(print_time_left|remaining_time|time_remaining)$/],
  ["eta", "sensor", /_(print_eta|estimated_finish_time|end_time|print_finish)$/],
  ["start", "sensor", /_(start_time|print_start)$/],
  ["layer", "sensor", /_(current_layer)$/],
  ["layers", "sensor", /_(total_layer|total_layer_count|total_layers)$/],
  ["filament", "sensor", /_(filament_used)$/],
  ["speed", "sensor", /_(print_speed)$/],
  ["height", "sensor", /_(object_height)$/],
  ["ext", "sensor", /_(extruder_temperature|actual_tool0_temp|nozzle_temperature|nozzle_temp)$/],
  ["ext_power", "sensor", /_(extruder_power)$/],
  ["bed", "sensor", /_(bed_temperature|actual_bed_temp|heatbed_temperature|bed_temp)$/],
  ["bed_power", "sensor", /_(bed_power)$/],
  ["chamber", "sensor", /_(chamber_temperature)$/],
  ["queue", "sensor", /_(jobs_in_queue)$/],
  ["ext_target", "number", /_(extruder_target|nozzle_target)$/],
  ["bed_target", "number", /_(bed_target)$/],
  ["fan", "number", /_(fan_speed)$/],
  ["speed_factor", "number", /_(speed_factor)$/],
  ["pause", "button", /_(pause_print|pause_job|pause)$/],
  ["resume", "button", /_(resume_print|resume_job|resume)$/],
  ["cancel", "button", /_(cancel_print|stop_job|cancel_job|stop)$/],
  ["home", "button", /_(home_all_axes)$/],
  ["filament_sensor", "binary_sensor", /_(filament_sensor|filament_runout)$/],
];
/**
 * Clés de traduction (translation_key) dont le rôle ne se déduit pas de ROLES : le nom anglais de l'entité
 * suit ROLES, mais pas sa clé (ex. target_nozzle_temp, qui serait prise pour la température de la buse).
 */
const TK_ROLES = {
  bambu_lab: { chamber_temp: "chamber", target_nozzle_temp: "ext_target_s", left_target_nozzle_temp: "ext_target_s",
    right_target_nozzle_temp: "ext_target_s", gcode_file: "filename", subtask_name: "filename" },
  octoprint: { status: "state" },
  // Anycubic local (chrisfore/anycubic_ha_local) : Kobra S1, Kobra 3, S1 Max…
  anycubic: { status: "state", pause_reason: "message", external_spool: "spool" },
};
const roleOf = (id, e) => {
  const domain = id.split(".")[0], tk = e?.translation_key;
  // clé de traduction d'abord : l'entity_id suit la langue de Home Assistant (« sensor.x1c_druckfortschritt » en allemand)
  if (tk) {
    if (TK_ROLES[e.platform]?.[tk]) return TK_ROLES[e.platform][tk];
    for (const [role, d, re] of ROLES) if (d === domain && re.test(`_${tk}`)) return role;
  }
  for (const [role, d, re] of ROLES) if (d === domain && re.test(id)) return role;
  if (domain === "camera") return /thumbnail|miniature|cover|preview|apercu/.test(id) ? "thumbnail" : "camera";
  // aperçu de l'objet en entité image (Anycubic : object_thumbnail ; la vue de dessus est ignorée)
  if (domain === "image") return /thumbnail|miniature|cover|preview|apercu/.test(`${tk || ""} ${id}`) ? "thumbnail" : null;
  if (domain === "switch" || domain === "light") return "output";
  if (domain === "sensor") return "other";
  return null;
};
/** État normalisé : printing, paused, complete, cancelled, error, idle, offline. */
const NORM = [
  [/^(printing|running|prepare|printing from sd|slicing|busy|preheating|auto_leveling|vibrating|flow_calibrating|resuming|resumed)$/i, "printing"],
  [/^(paused|pause|pausing)$/i, "paused"],
  [/^(complete|completed|finish|finished)$/i, "complete"], [/^(cancelled|canceled|cancelling)$/i, "cancelled"],
  [/^(error|failed|failure|shutdown|attention)$/i, "error"],
  [/^(standby|ready|operational|idle|startup|init|offline_ready)$/i, "idle"],
  [/^(offline|unavailable|unknown|closed|disconnected)$/i, "offline"],
];
/**
 * États propres à une intégration, lus avant NORM. Anycubic : « busy » sans impression (séchage,
 * chargement du filament) n'est pas une impression ; « stopped » est une impression arrêtée.
 */
const NORM_PLATFORM = {
  anycubic: { busy: "idle", stopping: "cancelled", stopped: "cancelled", stoped: "cancelled" },
};
const norm = (s, platform) => {
  const raw = String(s ?? "").trim();
  return NORM_PLATFORM[platform]?.[raw.toLowerCase()] || (NORM.find(([re]) => re.test(raw)) || [, "idle"])[1];
};
/** État normalisé → [clé du libellé (I18N), icône, couleur]. */
const STATE = {
  printing: ["st_printing", "mdi:printer-3d-nozzle", "print"], paused: ["st_paused", "mdi:pause-circle-outline", "warn"],
  complete: ["st_complete", "mdi:check-circle-outline", "ok"], cancelled: ["st_cancelled", "mdi:close-circle-outline", "warn"],
  error: ["st_error", "mdi:alert-circle-outline", "bad"], idle: ["st_idle", "mdi:printer-3d", "ok"], offline: ["st_offline", "mdi:lan-disconnect", "off"],
};
const slug = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
/** Suffixe de connexion à ignorer pour reconnaître une même imprimante déclarée deux fois. */
const LINK = /[\s_-]*\(?(ethernet|eth|wi-?fi|wlan|lan|wireless|filaire|sans fil)\)?$/i;

const DEFAULTS = {
  title: "",
  icon: "mdi:printer-3d",
  icon_color: "",
  temperature_unit: "auto", // auto : l'unité de Home Assistant ; celsius ou fahrenheit pour l'imposer
  show_job: true, show_camera: true, show_temps: true, show_filaments: true, show_controls: true, show_stats: true, show_device: true,
  camera_mode: "live", // live : vidéo en continu ; snapshot : une image toutes les camera_refresh secondes
  camera_refresh: 5, // secondes
  theme: "v2",
};

class PrintersCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("printers-card-editor");
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config) {
    this._config = { ...DEFAULTS, ...(config || {}) };
    this._map = null;
    this._sig = null;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (!this._clicks) {
      this.shadowRoot.addEventListener("click", (this._clicks = (ev) => {
        const tab = ev.target.closest?.("[data-tab]");
        if (tab) {
          this._tab = tab.dataset.tab;
          try { localStorage.setItem("printers-card:tab", JSON.stringify(this._tab)); } catch (e) { /* stockage indisponible */ }
          this._sig = null; this._render(); return;
        }
        const press = ev.target.closest?.("[data-press]");
        if (press) {
          const id = press.dataset.press;
          // commandes sensibles (annuler, arrêt d'urgence, origine) : premier clic arme, second dans les 5 s confirme
          if (press.dataset.confirm && this._armed !== id) {
            this._armed = id;
            clearTimeout(this._armTimer);
            this._armTimer = setTimeout(() => { this._armed = null; this._sig = null; this._render(); }, 5000);
          } else {
            this._armed = null;
            this._hass?.callService("button", "press", { entity_id: id });
          }
          this._sig = null; this._render(); return;
        }
        const pw = ev.target.closest?.("[data-power]");
        if (pw) {
          const id = pw.dataset.power, key = `power:${id}`;
          if (pw.dataset.on) this._hass?.callService("homeassistant", "turn_on", { entity_id: id });
          else if (this._armed !== key) {
            this._armed = key;
            clearTimeout(this._armTimer);
            this._armTimer = setTimeout(() => { this._armed = null; this._sig = null; this._render(); }, 5000);
          } else { this._armed = null; this._hass?.callService("homeassistant", "turn_off", { entity_id: id }); }
          this._sig = null; this._render(); return;
        }
        const tog = ev.target.closest?.("[data-toggle]");
        if (tog) {
          const id = tog.dataset.toggle;
          this._hass?.callService(id.split(".")[0], "toggle", { entity_id: id });
          return;
        }
        const el = ev.target.closest?.("[data-entity]");
        if (el?.dataset.entity) {
          const e = new Event("hass-more-info", { bubbles: true, composed: true });
          e.detail = { entityId: el.dataset.entity };
          this.dispatchEvent(e);
        }
      }));
    }
    this._render();
  }

  set hass(hass) {
    setLang(hass);
    if (this._hass?.entities !== hass.entities || this._hass?.devices !== hass.devices) this._map = null;
    this._hass = hass;
    this._render();
  }

  connectedCallback() {
    clearInterval(this._tick);
    // mode image par image : nouvelle image sans redessiner la carte ; le reste toutes les 30 s (temps restant)
    this._tick = setInterval(() => {
      if (this._camEl && this._camMode === "snapshot") this._camLoad(true);
      this._n = (this._n || 0) + 1;
      if (this._n % Math.max(1, Math.round(30 / this._refresh())) === 0) { this._sig = null; this._render(); }
    }, this._refresh() * 1000);
    this._sig = null;
    this._render();
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    this._camStop();
  }

  /** Coupe le flux de la caméra (carte masquée, changement d'onglet ou de caméra). */
  _camStop() {
    clearTimeout(this._camRetry);
    if (this._camEl) { this._camEl.onerror = null; this._camEl.src = "data:,"; this._camEl.remove(); }
    this._camEl = null;
    this._camKey = null;
  }

  /**
   * Charge l'image de la caméra. En direct : flux MJPEG de Home Assistant (/api/camera_proxy_stream),
   * ouvert une seule fois puis gardé tant que la caméra ne change pas. Image par image : nouvelle
   * image préchargée puis affichée d'un coup, sans écran noir.
   */
  _camLoad(next = false) {
    const el = this._camEl, pic = this._st(this._camId)?.attributes?.entity_picture;
    if (!el || !pic) return;
    if (this._camMode === "live") {
      el.src = pic.replace("/api/camera_proxy/", "/api/camera_proxy_stream/");
      return;
    }
    const url = `${pic}${pic.includes("?") ? "&" : "?"}_=${Date.now()}`;
    if (!next || !el.getAttribute("src")) { el.src = url; return; }
    if (this._camBusy) return;
    this._camBusy = true;
    const pre = new Image();
    pre.onload = () => { this._camBusy = false; if (this._camEl === el) el.src = url; };
    pre.onerror = () => { this._camBusy = false; };
    pre.src = url;
  }

  /** Place la caméra (élément gardé d'un rendu à l'autre) dans son emplacement. */
  _camMount(camId) {
    let slot = this.shadowRoot.querySelector(".pc-cam-slot, .pc-cam");
    if (!slot || !this.isConnected) { this._camStop(); return; }
    const mode = this._config.camera_mode === "snapshot" ? "snapshot" : "live";
    const key = `${camId}|${mode}`;
    if (this._camKey !== key) {
      if (slot === this._camEl) {
        const placeholder = document.createElement("div");
        slot.replaceWith(placeholder);
        slot = placeholder;
      }
      this._camStop();
      const img = document.createElement("img");
      img.className = "pc-cam";
      img.alt = t("camera_alt");
      // flux coupé (redémarrage, réseau) : nouvel essai dans 5 s avec un jeton à jour
      img.onerror = () => { clearTimeout(this._camRetry); this._camRetry = setTimeout(() => this._camLoad(), 5000); };
      this._camEl = img; this._camKey = key; this._camId = camId; this._camMode = mode;
      this._camLoad();
    }
    if (slot !== this._camEl) slot.replaceWith(this._camEl);
  }

  _refresh() {
    return Math.max(2, Number(this._config?.camera_refresh) || 5);
  }

  getCardSize() {
    return 9;
  }

  _st(id) {
    return id ? this._hass?.states?.[id] : undefined;
  }

  _num(id) {
    const s = this._st(id);
    if (!s || s.state === "unavailable" || s.state === "unknown" || s.state === "") return null;
    const v = Number(s.state);
    return Number.isFinite(v) ? v : null;
  }

  _txt(id) {
    const s = this._st(id)?.state;
    return s === undefined || s === "unavailable" || s === "unknown" || s === "" ? null : s;
  }

  /** Durée d'un capteur, en secondes, selon son unité (s, min, h, d) ou au format « 1h 2m 3s ». */
  _secs(id) {
    const s = this._st(id);
    if (!s) return null;
    const v = this._num(id);
    if (v === null) return parseHms(s.state);
    const u = String(s.attributes?.unit_of_measurement || "s").toLowerCase();
    return v * ({ s: 1, sec: 1, min: 60, h: 3600, d: 86400 }[u] || 1);
  }

  /** Filament d'un capteur : en mètres (m, mm) ou en grammes (Anycubic) → { v, u }. */
  _fil(id) {
    const v = this._num(id), u = String(this._st(id)?.attributes?.unit_of_measurement || "m").toLowerCase();
    if (v === null) return { v: null, u: null };
    return u === "g" ? { v, u: "g" } : u === "kg" ? { v: v * 1000, u: "g" } : u === "mm" ? { v: v / 1000, u: "m" } : { v, u: "m" };
  }

  /** Dernière impression d'une imprimante (mémoire, puis stockage du navigateur). */
  _lastJob(id) {
    this._last ||= {};
    if (!(id in this._last)) {
      try { this._last[id] = JSON.parse(localStorage.getItem(`printers-card:last:${id}`) || "null"); } catch (e) { this._last[id] = null; }
    }
    return this._last[id];
  }

  /** Garde l'impression en cours ; la miniature est copiée une fois par fichier (son lien expire). */
  _keep(id, j) {
    const prev = this._lastJob(id);
    // même impression : une valeur absente ou remise à 0 un instant ne remplace pas la précédente
    const same = prev && prev.file === j.file && !prev.result;
    const most = (k) => (same ? Math.max(Number(prev[k]) || 0, Number(j[k]) || 0) || null : j[k] ?? null);
    const next = { file: j.file, pct: j.pct ?? (same ? prev.pct : null), elapsed: most("elapsed"), layer: most("layer"),
      layers: j.layers ?? (same ? prev.layers : null), filament: most("filament"), filUnit: j.filUnit ?? (same ? prev.filUnit : null) ?? null,
      result: j.result || null, ended: j.ended || null, thumbData: prev?.file === j.file ? prev.thumbData : null };
    if (prev && JSON.stringify({ ...prev, pct: Math.round(prev.pct || 0), elapsed: Math.round((prev.elapsed || 0) / 60) })
      === JSON.stringify({ ...next, pct: Math.round(next.pct || 0), elapsed: Math.round((next.elapsed || 0) / 60) })) return;
    this._last[id] = next;
    try { localStorage.setItem(`printers-card:last:${id}`, JSON.stringify(next)); } catch (e) { /* stockage indisponible */ }
    if (!next.thumbData && j.thumb && !this._thumbBusy) {
      this._thumbBusy = true;
      fetch(j.thumb).then((res) => (res.ok ? res.blob() : null)).then((b) => new Promise((ok) => {
        if (!b || b.size > 200000) return ok(null);
        const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(null); fr.readAsDataURL(b);
      })).then((data) => {
        const cur = this._last[id];
        if (data && cur && cur.file === next.file) {
          cur.thumbData = data;
          try { localStorage.setItem(`printers-card:last:${id}`, JSON.stringify(cur)); } catch (e) { /* trop gros ou indisponible */ }
        }
      }).catch(() => {}).finally(() => { this._thumbBusy = false; });
    }
  }

  /**
   * Durée, filament et couche d'une impression terminée, lus dans l'historique de Home Assistant
   * (depuis le dernier passage en impression), quand la carte n'a pas vu l'impression.
   */
  _hist(p, endedAt) {
    const r = p.roles, key = `${p.id}|${endedAt}`;
    this._histC ||= {};
    if (key in this._histC) return this._histC[key];
    this._histC[key] = null;
    const ids = [r.state, r.elapsed, r.filament, r.layer].filter(Boolean);
    if (!r.state || ids.length < 2 || !this._hass?.callApi) return null;
    const from = new Date(endedAt - 2 * 86400e3).toISOString(), to = new Date(endedAt + 60e3).toISOString();
    this._hass.callApi("GET", `history/period/${from}?filter_entity_id=${ids.join(",")}&end_time=${encodeURIComponent(to)}&minimal_response&no_attributes`)
      .then((res) => {
        const series = {};
        for (const ser of res || []) if (ser?.[0]?.entity_id) series[ser[0].entity_id] = ser;
        // début de l'impression : dernier passage en « printing » avant la fin
        let begin = endedAt - 2 * 86400e3;
        for (const pt of series[r.state] || []) {
          const t = Date.parse(pt.last_changed);
          if (norm(pt.state, p.platform) === "printing" && t < endedAt) begin = Math.max(begin, t);
        }
        const unit = { s: 1, sec: 1, min: 60, h: 3600, d: 86400 }[String(this._st(r.elapsed)?.attributes?.unit_of_measurement || "s").toLowerCase()] || 1;
        // durées en secondes : nombre dans l'unité du capteur, ou texte « 1h 2m 3s »
        const most = (id, u = 1, isDur = false) => {
          let m = null;
          for (const pt of series[id] || []) {
            if (Date.parse(pt.last_changed) < begin - 60e3) continue;
            const v = Number.isFinite(Number(pt.state)) ? Number(pt.state) * u : isDur ? parseHms(pt.state) : null;
            if (v !== null && Number.isFinite(v) && (m === null || v > m)) m = v;
          }
          return m;
        };
        const fu = String(this._st(r.filament)?.attributes?.unit_of_measurement || "").toLowerCase();
        this._histC[key] = { elapsed: most(r.elapsed, unit, true), filament: most(r.filament, { mm: 0.001, kg: 1000 }[fu] || 1), layer: most(r.layer) };
        this._sig = null;
        this._render();
      })
      .catch(() => {});
    return null;
  }

  /** Imprimantes : une par appareil, Ethernet et Wi-Fi fusionnés (la connexion qui répond est gardée). */
  _resolve() {
    if (this._map) return this._map;
    const hass = this._hass, c = this._config;
    const devs = hass.devices || {};
    const byDev = {};
    for (const [id, e] of Object.entries(hass.entities || {})) {
      // une imprimante éteinte reste affichée (hors ligne), même si l'intégration n'a pas pu démarrer
      if (!PLATFORMS[e.platform] || e.hidden) continue;
      // sous-appareil rattaché à l'imprimante (ACE Pro d'Anycubic, AMS de Bambu Lab) : ses entités
      // vont avec l'imprimante (section Filaments), sans en faire une imprimante de plus
      const parent = devs[e.device_id]?.via_device_id;
      if (parent && (devs[parent]?.identifiers || []).some((x) => PLATFORMS[x?.[0]])) {
        (byDev[parent] ||= { id: parent, platform: e.platform, roles: {}, outputs: [], others: [], cameras: [], subs: [] }).subs.push(id);
        continue;
      }
      const role = roleOf(id, e);
      if (!role) continue;
      const key = e.device_id || `${e.platform}:${e.config_entry_id || "x"}`;
      const d = (byDev[key] ||= { id: key, platform: e.platform, roles: {}, outputs: [], others: [], cameras: [], subs: [] });
      if (role === "output") d.outputs.push(id);
      else if (role === "other") d.others.push(id);
      else if (role === "camera") d.cameras.push(id);
      else d.roles[role] ||= id;
    }
    // imprimante dont l'intégration est désactivée (ex. automatisation à l'extinction) : ses entités
    // disparaissent, mais l'appareil reste enregistré ; on l'affiche alors éteinte
    for (const dev of Object.values(devs)) {
      const plat = (dev.identifiers || []).map((x) => x?.[0]).find((x) => PLATFORMS[x]);
      if (plat && !byDev[dev.id] && !dev.via_device_id) byDev[dev.id] = { id: dev.id, platform: plat, roles: {}, outputs: [], others: [], cameras: [], subs: [], noEntities: true };
    }
    const all = Object.values(byDev);
    for (const d of all) {
      const dev = devs[d.id] || {};
      d.devName = dev.name_by_user || dev.name || PLATFORMS[d.platform];
      d.name = d.devName.replace(LINK, "").trim() || d.devName;
      // fabricant et modèle, sans répétition ni simple nom de l'intégration (« moonraker moonraker »)
      const parts = [dev.manufacturer, dev.model].filter(Boolean).filter((v, i, a) => a.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === i);
      d.model = parts.filter((v) => !Object.keys(PLATFORMS).includes(v.toLowerCase().replace(/\s+/g, "_"))).join(" ");
    }
    // regroupe les doublons (même nom sans « Ethernet » / « WIFI »)
    const groups = {};
    for (const d of all) (groups[d.name.toLowerCase()] ||= []).push(d);
    let list = Object.values(groups).map((g) => {
      const alive = g.filter((d) => this._txt(d.roles.state || d.roles.pstate) !== null);
      const pick = alive.find((d) => norm(this._txt(d.roles.state), d.platform) === "printing") || alive.find((d) => /ethernet|lan|filaire/i.test(d.devName)) || alive[0]
        || g.find((d) => /ethernet|lan|filaire/i.test(d.devName)) || g[0];
      return { ...pick, links: g.map((d) => d.id) };
    });
    const want = (Array.isArray(c.printers) ? c.printers : c.printers ? [c.printers] : []).map((x) => (typeof x === "object" ? x : { device: x }));
    if (want.length) {
      list = want.map((w) => {
        const d = list.find((x) => x.links.includes(w.device) || x.name.toLowerCase() === String(w.device || "").toLowerCase());
        return d ? { ...d, name: w.name || d.name, camera: w.camera || null, power: w.power ?? null } : null;
      }).filter(Boolean);
    } else list.sort((a, b) => a.name.localeCompare(b.name, LOCALE));
    this._map = list;
    return list;
  }

  /** Prise ou interrupteur qui alimente l'imprimante : option power, sinon un switch qui porte son nom
   *  (« switch.prise_neptune » pour « Neptune 4 Max »). power: false désactive la recherche. */
  _power(p) {
    const c = this._config;
    if (p.power === false || c.power === false) return null;
    if (typeof p.power === "string") return p.power;
    const reg = this._hass.entities || {};
    const skip = new Set(["printer", "imprimante", "drucker", "max", "pro", "plus", "mini", "ethernet", "wifi", "lan", "klipper", "moonraker"]);
    const words = slug(p.name).split("_").filter((w) => w.length >= 3 && !/^\d+$/.test(w) && !skip.has(w));
    if (!words.length) return null;
    const mine = new Set(p.links || [p.id]);
    return Object.keys(this._hass.states).find((id) => {
      if (!/^switch\./.test(id) || PLATFORMS[reg[id]?.platform] || mine.has(reg[id]?.device_id)) return false;
      const hay = `_${id.split(".")[1]}_${slug(this._hass.states[id].attributes?.friendly_name || "")}_`;
      return words.some((w) => hay.includes(`_${w}_`));
    }) || null;
  }

  /**
   * Section Filaments : emplacements de chaque ACE (matière, couleur, reste, emplacement utilisé),
   * humidité, température et séchage de la boîte, et bobine externe (Anycubic).
   */
  _filaments(p) {
    const reg = this._hass.entities || {}, devs = this._hass.devices || {};
    const boxes = {};
    for (const id of p.subs || []) {
      const e = reg[id] || {}, tk = e.translation_key;
      const b = (boxes[e.device_id] ||= { dev: e.device_id, slots: [] });
      if (tk === "ace_slot") b.slots.push(id);
      else if (tk === "ace_loaded_slot") b.loaded = id;
      else if (tk === "ace_humidity") b.hum = id;
      else if (tk === "ace_box_temperature") b.temp = id;
      else if (tk === "ace_drying_remaining") b.dry = id;
    }
    const tile = (id, n, label, active) => {
      const s = this._st(id);
      if (!s || s.state === "unavailable") return "";
      const a = s.attributes || {}, mat = this._txt(id);
      const empty = !mat || /^empty$/i.test(mat);
      const col = /^#[0-9a-f]{6}/i.test(a.color || "") ? a.color.slice(0, 7) : null;
      const rem = a.remaining === null || a.remaining === undefined || a.remaining === "" ? NaN : Number(a.remaining);
      const title = [label, empty ? t("empty") : mat, active ? t("in_use") : ""].filter(Boolean).join(" · ");
      return `<div class="pc-slot ${active ? "on" : ""} ${empty ? "empty" : ""}" data-entity="${esc(id)}" title="${esc(title)}">
        <i class="pc-sw" style="${!empty && col ? `background:${col}` : ""}"></i><span class="pc-sn">${esc(n)}</span>
        <b>${esc(empty ? t("empty") : mat)}</b>${!empty && Number.isFinite(rem) && rem >= 0 ? `<small>${fmt(rem)} %</small>` : ""}</div>`;
    };
    const parts = [];
    for (const b of Object.values(boxes)) {
      if (!b.slots.length) continue;
      const num = (id, i) => Number((/(\d+)$/.exec(id) || [])[1]) || i + 1;
      const slots = b.slots.map((id, i) => [id, num(id, i)]).sort((x, y) => x[1] - y[1]);
      const used = this._num(b.loaded);
      const tiles = slots.map(([id, n]) => tile(id, String(n), t("slot", { n }), used === n)).filter(Boolean);
      if (!tiles.length) continue;
      const dev = devs[b.dev] || {}, pills = [];
      const hum = this._num(b.hum), tc = temperatureC(this._st(b.temp)), dry = this._secs(b.dry);
      if (hum !== null) pills.push(`<span class="pc-x" data-entity="${esc(b.hum)}"><ha-icon icon="mdi:water-percent"></ha-icon>${t("humidity")} <b>${fmt(hum)} %</b></span>`);
      if (tc !== null) {
        const f = this._config.temperature_unit === "fahrenheit" || (this._config.temperature_unit !== "celsius" && this._hass.config?.unit_system?.temperature === "°F");
        pills.push(`<span class="pc-x" data-entity="${esc(b.temp)}"><ha-icon icon="mdi:thermometer"></ha-icon><b>${fmt(displayTemperature(tc, f ? "fahrenheit" : "celsius"))} ${f ? "°F" : "°C"}</b></span>`);
      }
      if (dry) pills.push(`<span class="pc-x po-dry" data-entity="${esc(b.dry)}"><ha-icon icon="mdi:heat-wave"></ha-icon>${t("drying")} <b>${dur(dry)}</b></span>`);
      parts.push(`<div class="pc-ace"><div class="pc-acehd"><b>${esc(dev.name_by_user || dev.name || "ACE")}</b>${pills.join("")}</div>
        <div class="pc-slots">${tiles.join("")}</div></div>`);
    }
    const spool = p.roles.spool ? tile(p.roles.spool, t("spool_ext"), t("spool_ext_long"), false) : "";
    if (spool) parts.push(`<div class="pc-ace"><div class="pc-slots">${spool}</div></div>`);
    return parts.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:palette-swatch-outline"></ha-icon>${t("filaments")}</div>${parts.join("")}</div>` : "";
  }

  _status(p) {
    const st = this._txt(p.roles.state), ps = this._txt(p.roles.pstate);
    if (st === null && ps === null) return "offline";
    if (ps && norm(ps, p.platform) === "error") return "error";
    if (ps && norm(ps, p.platform) === "offline") return "offline";
    return norm(st ?? ps, p.platform);
  }

  _render() {
    if (!this._config || !this._hass || !this.shadowRoot) return;
    const c = this._config;
    const list = this._resolve();
    if (this._tab === undefined) { try { this._tab = JSON.parse(localStorage.getItem("printers-card:tab") || "null"); } catch (e) { this._tab = null; } }
    // onglet choisi, sinon la première imprimante en cours d'impression
    const p = list.find((x) => x.id === this._tab || x.links?.includes(this._tab))
      || list.find((x) => ["printing", "paused", "error"].includes(this._status(x))) || list[0];
    const ids = list.flatMap((x) => [...Object.values(x.roles), ...x.outputs, ...x.others, ...(x.subs || []), this._power(x)].filter(Boolean));
    const sig = `${LOCALE}|${c.theme}|${this._hass.themes?.darkMode}|${p?.id}|${this._armed}|${Math.floor(Date.now() / 30000)}|` + ids.map((id) => { const s = this._st(id), a = s?.attributes || {}; return `${s?.state ?? "-"}:${a.unit_of_measurement ?? ""}:${a.color ?? ""}:${a.remaining ?? ""}`; }).join("|");
    if (sig === this._sig) return;
    this._sig = sig;

    const statuses = list.map((x) => this._status(x));
    const printing = statuses.filter((s) => s === "printing" || s === "paused").length;
    const title = c.title || (list.length === 1 ? list[0].name : t("title_3d"));
    const sub = !list.length ? "" : list.length === 1 ? (statuses[0] === "offline" && (list[0].noEntities || this._st(this._power(list[0]))?.state === "off") ? t("st_off") : t(STATE[statuses[0]][0]))
      : `${t("n_printers", { n: list.length })} · ${printing ? t("n_printing", { n: printing }) : t("all_idle")}`;

    let body = "", camShown = null;
    if (!p) {
      body = `<div class="empty">${t("none_found")}<span>${t("none_hint_3d")}</span></div>`;
    } else {
      const r = p.roles, status = this._status(p);
      const powerId = c.show_controls === false ? null : this._power(p);
      const powerSt = this._st(powerId)?.state;
      const isOff = status === "offline" && (powerSt === "off" || (!powerId && p.noEntities));
      // prise allumée mais intégration pas encore revenue : l'imprimante démarre
      const booting = status === "offline" && powerSt === "on" && p.noEntities;
      const [stKey, stIcon, stCls] = isOff ? ["st_off", "mdi:power-plug-off-outline", "off"] : booting ? ["st_booting", "mdi:timer-sand", "warn"] : STATE[status];
      const stLabel = t(stKey);
      const tabs = list.length > 1 ? `<div class="pc-tabs" role="tablist">${list.map((x, i) => {
        const s = statuses[i], pr = this._num(x.roles.progress);
        return `<button class="pc-tab ${x.id === p.id ? "on" : ""}" role="tab" aria-selected="${x.id === p.id}" data-tab="${esc(x.id)}">
          <i class="pc-dot ${STATE[s][2]}"></i>${esc(x.name)}${(s === "printing" || s === "paused") && pr !== null ? `<small>${fmt(pr, 0)} %</small>` : ""}</button>`;
      }).join("")}</div>` : "";

      const msg = this._txt(r.message);
      // message de l'imprimante, sauf s'il répète l'état (« Printer is ready », « Impression en cours... »)
      const same = (a, b) => String(a || "").toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, " ").trim() === String(b || "").toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, " ").trim();
      const showMsg = msg && !/^printer is ready$/i.test(msg) && !same(msg, stLabel) && !same(msg, this._txt(r.pstate)) && !same(msg, this._txt(r.state));
      const state = `<div class="pc-state ${stCls}" data-entity="${esc(r.state || r.pstate || "")}"><ha-icon icon="${stIcon}"></ha-icon>
        <div><b>${stLabel}</b>${showMsg ? `<span>${esc(msg)}</span>` : p.model && p.model.toLowerCase() !== p.name.toLowerCase() ? `<span>${esc(p.model)}</span>` : ""}</div></div>`;

      // --- impression en cours, sinon dernière impression (gardée par la carte : Moonraker efface le fichier à la fin)
      let job = "";
      const file = this._txt(r.filename);
      const active = status === "printing" || status === "paused";
      const kv = (label, v) => (v === null || v === undefined ? "" : `<div class="pc-kv"><span>${label}</span><b>${esc(v)}</b></div>`);
      let j = null;
      if (active || (file && this._num(r.progress))) {
        let eta = this._txt(r.eta) ? new Date(this._txt(r.eta)) : null;
        if (eta && isNaN(eta)) eta = null;
        const left = this._secs(r.left);
        if (!eta && left && status === "printing") eta = new Date(Date.now() + left * 1000);
        j = { file, pct: this._num(r.progress), elapsed: this._secs(r.elapsed), left, eta, layer: this._num(r.layer), layers: this._num(r.layers),
          filament: this._fil(r.filament).v, filUnit: this._fil(r.filament).u, speed: this._num(r.speed), thumb: this._st(r.thumbnail)?.attributes?.entity_picture, cls: stCls };
        if (active) this._keep(p.id, j);
      }
      const done = ["complete", "cancelled", "error"].includes(status);
      // heure de fin : changement d'état vu par Home Assistant (la carte a pu être ouverte plus tard)
      const endedAt = done ? Date.parse(this._st(r.state)?.last_changed || "") : NaN;
      let last = !active ? this._lastJob(p.id) : null;
      if (last && j?.file && last.file && j.file !== last.file) last = null;
      if (last && done && !last.result) {
        this._keep(p.id, { ...last, result: status, ended: Number.isFinite(endedAt) ? endedAt : Date.now() });
        last = this._lastJob(p.id);
      }
      if (!active && (last || j)) {
        const l = last || {};
        // Moonraker remet durée et couche à 0 à la fin : valeurs gardées par la carte, sinon historique de Home Assistant
        const h = done && Number.isFinite(endedAt) ? this._hist(p, endedAt) : null;
        const val = (k) => [l[k], h?.[k], j?.[k]].find((v) => v !== null && v !== undefined && v !== 0) ?? null;
        const result = l.result || (done ? status : null);
        j = { ...l, file: l.file || j?.file, elapsed: val("elapsed"), layer: val("layer"), layers: val("layers"), filament: val("filament"), filUnit: l.filUnit || j?.filUnit || this._fil(r.filament).u,
          thumb: j?.thumb || l.thumbData || null, result, ended: l.ended || (Number.isFinite(endedAt) ? endedAt : null),
          pct: result === "complete" ? 100 : val("pct"), cls: { complete: "ok", cancelled: "warn", error: "bad" }[result] || "ok" };
        // impression réussie : dernière couche atteinte (le G-code de fin remonte la buse et fait monter la couche)
        if (result === "complete" && j.layers) j.layer = j.layers;
      }
      if (c.show_job !== false && j) {
        const pct = j.pct;
        job = `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:file-cad-box"></ha-icon>${t(active ? "job_active" : "job_last")}</div>
          <div class="pc-job" data-entity="${esc(r.progress || r.filename || "")}">
            ${j.thumb ? `<img class="pc-thumb" src="${esc(j.thumb)}" alt="">` : `<div class="pc-thumb none"><ha-icon icon="mdi:cube-outline"></ha-icon></div>`}
            <div class="pc-jb">
              <div class="pc-file" title="${esc(j.file || "")}">${esc((j.file || "—").replace(/\.(gcode|bgcode|3mf|gco)$/i, ""))}</div>
              <div class="pc-prog"><div class="pc-bar ${j.cls}"><i style="width:${Math.max(0, Math.min(100, pct ?? 0))}%"></i></div><b>${pct === null || pct === undefined ? "—" : `${fmt(pct, pct < 10 && pct > 0 ? 1 : 0)} %`}</b></div>
              <div class="pc-kvs">
                ${kv(t(active ? "elapsed" : "duration"), dur(j.elapsed))}
                ${active ? kv(t("remaining"), j.left ? dur(j.left) : null) : ""}
                ${active ? kv(t("eta"), j.eta ? when(j.eta) : null) : kv(t({ cancelled: "res_cancelled", error: "res_error" }[j.result] || "res_complete"), j.ended ? when(new Date(j.ended)) : null)}
                ${kv(t("layer"), j.layer !== null && j.layer !== undefined && j.layers ? `${fmt(Math.min(j.layer, j.layers))} / ${fmt(j.layers)}` : null)}
                ${kv(t("filament"), j.filament ? `${fmt(j.filament, 1)} ${j.filUnit || "m"}` : null)}
                ${active ? kv(t("speed"), j.speed ? `${fmt(j.speed)} mm/s` : null) : ""}
              </div>
            </div>
          </div></div>`;
      }

      // --- caméra
      const camId = p.camera || c.camera || p.cameras.find((id) => this._st(id)) || null;
      const camSt = this._st(camId);
      const camOn = c.show_camera !== false && camSt && camSt.attributes?.entity_picture && camSt.state !== "unavailable" && status !== "offline";
      camShown = camOn ? camId : null;
      const cam = camOn
        ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:webcam"></ha-icon>${t("camera")}</div><div class="pc-camw" data-entity="${esc(camId)}">
            <div class="pc-cam-slot"></div></div></div>` : "";

      // --- températures: use Celsius for thresholds/ratios, selected units only for display.
      const temperature = (id) => temperatureC(this._st(id));
      // auto (par défaut) : l'unité choisie dans Home Assistant ; celsius ou fahrenheit l'imposent
      const tUnit = c.temperature_unit === "fahrenheit" || c.temperature_unit === "celsius" ? c.temperature_unit
        : this._hass.config?.unit_system?.temperature === "°F" ? "fahrenheit" : "celsius";
      const unit = tUnit === "fahrenheit" ? "°F" : "°C";
      const shown = (value) => displayTemperature(value, tUnit);
      const temp = (cur, tgtNum, tgtSensor, power, icon, label) => {
        const v = temperature(cur);
        if (v === null) return "";
        const tg = temperature(tgtNum) ?? temperature(tgtSensor);
        const pw = this._num(power);
        const heating = tg !== null && tg > 0;
        const pct = heating ? Math.max(0, Math.min(100, (v / tg) * 100)) : 0;
        return `<div class="pc-t ${heating ? "hot" : ""}" data-entity="${esc(cur)}">
          <div class="pc-tt"><span><ha-icon icon="${icon}"></ha-icon>${label}</span><b>${fmt(shown(v), shown(v) < 100 ? 1 : 0)}<small> ${unit}</small></b></div>
          <div class="pc-tbar"><i style="width:${pct}%"></i></div>
          <div class="pc-tn">${heating ? t("target", { t: fmt(shown(tg)), unit }) : v >= 45 ? t("cooling") : t("heater_off")}${pw !== null && heating ? ` · ${t("heating", { p: fmt(pw) })}` : ""}</div></div>`;
      };
      const extra = p.others.filter((id) => ["°C", "°F", "K"].includes(this._st(id)?.attributes?.unit_of_measurement) && ![r.ext, r.bed, r.chamber].includes(id)).map((id) => {
        const v = temperature(id);
        if (v === null) return "";
        const raw = id.split(".")[1].replace(/^.*?_(?=[a-z0-9]+_temp(erature)?$)/, "").replace(/_temp(erature)?$/, "");
        const label = /rockchip|host|rpi|raspberry|cb\d/i.test(raw) ? t("host") : /mcu|stm32|board|carte/i.test(raw) ? t("board") : raw.replace(/_/g, " ");
        return `<span class="pc-x" data-entity="${esc(id)}"><ha-icon icon="mdi:thermometer"></ha-icon>${esc(label)} <b>${fmt(shown(v), 0)} ${unit}</b></span>`;
      }).filter(Boolean);
      const fan = this._num(r.fan);
      const temps = c.show_temps !== false ? [
        temp(r.ext, r.ext_target, r.ext_target_s, r.ext_power, "mdi:printer-3d-nozzle-heat-outline", t("nozzle")),
        temp(r.bed, r.bed_target, r.bed_target_s, r.bed_power, "mdi:radiator", t("bed")),
        temp(r.chamber, null, null, null, "mdi:home-thermometer-outline", t("chamber")),
      ].filter(Boolean) : [];
      const tempsHtml = temps.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:thermometer-lines"></ha-icon>${t("temps")}</div>
        <div class="pc-ts">${temps.join("")}</div>${extra.length || fan !== null ? `<div class="pc-xs">${extra.join("")}${fan !== null ? `<span class="pc-x" data-entity="${esc(r.fan)}"><ha-icon icon="mdi:fan"></ha-icon>${t("fan")} <b>${fmt(fan)} %</b></span>` : ""}</div>` : ""}</div>` : "";

      // --- commandes
      const btn = (id, icon, label, cls = "", confirm = false) => {
        if (!id || !this._st(id)) return "";
        const armed = this._armed === id;
        return `<button class="pc-btn ${cls} ${armed ? "armed" : ""}" data-press="${esc(id)}" ${confirm ? 'data-confirm="1"' : ""} title="${esc(armed ? t("click_again", { label }) : label)}">
          <ha-icon icon="${armed ? "mdi:check-bold" : icon}"></ha-icon><span>${armed ? t("confirm_q") : label}</span></button>`;
      };
      // alimentation : allumer d'un clic ; éteindre en deux clics, et jamais pendant une impression
      const powerBtn = (() => {
        if (!powerId || !this._st(powerId) || powerSt === "unavailable") return "";
        if (powerSt !== "on") return `<button class="pc-btn go" data-power="${esc(powerId)}" data-on="1" title="${t("power_on_title")}"><ha-icon icon="mdi:power"></ha-icon><span>${t("power_on")}</span></button>`;
        if (status === "printing" || status === "paused") return "";
        const key = `power:${powerId}`, armed = this._armed === key;
        return `<button class="pc-btn bad ${armed ? "armed" : ""}" data-power="${esc(powerId)}" title="${armed ? t("click_again", { label: t("power_off") }) : t("power_off_title")}"><ha-icon icon="${armed ? "mdi:check-bold" : "mdi:power"}"></ha-icon><span>${armed ? t("confirm_q") : t("power_off")}</span></button>`;
      })();
      const ctl = c.show_controls === false ? [] : status === "offline" ? [powerBtn].filter(Boolean) : [powerBtn,
        status === "printing" ? btn(r.pause, "mdi:pause", t("pause"), "warn") : "",
        status === "paused" ? btn(r.resume, "mdi:play", t("resume"), "go") : "",
        status === "printing" || status === "paused" ? btn(r.cancel, "mdi:stop", t("cancel"), "bad", true) : "",
        status !== "printing" && status !== "paused" ? btn(r.home, "mdi:home-import-outline", t("home"), "", true) : "",
        btn(r.estop, "mdi:alert-octagon-outline", t("estop"), "bad", true),
      ].filter(Boolean);
      const outs = c.show_controls === false ? [] : p.outputs.map((id) => {
        const s = this._st(id);
        if (!s) return "";
        const raw = (s.attributes?.friendly_name || id).replace(new RegExp(`^${p.devName}\\s*`, "i"), "").replace(/^output[_ ]pin[_ ]/i, "");
        const label = /frame/i.test(raw) ? t("light_frame") : /chamber|caisson|enceinte|bauraum/i.test(raw) ? t("light_chamber")
          : /camera|caméra|kamera/i.test(raw) ? t("light_camera") : /part|nozzle|tool/i.test(raw) ? t("light_nozzle") : /light|led|lumi/i.test(raw) ? t("light") : raw.replace(/_/g, " ");
        return `<button class="pc-btn tog ${s.state === "on" ? "on" : ""}" data-toggle="${esc(id)}" title="${esc(t("colon", { a: label, b: t(s.state === "on" ? "turn_off_lc" : "turn_on_lc") }))}"><ha-icon icon="${s.state === "on" ? "mdi:lightbulb-on" : "mdi:lightbulb-outline"}"></ha-icon><span>${esc(label)}</span></button>`;
      }).filter(Boolean);
      const ctlHtml = ctl.length || outs.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:gesture-tap-button"></ha-icon>${t("controls")}</div>${ctl.length ? `<div class="pc-btns">${ctl.join("")}</div>` : ""}${outs.length ? `<div class="pc-btns pc-outs">${outs.join("")}</div>` : ""}</div>` : "";

      // --- statistiques
      const tot = this._secs(r.total_time), lng = this._secs(r.longest), fil = this._num(r.total_filament), jobs = this._num(r.jobs);
      const stat = (id, icon, label, v) => (v === null ? "" : `<div class="pc-s" data-entity="${esc(id)}"><ha-icon icon="${icon}"></ha-icon><b>${esc(v)}</b><span>${label}</span></div>`);
      const stats = c.show_stats !== false ? [
        stat(r.jobs, "mdi:counter", t("jobs"), jobs === null ? null : fmt(jobs)),
        stat(r.total_time, "mdi:timer-outline", t("total_time"), tot === null ? null : `${fmt(Math.round(tot / 3600))} h`),
        stat(r.total_filament, "mdi:printer-3d-nozzle-outline", t("filament"), fil === null ? null : fil >= 1000 ? `${fmt(fil / 1000, 2)} km` : `${fmt(fil)} m`),
        stat(r.longest, "mdi:trophy-outline", t("longest"), dur(lng)),
      ].filter(Boolean) : [];
      const statsHtml = stats.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:chart-box-outline"></ha-icon>${t("stats")}</div><div class="pc-ss">${stats.join("")}</div></div>` : "";

      const devHtml = c.show_device !== false ? deviceBlock(this._hass, p.links || [p.id]) : "";
      const filHtml = c.show_filaments !== false ? this._filaments(p) : "";
      body = tabs + `<div class="pc-sec">${state}</div>` + job + cam + tempsHtml + filHtml + ctlHtml + statsHtml + devHtml;
    }

    const alert = statuses.includes("error");
    updateCard(this.shadowRoot, `${STYLE}<ha-card class="${themeClass(c.theme, this._hass)} ${alert ? "pc-alert" : ""}">
      <header><div class="brand"><ha-icon class="pc-icon" icon="${esc(c.icon || "mdi:printer-3d")}" style="color:${esc(c.icon_color || "var(--med-accent, var(--med-blue))")}"></ha-icon>
        <div><div class="title">${esc(title)}</div><div class="sub">${esc(sub)}</div></div></div></header>
      ${body}
    </ha-card>`);
    if (camShown) this._camMount(camShown);
    else this._camStop();
  }
}

/* ------------------------------------------------- appareil (commun aux deux cartes) */

/** Adresse IP (ou nom) d'une imprimante : page de configuration de l'appareil, sinon adresse IPP. */
const hostOf = (url) => { const m = /^[a-z][a-z0-9+.-]*:\/\/(\[[^\]]+\]|[^/:?#]+)/i.exec(String(url || "").trim()); return m ? m[1] : null; };

/**
 * Bloc « Appareil » : adresse IP avec lien vers la page de l'imprimante, micrologiciel, et mises à
 * jour proposées par l'intégration (entités update de l'appareil).
 */
function deviceBlock(hass, devIds, extraUrls = []) {
  const devs = devIds.map((id) => hass.devices?.[id]).filter(Boolean);
  const dev = devs.find((d) => d.configuration_url) || devs[0];
  if (!dev) return "";
  const url = /^https?:\/\//i.test(dev.configuration_url || "") ? dev.configuration_url : null;
  const host = hostOf(dev.configuration_url) || extraUrls.map(hostOf).find(Boolean) || null;
  const sw = devs.map((d) => d.sw_version).find(Boolean);
  const pills = [];
  if (host) {
    const inner = `<ha-icon icon="mdi:ip-network-outline"></ha-icon>${t("address")} <b>${esc(host)}</b>${url ? `<ha-icon class="po-ext" icon="mdi:open-in-new"></ha-icon>` : ""}`;
    pills.push(url ? `<a class="pc-x po-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${t("open_page")}">${inner}</a>` : `<span class="pc-x">${inner}</span>`);
  }
  const ups = Object.entries(hass.entities || {}).filter(([id, e]) => id.startsWith("update.") && devIds.includes(e.device_id) && !e.hidden && hass.states?.[id]).map(([id]) => id);
  // version installée seule quand aucune entité de mise à jour ne la donne déjà
  if (sw && !ups.length) pills.push(`<span class="pc-x"><ha-icon icon="mdi:chip"></ha-icon>${t("firmware")} <b>${esc(sw)}</b></span>`);
  for (const id of ups) {
    const st = hass.states?.[id];
    if (!st) continue;
    const a = st.attributes || {}, name = String(a.title || a.friendly_name || "").replace(dev.name_by_user || dev.name || "", "").trim();
    const what = name || t("firmware");
    pills.push(st.state === "on"
      ? `<span class="pc-x po-upd" data-entity="${esc(id)}" title="${t("open_to_install")}"><ha-icon icon="mdi:package-up"></ha-icon>${esc(t("colon", { a: what, b: t("update") }))} <b>${esc(a.installed_version || "?")} → ${esc(a.latest_version || "?")}</b></span>`
      : `<span class="pc-x" data-entity="${esc(id)}"><ha-icon icon="mdi:check-circle-outline"></ha-icon>${esc(what)} <b>${esc(a.installed_version || "")}</b> ${t("up_to_date")}</span>`);
  }
  return pills.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:information-outline"></ha-icon>${t("device")}</div><div class="pc-xs">${pills.join("")}</div></div>` : "";
}

/* ------------------------------------------------------------------ style */

const STYLE = `<style>
:host {
  --med-bg: #1a2434; --med-surface: #212d40; --med-line: #2f3d55;
  --med-text: #e7edf5; --med-muted: #8fa0b8;
  --med-green: #96d21f; --med-blue: #1d93e3; --t-red: #ee4a4a; --med-down: #5fcf8a; --pc-warn: #f0a33a; --pc-hot: #f08a4b; --pc-light: #f7c948;
}
ha-card { display: block; background: var(--med-bg); color: var(--med-text); border: 1px solid var(--med-line); border-radius: 18px; overflow: hidden;
  padding-bottom: 12px; font-variant-numeric: tabular-nums; container-type: inline-size; }
ha-card.pc-alert { border-color: var(--t-red); }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px 8px; }
.brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.pc-icon { --mdc-icon-size: 34px; width: 34px; height: 34px; flex: none; }
.title { font-size: 1.15rem; font-weight: 700; }
.sub { font-size: .78rem; color: var(--med-muted); }
.pc-tabs { display: flex; gap: 6px; padding: 2px 12px 0; overflow-x: auto; scrollbar-width: none; }
.pc-tab { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; white-space: nowrap;
  border: 1px solid var(--med-line); background: var(--med-surface); font-size: .82rem; font-weight: 600; }
.pc-tab small { color: var(--med-muted); font-weight: 500; }
.pc-tab.on { border-color: var(--med-accent, var(--med-blue)); box-shadow: inset 0 -2px 0 var(--med-accent, var(--med-blue)); }
.pc-tab:focus-visible { outline: 2px solid var(--med-accent, var(--med-blue)); }
.pc-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; background: var(--med-muted); flex: none; }
.pc-dot.ok { background: var(--med-down); } .pc-dot.print { background: var(--med-accent, var(--med-blue)); } .pc-dot.warn { background: var(--pc-warn); } .pc-dot.bad { background: var(--t-red); }
.pc-sec { margin: 12px 12px 0; }
.pc-h { display: flex; align-items: center; gap: 6px; font-size: .86rem; font-weight: 600; margin: 0 2px 8px; }
.pc-h ha-icon { --mdc-icon-size: 18px; color: var(--med-accent, var(--med-blue)); }
.pc-state { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--med-line); background: var(--med-surface); cursor: pointer; }
.pc-state ha-icon { --mdc-icon-size: 26px; color: var(--pc-icon, var(--med-muted)); flex: none; }
.pc-state div { display: grid; min-width: 0; }
.pc-state b { font-size: .95rem; }
.pc-state span { font-size: .76rem; color: var(--med-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc-state.ok ha-icon, .pc-state.ok b { color: var(--med-down); }
.pc-state.print { border-color: color-mix(in srgb, var(--med-accent, var(--med-blue)) 55%, transparent); background: color-mix(in srgb, var(--med-accent, var(--med-blue)) 10%, var(--med-surface)); }
.pc-state.print ha-icon, .pc-state.print b { color: var(--med-accent, var(--med-blue)); }
.pc-state.warn { border-color: var(--pc-warn); } .pc-state.warn ha-icon, .pc-state.warn b { color: var(--pc-warn); }
.pc-state.bad { border-color: var(--t-red); background: color-mix(in srgb, var(--t-red) 12%, var(--med-surface)); } .pc-state.bad ha-icon, .pc-state.bad b { color: var(--t-red); }
.pc-job { display: flex; gap: 12px; padding: 10px; border-radius: 12px; border: 1px solid var(--med-line); background: var(--med-surface); cursor: pointer; }
.pc-thumb { width: 92px; height: 92px; border-radius: 10px; object-fit: contain; background: color-mix(in srgb, var(--med-text) 6%, transparent); flex: none; }
.pc-thumb.none { display: flex; align-items: center; justify-content: center; } .pc-thumb.none ha-icon { --mdc-icon-size: 40px; color: var(--pc-icon, var(--med-muted)); }
.pc-jb { flex: 1; min-width: 0; display: grid; gap: 6px; align-content: start; }
.pc-file { font-weight: 700; font-size: .9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc-prog { display: flex; align-items: center; gap: 8px; }
.pc-prog b { font-size: 1.05rem; white-space: nowrap; }
.pc-bar { flex: 1; height: 9px; border-radius: 6px; background: var(--med-line); overflow: hidden; }
.pc-bar i { display: block; height: 100%; border-radius: 6px; background: linear-gradient(90deg, var(--med-accent, var(--med-blue)), var(--med-green)); }
.pc-bar.warn i { background: var(--pc-warn); } .pc-bar.bad i { background: var(--t-red); } .pc-bar.ok i { background: var(--med-down); }
.pc-kvs { display: flex; flex-wrap: wrap; gap: 2px 16px; }
.pc-kv { flex: 1 0 auto; display: flex; justify-content: space-between; gap: 6px; font-size: .76rem; color: var(--med-muted); }
.pc-kv b { color: var(--med-text); font-weight: 600; white-space: nowrap; }
.pc-camw { border-radius: 12px; overflow: hidden; border: 1px solid var(--med-line); background: #000; cursor: pointer; }
.pc-cam { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.pc-ts { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
.pc-t { padding: 10px 12px; border-radius: 12px; border: 1px solid var(--med-line); background: var(--med-surface); cursor: pointer; }
.pc-tt { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: .82rem; }
.pc-tt span { display: inline-flex; align-items: center; gap: 6px; color: var(--med-muted); }
.pc-tt ha-icon { --mdc-icon-size: 18px; color: var(--pc-icon, var(--med-muted)); }
.pc-t.hot .pc-tt ha-icon { color: var(--pc-hot); }
.pc-tt b { font-size: 1.15rem; } .pc-tt small { font-size: .74rem; color: var(--med-muted); font-weight: 500; }
.pc-tbar { height: 6px; border-radius: 6px; background: var(--med-line); margin: 8px 0 4px; overflow: hidden; }
.pc-tbar i { display: block; height: 100%; background: linear-gradient(90deg, #f7c948, var(--pc-hot)); border-radius: 6px; }
.pc-tn { font-size: .72rem; color: var(--med-muted); }
.pc-xs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.pc-x { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--med-line); font-size: .74rem; color: var(--med-muted); cursor: pointer; }
.pc-x ha-icon { --mdc-icon-size: 15px; } .pc-x b { color: var(--med-text); }
.pc-btns { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 6px; }
.pc-btn { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 40px; padding: 6px 10px;
  border-radius: 12px; border: 1px solid var(--med-line); background: var(--med-surface); font-size: .8rem; font-weight: 600; text-align: center; }
.pc-btn ha-icon { --mdc-icon-size: 18px; flex: none; }
.pc-btn span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pc-outs { margin-top: 6px; }
.pc-btn:hover { border-color: var(--med-accent, var(--med-blue)); } .pc-btn:focus-visible { outline: 2px solid var(--med-accent, var(--med-blue)); }
.pc-btn.go { color: var(--med-down); border-color: color-mix(in srgb, var(--med-down) 45%, transparent); }
.pc-btn.warn { color: var(--pc-warn); border-color: color-mix(in srgb, var(--pc-warn) 45%, transparent); }
.pc-btn.bad { color: var(--t-red); border-color: color-mix(in srgb, var(--t-red) 40%, transparent); }
.pc-btn.tog.on { color: var(--pc-light); border-color: color-mix(in srgb, var(--pc-light) 45%, transparent); background: color-mix(in srgb, var(--pc-light) 10%, var(--med-surface)); }
.pc-btn.armed { color: var(--pc-warn); border-color: var(--pc-warn); background: color-mix(in srgb, var(--pc-warn) 18%, transparent); animation: pc-pulse 1s ease-in-out infinite; }
@keyframes pc-pulse { 50% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--pc-warn) 30%, transparent); } }
.pc-ace + .pc-ace { margin-top: 8px; }
.pc-acehd { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 2px 6px; font-size: .8rem; }
.pc-acehd > b { margin-right: 4px; }
.pc-slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(74px, 1fr)); gap: 6px; }
.pc-slot { display: flex; flex-direction: column; align-items: center; gap: 3px; min-width: 0; padding: 8px 6px; border-radius: 12px; border: 1px solid var(--med-line);
  background: var(--med-surface); cursor: pointer; text-align: center; }
.pc-slot.on { border-color: var(--med-accent, var(--med-blue)); box-shadow: inset 0 -2px 0 var(--med-accent, var(--med-blue)); }
.pc-slot.empty { opacity: .55; }
.pc-sw { width: 26px; height: 26px; border-radius: 50%; box-sizing: border-box; border: 2px solid var(--med-line);
  background: repeating-linear-gradient(45deg, transparent 0 4px, var(--med-line) 4px 6px); }
.pc-slot b { max-width: 100%; font-size: .8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc-slot small, .pc-sn { font-size: .7rem; color: var(--med-muted); }
.pc-x.po-dry { color: var(--pc-hot); border-color: color-mix(in srgb, var(--pc-hot) 45%, transparent); }
.pc-ss { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 6px; }
.pc-s { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 6px; border-radius: 12px; border: 1px solid var(--med-line); cursor: pointer; text-align: center; }
.pc-s ha-icon { --mdc-icon-size: 18px; color: var(--med-accent, var(--med-blue)); } .pc-s b { font-size: .95rem; } .pc-s span { font-size: .72rem; color: var(--med-muted); }
a.po-link { text-decoration: none; color: var(--med-muted); }
a.po-link:hover { border-color: var(--med-accent, var(--med-blue)); } a.po-link:focus-visible { outline: 2px solid var(--med-accent, var(--med-blue)); }
.po-ext { --mdc-icon-size: 13px !important; opacity: .7; }
.pc-x.po-upd { color: var(--pc-warn); border-color: color-mix(in srgb, var(--pc-warn) 50%, transparent); }
.pc-x.po-upd b { color: var(--pc-warn); }
.empty { padding: 18px; display: flex; flex-direction: column; gap: 6px; font-size: .9rem; } .empty span { color: var(--med-muted); }
ha-card.th-ha {
  /* accent (icônes, onglets, sélections, contours) : couleur principale du thème ; les bleus porteurs de sens restent bleus */
  --med-accent: var(--primary-color, #1d93e3);
  --med-on-accent: var(--text-primary-color, #fff);
  --med-bg: var(--ha-card-background, var(--card-background-color, #fff));
  --med-surface: color-mix(in srgb, var(--primary-text-color, #000) 5%, transparent);
  --med-line: var(--divider-color, rgba(127, 127, 127, .25));
  --med-text: var(--primary-text-color, #1f2937); --med-muted: var(--secondary-text-color, #6b7280);
  /* couleurs d'état et icônes : variables sémantiques de Home Assistant, valeurs par défaut de HA en repli */
  --med-down: var(--success-color, #43a047); --pc-warn: var(--warning-color, #ffa600); --t-red: var(--error-color, #db4437);
  --pc-hot: var(--state-climate-heat-color, #ff6f22); --pc-light: var(--state-light-active-color, #ffc107);
  --pc-icon: var(--state-icon-color, #44739e);
  /* barres unies : le dégradé vers le vert devient la couleur d'accent seule */
  --med-green: var(--med-accent);
  background: var(--ha-card-background, var(--card-background-color, #fff));
  box-shadow: var(--ha-card-box-shadow, none);
  border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px));
  border-width: var(--ha-card-border-width, 1px);
  border-color: var(--ha-card-border-color, var(--divider-color, #e0e0e0));
}
/* en clair, l'orange et l'ambre de HA sont illisibles en texte sur fond blanc : même teinte, assombrie */
ha-card.th-ha.light { --pc-warn: color-mix(in srgb, var(--warning-color, #ffa600) 62%, #000); --pc-light: color-mix(in srgb, var(--state-light-active-color, #ffc107) 62%, #000); }
ha-card.th-ha.pc-alert { border-color: var(--t-red); }
ha-card.th-ha header { padding: 16px 16px 8px; }
ha-card.th-ha .title { color: var(--ha-card-header-color, var(--primary-text-color)); font-family: var(--ha-card-header-font-family, inherit);
  font-weight: var(--ha-font-weight-medium, 500); }
ha-card.th-ha .pc-tbar i { background: var(--pc-hot); }
ha-card.th-v2.light { --med-down: #1d8a4b; --med-green: #4c8a0b; --pc-warn: #b0640a; --pc-light: #8a6500; --t-red: #c62f2f; }
ha-card.th-v2.light { --med-bg: #ffffff; --med-surface: #f2f5f9; --med-line: #dbe2ec; --med-text: #1a2434; --med-muted: #5b6b82; --med-blue: #1673b8;
  box-shadow: 0 1px 3px rgba(26, 36, 52, .08); }
@media (prefers-reduced-motion: reduce) { .pc-btn.armed { animation: none; } }
@container (max-width: 360px) { .pc-job { flex-direction: column; } .pc-thumb { width: 100%; height: 140px; } }
</style>`;

/* ----------------------------------------------------------------- éditeur */

const SCHEMA = () => [
  { name: "title", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "icon_color", selector: { text: {} } },
  { name: "printers", selector: { device: { multiple: true, filter: [{ integration: "moonraker" }, { integration: "octoprint" }, { integration: "prusalink" }, { integration: "bambu_lab" }, { integration: "anycubic" }] } } },
  { name: "camera", selector: { entity: { domain: "camera" } } },
  { name: "camera_mode", selector: { select: { mode: "dropdown", options: [
    { value: "live", label: t("opt_live") },
    { value: "snapshot", label: t("opt_snapshot") }] } } },
  { name: "camera_refresh", selector: { number: { min: 2, max: 60, mode: "box", unit_of_measurement: "s" } } },
  { name: "show_job", selector: { boolean: {} } },
  { name: "show_camera", selector: { boolean: {} } },
  { name: "temperature_unit", selector: { select: { mode: "dropdown", options: [
    { value: "auto", label: t("opt_unit_auto") },
    { value: "celsius", label: "Celsius (°C)" },
    { value: "fahrenheit", label: "Fahrenheit (°F)" }] } } },
  { name: "show_temps", selector: { boolean: {} } },
  { name: "show_filaments", selector: { boolean: {} } },
  { name: "show_controls", selector: { boolean: {} } },
  { name: "show_stats", selector: { boolean: {} } },
  { name: "show_device", selector: { boolean: {} } },
  { name: "theme", selector: { select: { mode: "dropdown", options: [
    { value: "v2", label: t("opt_v2") },
    { value: "auto", label: t("opt_auto") },
    { value: "ha", label: t("opt_ha") }] } } },
];
/** Libellé d'un champ de l'éditeur : clé ed_<champ> (I18N). */
const edLabel = (name, card) => t(name === "title" ? `ed_title_${card}` : `ed_${name}`);
class PrintersCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._draw(); }
  set hass(hass) { setLang(hass); this._hass = hass; if (this._form) this._form.hass = hass; else this._draw(); }
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => edLabel(s.name, "3d");
      this._form.addEventListener("value-changed", (ev) => {
        this._config = { ...ev.detail.value };
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = SCHEMA();
    this._form.data = { ...DEFAULTS, ...this._config };
  }
}

/* =================================================== imprimantes de bureau */

/*
 * Carte Imprimantes de bureau (custom:printers-office-card) : une imprimante par onglet, état et
 * message (bourrage, plus de papier, capot ouvert…), niveaux d'encre ou de toner, pièces d'usure
 * (tambour, unité de fixation, courroie…), compteurs de pages et durée depuis le dernier démarrage.
 *
 * Intégrations reconnues : IPP (HP, Epson, Canon, Brother, CUPS…), Brother, et les intégrations
 * HACS qui exposent des niveaux d'encre (Epson Workforce, HP Printer…).
 */
const OFFICE_PLATFORMS = { ipp: "IPP", brother: "Brother", epson_workforce: "Epson", epsonworkforce: "Epson", hpprinter: "HP", hp_printer: "HP" };
/** Rôle d'une entité : clé de traduction de l'intégration, sinon fin de son nom (anglais ou français). */
const OFFICE_KEYS = {
  printer: "status", status: "status", page_counter: "pages", bw_pages: "bw", color_pages: "color",
  duplex_unit_page_counter: "duplex", last_restart: "uptime", uptime: "uptime", marker: "supply",
};
const OFFICE_RE = [
  ["pages", /_(page_counter|pages_total|total_pages|compteur_de_pages|nombre_de_pages)$/],
  ["bw", /_(bw_pages|bw_counter|pages_noir_et_blanc|pages_n_b|black_and_white_pages)$/],
  ["color", /_(color_pages|color_counter|pages_couleur)$/],
  ["duplex", /_(duplex_unit_page_counter|duplex_unit_pages_counter|pages_recto_verso)$/],
  ["uptime", /_(last_restart|uptime|dernier_redemarrage|temps_de_fonctionnement)$/],
  ["status", /_(status|statut|etat|state)$/],
];
/** Consommables (encre, toner) et pièces d'usure (tambour, unité de fixation…). */
const SUPPLY_RE = /(toner|ink|encre|cartridge|cartouche|marker)/;
// Dans un identifiant d'entité, le mot doit commencer un segment : « sensor.hp_black_ink », mais pas « sensor.linky_… »
// (« l-ink-y ») ni d'autres mots qui contiennent ces lettres.
const SUPPLY_NOM_RE = /(?:^|_)(toner|ink|encre|cartridge|cartouche|marker)/;
const PART_RE = /(drum|tambour|fuser|fixation|belt|courroie|laser|pf_kit|kit|maintenance|waste|recup|clean)/;
const officeRole = (id, e) => {
  const domain = id.split(".")[0];
  if (domain !== "sensor") return null;
  const tk = e?.translation_key || "";
  if (/_remaining_life$|_remaining_pages$|_page_counter$/.test(tk) && PART_RE.test(tk)) return /_life$/.test(tk) ? "part" : null;
  if (/(_toner|_ink)_remaining$/.test(tk)) return "supply";
  if (OFFICE_KEYS[tk]) return OFFICE_KEYS[tk];
  const name = id.split(".")[1];
  if (PART_RE.test(name) && /(remaining|life|restant|duree|vie|%)/.test(name)) return /pages/.test(name) ? null : "part";
  for (const [role, re] of OFFICE_RE) if (re.test(id)) return role;
  if (SUPPLY_NOM_RE.test(name)) return "supply";
  return null;
};
/** Couleur et libellé d'un consommable d'après son nom. */
const INKS = [
  [/photo[_ ]?(black|noir)/, "#3a3a3a", "ink_photo_black"], [/(black|noir|\bbk\b|_k$|_bk_)/, "#1b1b1b", "ink_black"],
  [/(light[_ ]?cyan|cyan[_ ]?clair)/, "#7fd6f5", "ink_light_cyan"], [/(photo[_ ]?cyan|cyan[_ ]?photo|\bpc\b)/, "#5cc8f0", "ink_photo_cyan"], [/cyan/, "#00a3e0", "ink_cyan"],
  [/(light[_ ]?magenta|magenta[_ ]?clair)/, "#f5a0d4", "ink_light_magenta"], [/(photo[_ ]?magenta|magenta[_ ]?photo|\bpm\b)/, "#f06cbc", "ink_photo_magenta"], [/magenta/, "#e5007e", "ink_magenta"],
  [/(yellow|jaune)/, "#ffd400", "ink_yellow"], [/(tri[_ -]?colou?r|colou?r|couleur|cmy)/, "linear-gradient(90deg, #00a3e0 0 33.3%, #e5007e 0 66.6%, #ffd400 0)", "ink_color"],
  [/(light[_ ]?gr[ae]y|gris[_ ]?clair|\blgy\b)/, "#c2c2c2", "ink_light_gray"], [/(grey|gray|gris|\bgy\b)/, "#8a8a8a", "ink_gray"], [/(red|rouge)/, "#d7263d", "ink_red"], [/(blue|bleu)/, "#2251cc", "ink_blue"],
];
const inkOf = (s) => {
  const txt = String(s || "").toLowerCase();
  const m = INKS.find(([re]) => re.test(txt));
  return m ? { color: m[1], label: t(m[2]) } : { color: "var(--med-muted)", label: null };
};
const PARTS = [
  [/drum|tambour/, "part_drum", "mdi:cylinder"], [/fuser|fixation/, "part_fuser", "mdi:fire"], [/belt|courroie/, "part_belt", "mdi:transit-connection-horizontal"],
  [/laser/, "part_laser", "mdi:laser-pointer"], [/pf_kit|kit/, "part_pf_kit", "mdi:tray-full"], [/waste|recup|clean|maintenance/, "part_maintenance", "mdi:delete-variant"],
];
/** Raisons IPP (printer-state-reasons) et états Brother les plus courants → clé du message (I18N). */
const REASONS = [
  [/media[-_ ]?(empty|needed)|paper[-_ ]?(out|empty)|no[-_ ]?paper|plus de papier/i, "r_no_paper", "bad"],
  [/media[-_ ]?jam|paper[-_ ]?jam|jam|bourrage/i, "r_jam", "bad"],
  [/(cover|door)[-_ ]?open|capot/i, "r_cover", "bad"],
  [/(toner|marker[-_ ]?supply|ink)[-_ ]?(empty)|replace[-_ ]?(toner|ink)|remplacer/i, "r_supply_empty", "bad"],
  [/(toner|marker[-_ ]?supply|ink)[-_ ]?low|low[-_ ]?(toner|ink)|bas/i, "r_supply_low", "warn"],
  [/offline|hors[-_ ]?ligne|connecting/i, "st_offline", "off"],
  [/sleep|veille|power[-_ ]?sav/i, "st_sleep", "ok"],
];
const OFFICE_STATE = {
  idle: ["st_idle", "mdi:printer-check", "ok"], printing: ["st_printing", "mdi:printer", "print"], sleep: ["st_sleep", "mdi:printer-pos-sleep-outline", "ok"],
  stopped: ["st_stopped", "mdi:printer-off", "warn"], error: ["st_error", "mdi:printer-alert", "bad"], offline: ["st_offline", "mdi:printer-off-outline", "off"],
};
const officeNorm = (s) => {
  const t = String(s ?? "").trim().toLowerCase();
  if (!t || t === "unavailable" || t === "unknown") return "offline";
  if (/^(idle|ready|prêt|prete|prête|en attente|waiting)/.test(t)) return "idle";
  if (/print|impression|copy|copie|scan|busy|warming|préchauffage|prechauffage|processing/.test(t)) return "printing";
  if (/sleep|veille|deep sleep|power save/.test(t)) return "sleep";
  if (/stopped|arrêt|arret|paused|pause/.test(t)) return "stopped";
  if (/error|erreur|jam|bourrage|no paper|cover|replace|attention/.test(t)) return "error";
  return "idle";
};

const OFFICE_DEFAULTS = {
  title: "", icon: "mdi:printer", icon_color: "",
  low_level: 15, // % : seuil d'alerte des consommables
  show_supplies: true, show_parts: true, show_counters: true, show_device: true,
  supplies_sort: "color", // color : noir, cyan, magenta, jaune ; level : de la plus vide à la plus pleine
  theme: "v2",
};

class PrintersOfficeCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("printers-office-card-editor");
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config) {
    this._config = { ...OFFICE_DEFAULTS, ...(config || {}) };
    this._map = null;
    this._sig = null;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (!this._clicks) {
      this.shadowRoot.addEventListener("click", (this._clicks = (ev) => {
        const tab = ev.target.closest?.("[data-tab]");
        if (tab) {
          this._tab = tab.dataset.tab;
          try { localStorage.setItem("printers-office-card:tab", JSON.stringify(this._tab)); } catch (e) { /* stockage indisponible */ }
          this._sig = null; this._render(); return;
        }
        const el = ev.target.closest?.("[data-entity]");
        if (el?.dataset.entity) {
          const e = new Event("hass-more-info", { bubbles: true, composed: true });
          e.detail = { entityId: el.dataset.entity };
          this.dispatchEvent(e);
        }
      }));
    }
    this._render();
  }

  set hass(hass) {
    setLang(hass);
    if (this._hass?.entities !== hass.entities || this._hass?.devices !== hass.devices) this._map = null;
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 6;
  }

  _st(id) {
    return id ? this._hass?.states?.[id] : undefined;
  }

  _num(id) {
    const s = this._st(id);
    if (!s || s.state === "unavailable" || s.state === "unknown" || s.state === "") return null;
    const v = Number(s.state);
    return Number.isFinite(v) ? v : null;
  }

  /** Imprimantes : une par appareil (une imprimante vue par IPP et par Brother reste deux appareils). */
  _resolve() {
    if (this._map) return this._map;
    const hass = this._hass, c = this._config, devs = hass.devices || {};
    const byDev = {};
    for (const [id, e] of Object.entries(hass.entities || {})) {
      if (e.hidden || !e.device_id) continue;
      const known = !!OFFICE_PLATFORMS[e.platform];
      const role = officeRole(id, e);
      if (!role || (!known && role !== "supply")) continue;
      const d = (byDev[e.device_id] ||= { id: e.device_id, platform: e.platform, roles: {}, supplies: [], parts: [] });
      if (known) d.known = true;
      if (role === "supply") d.supplies.push(id);
      else if (role === "part") d.parts.push(id);
      else d.roles[role] ||= id;
    }
    // un appareil inconnu n'est retenu que s'il a des niveaux d'encre en %
    let list = Object.values(byDev).filter((d) => d.known || d.supplies.some((id) => /%/.test(this._st(id)?.attributes?.unit_of_measurement || "")));
    for (const d of list) {
      const dev = devs[d.id] || {};
      d.name = dev.name_by_user || dev.name || OFFICE_PLATFORMS[d.platform] || t("printer");
      d.model = [dev.manufacturer, dev.model].filter(Boolean).filter((v, i, a) => a.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === i).join(" ");
    }
    const want = (Array.isArray(c.printers) ? c.printers : c.printers ? [c.printers] : []).map((x) => (typeof x === "object" ? x : { device: x }));
    if (want.length) {
      list = want.map((w) => {
        const d = list.find((x) => x.id === w.device || x.name.toLowerCase() === String(w.device || "").toLowerCase());
        return d ? { ...d, name: w.name || d.name } : null;
      }).filter(Boolean);
    } else list.sort((a, b) => a.name.localeCompare(b.name, LOCALE));
    this._map = list;
    return list;
  }

  /** État, message et sévérité d'une imprimante. */
  _status(p) {
    const s = this._st(p.roles.status);
    if (!s && !p.supplies.some((id) => this._num(id) !== null)) return { key: "offline", msg: null, cls: "off" };
    const a = s?.attributes || {};
    let key = s ? officeNorm(s.state) : "idle";
    // Raisons IPP (printer-state-reasons) : le suffixe donne la gravité. « -report » n'est qu'une information
    // (ex. bac photo vide alors que le bac principal a du papier) : ignorée. « -warning » : à surveiller.
    // « -error » ou sans suffixe : erreur seulement si l'imprimante est arrêtée, sinon à surveiller.
    const tokens = [a.state_reason, s && officeNorm(s.state) === "error" ? s.state : null]
      .flatMap((x) => (Array.isArray(x) ? x : String(x ?? "").split(/[\s,;]+/))).map((x) => String(x).trim()).filter((x) => x && x !== "none");
    let reason = null, sev = 0;
    for (const t of tokens) {
      const r = REASONS.find(([re]) => re.test(t));
      if (!r) continue;
      const level = /-report$/i.test(t) ? 0 : /-warning$/i.test(t) ? 1 : r[2] === "bad" ? 2 : r[2] === "warn" ? 1 : 0;
      if (level > sev || (!reason && level === 0 && r[2] === "ok")) { reason = [r[1], level === 2 ? "bad" : level === 1 ? "warn" : r[2]]; sev = level; }
    }
    // message libre de l'imprimante (state_message), sans gravité propre
    const freeMsg = a.state_message && a.state_message !== "none" ? String(a.state_message) : null;
    if (!reason && freeMsg) { const r = REASONS.find(([re]) => re.test(freeMsg)); if (r) reason = [r[1], r[2] === "bad" ? "warn" : r[2]]; }
    let msg = reason ? t(reason[0]) : freeMsg;
    let cls = OFFICE_STATE[key][2];
    if (reason) {
      const stopped = key === "stopped" || key === "error";
      if (reason[1] === "bad" && key !== "offline" && (stopped || tokens.some((t) => /-error$/i.test(t)) && key !== "idle")) { key = key === "printing" ? key : "error"; cls = "bad"; }
      else if ((reason[1] === "bad" || reason[1] === "warn") && key !== "offline") cls = cls === "bad" ? cls : "warn";
      else if (reason[1] === "ok" && key === "idle") key = "sleep";
    }
    if (key === "offline") cls = "off";
    return { key, msg, cls };
  }

  _supplies(p) {
    const low = Number(this._config.low_level) || 15;
    return p.supplies.map((id) => {
      const s = this._st(id), v = this._num(id);
      if (!s || v === null) return null;
      const name = (s.attributes?.friendly_name || id).replace(new RegExp(`^${p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`, "i"), "");
      // clé de traduction (anglaise, stable) d'abord : identifiant et nom suivent la langue du système (« schwarz_toner »)
      const key = `${this._hass.entities?.[id]?.translation_key || ""} ${id} ${name}`;
      const ink = inkOf(key);
      const lowAt = Number(s.attributes?.marker_low_level) || low;
      const kind = /toner/i.test(key) ? "toner" : "ink";
      return { id, v: Math.max(0, Math.min(100, v)), color: ink.color, label: ink.label || name.replace(/_/g, " "), kind, low: v <= lowAt, empty: v <= 2 };
    }).filter(Boolean).sort((a, b) => {
      const byColor = INKS.findIndex(([, c]) => c === a.color) - INKS.findIndex(([, c]) => c === b.color);
      // « level » : les cartouches à remplacer bientôt d'abord (à niveau égal, ordre des couleurs)
      return this._config.supplies_sort === "level" ? a.v - b.v || byColor : byColor;
    });
  }

  _render() {
    if (!this._config || !this._hass || !this.shadowRoot) return;
    const c = this._config, list = this._resolve();
    if (this._tab === undefined) { try { this._tab = JSON.parse(localStorage.getItem("printers-office-card:tab") || "null"); } catch (e) { this._tab = null; } }
    const infos = list.map((x) => ({ st: this._status(x), sup: this._supplies(x) }));
    // onglet choisi, sinon la première imprimante en alerte
    const alertOf = (i) => infos[i].st.cls === "bad" || infos[i].sup.some((s) => s.low);
    let idx = list.findIndex((x) => x.id === this._tab);
    if (idx < 0) idx = Math.max(0, list.findIndex((x, i) => alertOf(i)));
    const p = list[idx];
    const ids = list.flatMap((x) => [...Object.values(x.roles), ...x.supplies, ...x.parts]);
    const sig = `${LOCALE}|${c.theme}|${this._hass.themes?.darkMode}|${p?.id}|` + ids.map((id) => { const s = this._st(id); return `${s?.state}${s?.attributes?.state_reason || ""}`; }).join("|");
    if (sig === this._sig) return;
    this._sig = sig;

    const nAlert = list.filter((x, i) => alertOf(i)).length;
    const title = c.title || (list.length === 1 ? list[0].name : t("title_office"));
    // une seule imprimante : son modèle (l'état est juste en dessous)
    const sub = !list.length ? "" : list.length === 1 ? (list[0].model && list[0].model.toLowerCase() !== list[0].name.toLowerCase() ? list[0].model : "")
      : `${t("n_printers", { n: list.length })} · ${nAlert ? t("n_attention", { n: nAlert }) : t("all_good")}`;

    let body = "";
    if (!p) {
      body = `<div class="empty">${t("none_found")}<span>${t("none_hint_office")}</span></div>`;
    } else {
      const { st, sup } = infos[idx], r = p.roles;
      const tabs = list.length > 1 ? `<div class="pc-tabs" role="tablist">${list.map((x, i) => {
        const dot = alertOf(i) ? (infos[i].st.cls === "bad" ? "bad" : "warn") : infos[i].st.cls === "off" ? "" : infos[i].st.key === "printing" ? "print" : "ok";
        return `<button class="pc-tab ${i === idx ? "on" : ""}" role="tab" aria-selected="${i === idx}" data-tab="${esc(x.id)}"><i class="pc-dot ${dot}"></i>${esc(x.name)}</button>`;
      }).join("")}</div>` : "";

      const [labelKey, icon] = OFFICE_STATE[st.key], label = t(labelKey);
      const lowOnes = sup.filter((s) => s.low);
      const note = st.msg || (lowOnes.length ? t("colon", { a: lowOnes.map((s) => s.label).join(", "), b: t(lowOnes.some((s) => s.empty) ? "replace_lc" : "almost_empty") }) : p.model && p.model.toLowerCase() !== p.name.toLowerCase() ? p.model : null);
      const stateCls = st.cls === "ok" && lowOnes.length ? "warn" : st.cls;
      const state = `<div class="pc-sec"><div class="pc-state ${stateCls === "off" ? "" : stateCls}" data-entity="${esc(r.status || sup[0]?.id || "")}">
        <ha-icon icon="${icon}"></ha-icon><div><b>${label}</b>${note ? `<span>${esc(note)}</span>` : ""}</div></div></div>`;

      // --- encre ou toner : une jauge verticale par couleur
      const kind = t(sup.every((s) => s.kind === "toner") ? "kind_toner" : sup.every((s) => s.kind === "ink") ? "kind_ink" : "kind_both");
      const supHtml = c.show_supplies !== false && sup.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:water-outline"></ha-icon>${kind}</div>
        <div class="po-inks" style="--po-cols:${sup.length <= 6 ? sup.length : Math.ceil(sup.length / Math.ceil(sup.length / 6))}">${sup.map((s) => `<div class="po-ink ${s.low ? "low" : ""}" data-entity="${esc(s.id)}" title="${esc(t("colon", { a: s.label, b: `${fmt(s.v)} %` }))}">
          <div class="po-tank"><i style="height:${s.v}%;background:${s.color}"></i></div>
          <b>${fmt(s.v)} %</b><span>${esc(s.label)}</span>${s.low ? `<em>${t(s.empty ? "replace" : "low")}</em>` : ""}</div>`).join("")}</div></div>` : "";

      // --- pièces d'usure
      const parts = c.show_parts !== false ? p.parts.map((id) => {
        const v = this._num(id);
        if (v === null) return "";
        const name = `${this._hass.entities?.[id]?.translation_key || ""} ${id} ${this._st(id)?.attributes?.friendly_name || ""}`.toLowerCase();
        const part = PARTS.find(([re]) => re.test(name));
        const [plabel, picon] = part ? [t(part[1]), part[2]] : [(this._st(id)?.attributes?.friendly_name || id).replace(p.name, "").trim(), "mdi:cog-outline"];
        const ink = inkOf(name);
        // tambour par couleur (imprimantes laser couleur) : « Tambour cyan », « Cyan drum »
        const label2 = ink.label && /drum|tambour/.test(name) && /(black|cyan|magenta|yellow|noir|jaune)/.test(name) ? t("part_color", { part: plabel, part_lc: plabel.toLowerCase(), color: ink.label, color_lc: ink.label.toLowerCase() }) : plabel;
        const lowp = v <= (Number(c.low_level) || 15);
        return `<div class="po-part ${lowp ? "low" : ""}" data-entity="${esc(id)}"><ha-icon icon="${picon}"></ha-icon><span>${esc(label2)}</span>
          <div class="pc-bar ${lowp ? "warn" : "ok"}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div><b>${fmt(v)} %</b></div>`;
      }).filter(Boolean) : [];
      const partsHtml = parts.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:cogs"></ha-icon>${t("parts")}</div><div class="po-parts">${parts.join("")}</div></div>` : "";

      // --- compteurs et durée de fonctionnement
      const stat = (id, ic, lab, v) => (v === null || v === undefined ? "" : `<div class="pc-s" data-entity="${esc(id)}"><ha-icon icon="${ic}"></ha-icon><b>${esc(v)}</b><span>${lab}</span></div>`);
      let up = null;
      const ups = this._st(r.uptime)?.state;
      if (ups && Number.isNaN(Number(ups)) && !Number.isNaN(Date.parse(ups))) up = dur((Date.now() - Date.parse(ups)) / 1000);
      else if (this._num(r.uptime) !== null) up = dur(this._num(r.uptime));
      const counters = c.show_counters !== false ? [
        stat(r.pages, "mdi:file-document-multiple-outline", t("pages"), this._num(r.pages) === null ? null : fmt(this._num(r.pages))),
        stat(r.bw, "mdi:file-document-outline", t("bw"), this._num(r.bw) === null ? null : fmt(this._num(r.bw))),
        stat(r.color, "mdi:palette-outline", t("color"), this._num(r.color) === null ? null : fmt(this._num(r.color))),
        stat(r.duplex, "mdi:book-open-page-variant-outline", t("duplex"), this._num(r.duplex) === null ? null : fmt(this._num(r.duplex))),
        stat(r.uptime, "mdi:power", t("uptime"), up),
      ].filter(Boolean) : [];
      const countHtml = counters.length ? `<div class="pc-sec"><div class="pc-h"><ha-icon icon="mdi:counter"></ha-icon>${t("counters")}</div><div class="pc-ss">${counters.join("")}</div></div>` : "";

      const uri = this._st(r.status)?.attributes?.uri_supported;
      const devHtml = c.show_device !== false ? deviceBlock(this._hass, [p.id], Array.isArray(uri) ? uri : String(uri || "").split(/[,\s]+/)) : "";
      body = tabs + state + supHtml + partsHtml + countHtml + devHtml;
    }

    const alert = infos.some((x) => x.st.cls === "bad");
    updateCard(this.shadowRoot, `${STYLE}${OFFICE_STYLE}<ha-card class="${themeClass(c.theme, this._hass)} ${alert ? "pc-alert" : ""}">
      <header><div class="brand"><ha-icon class="pc-icon" icon="${esc(c.icon || "mdi:printer")}" style="color:${esc(c.icon_color || "var(--med-accent, var(--med-blue))")}"></ha-icon>
        <div><div class="title">${esc(title)}</div><div class="sub">${esc(sub)}</div></div></div></header>
      ${body}
    </ha-card>`);
  }
}

const OFFICE_STYLE = `<style>
.po-inks { display: grid; grid-template-columns: repeat(var(--po-cols, 4), minmax(0, 1fr)); gap: 8px; }
@container (max-width: 300px) { .po-inks { grid-template-columns: repeat(auto-fit, minmax(64px, 1fr)); } }
.po-ink { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 10px 4px 8px; border-radius: 12px; border: 1px solid var(--med-line);
  background: var(--med-surface); cursor: pointer; text-align: center; position: relative; }
.po-ink.low { border-color: var(--pc-warn); }
.po-tank { width: 26px; height: 64px; border-radius: 7px; background: var(--med-line); overflow: hidden; display: flex; align-items: flex-end;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--med-text) 12%, transparent); }
.po-tank i { display: block; width: 100%; border-radius: 0 0 6px 6px; }
.po-ink b { font-size: .95rem; margin-top: 4px; }
.po-ink span { font-size: .72rem; color: var(--med-muted); }
.po-ink em { font-style: normal; font-size: .66rem; font-weight: 700; color: var(--pc-warn); text-transform: uppercase; letter-spacing: .03em; }
.po-parts { display: grid; gap: 6px; }
.po-part { display: grid; grid-template-columns: 20px minmax(90px, 1fr) 2fr auto; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 12px;
  border: 1px solid var(--med-line); background: var(--med-surface); cursor: pointer; font-size: .8rem; }
.po-part ha-icon { --mdc-icon-size: 18px; color: var(--pc-icon, var(--med-muted)); }
.po-part.low { border-color: var(--pc-warn); } .po-part.low ha-icon { color: var(--pc-warn); }
.po-part .pc-bar { height: 7px; }
.po-part b { min-width: 42px; text-align: right; }
</style>`;

const OFFICE_SCHEMA = () => [
  { name: "title", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "icon_color", selector: { text: {} } },
  { name: "printers", selector: { device: { multiple: true, filter: [{ integration: "ipp" }, { integration: "brother" }] } } },
  { name: "low_level", selector: { number: { min: 1, max: 50, mode: "box", unit_of_measurement: "%" } } },
  { name: "show_supplies", selector: { boolean: {} } },
  { name: "supplies_sort", selector: { select: { mode: "dropdown", options: [
    { value: "color", label: t("opt_sort_color") },
    { value: "level", label: t("opt_sort_level") }] } } },
  { name: "show_parts", selector: { boolean: {} } },
  { name: "show_counters", selector: { boolean: {} } },
  { name: "show_device", selector: { boolean: {} } },
  SCHEMA().find((s) => s.name === "theme"),
];
class PrintersOfficeCardEditor extends PrintersCardEditor {
  _draw() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => edLabel(s.name, "office");
      this._form.addEventListener("value-changed", (ev) => {
        this._config = { ...ev.detail.value };
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = OFFICE_SCHEMA();
    this._form.data = { ...OFFICE_DEFAULTS, ...this._config };
  }
}

if (typeof customElements !== "undefined") {
  // sélecteur de cartes : enregistré avant que hass soit connu, donc dans la langue de l'interface si elle est déjà chargée
  setLang(document.querySelector("home-assistant")?.hass);
  if (!customElements.get("printers-card")) customElements.define("printers-card", PrintersCard);
  if (!customElements.get("printers-card-editor")) customElements.define("printers-card-editor", PrintersCardEditor);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "printers-card")) {
    window.customCards.push({
      type: "printers-card",
      name: t("card_3d_name"),
      description: t("card_3d_desc"),
      preview: true,
    });
  }
  if (!customElements.get("printers-office-card")) customElements.define("printers-office-card", PrintersOfficeCard);
  if (!customElements.get("printers-office-card-editor")) customElements.define("printers-office-card-editor", PrintersOfficeCardEditor);
  if (!window.customCards.some((c) => c.type === "printers-office-card")) {
    window.customCards.push({
      type: "printers-office-card",
      name: t("card_office_name"),
      description: t("card_office_desc"),
      preview: true,
    });
  }
  console.info(`%c PRINTERS-CARD %c ${CARD_VERSION} `, "background:#96d21f;color:#1a2434;font-weight:700", "background:#1d93e3;color:#fff");
}
})();

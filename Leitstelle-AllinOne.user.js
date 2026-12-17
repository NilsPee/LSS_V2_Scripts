
 // ==UserScript==
 // @name         LSS All in One
 // @namespace    NilsPe.lss.all.in.one
 // @version      1.0.3
 // @description  Wachen ausbauen, Fahrzeuge kaufen und Personal über mehrere Leitstellen hinweg verwalten.
 // @author       NilsPe
 // @match        https://*.leitstellenspiel.de/*
 // @match        https://leitstellenspiel.de/*
 // @grant        GM.getValue
 // @grant        GM.setValue
 // @grant        unsafeWindow
 // @require      https://raw.githubusercontent.com/NilsPee/LSS_V2_Scripts/main/NilsPe-Skriptbasis.user.js?v=1.0.13
 // @run-at       document-idle
 // ==/UserScript==

(async function () {
    'use strict';

    const VERSION = '1.0.3';
    const PAGE_URL = '/settings/index?lss_all_in_one=1';

    const PAGE_SIZE = 100;
    const PREVIEW_BATCH = 100;
    const DETAIL_LIMIT = 100;
    const LOG_LIMIT = 2500;

    const ACTION_DELAY = 100;
    const BUILDING_DELAY = 20;
    const CONFIRM_DELAYS = [0, 300, 500];

    const PLAN_MAX_AGE = 30 * 60 * 1000;

    const TAB_GROUPS = [
        {
            id: 'centers', title: 'Leitstellen',
            tabs: [
                ['centers', 'Auswahl'],
                ['quickSettings', 'Einstellungen'],
                ['sharing', 'Freigaben']
            ]
        },
        {
            id: 'buildings', title: 'Einstellungen',
            tabs: [
                ['buildings', 'Einstellungen']
            ]
        },
        {
            id: 'plan', title: 'Planung',
            tabs: [['run', 'Ablauf']]
        },
        { id: 'stats', title: 'Statistik', tabs: [['stats','Statistik']] }
    ];

    const CREW_MODES = [
        ['both', 'Zuweisen und entfernen'],
        ['add', 'Nur zuweisen'],
        ['remove', 'Nur entfernen']
    ];

    const STATES = [
        ['', 'Unverändert'],
        ['on', 'Aktiv'],
        ['off', 'Inaktiv']
    ];

    const FALLBACK_BUILDINGS = new Map([
        [0, 'Feuerwache'],
        [1, 'Feuerwehrschule'],
        [2, 'Rettungswache'],
        [3, 'Rettungsschule'],
        [4, 'Krankenhaus'],
        [5, 'Rettungshubschrauber-Station'],
        [6, 'Polizeiwache'],
        [7, 'Leitstelle'],
        [8, 'Polizeischule'],
        [9, 'THW-Ortsverband'],
        [10, 'THW Bundesschule'],
        [11, 'Bereitschaftspolizei'],
        [12, 'Schnelleinsatzgruppe'],
        [13, 'Polizeihubschrauberstation'],
        [15, 'Wasserrettung'],
        [18, 'Feuerwache (Kleinwache)'],
        [19, 'Polizeiwache (Kleinwache)'],
        [20, 'Rettungswache (Kleinwache)'],
        [21, 'Rettungshundestaffel'],
        [24, 'Reiterstaffel'],
        [25, 'Bergrettung'],
        [26, 'Seenotrettungswache'],
        [29, 'Autobahnpolizei']
    ]);

const KNOWN_VEHICLES = new Map([
    [0, [
      [0, 'LF 20'], [1, 'LF 10'], [2, 'DLK 23'], [3, 'ELW 1'],
      [4, 'RW'], [5, 'GW-A'], [6, 'LF 8/6'], [7, 'LF 20/16'],
      [8, 'LF 10/6'], [9, 'LF 16-TS'], [10, 'GW-Oel'],
      [11, 'GW-L2-Wasser'], [12, 'GW-Messtechnik'], [13, 'SW 1000'],
      [14, 'SW 2000'], [15, 'SW 2000-Tr'], [16, 'SW Kats'],
      [17, 'TLF 2000'], [18, 'TLF 3000'], [19, 'TLF 8/8'],
      [20, 'TLF 8/18'], [21, 'TLF 16/24-Tr'], [22, 'TLF 16/25'],
      [23, 'TLF 16/45'], [24, 'TLF 20/40'], [25, 'TLF 20/40-SL'],
      [26, 'TLF 16'], [27, 'GW-Gefahrgut'], [30, 'HLF 20'],
      [33, 'GW-Hoehenrettung'], [34, 'ELW 2'], [36, 'MTW'],
      [37, 'TSF-W'], [46, 'WLF'], [47, 'AB-Ruest'],
      [48, 'AB-Atemschutz'], [49, 'AB-Oel'], [53, 'Dekon-P'],
      [54, 'AB-Dekon-P'], [57, 'FwK'], [62, 'AB-Schlauch'],
      [63, 'GW-Taucher'], [64, 'GW-Wasserrettung'], [70, 'MZB'],
      [71, 'AB-MZB'], [73, 'GRTW'], [75, 'FLF'],
      [76, 'Rettungstreppe'], [77, 'AB-Gefahrgut'],
      [78, 'AB-Einsatzleitung'], [83, 'GW-Werkfeuerwehr'],
      [84, 'ULF mit Loescharm'], [85, 'TM 50'], [86, 'Turboloescher'],
      [87, 'TLF 4000'], [88, 'KLF'], [89, 'MLF'], [90, 'HLF 10'],
      [104, 'GW-L1'], [105, 'GW-L2'], [106, 'MTF-L'], [107, 'LF-L'],
      [108, 'AB-L'], [111, 'NEA50 (FW)'], [113, 'NEA200 (FW)'],
      [114, 'GW-Luefter'], [115, 'Anh Luefter'], [116, 'AB-Luefter'],
      [117, 'AB-Tank'], [118, 'Kleintankwagen'], [119, 'AB-Loesch'],
      [120, 'Tankwagen'], [121, 'GTLF'], [126, 'MTF Drohne'],
      [128, 'ELW 1 Drohne'], [129, 'ELW 2 Drohne'],
      [138, 'GW-Verpflegung'], [139, 'GW-Kueche'],
      [140, 'MTW-Verpflegung'], [141, 'FKH'], [142, 'AB-Kueche'],
      [143, 'Anh Schlauch'], [162, 'RW Schiene'], [163, 'HLF Schiene'],
      [164, 'AB Schiene'], [166, 'PTLF 4000'], [167, 'SLF'],
      [168, 'Anh Sonderloeschmittel'], [169, 'AB-Sonderloeschmittel'],
      [170, 'AB-Wasser/Schaum'], [179, 'AB-NEA50'], [180, 'AB-NEA200'],
      [185, 'GW-Tierrettung'], [186, 'Anh Tierrettung']
    ]],
    [18, []],
    [2, [
      [28, 'RTW'], [29, 'NEF'], [38, 'KTW'], [55, 'KdoW-LNA'],
      [56, 'KdoW-OrgL'], [73, 'GRTW'], [74, 'NAW'], [97, 'ITW']
    ]],
    [20, []],
    [6, [
      [32, 'FuStW'], [52, 'GefKw'], [94, 'DhuFueKw'],
      [95, 'Polizeimotorrad'], [98, 'Zivilstreifenwagen'],
      [103, 'FuStW (DGL)']
    ]],
    [19, []],
    [9, [
      [39, 'GKW'], [40, 'MTW-TZ'], [41, 'MzGW (FGr N)'],
      [42, 'LKW K 9'], [43, 'BrmG R'], [44, 'Anh DLE'], [45, 'MLW 5'],
      [65, 'LKW 7 Lkr 19 tm'], [66, 'Anh MzB'], [67, 'Anh SchlB'],
      [68, 'Anh MzAB'], [69, 'Tauchkraftwagen'], [92, 'Anh Hund'],
      [93, 'MTW-O'], [100, 'MLW 4'], [101, 'Anh SwPu'], [102, 'Anh 7'],
      [109, 'MzGW SB'], [110, 'NEA50 (THW)'], [112, 'NEA200 (THW)'],
      [122, 'LKW 7 Lbw (FGr E)'], [123, 'LKW 7 Lbw (FGr WP)'],
      [124, 'MTW-OV'], [125, 'MTW-TR UL (Drohne)'],
      [144, 'FueKW (THW)'], [145, 'FueKomKW'], [146, 'Anh FueLa'],
      [147, 'FmKW'], [148, 'MTW-FGr K'],
      [176, 'LKW 7 Lbw (FGr Log-V)'], [177, 'MTW-FGr Log-V'],
      [178, 'Anh 12 Lbw (FGr Log-V)'], [181, 'MzGW (FGr BrB)'],
      [182, 'Mobilkran'], [183, 'Anh Plattform (FGr BrB)']
    ]],
    [11, [
      [35, 'leBefKw'], [50, 'GruKw'], [51, 'FueKw'], [52, 'GefKw'],
      [72, 'WaWe 10'], [79, 'SEK - ZF'], [80, 'SEK - MTF'],
      [81, 'MEK - ZF'], [82, 'MEK - MTF'], [94, 'DhuFueKw'],
      [134, 'Pferdetransporter klein'], [135, 'Pferdetransporter gross'],
      [136, 'Anh Pferdetransport'], [137, 'Zugfahrzeug Pferdetransport'],
      [165, 'LauKW']
    ]],
    [12, [
      [28, 'RTW'], [58, 'KTW Typ B'], [59, 'ELW 1 (SEG)'],
      [60, 'GW-San'], [63, 'GW-Taucher'], [64, 'GW-Wasserrettung'],
      [70, 'MZB'], [91, 'Rettungshundefahrzeug'],
      [127, 'GW UAS (Drohnenfahrzeug)'], [130, 'GW-Bt'],
      [131, 'Bt-Kombi'], [132, 'FKH'], [133, 'Bt LKW'],
      [171, 'GW TeSi'], [172, 'LKW Technik (Notstrom)'],
      [173, 'MTW TeSi'], [174, 'Anh TeSi'], [175, 'NEA 50']
    ]],
    [13, [[61, 'Polizeihubschrauber'], [96, 'Außenlastbehälter'],
      [156, 'Polizeihubschrauber mit Winde']]],
    [15, [[63, 'GW-Taucher'], [64, 'GW-Wasserrettung'], [70, 'MZB']]],
    [5, [[31, 'RTH'], [157, 'RTH Winde']]],
    [17, [[79, 'SEK - ZF'], [80, 'SEK - MTF'], [81, 'MEK - ZF'], [82, 'MEK - MTF']]],
    [21, [[91, 'Rettungshundefahrzeug']]],
    [24, [[134, 'Pferdetransporter klein'], [135, 'Pferdetransporter groß'],
      [136, 'Anh Pferdetransport'], [137, 'Zugfahrzeug Pferdetransport']]],
    [25, [[149, 'GW-Bergrettung (NEF)'], [150, 'GW-Bergrettung'],
      [151, 'ELW Bergrettung'], [152, 'ATV'],
      [153, 'Hundestaffel (Bergrettung)'], [154, 'Schneefahrzeug'],
      [155, 'Anh Höhenrettung (Bergrettung)'],
      [158, 'GW-Höhenrettung (Bergrettung)']]],
    [26, [[159, 'Seenotrettungskreuzer'], [160, 'Seenotrettungsboot']]],
    [28, [[161, 'Hubschrauber (Seenotrettung)']]],
    [29, [[32, 'FuStW'], [184, 'FuStW (AP)']]]
  ]);

  KNOWN_VEHICLES.set(18, KNOWN_VEHICLES.get(0));
  KNOWN_VEHICLES.set(20, KNOWN_VEHICLES.get(2));
  KNOWN_VEHICLES.set(19, KNOWN_VEHICLES.get(6));

    const QUALIFICATIONS = new Map([
        [12, 'gw_messtechnik'],
        [27, 'gw_gefahrgut'],
        [29, 'notarzt'],
        [31, 'notarzt'],
        [33, 'gw_hoehenrettung'],
        [34, 'elw2'],
        [35, 'police_einsatzleiter'],
        [40, 'thw_zugtrupp'],
        [42, 'thw_raumen'],
        [45, 'thw_raumen'],
        [46, 'wechsellader'],
        [51, 'police_fukw'],
        [53, 'dekon_p'],
        [55, 'lna'],
        [56, 'orgl'],
        [57, 'fwk'],
        [59, 'seg_elw'],
        [60, 'seg_gw_san'],
        [61, 'polizeihubschrauber'],
        [63, 'gw_taucher'],
        [64, 'gw_wasserrettung'],
        [69, 'gw_taucher'],
        [72, 'police_wasserwerfer'],
        [74, 'notarzt'],
        [75, 'arff'],
        [76, 'rettungstreppe'],
        [79, 'police_sek'],
        [80, 'police_sek'],
        [81, 'police_mek'],
        [82, 'police_mek'],
        [83, 'werkfeuerwehr'],
        [84, 'werkfeuerwehr'],
        [85, 'werkfeuerwehr'],
        [86, 'werkfeuerwehr'],
        [91, 'seg_rescue_dogs'],
        [93, 'thw_rescue_dogs'],
        [94, 'k9'],
        [95, 'police_motorcycle'],
        [98, 'criminal_investigation'],
        [99, 'water_damage_pump'],
        [100, 'water_damage_pump'],
        [103, 'police_service_group_leader'],
        [109, 'heavy_rescue'],
        [122, 'thw_energy_supply'],
        [123, 'water_damage_pump'],
        [125, 'thw_drone'],
        [126, 'fire_drone'],
        [127, 'seg_drone'],
        [128, 'fire_drone'],
        [131, 'care_service'],
        [133, 'care_service_equipment'],
        [134, 'police_horse'],
        [135, 'police_horse'],
        [137, 'police_horse'],
        [140, 'fire_care_service'],
        [144, 'thw_command'],
        [145, 'thw_command'],
        [147, 'thw_command'],
        [148, 'thw_command'],
        [149, 'notarzt'],
        [151, 'mountain_command'],
        [153, 'seg_rescue_dogs'],
        [158, 'mountain_height_rescue'],
        [162, 'railway_fire'],
        [163, 'railway_fire'],
        [164, 'railway_fire'],
        [165, 'police_speaker_operator'],
        [171, 'disaster_response_technology'],
        [172, 'disaster_response_technology'],
        [173, 'disaster_response_technology'],
        [175, 'disaster_response_technology']
    ]);

    function numbered(label, ids) {
        return ids.map((value, index) => ({
            value,
            name: `${label} ${index + 1}`
        }));
    }

    const FIRE_EXTENSIONS = [
        { value: 0, name: 'Rettungsdienst' },
        ...numbered('Abrollbehälter', [
            1, 2, 3, 4, 5, 7, 10, 11, 12, 17
        ]),
        { value: 6, name: 'Wasserrettung' },
        { value: 8, name: 'Flughafen' },
        { value: 9, name: 'Großwache' },
        { value: 13, name: 'Werkfeuerwehr' },
        { value: 14, name: 'NEA50' },
        { value: 15, name: 'NEA200' },
        { value: 16, name: 'Lüfter' },
        { value: 18, name: 'Drohne' },
        { value: 19, name: 'Verpflegungsdienst' },
        ...numbered('Anhänger-Stellplatz', [
            20, 21, 22, 23, 24
        ]),
        { value: 25, name: 'Bahnrettung' }
    ];

    const POLICE_EXTENSIONS = [
        ...numbered('Zelle', [
            0, 1, 2, 3, 4, 5, 6, 7, 8, 9
        ]),
        { value: 10, name: 'Diensthundestaffel' },
        { value: 11, name: 'Kriminalpolizei' },
        { value: 12, name: 'Dienstgruppenleitung' },
        { value: 13, name: 'Motorradstaffel' },
        { value: 14, name: 'Großwache' },
        { value: 15, name: 'Großgewahrsam' }
    ];

    const BEPOL_EXTENSIONS = [
        '2. Zug der Hundertschaft',
        '3. Zug der Hundertschaft',
        'Gefangenenkraftwagen',
        'Wasserwerfer',
        'SEK: 1. Zug',
        'SEK: 2. Zug',
        'MEK: 1. Zug',
        'MEK: 2. Zug',
        'Diensthundestaffel',
        'Reiterstaffel',
        'LauKW'
    ].map((name, value) => ({ name, value }));

    const THW_EXTENSIONS = [
        'Fachgruppe Notversorgung',
        'Zugtrupp',
        'Fachgruppe Räumen',
        'Fachgruppe Wassergefahren',
        '2. Technischer Zug',
        '2. Zug: Notversorgung',
        '2. Zug: Zugtrupp',
        'Fachgruppe Ortung',
        'Fachgruppe Wasserschaden/Pumpen',
        'Fachgruppe schwere Bergung',
        'Fachgruppe Elektroversorgung',
        'Mannschaftstransportwagen',
        'Unbemannte Luftfahrtsysteme',
        'Führung und Kommunikation'
    ].map((name, value) => ({ name, value }));

    const HOSPITAL_EXTENSIONS = [
        'Allgemeine Innere',
        'Allgemeine Chirurgie',
        'Gynäkologie',
        'Urologie',
        'Unfallchirurgie',
        'Neurologie',
        'Neurochirurgie',
        'Kardiologie',
        'Kardiochirurgie',
        'Großkrankenhaus'
    ].map((name, value) => ({ name, value }));

    const SEG_EXTENSIONS = [
        'Führung',
        'Sanitätsdienst',
        'Wasserrettung',
        'Rettungshundestaffel',
        'Drohne',
        'Betreuung und Verpflegung',
        'Technik und Sicherheit'
    ].map((name, value) => ({ name, value }));

    const EXTENSIONS = new Map([
        [0, FIRE_EXTENSIONS],
        [18, FIRE_EXTENSIONS],
        [2, [{ value: 0, name: 'Großwache' }]],
        [20, [{ value: 0, name: 'Großwache' }]],
        [4, HOSPITAL_EXTENSIONS],
        [6, POLICE_EXTENSIONS],
        [19, POLICE_EXTENSIONS],
        [9, THW_EXTENSIONS],
        [11, BEPOL_EXTENSIONS],
        [12, SEG_EXTENSIONS]
    ]);

    const sleep = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

    const yieldUI = () =>
        new Promise(resolve => setTimeout(resolve, 0));

    const fmt = number =>
        Number(number).toLocaleString('de-DE');

    function el(tag, cls = '', text = '') {
        const node = document.createElement(tag);

        if (cls) node.className = cls;
        if (text) node.textContent = text;

        return node;
    }

    function button(text, color = 'default') {
        const node = el(
            'button',
            `btn btn-${color} aio-btn`,
            text
        );

        node.type = 'button';
        return node;
    }

    function input(type = 'text', placeholder = '') {
        const node = el('input', 'form-control');

        node.type = type;
        node.placeholder = placeholder;

        if (type === 'number') {
            node.min = '0';
            node.step = '1';
        }

        return node;
    }

    function select(options) {
        const node = el('select', 'form-control');

        for (const [value, label] of options) {
            const option = el('option', '', label);
            option.value = String(value);
            node.append(option);
        }

        return node;
    }

    function field(label, control) {
        const node = el('label', 'aio-field');

        node.append(
            el('span', '', label),
            control
        );

        return node;
    }

    function panel(title, subtitle = '') {
        const node = el('section', 'aio-panel');
        node.append(el('h2', '', title));

        if (subtitle) {
            node.append(
                el('p', 'aio-muted', subtitle)
            );
        }

        return node;
    }

    function row(...nodes) {
        const node = el('div', 'aio-row');
        node.append(...nodes);
        return node;
    }

    function numeric(control) {
        if (!control.checkValidity()) {
            throw new Error('Ungültige Zahl.');
        }

        return control.value === ''
            ? null
            : Number(control.value);
    }

    function stateFrom(control) {
        return control.value === ''
            ? null
            : control.value === 'on';
    }

    function stateTo(value) {
        return value == null
            ? ''
            : value ? 'on' : 'off';
    }

    function csrf() {
        return document.querySelector(
            'meta[name="csrf-token"]'
        )?.content ?? '';
    }

    function extName(type, id) {
        return (
            EXTENSIONS.get(Number(type)) ?? []
        ).find(item =>
            Number(item.value) === Number(id)
        )?.name ?? `Erweiterung ${id}`;
    }

    function extension(building, type) {
        return (Array.isArray(building?.extensions)
            ? building.extensions : []).find(
            item => item.type_id != null &&
                Number(item.type_id) === Number(type)
        );
    }

    function levelOf(building) {
        for (const key of [
            'level',
            'building_level',
            'current_level'
        ]) {
            const value = building?.[key];

            if (
                value != null &&
                value !== '' &&
                Number.isSafeInteger(Number(value))
            ) {
                return Number(value);
            }
        }

        return null;
    }

    function centerId(building) {
        return Number(
            building.leitstelle_building_id ??
            building.dispatch_center_id ??
            building.dispatch_center_building_id ??
            0
        );
    }

    function knownNumber(object, keys) {
        for (const key of keys) {
            const value = object?.[key];

            if (
                value != null &&
                value !== '' &&
                Number.isSafeInteger(Number(value))
            ) {
                return Number(value);
            }
        }

        return null;
    }



    function vehicleMax(vehicle) {
        const override = knownNumber(vehicle, [
            'max_personnel_override'
        ]);

        if (override != null) {
            return override;
        }

        return knownNumber(vehicle, [
            'custom_personal_max',
            'personal_max',
            'personnel_max',
            'max_personal'
        ]);
    }

    function vehicleCrew(vehicle) {
        return knownNumber(vehicle, [
            'personal_count',
            'personnel_count',
            'assigned_personnel_count'
        ]);
    }

    function vehicleType(vehicle) {
        return Number(vehicle.vehicle_type);
    }

    function purchaseKey(id, type) {
        return `${id}:${type}`;
    }

    async function fetchPage(url) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error(
                `${url}: HTTP ${response.status}`
            );
        }

        const doc = new DOMParser().parseFromString(
            await response.text(),
            'text/html'
        );

        if (doc.querySelector('input[type="password"]')) {
            throw new Error('Anmeldung erforderlich.');
        }

        return doc;
    }

    async function postCredit(url, method = 'get') {
        const token = csrf();

        if (!token) {
            throw new Error('CSRF-Token fehlt.');
        }

        const response = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type':
                    'application/x-www-form-urlencoded; charset=UTF-8',
                'X-CSRF-Token': token,
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: new URLSearchParams({
                _method: method,
                authenticity_token: token
            }),
            redirect: 'manual'
        });

        if (response.status >= 400) {
            throw new Error(
                `HTTP ${response.status}`
            );
        }
    }

    async function liveBuilding(id) {
        const response = await fetch(
            `/api/buildings/${id}`,
            {
                credentials: 'same-origin',
                cache: 'no-store',
                headers: {
                    Accept: 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error(
                `Gebäude ${id}: HTTP ${response.status}`
            );
        }

        const payload = await response.json();
        const result = payload?.result ?? payload;

        const building = Array.isArray(result)
            ? result.find(
                item => Number(item.id) === Number(id)
            )
            : result;

        if (Number(building?.id) !== Number(id)) {
            throw new Error(
                `Gebäude ${id} nicht bestätigt.`
            );
        }

        return building;
    }

    async function confirmChange(read, test, label) {
        for (const delay of CONFIRM_DELAYS) {
            if (delay) await sleep(delay);

            const value = await read();

            if (test(value)) {
                return value;
            }
        }

        throw new Error(
            `${label}: Änderung nicht bestätigt.`
        );
    }

    async function liveLevel(id) {
        const doc = await fetchPage(
            `/buildings/${id}`
        );

        for (const dt of doc.querySelectorAll('dt')) {
            const title = dt.textContent
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

            if (
                !/^(ausbaustufe|gebäudestufe|gebaeudestufe|stufe):?$/
                    .test(title)
            ) {
                continue;
            }

            let dd = dt.nextElementSibling;

            while (dd && dd.tagName !== 'DD') {
                if (dd.tagName === 'DT') {
                    dd = null;
                    break;
                }

                dd = dd.nextElementSibling;
            }

            const match = dd?.textContent
                .trim()
                .match(/^(?:Stufe\s*:?\s*)?(\d+)\b/i);

            if (match) {
                return Number(match[1]);
            }
        }

        for (const dd of doc.querySelectorAll('dd')) {
            const match = dd.textContent
                .replace(/\s+/g, ' ')
                .trim()
                .match(/^Stufe:\s*(\d+)/i);

            if (match) {
                return Number(match[1]);
            }
        }

        throw new Error(
            `Ausbaustufe von Gebäude ${id} nicht lesbar.`
        );
    }

    async function extensionOffers(id) {
        const doc = await fetchPage(
            `/buildings/${id}`
        );

        const offers = new Map();

        for (const link of doc.querySelectorAll(
            'a[href*="/extension/credits/"]'
        )) {
            const match = link.href.match(
                /\/extension\/credits\/(\d+)/
            );

            if (match) {
                offers.set(Number(match[1]), link.href);
            }
        }

        return offers;
    }

    async function extensionToggleUrl(id, type) {
        const doc = await fetchPage(
            `/buildings/${id}`
        );

        for (const link of doc.querySelectorAll(
            'a[href*="/extension_ready/"]'
        )) {
            const match = link.href.match(
                /\/extension_ready\/(\d+)/
            );

            if (
                Number(match?.[1]) === Number(type)
            ) {
                return link.href;
            }
        }

        throw new Error(
            `Umschaltlink für Erweiterung ${type} fehlt.`
        );
    }

    async function toggleBuilding(id, beforeToggle) {
        const doc = await fetchPage(
            `/buildings/${id}`
        );

        const link = doc.querySelector(
            `a[href*="/buildings/${id}/active"],` +
            'a[href$="/active"][data-method],' +
            'a.btn[href$="/active"]'
        );

        if (!link?.href) {
            throw new Error(
                `Gebäudestatus ${id}: Link fehlt.`
            );
        }

        beforeToggle();
        const response = await fetch(link.href, {
            credentials: 'same-origin',
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        if (!response.ok) {
            throw new Error(
                `Gebäudestatus HTTP ${response.status}`
            );
        }
    }

    // ====================================================
    // FAHRZEUG-MASSENKAUF
    // ====================================================

    async function availablePurchase(buildingId, type) {
        const doc = await fetchPage(
            `/buildings/${buildingId}/vehicles/new`
        );

        const expected =
            `/vehicle/${buildingId}/${type}/credits`;

        const link = [
            ...doc.querySelectorAll(
                'section.purchase a[href]'
            )
        ].find(item =>
            new URL(item.href).pathname.endsWith(expected)
        );

        if (
            !link ||
            link.getAttribute('aria-disabled') === 'true' ||
            link.classList.contains('disabled')
        ) {
            return 0;
        }

        const section = link.closest('section.purchase');

        const quantityInput = section?.querySelector(
            'input.quantity-input'
        );

        if (!quantityInput) {
            return 1;
        }

        const maximum = Number(
            section.dataset.max ??
            quantityInput.max
        );

        return (
            Number.isInteger(maximum) &&
            maximum > 0
        )
            ? maximum
            : 0;
    }

    async function buyVehicle(buildingId, type, quantity) {
        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1
        ) {
            throw new Error('Ungültige Kaufmenge.');
        }

        const url =
            `/buildings/${buildingId}/vehicle/` +
            `${buildingId}/${type}/credits` +
            `?building=${buildingId}` +
            (
                quantity > 1
                    ? `&quantity=${quantity}`
                    : ''
            );

        await postCredit(url, 'get');
    }

    // ====================================================
    // MAXIMALPERSONAL
    // ====================================================

    async function readMax(id) {
        const doc = await fetchPage(
            `/vehicles/${id}/edit`
        );

        const value = doc.querySelector(
            '[name="vehicle[personal_max]"]'
        )?.value;

        if (
            value == null ||
            value === '' ||
            !Number.isSafeInteger(Number(value))
        ) {
            throw new Error(
                `Maximalpersonal Fahrzeug ${id} nicht lesbar.`
            );
        }

        return Number(value);
    }

    async function writeMax(id, value) {
        const token = csrf();

        if (!token) {
            throw new Error('CSRF-Token fehlt.');
        }

        const response = await fetch(
            `/vehicles/${id}`,
            {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type':
                        'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-CSRF-Token': token,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: new URLSearchParams({
                    _method: 'put',
                    authenticity_token: token,
                    'vehicle[personal_max]': String(value)
                }),
                redirect: 'manual'
            }
        );

        if (response.status >= 400) {
            throw new Error(
                `Maximalpersonal HTTP ${response.status}`
            );
        }
    }

    // ====================================================
    // PERSONALZUWEISUNG
    // ====================================================

    async function assignmentDoc(id) {
        return fetchPage(
            `/vehicles/${id}/zuweisung`
        );
    }

    function assignedRows(doc) {
        return [...doc.querySelectorAll('tr')].filter(
            row => row.querySelector('a.btn-assigned')
        );
    }

    function qualifies(row, qualification) {
        if (!qualification) {
            const schooling =
                row.children?.[1]?.textContent
                    .trim()
                    .toLowerCase() ?? '';

            return schooling === '' || schooling === '-';
        }

        return (
            row.dataset.filterableBy ?? ''
        ).includes(qualification);
    }

    async function changeCrew(
        vehicle,
        target,
        mode,
        act,
        check
    ) {
        let doc = await assignmentDoc(vehicle.id);

        while (true) {
            check();

            const assigned = assignedRows(doc);
            const current = assigned.length;

            if (current === target) {
                return;
            }

            const adding = current < target;

            if (
                (adding && mode === 'remove') ||
                (!adding && mode === 'add')
            ) {
                return;
            }

            const qualification =
                QUALIFICATIONS.get(Number(vehicle.vehicle_type));

            const available = [
                ...doc.querySelectorAll('tr')
            ].filter(row => {
                const action = row.querySelector(
                    'a.btn-success'
                );

                const course =
                    row.children?.[2]?.textContent
                        .trim() ?? '';

                return (
                    action &&
                    qualifies(row, qualification) &&
                    !course.startsWith('Im Unterricht')
                );
            });

            const suitableAssigned = assigned.filter(
                row => qualifies(row, qualification)
            );

            const candidate = adding
                ? available[0]
                : assigned.findLast(
                    row => !suitableAssigned.includes(row)
                ) ?? assigned.at(-1);

            const link = candidate?.querySelector(
                adding
                    ? 'a.btn-success'
                    : 'a.btn-assigned'
            );

            if (!link?.href) {
                throw new Error(
                    `Fahrzeug ${vehicle.id}: ` +
                    'Kein geeignetes Personal verfügbar.'
                );
            }

            const url = new URL(link.href);

            if (
                url.origin !== location.origin ||
                !url.pathname.startsWith(
                    `/vehicles/${vehicle.id}/`
                )
            ) {
                throw new Error(
                    'Unerwarteter Personal-Link.'
                );
            }

            const expected =
                current + (adding ? 1 : -1);

            await act(
                `Fahrzeug ${vehicle.id}: ` +
                (
                    adding
                        ? 'Personal zuweisen'
                        : 'Personal entfernen'
                ),
                async () => {
                    const response = await fetch(
                        url.href,
                        {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'X-CSRF-Token': csrf(),
                                'X-Requested-With':
                                    'XMLHttpRequest'
                            }
                        }
                    );

                    if (!response.ok) {
                        throw new Error(
                            `Personal HTTP ${response.status}`
                        );
                    }
                }
            );

            doc = await confirmChange(
                () => assignmentDoc(vehicle.id),
                value =>
                    assignedRows(value).length === expected,
                'Personaländerung'
            );
        }
    }

    // ====================================================
    // HAUPTOBERFLÄCHE
    // ====================================================

    async function mount(root) {
        const account = await getCurrentAccountId();

        const templatesKey =
            `nilspe.mastermind.templates.${account}`;

        const centralKey = `nilspe.allinone.central.${account}`;
        let settingsWrite = Promise.resolve();
        let settingsReady = false;
        const lastTypeKey = `nilspe.allinone.lastType.${account}`;
        const lastType = String(await GM.getValue(lastTypeKey, ''));
        let centralSettings = await GM.getValue(centralKey, {});
        if (!centralSettings || typeof centralSettings !== 'object' || Array.isArray(centralSettings)) centralSettings = {};
        const centersKey =
            `nilspe.allinone.centers.${account}`;

        const toolsTargetKey =
            `nilspe.allinone.targetCenter.${account}`;

        const toolsPreferencesKey =
            `nilspe.allinone.tools.${account}`;

        const storedToolTarget =
            String(await GM.getValue(toolsTargetKey, ''));

        let templates =
            await GM.getValue(templatesKey, {});

        if (
            !templates ||
            typeof templates !== 'object' ||
            Array.isArray(templates)
        ) {
            templates = {};
        }

        const storedCenters =
            await GM.getValue(centersKey, []);

        const selectedCenters = new Set(
            Array.isArray(storedCenters)
                ? storedCenters.map(Number)
                : []
        );

        const selectedBuildings = new Set();
        const db = await openDb();

        let buildings = [];
        let vehicles = [];

        let buildingById = new Map();
        let buildingsByType = new Map();
        let vehiclesByBuilding = new Map();

        let centers = [];
        let vehicleTypes = [];

        // Nur innerhalb derselben Gesamtvorschau gemeinsam nutzen.
        let previewReads = null;
        let runRefresh = null;
        let vehicleReadFrom = null;
        let prepared = null;
        const coreModuleControls = new Map();
        let preparedScope = null;
        let totalPlan = null;
        let scheduleRunning = false;
        let overallStopRequested = false;
        let orchestrating = false;
        let lastCoreResult = null;
        let suppressCoreConfirm = false;
        let suppressCompletion = false;

        let busy = false;
        let running = false;
        let cancelled = false;

        let stationPageIndex = 0;

        const logs = [];
        let pendingLogs = [];
        let logScheduled = false;

        const logView = el('pre', 'aio-log');

        function flushLog() {
            logScheduled = false;

            if (!pendingLogs.length) {
                return;
            }

            logs.push(...pendingLogs);
            pendingLogs = [];

            if (logs.length > LOG_LIMIT) {
                logs.splice(
                    0,
                    logs.length - LOG_LIMIT
                );
            }

            logView.textContent = logs.join('\n');
            logView.scrollTop = logView.scrollHeight;
        }

        function log(message) {
            const time = new Date()
                .toLocaleTimeString('de-DE');

            pendingLogs.push(
                `[${time}] ${message}`
            );

            if (!logScheduled) {
                logScheduled = true;
                requestAnimationFrame(flushLog);
            }
        }

        const lastModuleResults = new Map();
        let completionCleanup = null;
        function completionModuleOk(item) {
            return (item.status === 'done' || item.status === 'skipped') &&
                !item.errors && item.done === item.total;
        }

        function completionModuleStatus(item) {
            if (item.status === 'pending') return 'Nicht gestartet';
            if (item.status === 'stopped') return 'Angehalten' +
                (item.errors ? ` · ${fmt(item.errors)} Fehler` : '');
            if (item.status === 'skipped') return 'Keine Änderungen erforderlich';
            if (item.errors || item.status === 'failed') {
                return item.errors ? `${fmt(item.errors)} Fehler` : 'Fehlgeschlagen';
            }
            return item.done === item.total ? 'Abgeschlossen' : 'Nicht vollständig';
        }

        function showCompletion(title, done, errors, stopped = false, modules = []) {
            if (suppressCompletion) return;
            completionCleanup?.();
            const unsuccessful = errors > 0 || stopped ||
                modules.some(item => !completionModuleOk(item));
            const overlay = el('div');
            overlay.id = 'aio-completion-notice';
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');
            overlay.setAttribute('aria-label', `${title} abgeschlossen`);
            Object.assign(overlay.style, {
                position: 'fixed', inset: '0', zIndex: '2147483647',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0, 0, 0, 0.72)', padding: '20px'
            });
            const card = el('div');
            Object.assign(card.style, {
                boxSizing: 'border-box', width: 'min(520px, 100%)',
                padding: '28px 32px', borderRadius: '10px',
                border: `2px solid ${unsuccessful ? '#ff8b8b' : '#83e7a0'}`,
                background: unsuccessful ? '#7d252b' : '#205d39',
                maxHeight: 'calc(100vh - 40px)', overflowY: 'auto',
                color: '#fff', textAlign: 'center',
                boxShadow: '0 16px 48px rgba(0, 0, 0, 0.55)'
            });
            const heading = el('h2', '',
                `${title} ${stopped ? 'angehalten' : unsuccessful
                    ? 'mit Fehlern beendet' : 'abgeschlossen'}`);
            Object.assign(heading.style, {
                margin: '0 0 18px', fontSize: '24px', lineHeight: '1.3',
                color: '#fff'
            });
            const result = el('p', '',
                `${fmt(done)} erfolgreich · ${fmt(errors)} Fehler`);
            Object.assign(result.style, {
                margin: '0 0 24px', fontSize: '18px', color: '#fff'
            });
            const close = button('Schließen', 'default');
            Object.assign(close.style, {
                minWidth: '130px', padding: '8px 18px', fontSize: '15px'
            });
            const onKeyDown = event => {
                if (event.key === 'Escape') dismiss();
            };
            const dismiss = () => {
                document.removeEventListener('keydown', onKeyDown);
                overlay.remove();
                completionCleanup = null;
            };
            completionCleanup = dismiss;
            close.onclick = dismiss;
            overlay.onclick = event => {
                if (event.target === overlay) dismiss();
            };
            card.append(heading, result);
            if (modules.length) {
                const list = el('div');
                list.setAttribute('aria-label', 'Ergebnisse pro Modul');
                Object.assign(list.style, {
                    textAlign: 'left', margin: '0 0 24px',
                    borderTop: '1px solid rgba(255,255,255,.35)'
                });
                for (const item of modules) {
                    const row = el('div');
                    Object.assign(row.style, {
                        padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,.25)'
                    });
                    const line = el('div');
                    Object.assign(line.style, {
                        display: 'flex', justifyContent: 'space-between',
                        alignItems: 'baseline', gap: '12px', fontWeight: 'bold'
                    });
                    const name = el('span', '', item.title);
                    const count = el('span', '', `${fmt(item.done)} / ${fmt(item.total)}`);
                    count.style.whiteSpace = 'nowrap';
                    line.append(name, count);
                    const ok = completionModuleOk(item);
                    const detail = el('div', '', `${ok ? '✓' : '✗'} ${completionModuleStatus(item)}` +
                        (item.note ? ' · ' + item.note : ''));
                    Object.assign(detail.style, {
                        marginTop: '3px', fontSize: '13px',
                        color: ok ? '#b9f5c9' : '#ffd3d3'
                    });
                    row.append(line, detail);
                    list.append(row);
                }
                card.append(list);
            }
            card.append(close);
            overlay.append(card);
            document.body.append(overlay);
            document.addEventListener('keydown', onKeyDown);
            close.focus();
        }

        function finishModule(title, done, errors, stopped = false) {
            lastModuleResults.set(title, { done, errors, stopped });
            log(`\n--- ${title}: Ergebnis ---`);
            log(`Erfolgreich: ${fmt(done)}`);
            log(`Fehler: ${fmt(errors)}`);
            if (stopped) log('Ablauf angehalten.');
            showCompletion(title, done, errors, stopped);
        }

        function moduleError(module, step, error, display) {
            const detail = error?.message ?? String(error);
            if (scheduleRunning && !(module === 'Leitstellen-Einstellungen' && step.startsWith('Speichern · ')))
                planIssue(module === 'Abschlussabgleich' ? '' : currentModule, null, module + ' · ' + step, detail);
            const message = `${module} · ${step}: ${detail}`;
            log(`FEHLER ${message}`);
            if (display) display.textContent = `Fehler ${message}`;
            return message;
        }

        function clearLog() {
            logs.length = 0;
            pendingLogs = [];
            logView.textContent = '';
        }

        function buildingLabel(id) {
            const building =
                buildingById.get(Number(id));

            return (
                `${building?.caption ?? 'Gebäude'} (${id})`
            );
        }

        // =================================================
        // LAYOUT
        // =================================================

        const header = el('header', 'aio-header');
        const brand = el('div');

        brand.append(
            el('h1', '', 'LSS All in One'),
            el(
                'p',
                'aio-muted',
                'Wachen, Fahrzeuge und Personal verwalten'
            )
        );

        header.append(
            brand,
            el('span', 'aio-version', `v${VERSION}`)
        );

        const nav = el('div', 'aio-tabs');
        const primaryNav = el('div', 'aio-tab-primary');
        const secondaryNav = el('div', 'aio-tab-secondary');
        nav.append(primaryNav, secondaryNav);
        const content = el('div', 'aio-content');
        const apiDashboard = el('div', 'aio-api-dashboard');
        const footer = el('div', 'aio-footer');

        const status = el(
            'span',
            'aio-status',
            'Initialisierung …'
        );

        const refreshAll = button(
            'Gebäude + Fahrzeuge aktualisieren',
            'primary'
        );

        const refreshBuildings = button(
            'Gebäude-API aktualisieren'
        );

        const refreshVehicles = button(
            'Fahrzeug-API aktualisieren'
        );
        const rebuildBuildingCache = button('Gebäude komplett neu laden');
        rebuildBuildingCache.title = 'Lädt alle Gebäudedaten neu. Nutze das, wenn nach der Aktualisierung noch Wachen oder Erweiterungen fehlen.';

        const previewButton = button(
            'Vorschau erstellen',
            'primary'
        );

        const startButton = button(
            'Ablauf starten',
            'success'
        );

        const stopButton = button(
            'Ablauf stoppen',
            'danger'
        );

        startButton.disabled = true;
        stopButton.disabled = true;

        const apiActions = el(
            'div',
            'aio-api-actions'
        );

        apiActions.append(
            refreshAll,
            refreshBuildings,
            refreshVehicles, rebuildBuildingCache
        );

        footer.append(
            apiActions,
            previewButton,
            startButton,
            stopButton,
            status
        );

        // =================================================
        // FORTSCHRITT JE TATSÄCHLICHER AKTION
        // =================================================

        const phaseProgress = el(
            'div',
            'aio-phase-progress'
        );

        const PHASES = [
            {
                id: 'level',
                title: 'Ausbaustufen',
                unit: 'Wachen'
            },
            {
                id: 'extensions',
                title: 'Erweiterungen',
                unit: 'Wachen'
            },
            {
                id: 'state',
                title: 'Gebäude aktivieren/deaktivieren',
                unit: 'Wachen'
            },
            {
                id: 'vehicle',
                title: 'Fahrzeuge kaufen',
                unit: 'Wachen'
            },
            {
                id: 'max',
                title: 'Maximalpersonal',
                unit: 'Fahrzeuge'
            },
            {
                id: 'crew',
                title: 'Fahrzeugpersonal zuweisen',
                unit: 'Fahrzeuge'
            },
            {
                id: 'recruit',
                title: 'Personal verschieben',
                unit: 'Wachen'
            }
        ];

        function createPhaseCard(config) {
            const card = el(
                'section',
                'aio-phase-card'
            );

            card.dataset.phase = config.id;

            const heading = el(
                'div',
                'aio-phase-heading'
            );

            const title = el(
                'strong',
                '',
                config.title
            );

            const state = el(
                'span',
                'aio-phase-state',
                'Ausstehend'
            );

            heading.append(title, state);

            const track = el(
                'div',
                'aio-phase-track'
            );

            const fill = el(
                'div',
                'aio-phase-fill'
            );

            track.append(fill);

            const details = el(
                'div',
                'aio-phase-detail-row'
            );

            const current = el(
                'span',
                'aio-phase-current',
                'Noch nicht gestartet'
            );

            const count = el(
                'span',
                'aio-phase-count',
                `0 / 0 ${config.unit}`
            );

            const eta = el('span', 'aio-phase-eta');

            details.append(current, eta, count);

            card.append(
                heading,
                track,
                details
            );

            return {
                card,
                title,
                state,
                fill,
                current,
                eta,
                count,
                unit: config.unit,
                done: 0,
                total: 0,
                errors: 0,
                startedAt: 0,
                status: 'pending'
            };
        }

        const progressCards = {};

        for (const config of PHASES) {
            const card = createPhaseCard(config);
            progressCards[config.id] = card;
            phaseProgress.append(card.card);
        }

        function showPhaseCards(ids) {
            const active = new Set(ids);
            let number = 0;
            if (scheduleRunning) { phaseProgress.hidden = true; return; }
            phaseProgress.hidden = active.size === 0;

            for (const config of PHASES) {
                const item = progressCards[config.id];
                item.card.hidden = !active.has(config.id);

                if (!item.card.hidden) {
                    item.title.textContent =
                        `Phase ${++number} – ${config.title}`;
                }
            }
        }

        function paintPhase(id) {
            const item = progressCards[id];

            const percent = item.total > 0
                ? Math.min(
                    100,
                    item.done / item.total * 100
                )
                : (
                    item.status === 'done' ||
                    item.status === 'skipped'
                )
                    ? 100
                    : 0;

            item.fill.style.width = `${percent}%`;

            item.count.textContent =
                `${fmt(item.done)} / ${fmt(item.total)} ` +
                item.unit;

            item.state.className =
                'aio-phase-state ' +
                item.status;

            const labels = {
                pending: 'Ausstehend',
                running: 'In Bearbeitung',
                done: 'Abgeschlossen',
                warning: 'Mit Fehlern',
                stopped: 'Angehalten',
                skipped: 'Keine Änderungen erforderlich'
            };

            item.state.textContent =
                labels[item.status] ??
                item.status;

            if (item.status === 'running') {
                if (item.done > 0 && item.done < item.total) {
                    const elapsed = performance.now() - item.startedAt;
                    const remaining = elapsed / item.done *
                        (item.total - item.done);
                    const seconds = Math.ceil(remaining / 1000);
                    const hours = Math.floor(seconds / 3600);
                    const minutes = Math.floor(seconds % 3600 / 60);
                    const rest = seconds % 60;

                    item.eta.textContent = hours
                        ? `Rest ca. ${hours} h ${minutes} min`
                        : minutes
                            ? `Rest ca. ${minutes} min ${rest} s`
                            : `Rest ca. ${rest} s`;
                } else {
                    item.eta.textContent = item.done
                        ? '' : 'Restzeit wird ermittelt';
                }
            } else {
                item.eta.textContent = '';
            }
            if (scheduleRunning && item.status !== 'pending') {
                paintBoard({ id, status: item.status, total: item.total, done: Math.max(0, item.done - item.errors),
                    errors: item.errors, note: id === 'recruit' && item.transfers ?
                        item.transfers.confirmed + '/' + item.transfers.expected + ' Übernahmen bestätigt' : '' });
            }
        }

        function resetPhases() {
            for (const config of PHASES) {
                const item = progressCards[config.id];

                item.transfers = null;
                item.unconfirmed = 0;
                item.done = 0;
                item.total = 0;
                item.errors = 0;
                item.startedAt = 0;
                item.status = 'pending';

                item.current.textContent =
                    'Noch nicht gestartet';

                paintPhase(config.id);
            }
        }

        function previewPhase(id, total, detail) {
            const item = progressCards[id];

            item.done = 0;
            item.total = total;
            item.errors = 0;
            item.startedAt = 0;

            item.status =
                total === 0
                    ? 'skipped'
                    : 'pending';

            item.current.textContent =
                total === 0
                    ? 'Keine Änderungen erforderlich'
                    : detail;

            paintPhase(id);
        }

        function beginPhase(id, total) {
            planStep(id, null, 'Start');
            const item = progressCards[id];

            item.done = 0;
            item.total = total;
            item.errors = 0;
            item.startedAt = performance.now();

            item.status =
                total > 0
                    ? 'running'
                    : 'skipped';

            item.current.textContent =
                total > 0
                    ? 'Bearbeitung gestartet'
                    : 'Keine Änderungen erforderlich';

            paintPhase(id);
        }

        function updatePhase(
            id,
            done,
            detail,
            error = false
        ) {
            const item = progressCards[id];

            item.done = Math.min(
                item.total,
                Math.max(0, done)
            );

            if (error) {
                item.errors++;
            }

            if (detail) {
                item.current.textContent = detail;
            }

            paintPhase(id);
        }

        function finishPhase(id, stopped = false) {
            const item = progressCards[id];

            if (stopped) {
                item.status = 'stopped';
            } else if (!item.total) {
                item.status = 'skipped';
            } else if (item.errors) {
                item.status = 'warning';
            } else {
                item.status = 'done';
            }

            // Auch bei unerwartetem vorzeitigem Ende nur gemeldete Aufgaben zählen.
            if (!stopped && item.done < item.total) item.status = 'warning';

            if (item.status === 'done') {
                item.current.textContent =
                    'Alle Aufgaben abgeschlossen';
            }

            if (item.status === 'skipped') {
                item.current.textContent =
                    'Keine Änderungen erforderlich';
            }

            if (item.errors) {
                item.current.textContent =
                    `${item.errors} Fehler · Details im Protokoll`;
            }

            paintPhase(id);
        }

        resetPhases();
        showPhaseCards([]);

        const previewProgress = el(
            'div',
            'aio-preview-progress'
        );

        const previewFill = el(
            'div',
            'aio-preview-fill'
        );

        previewProgress.append(previewFill);
        previewProgress.hidden = true;

        function setPreviewProgress(done, total) {
            previewProgress.hidden = !total;

            previewFill.style.width =
                total
                    ? `${Math.min(100, done / total * 100)}%`
                    : '0%';
        }

        // =================================================
        // API-ANZEIGEN
        // =================================================

        function makeApiCard(title) {
            const card = el(
                'section',
                'aio-api-card'
            );

            const heading = el(
                'div',
                'aio-api-heading'
            );

            const badge = el(
                'span',
                'aio-api-badge',
                'Nicht geladen'
            );

            const count = el(
                'strong',
                'aio-api-count',
                '–'
            );

            const pageNumber = el('span', '', '–');
            const pageSize = el('span', '', '–');

            const detail = el(
                'p',
                'aio-muted',
                'Noch keine Synchronisierung.'
            );

            const bar = el('div', 'aio-api-bar');
            const fill = el('div', 'aio-api-fill');

            heading.append(
                el('strong', '', title),
                badge
            );

            bar.append(fill);

            const metrics = el(
                'div',
                'aio-api-metrics'
            );

            for (const [label, value] of [
                ['Datensätze', count],
                ['API-Seite', pageNumber],
                ['Seitengröße', pageSize]
            ]) {
                const item = el('div');

                item.append(
                    el('small', '', label),
                    value
                );

                metrics.append(item);
            }

            card.append(
                heading,
                metrics,
                detail,
                bar
            );

            return {
                card,
                badge,
                count,
                pageNumber,
                pageSize,
                detail,
                bar,
                fill,
                syncing: false
            };
        }

        const apiCards = {
            buildings: makeApiCard('Gebäude-API v2'),
            vehicles: makeApiCard('Fahrzeug-API v2')
        };

        apiDashboard.append(
            apiCards.buildings.card,
            apiCards.vehicles.card
        );

        root.append(
            header,
            nav,
            apiDashboard,
            content,
            phaseProgress,
            footer,
            previewProgress,
            logView
        );

        // =================================================
        // NAVIGATION
        // =================================================

        const pages = new Map();
        const lastTabByGroup = new Map();

        for (const group of TAB_GROUPS) {
            const primary = button(group.title);
            primary.dataset.group = group.id;
            primaryNav.append(primary);
            primary.onclick = () => showTab(
                lastTabByGroup.get(group.id) ?? group.tabs[0][0]
            );

            const subNav = el('div', 'aio-tab-group');
            subNav.dataset.group = group.id;
            secondaryNav.append(subNav);

            for (const [id, title] of group.tabs) {
                const tab = button(title);
                tab.dataset.tab = id;
                subNav.append(tab);

                const pageNode = el('div', 'aio-page');
                pageNode.hidden = true;
                content.append(pageNode);
                pages.set(id, pageNode);

                tab.onclick = () => showTab(id);
            }
        }

        // Alte interne Seiten bleiben als Referenzen für bestehende Module erhalten.
        for (const id of ['extensions', 'vehicles', 'trailers', 'buildingTools', 'vehicleTools', 'recruiters', 'templates']) {
            const node = el('div', 'aio-page');
            node.hidden = true;
            content.append(node);
            pages.set(id, node);
        }

        function showTab(id) {
            if (['extensions', 'vehicles', 'trailers', 'buildingTools', 'vehicleTools', 'recruiters'].includes(id)) id = 'buildings';
            const group = TAB_GROUPS.find(item =>
                item.tabs.some(([tabId]) => tabId === id)
            );

            if (!group) {
                return;
            }

            lastTabByGroup.set(group.id, id);

            for (const [key, node] of pages) {
                node.hidden = key !== id;
            }

            for (const node of primaryNav.children) {
                node.classList.toggle(
                    'active',
                    node.dataset.group === group.id
                );
            }

            for (const subNav of secondaryNav.children) {
                subNav.hidden = subNav.dataset.group !== group.id || group.tabs.length === 1;

                for (const node of subNav.children) {
                    node.classList.toggle(
                        'active',
                        node.dataset.tab === id
                    );
                }
            }

            drawSummary();
            if (id === 'stats') void readStatsCache();
        }

        function setStatus(message) {
            status.textContent = message;
        }

        function invalidate() {
            prepared = null;
            preparedScope = null;
            if (totalPlan && !orchestrating && !schedule.hidden) {
                schedule.hidden = true;
                boards.clear();
                totalProgressBar.hidden = true;
                totalProgressText.textContent = '';
                planText.textContent = 'Auswahl oder Einstellungen geändert. Bitte Gesamtvorschau neu erstellen.';
            }
            totalPlan = null;
            clearRefit();
            startButton.disabled = true;
            for (const controls of coreModuleControls.values()) {
                controls.run.disabled = true;
            }
            recruitRun.disabled = true;

            if (!running) {
                showPhaseCards([]);
            }
        }

        function setBusy(value, isRun = false) {
            busy = value;
            running = isRun;

            for (const node of [
                refreshAll,
                refreshBuildings,
                refreshVehicles, rebuildBuildingCache,
                previewButton
            ]) {
                node.disabled = value;
            }

            startButton.disabled =
                value || orchestrating || !totalPlan?.taskTotal ||
                totalPlan.taskTotal <= (totalPlan.coreSnapshot?.recruitment?.issues?.length ?? 0);

            stopButton.disabled =
                !isRun || cancelled;

            for (const pageNode of pages.values()) {
                pageNode.querySelectorAll(
                    'input,select,button'
                ).forEach(node => {
                    node.disabled = value;
                });
            }

            for (const [id, controls] of coreModuleControls) {
                controls.run.disabled = value || !prepared ||
                    preparedScope !== id;
            }
            recruitRun.disabled = value || !prepared ||
                preparedScope !== 'recruit' || !prepared?.recruitment?.targets.length;
            quickSaveAll.disabled = value || !quickSnapshot;

            toolsMoveRun.disabled = value ||
                !toolsSnapshot?.startsWith('{"kind":"move"');
            toolsRenameRun.disabled = value ||
                !toolsSnapshot?.startsWith('{"kind":"rename"');
            toolsStaffRun.disabled = value ||
                !toolsSnapshot?.startsWith('{"kind":"staff"');
            toolsActivateRun.disabled = value ||
                !toolsSnapshot?.startsWith('{"kind":"activate"');
            toolsDeactivateRun.disabled = value ||
                !toolsSnapshot?.startsWith('{"kind":"deactivate"');
            toolsDeleteRun.disabled = value ||
                !toolsSnapshot?.startsWith('{"kind":"delete"');
            vehicleDeleteRun.disabled = value || !vehicleDeleteSnapshot;
            vehicleStatusRun.disabled = value || !vehicleStatusSnapshot;
            trailerRun.disabled = value || !trailerSnapshot ||
                !trailerTaskCount(JSON.parse(trailerSnapshot));
            refitRun.disabled = value || !refitPlan?.tasks.length;
            shareRun.disabled = value || !shareSnapshot;

            recruitType.disabled = true;
            statsRefresh.disabled = value || statsLoading;
            statsExport.disabled = value || statsLoading || !statsSnapshot;
            syncRecruitFields();
            quickUpdateButtons();
        }

        function syncBegin(store) {
            const card = apiCards[store];

            card.syncing = true;
            card.badge.textContent =
                'Synchronisierung läuft';

            card.badge.className =
                'aio-api-badge running';

            card.detail.textContent =
                'API-Daten werden geprüft …';

            card.bar.classList.add('running');

            setStatus(
                `${store}: Synchronisierung läuft`
            );
        }

        function syncDone(store, count, changed) {
            const card = apiCards[store];

            card.syncing = false;
            card.count.textContent = fmt(count);

            card.badge.textContent =
                changed
                    ? 'Synchronisiert'
                    : 'Gespeicherte Daten geladen';

            card.badge.className =
                'aio-api-badge success';

            card.detail.textContent =
                changed
                    ? 'Daten aktualisiert.'
                    : 'Gespeicherte Daten übernommen.';

            card.bar.classList.remove('running');
            card.fill.style.width = '100%';
        }

        function syncFail(store, error) {
            const card = apiCards[store];

            card.syncing = false;
            card.badge.textContent = 'Fehler';
            card.badge.className =
                'aio-api-badge error';

            card.detail.textContent =
                error.message;

            card.bar.classList.remove('running');
        }

        window.addEventListener(
            'nilspe-sync-progress',
            event => {
                const data = event.detail ?? {};
                const card = apiCards[data.storeName];

                if (!card?.syncing) return;

                card.pageNumber.textContent =
                    fmt(data.page ?? 0);

                card.count.textContent =
                    fmt(data.recordCount ?? 0);

                card.pageSize.textContent =
                    fmt(data.pageSize ?? 0);

                card.detail.textContent =
                    data.retrying
                        ? 'API-Anfrage wird wiederholt.'
                        : data.fullSync
                            ? 'Vollständiger API-Abruf'
                            : 'API-Änderungen laden';
            }
        );

        // =================================================
        // INDEXEDDB
        // =================================================

        function rebuildBuildings() {
            buildingById = new Map();
            buildingsByType = new Map();
            centers = [];

            for (const building of buildings) {
                const id = Number(building.id);
                const type = Number(building.building_type);

                buildingById.set(id, building);

                if (!buildingsByType.has(type)) {
                    buildingsByType.set(type, []);
                }

                buildingsByType.get(type).push(building);

                if (type === 7) {
                    centers.push(building);
                }
            }
        }

        function rebuildVehicles() {
            vehiclesByBuilding = new Map();

            for (const vehicle of vehicles) {
                const id = Number(vehicle.building_id);

                if (!vehiclesByBuilding.has(id)) {
                    vehiclesByBuilding.set(id, []);
                }

                vehiclesByBuilding.get(id).push(vehicle);
            }
        }

        function previewVehicles() {
            if (!previewReads) return loadVehicles();
            return previewReads.vehicles ??= loadVehicles();
        }

        // Im Gesamtlauf erst nach dem letzten Modul synchronisieren.
        async function afterBuildingChanges() {
            if (runRefresh) {
                runRefresh.buildings = true;
                return;
            }
            await loadBuildings(true);
            refreshStationViews();
        }

        function refreshStationViews() {
            for (const id of selectedBuildings) {
                const building = buildingById.get(Number(id));
                if (!building || !selectedCenters.has(centerId(building)) ||
                    Number(building.building_type) !== Number(buildingType.value)) {
                    selectedBuildings.delete(id);
                }
            }
            drawCenters();
            drawStations();
            drawSummary();
        }

        async function finishRunRefresh(changes) {
            if (!changes.buildings && !changes.vehicles) return;
            setBusy(true);
            try {
                for (const store of ['buildings', 'vehicles']) {
                    if (!changes[store]) continue;
                    try {
                        if (store === 'buildings') {
                            await loadBuildings(true);
                            refreshStationViews();
                        } else await loadVehicles();
                    } catch (error) {
                        moduleError('Abschlussabgleich', store, error, planText);
                        changes.failed = true;
                    }
                }
            } finally {
                setBusy(false);
            }
        }

        async function loadBuildings(force = false) {
            syncBegin('buildings');

            try {
                const changed = await updateBuildings(
                    db,
                    force ? 0 : 300
                );

                buildings = await getAllData(
                    db,
                    'buildings'
                );

                buildings.sort((a, b) =>
                    String(a.caption ?? '').localeCompare(
                        String(b.caption ?? ''),
                        'de'
                    )
                );

                rebuildBuildings();

                syncDone(
                    'buildings',
                    buildings.length,
                    changed
                );

                return buildings.length;
            } catch (error) {
                syncFail('buildings', error);
                throw error;
            }
        }

        async function loadVehicles() {
            const started = Date.now();
            syncBegin('vehicles');

            try {
                // maxAge 0 prüft sofort. Die Skriptbasis verwendet bei gültigem Cache "from".
                const changed = await updateVehiclesV2(db, 0);

                vehicles = await getAllData(
                    db,
                    'vehicles'
                );

                rebuildVehicles();
                const state = await getSyncState(db, 'vehicles');
                vehicleReadFrom = state?.changedSince ?? new Date(started - 1000).toISOString();

                syncDone(
                    'vehicles',
                    vehicles.length,
                    changed
                );

                return vehicles.length;
            } catch (error) {
                syncFail('vehicles', error);
                throw error;
            }
        }

        // Kein Vollabruf und kein getAllData über den gesamten Fuhrpark im laufenden Plan.
        // Der globale Sync-Cursor gehört der Skriptbasis und bleibt unangetastet.
        async function readVehicleChanges() {
            if (!vehicleReadFrom || !Number.isFinite(Date.parse(vehicleReadFrom))) throw new Error('Fahrzeugvorschau fehlt. Bitte neu planen.');
            const since = vehicleReadFrom;
            const update = async () => {
                const started = Date.now();
                const pages = await fetchAllPages('/api/v2/vehicles', { from: since, limit: 1000 });
                if (!pages) throw new Error('Fahrzeugänderungen konnten nicht abgerufen werden.');
                const changes = new Map();
                for (const page of pages) {
                    if (!page || typeof page !== 'object') throw new Error('Ungültige Fahrzeugdaten.');
                    for (const [key, record] of Object.entries(page)) {
                        const id = Number(record?.id ?? (Array.isArray(page) ? NaN : key));
                        if (!Number.isSafeInteger(id) || id <= 0 || record?.building_id == null ||
                            record.vehicle_type == null) throw new Error('Unvollständige Fahrzeugdaten.');
                        changes.set(id, { ...record, id });
                    }
                }
                if (changes.size) {
                    await putRecords(db, 'vehicles', [...changes.values()]);
                    const pending = new Map(changes);
                    for (let i = 0; i < vehicles.length && pending.size; i++) {
                        const id = Number(vehicles[i].id);
                        if (!pending.has(id)) continue;
                        vehicles[i] = pending.get(id);
                        pending.delete(id);
                    }
                    for (const vehicle of pending.values()) vehicles.push(vehicle);
                    rebuildVehicles();
                }
                vehicleReadFrom = new Date(started - 1000).toISOString();
                apiCards.vehicles.count.textContent = fmt(vehicles.length);
                log('Fahrzeug-API: ' + fmt(changes.size) + ' Änderungen übernommen.');
            };
            if (navigator.locks?.request) return navigator.locks.request('nilspe-sync:vehicles', update);
            return update();
        }

        function vehiclesAt(id) {
            return vehiclesByBuilding.get(
                Number(id)
            ) ?? [];
        }

        function vehiclesOf(id, type) {
            return vehiclesAt(id).filter(
                vehicle =>
                    vehicleType(vehicle) === Number(type)
            );
        }

        // =================================================
        // LEITSTELLEN
        // =================================================

        const centersPage = pages.get('centers');

        centersPage.append(panel(
            'Leitstellen auswählen',
            'Die Auswahl bleibt gespeichert.'
        ));

        const centerSearch = input(
            'search',
            'Leitstellen suchen …'
        );

        const centerAll = button('Alle auswählen');
        const centerNone = button('Alle abwählen');

        const centerCount = el(
            'span',
            'aio-muted'
        );

        const centerList = el(
            'div',
            'aio-list aio-quick-scroll aio-center-list'
        );
        const centerTable = el('table', 'aio-quick-table aio-center-table');
        const centerHead = el('thead');
        const centerHeading = el('tr');
        centerHeading.append(el('th','','Auswahl'),el('th','','Leitstelle'));
        centerHead.append(centerHeading);
        const centerBody = el('tbody');
        centerTable.append(centerHead,centerBody);
        centerList.append(centerTable);

        centersPage.append(
            centerSearch,
            row(
                centerAll,
                centerNone,
                centerCount
            ),
            centerList
        );

        function paginate(
            container,
            index,
            total,
            update
        ) {
            container.replaceChildren();

            const pagesTotal = Math.max(
                1,
                Math.ceil(total / PAGE_SIZE)
            );

            const previous = button('Zurück');
            const next = button('Weiter');

            previous.disabled = index === 0;
            next.disabled = index >= pagesTotal - 1;

            previous.onclick = () =>
                update(index - 1);

            next.onclick = () =>
                update(index + 1);

            container.append(
                previous,
                el(
                    'span',
                    '',
                    `Seite ${index + 1} von ${pagesTotal}`
                ),
                next
            );
        }

        function filteredCenters() {
            const search = centerSearch.value
                .trim()
                .toLowerCase();

            return centers.filter(item =>
                !search ||
                String(item.caption ?? '')
                    .toLowerCase()
                    .includes(search) ||
                String(item.id).includes(search)
            );
        }

        async function saveCenters() {
            await GM.setValue(
                centersKey,
                [...selectedCenters]
            );
        }

        function drawCenters() {
            const matches = filteredCenters();

            const fragment =
                document.createDocumentFragment();

            for (const center of matches) {
                const id = Number(center.id);
                const tr = el('tr');
                const checkCell = el('td');
                const nameCell = el('td');
                const checkbox = input('checkbox');

                checkbox.setAttribute('aria-label', `${center.caption} (${id}) auswählen`);
                checkbox.disabled = busy;
                checkbox.checked =
                    selectedCenters.has(id);

                checkbox.onchange = async () => {
                    if (checkbox.checked) {
                        selectedCenters.add(id);
                    } else {
                        selectedCenters.delete(id);
                    }

                    selectedBuildings.clear();
                    stationPageIndex = 0;

                    invalidate();
                    drawCenters();
                    drawStations();

                    await saveCenters();
                };

                checkCell.append(checkbox);
                nameCell.textContent = `${center.caption} (${id})`;
                nameCell.addEventListener('click', () => {
                    if (!checkbox.disabled && !busy && !orchestrating) checkbox.click();
                });
                tr.append(checkCell,nameCell);
                fragment.append(tr);
            }

            centerBody.replaceChildren(fragment);

            centerCount.textContent =
                `${selectedCenters.size} von ` +
                `${centers.length} ausgewählt`;

        }

        centerSearch.oninput = drawCenters;

        centerAll.onclick = async () => {
            for (const center of filteredCenters()) {
                selectedCenters.add(Number(center.id));
            }

            selectedBuildings.clear();

            invalidate();
            drawCenters();
            drawStations();

            await saveCenters();
        };

        centerNone.onclick = async () => {
            for (const center of filteredCenters()) {
                selectedCenters.delete(Number(center.id));
            }

            selectedBuildings.clear();

            invalidate();
            drawCenters();
            drawStations();

            await saveCenters();
        };

        const quickPage = pages.get('quickSettings');
        const quickSearch = input('search', 'Leitstellen suchen …');
        const quickLoadAll = button('Alle Einstellungen laden', 'primary');
        const quickPreview = button('Vorschau');
        const quickSaveAll = button('Änderungen speichern', 'success');
        const quickActiveOn = button('Alle deaktivieren');
        const quickActiveOff = button('Alle aktivieren');
        const quickOwnOn = button('Eigener Einsatzbereich: alle an');
        const quickOwnOff = button('Eigener Einsatzbereich: alle aus');
        const quickStatus = el('p', 'aio-muted',
            'Klicke zuerst auf „Alle Einstellungen laden“.');
        const quickTableBody = el('tbody');
        const quickTable = el('table', 'aio-quick-table');
        const quickScroll = el('div', 'aio-list aio-quick-scroll');
        const quickProgress = el('div', 'aio-preview-progress');
        const quickFill = el('div', 'aio-preview-fill');
        const quickRows = new Map();
        const quickPreviewList = el('pre', 'aio-log aio-quick-preview-log');
        let quickSnapshot = null;
        let quickBusy = false;

        const quickHead = el('thead');
        const quickHeading = el('tr');
        for (const title of [
            'Leitstelle', 'Leitstelle deaktivieren',
            'Eigener Einsatzbereich', 'Status'
        ]) {
            quickHeading.append(el('th', '', title));
        }
        quickHead.append(quickHeading);
        quickTable.append(quickHead, quickTableBody);
        quickScroll.append(quickTable);
        quickProgress.append(quickFill);
        quickPage.append(
            panel('Leitstellen-Einstellungen',
                'Hier kannst du alle Leitstellen bearbeiten, auch die nicht ausgewählten. ' +
                'Nur geänderte Werte werden gespeichert.'),
            quickSearch,
            row(quickLoadAll, quickPreview, quickSaveAll),
            row(quickActiveOn, quickActiveOff, quickOwnOn, quickOwnOff),
            quickStatus,
            quickProgress,
            quickPreviewList,
            quickScroll
        );

        function quickChanged(record) {
            return Boolean(record.form) && (
                record.active.checked !== record.originalActive ||
                record.own.checked !== record.originalOwn
            );
        }

        function quickUpdateButtons() {
            const loaded = [...quickRows.values()].filter(item => item.form);
            const changes = loaded.filter(quickChanged).length;
            for (const item of quickRows.values()) {
                item.active.disabled = busy || quickBusy || !item.form;
                item.own.disabled = busy || quickBusy || !item.form;
            }
            quickLoadAll.disabled = busy || quickBusy;
            quickSaveAll.disabled = busy || quickBusy || changes === 0 ||
                !quickSnapshot;
            for (const control of [quickActiveOn, quickActiveOff,
                quickOwnOn, quickOwnOff]) {
                control.disabled = busy || quickBusy ||
                    loaded.length !== quickRows.size || !loaded.length;
            }
            if (!quickBusy) {
                quickStatus.textContent = `${loaded.length} von ` +
                    `${quickRows.size} Leitstellen geladen · ` +
                    `${changes} Änderungen offen`;
            }
        }

        function drawQuickSettings() {
            const fragment = document.createDocumentFragment();
            const known = new Set();
            for (const center of centers.slice().sort((a, b) =>
                String(a.caption ?? '').localeCompare(
                    String(b.caption ?? ''), 'de'))) {
                const id = Number(center.id);
                known.add(id);
                let record = quickRows.get(id);
                if (!record) {
                    const tr = el('tr');
                    const active = input('checkbox');
                    const own = input('checkbox');
                    const state = el('span', 'aio-muted', 'Nicht geladen');
                    active.disabled = true;
                    own.disabled = true;
                    active.onchange = own.onchange = () => {
                        quickSnapshot = null;
                        state.textContent = quickChanged(record)
                            ? 'Geändert' : 'Unverändert';
                        quickUpdateButtons();
                    };
                    const nameCell = el('td');
                    nameCell.append(el('span', '',
                        `${center.caption} (${id})`));
                    for (const node of [nameCell, active, own, state]) {
                        const cell = el('td');
                        if (node === nameCell) {
                            tr.append(node);
                        } else {
                            cell.append(node);
                            tr.append(cell);
                        }
                    }
                    record = { id, tr, active, own, state, form: null,
                        originalActive: false, originalOwn: false };
                    quickRows.set(id, record);
                }
                record.tr.cells[0].textContent = `${center.caption} (${id})`;
                fragment.append(record.tr);
            }
            for (const id of quickRows.keys()) {
                if (!known.has(id)) quickRows.delete(id);
            }
            quickTableBody.replaceChildren(fragment);
            quickFilterRows();
            quickUpdateButtons();
        }

        function quickFilterRows() {
            const query = quickSearch.value.trim().toLowerCase();
            for (const record of quickRows.values()) {
                record.tr.hidden = Boolean(query) &&
                    !record.tr.cells[0].textContent.toLowerCase()
                        .includes(query);
            }
        }

        quickSearch.oninput = quickFilterRows;

        function quickSetColumn(key, value) {
            quickSnapshot = null;
            for (const record of quickRows.values()) {
                if (!record.form) continue;
                record[key].checked = value;
                record.state.textContent = quickChanged(record)
                    ? 'Geändert' : 'Unverändert';
            }
            quickUpdateButtons();
        }

        quickActiveOn.onclick = () => quickSetColumn('active', true);
        quickActiveOff.onclick = () => quickSetColumn('active', false);
        quickOwnOn.onclick = () => quickSetColumn('own', true);
        quickOwnOff.onclick = () => quickSetColumn('own', false);

        function quickChanges() {
            return [...quickRows.values()].filter(quickChanged).map(record => ({
                id: record.id,
                deactivate: record.active.checked,
                ownArea: record.own.checked
            }));
        }

        quickPreview.onclick = () => {
            if (busy || quickBusy) return;
            quickSnapshot = null;
            if ([...quickRows.values()].some(record => !record.form)) {
                quickStatus.textContent = 'Erst alle Leitstellen-Einstellungen laden.';
                return;
            }
            const changes = quickChanges();
            quickPreviewList.textContent = changes.slice(0, 100)
                .map(item => `${buildingLabel(item.id)}: ` +
                    `${item.deactivate ? 'deaktiviert' : 'aktiv'} · ` +
                    `eigener Einsatzbereich ${item.ownArea ? 'an' : 'aus'}`)
                .join('\n');
            if (changes.length > 100) quickPreviewList.textContent +=
                `\n… und ${changes.length - 100} weitere Leitstellen`;
            quickStatus.textContent = `${changes.length} Änderungen in der Vorschau.`;
            if (changes.length) quickSnapshot = JSON.stringify({ plan: changes });
            quickSaveAll.disabled = !quickSnapshot;
        };

        async function loadQuickRecord(record) {
            const doc = await fetchPage(`/buildings/${record.id}/edit`);
            const activeName = 'building[active]';
            const ownName = 'building[generate_own_missions]';
            const form = [...doc.forms].find(node =>
                node.querySelector(`input[type="checkbox"][name="${activeName}"]`) &&
                node.querySelector(`input[type="checkbox"][name="${ownName}"]`));
            if (!form) {
                throw new Error('Einstellungsformular nicht gefunden.');
            }
            record.form = form;
            record.originalActive = form.querySelector(
                `input[type="checkbox"][name="${activeName}"]`).checked;
            record.originalOwn = form.querySelector(
                `input[type="checkbox"][name="${ownName}"]`).checked;
            record.active.checked = record.originalActive;
            record.own.checked = record.originalOwn;
            record.active.disabled = busy || quickBusy;
            record.own.disabled = busy || quickBusy;
            record.state.textContent = 'Unverändert';
        }

        quickLoadAll.onclick = async () => {
            if (busy || quickBusy) return;
            const pending = [...quickRows.values()].filter(item =>
                !item.form || !quickChanged(item));
            if (!pending.length) return;
            quickSnapshot = null;
            quickBusy = true;
            cancelled = false;
            setBusy(true, true);
            quickFill.style.width = '0%';
            let next = 0;
            let done = 0;
            let errors = 0;
            quickStatus.textContent = `${pending.length} Einstellungen laden …`;
            try {
                await Promise.all(Array.from({ length: 3 }, async () => {
                    while (!cancelled && next < pending.length) {
                        const record = pending[next++];
                        try {
                            await loadQuickRecord(record);
                        } catch (error) {
                            errors++;
                            record.form = null;
                            record.active.disabled = true;
                            record.own.disabled = true;
                            record.state.textContent = `Laden fehlgeschlagen: ` +
                                error.message;
                            moduleError('Leitstellen-Einstellungen',
                                `Laden · ${buildingLabel(record.id)}`, error);
                        }
                        done++;
                        quickFill.style.width =
                            `${Math.round(done / pending.length * 100)}%`;
                        quickStatus.textContent = `${done}/${pending.length} geladen` +
                            ` · ${errors} Fehler`;
                        await sleep(ACTION_DELAY);
                    }
                }));
            } catch (error) {
                errors++;
                moduleError('Leitstellen-Einstellungen',
                    'Sammelladen', error);
            } finally {
                const stopped = cancelled;
                cancelled = false;
                quickBusy = false;
                setBusy(false);
                quickSnapshot = null;
                quickUpdateButtons();
                quickStatus.textContent += stopped ? ' · angehalten'
                    : errors ? ` · ${errors} Fehler, siehe Tabelle`
                        : ' · abgeschlossen';
            }
        };

        quickSaveAll.onclick = async () => {
            if (busy || quickBusy) return;
            const changes = [...quickRows.values()].filter(quickChanged);
            if (!changes.length || !quickSnapshot) return;
            if (JSON.stringify({ plan: quickChanges() }) !== quickSnapshot) {
                quickSnapshot = null;
                quickStatus.textContent = 'Auswahl geändert – Vorschau neu erstellen.';
                return;
            }
            if (!suppressCoreConfirm &&
                !window.confirm(`${changes.length} Leitstellen ändern?`)) return;
            quickBusy = true;
            cancelled = false;
            setBusy(true, true);
            quickFill.style.width = '0%';
            let next = 0;
            let done = 0;
            let errors = 0;
            let successful = 0;
            quickStatus.textContent = `${changes.length} Leitstellen speichern …`;
            try {
                await Promise.all(Array.from({ length: 3 }, async () => {
                    while (!cancelled && next < changes.length) {
                        const record = changes[next++];
                        planStep('quickSettings', record.id, 'Einstellungen speichern');
                        try {
                            const active = record.form.querySelector(
                                'input[type="checkbox"][name="building[active]"]');
                            const own = record.form.querySelector(
                                'input[type="checkbox"][name="building[generate_own_missions]"]');
                            active.checked = record.active.checked;
                            own.checked = record.own.checked;
                            const action = new URL(record.form.getAttribute('action') ||
                                `/buildings/${record.id}`, location.origin);
                            if (action.origin !== location.origin) {
                                throw new Error('Formularziel außerhalb der Spielseite.');
                            }
                            const response = await fetch(action.href, {
                                method: (record.form.getAttribute('method') || 'post')
                                    .toUpperCase(),
                                credentials: 'same-origin',
                                body: new FormData(record.form),
                                headers: { Accept: 'text/html' }
                            });
                            if (!response.ok) {
                                throw new Error(`Speichern HTTP ${response.status}`);
                            }
                            record.originalActive = record.active.checked;
                            record.originalOwn = record.own.checked;
                            record.state.textContent = 'Gespeichert';
                            successful++;
                        } catch (error) {
                            errors++;
                            planIssue('quickSettings', record.id, 'Speichern', error.message);
                            record.state.textContent = `Speichern fehlgeschlagen: ` +
                                error.message;
                            moduleError('Leitstellen-Einstellungen',
                                `Speichern · ${buildingLabel(record.id)}`, error);
                        }
                        done++;
                        manualDone('quickSettings', successful, errors);
                        quickFill.style.width =
                            `${Math.round(done / changes.length * 100)}%`;
                        quickStatus.textContent = `${done}/${changes.length} gespeichert` +
                            ` · ${errors} Fehler`;
                        await sleep(ACTION_DELAY);
                    }
                }));
                if (done) await afterBuildingChanges();
            } catch (error) {
                errors++;
                moduleError('Leitstellen-Einstellungen',
                    'Sammelspeichern', error);
            } finally {
                const stopped = cancelled;
                cancelled = false;
                quickBusy = false;
                setBusy(false);
                quickUpdateButtons();
                quickStatus.textContent += stopped ? ' · angehalten'
                    : errors ? ` · ${errors} Fehler, siehe Tabelle`
                        : ' · abgeschlossen';
                finishModule('Leitstellen-Einstellungen',
                    successful, errors, stopped);
            }
        };

        // =================================================
        // GEBÄUDE
        // =================================================

        const buildingsPage = pages.get('buildings');

        buildingsPage.append(panel(
            'Gebäude',
            'Gebäudetyp, Ausbaustufe und Status.'
        ));

        const buildingType = select([
            ['', 'Gebäudetyp auswählen']
        ]);

        const targetLevel = input(
            'number',
            'Unverändert'
        );

        const buildingState = select(STATES);

        buildingsPage.append(
            row(
                field('Gebäudetyp', buildingType),
                field('Ziel-Ausbaustufe', targetLevel),
                field('Gebäudestatus', buildingState)
            )
        );

        const stationPanel = panel(
            'Wachen auswählen',
            '100 Wachen pro Seite.'
        );

        const stationSearch = input(
            'search',
            'Wachen suchen …'
        );

        const stationAll = button(
            'Alle Treffer auswählen'
        );

        const stationNone = button(
            'Treffer abwählen'
        );

        const stationCount = el(
            'span',
            'aio-muted'
        );

        const stationList = el(
            'div',
            'aio-list'
        );

        const stationPager = el(
            'div',
            'aio-pagination'
        );

        stationPanel.append(
            stationSearch,
            row(
                stationAll,
                stationNone,
                stationCount
            ),
            stationList,
            stationPager
        );

        buildingsPage.append(stationPanel);

        function matchingStations() {
            if (!buildingType.value) {
                return [];
            }

            const search = stationSearch.value
                .trim()
                .toLowerCase();

            return (
                buildingsByType.get(
                    Number(buildingType.value)
                ) ?? []
            ).filter(building =>
                selectedCenters.has(
                    centerId(building)
                ) &&
                (
                    !search ||
                    String(building.caption ?? '')
                        .toLowerCase()
                        .includes(search) ||
                    String(building.id).includes(search)
                )
            );
        }

        function drawStations() {
            if (confirmedActions.has('recruit') && !busy) drawSourceCenters();
            const matches = matchingStations();

            stationPageIndex = Math.min(
                stationPageIndex,
                Math.max(
                    0,
                    Math.ceil(
                        matches.length / PAGE_SIZE
                    ) - 1
                )
            );

            const visible = matches.slice(
                stationPageIndex * PAGE_SIZE,
                (stationPageIndex + 1) * PAGE_SIZE
            );

            const fragment =
                document.createDocumentFragment();

            for (const building of visible) {
                const id = Number(building.id);
                const label = el('label', 'aio-check');
                const checkbox = input('checkbox');

                checkbox.checked =
                    selectedBuildings.has(id);

                checkbox.onchange = () => {
                    if (checkbox.checked) {
                        selectedBuildings.add(id);
                    } else {
                        selectedBuildings.delete(id);
                    }

                    invalidate();
                    if (confirmedActions.has('recruit')) drawSourceCenters();

                    stationCount.textContent =
                        `${fmt(selectedBuildings.size)} ausgewählt · ` +
                        `${fmt(matches.length)} Treffer`;
                };

                label.append(
                    checkbox,
                    el(
                        'span',
                        '',
                        buildingLabel(id)
                    )
                );

                fragment.append(label);
            }

            stationList.replaceChildren(fragment);

            stationCount.textContent =
                `${fmt(selectedBuildings.size)} ausgewählt · ` +
                `${fmt(matches.length)} Treffer`;

            paginate(
                stationPager,
                stationPageIndex,
                matches.length,
                index => {
                    stationPageIndex = index;
                    drawStations();
                }
            );
        }

        stationSearch.oninput = () => {
            stationPageIndex = 0;
            drawStations();
        };

        stationAll.onclick = () => {
            for (const item of matchingStations()) {
                selectedBuildings.add(Number(item.id));
            }

            invalidate();
            drawStations();
        };

        stationNone.onclick = () => {
            for (const item of matchingStations()) {
                selectedBuildings.delete(Number(item.id));
            }

            invalidate();
            drawStations();
        };

        buildingType.onchange = () => {
            selectedBuildings.clear();
            stationPageIndex = 0;

            invalidate();
            drawStations();
            applyCentralSettings();
        };

        // =================================================
        // ERWEITERUNGEN
        // =================================================

        const extensionsPage = pages.get('extensions');

        extensionsPage.append(panel(
            'Erweiterungen',
            'Hake die Erweiterungen an, die du kaufen möchtest. Ob sie aktiv sein sollen, legst du daneben fest.'
        ));

        const extensionList = el('div', 'aio-compact-list');
        const extensionCount = el('span','aio-muted');
        const extensionAll = button('Alle kaufen');
        const extensionNone = button('Keine kaufen');
        const extensionSort = button('Nach ID sortieren');
        const extensionHead = el('div','aio-extension aio-table-head');
        for (const title of ['Nr.','Erweiterung','Kaufen','Status','Reihenfolge']) extensionHead.append(el('strong','',title));
        extensionsPage.append(row(extensionAll,extensionNone,extensionSort,extensionCount),extensionHead,extensionList);
        function updateExtensionRows() {
            let position = 0;
            for (const line of extensionList.children) {
                if (line.dataset.type == null) continue;
                const active = line.querySelector('input[type="checkbox"]').checked ||
                    stateFrom(line.querySelector('select')) != null;
                line.classList.toggle('aio-selected-row',active);
                line.firstElementChild.textContent = active ? String(++position)+'.' : '–';
            }
            extensionCount.textContent = `${position} ausgewählt`;
        }
        function setAllExtensions(checked) {
            for (const box of extensionList.querySelectorAll('input[type="checkbox"]')) box.checked = checked;
            updateExtensionRows(); invalidate(); saveCurrentSettings();
        }
        extensionAll.onclick = () => setAllExtensions(true);
        extensionNone.onclick = () => setAllExtensions(false);
        extensionSort.onclick = () => {
            extensionList.append(...[...extensionList.children].filter(x=>x.dataset.type!=null).sort((a,b)=>Number(a.dataset.type)-Number(b.dataset.type)));
            updateExtensionRows(); invalidate(); saveCurrentSettings();
        };

        let draggedExtension = null;
        let extensionDropTarget = null;
        function clearExtensionDrag() {
            if (draggedExtension) draggedExtension.classList.remove('aio-dragging');
            if (extensionDropTarget) extensionDropTarget.classList.remove('aio-drop-before','aio-drop-after');
            draggedExtension = null;
            extensionDropTarget = null;
        }
        extensionList.addEventListener('dragover', event => {
            if (!draggedExtension || busy || orchestrating) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            const bounds = extensionList.getBoundingClientRect();
            if (event.clientY < bounds.top + 32) extensionList.scrollTop -= 14;
            else if (event.clientY > bounds.bottom - 32) extensionList.scrollTop += 14;
            const target = event.target.closest('.aio-extension[data-type]');
            if (extensionDropTarget) extensionDropTarget.classList.remove('aio-drop-before','aio-drop-after');
            extensionDropTarget = target && target !== draggedExtension ? target : null;
            if (extensionDropTarget) {
                const rect = target.getBoundingClientRect();
                target.classList.add(event.clientY < rect.top + rect.height / 2 ? 'aio-drop-before' : 'aio-drop-after');
            }
        });
        extensionList.addEventListener('drop', event => {
            if (!draggedExtension || busy || orchestrating) return;
            event.preventDefault();
            const target = event.target.closest('.aio-extension[data-type]');
            if (target && target !== draggedExtension) {
                const rect = target.getBoundingClientRect();
                extensionList.insertBefore(draggedExtension, event.clientY < rect.top + rect.height / 2 ? target : target.nextElementSibling);
                updateExtensionRows();
                invalidate();
                saveCurrentSettings();
            }
            clearExtensionDrag();
        });
        function drawExtensions(saved = []) {
            clearExtensionDrag();
            extensionList.replaceChildren();

            if (!buildingType.value) {
                extensionList.append(
                    el(
                        'p',
                        'aio-muted',
                        'Bitte zuerst einen Gebäudetyp auswählen.'
                    )
                );
                return;
            }

            const type = Number(buildingType.value);
            const choices = new Map();

            for (const item of EXTENSIONS.get(type) ?? []) {
                choices.set(
                    Number(item.value),
                    item.name
                );
            }

            for (
                const building
                of buildingsByType.get(type) ?? []
            ) {
                for (
                    const item
                    of building.extensions ?? []
                ) {
                    const id = Number(item.type_id);

                    if (!choices.has(id)) {
                        choices.set(
                            id,
                            item.caption ?? extName(type, id)
                        );
                    }
                }
            }

            for (const rule of saved) {
                const id = Number(rule.type);

                if (!choices.has(id)) {
                    choices.set(
                        id,
                        rule.name ?? extName(type, id)
                    );
                }
            }

            const fragment =
                document.createDocumentFragment();

            const rank = new Map(saved.map((rule, index) => [Number(rule.type), index]));
            for (const [id, name] of [...choices].sort((a, b) =>
                (rank.get(a[0]) ?? Infinity) - (rank.get(b[0]) ?? Infinity) || a[0] - b[0]
            )) {
                const old = saved.find(
                    item => Number(item.type) === id
                );

                const line = el(
                    'div',
                    'aio-extension'
                );

                line.dataset.type = id;

                const buy = input('checkbox');
                buy.checked = Boolean(old?.buy);

                const buyLabel = el(
                    'label',
                    'aio-inline'
                );

                buyLabel.append(buy);
                buy.setAttribute('aria-label', `${name} kaufen`);
                buy.onchange = () => { updateExtensionRows(); invalidate(); };

                const enabled = select(STATES);
                enabled.value = stateTo(old?.enabled);
                enabled.addEventListener('change', updateExtensionRows);

                const nameNode = el('strong','aio-compact-name',`${name} (${id})`);
                nameNode.title = `${name} (${id})`;
                line.append(el('span','aio-order-position','–'),nameNode,buyLabel,enabled);
                enabled.setAttribute('aria-label', `${name}: Status`);
                const up = button('↑');
                const down = button('↓');
                up.title = 'Erweiterung nach oben verschieben';
                down.title = 'Erweiterung nach unten verschieben';
                up.onclick = () => {
                    if (line.previousElementSibling) extensionList.insertBefore(line, line.previousElementSibling);
                    invalidate();
                };
                down.onclick = () => {
                    if (line.nextElementSibling) extensionList.insertBefore(line.nextElementSibling, line);
                    invalidate();
                };
                const arrows = el('div','aio-compact-arrows');
                const handle = el('span','aio-drag-handle','⠿');
                handle.title = 'Erweiterung ziehen und an gewünschter Stelle ablegen';
                handle.draggable = true;
                handle.addEventListener('dragstart', event => {
                    if (busy || orchestrating) { event.preventDefault(); return; }
                    draggedExtension = line;
                    line.classList.add('aio-dragging');
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain',String(id));
                    if (event.dataTransfer.setDragImage) event.dataTransfer.setDragImage(line,12,12);
                });
                handle.addEventListener('dragend',clearExtensionDrag);
                arrows.append(handle,up,down);
                line.append(arrows);
                up.addEventListener('click',() => { updateExtensionRows(); saveCurrentSettings(); });
                down.addEventListener('click',() => { updateExtensionRows(); saveCurrentSettings(); });
                fragment.append(line);
            }

            extensionList.append(fragment);
            updateExtensionRows();
        }

        // =================================================
        // FAHRZEUGE & PERSONAL
        // =================================================

        const vehiclesPage = pages.get('vehicles');

        vehiclesPage.append(panel(
            'Fahrzeuge & Personal',
            'Der Sollbestand gilt je Wache und Fahrzeugtyp. Gekauft wird nur, was fehlt. Leere Felder bleiben unverändert.'
        ));

        const vehicleList = el('div','aio-compact-list');
        const vehicleCatalogCache = new Map();
        const vehicleCatalogStatus = el('span','aio-muted');
        const vehicleSearch = input('search','Fahrzeug suchen …');
        const vehicleHead = el('div','aio-vehicle aio-table-head');
        for (const title of ['Fahrzeugtyp','Sollbestand','Max. Personal','Besatzung','Personalaktion','']) vehicleHead.append(el('strong','',title));
        const addVehicle = button(
            'Fahrzeugtyp hinzufügen'
        );

        vehiclesPage.append(row(vehicleSearch,vehicleCatalogStatus,addVehicle),vehicleHead,vehicleList);
        vehicleSearch.oninput = () => {
            const query = vehicleSearch.value.trim().toLocaleLowerCase('de');
            for (const line of vehicleList.children) {
                const type = line.querySelector('select');
                line.hidden = Boolean(query && !String(type?.selectedOptions[0]?.textContent ?? '').toLocaleLowerCase('de').includes(query));
            }
        };
        function knownVehicleOptions(type) {
            const options = new Map(KNOWN_VEHICLES.get(Number(type)) ?? []);
            for (const [id,name] of vehicleCatalogCache.get(Number(type)) ?? []) options.set(id,name);
            return options;
        }
        function populateVehicleCatalog() {
            if (!buildingType.value) return;
            const existing = new Set([...vehicleList.children].map(line => line.querySelector('select')?.value).filter(Boolean).map(Number));
            const options = knownVehicleOptions(buildingType.value);
            for (const [id,name] of [...options].sort((a,b)=>a[1].localeCompare(b[1],'de'))) {
                if (!existing.has(id)) addVehicleRow({type:id,name});
            }
            vehicleCatalogStatus.textContent = `${options.size} bekannte Fahrzeugtypen`;
        }
        async function discoverCurrentVehicleCatalog() {
            const type = Number(buildingType.value);
            if (!buildingType.value || vehicleCatalogCache.has(type)) return;
            const candidates = buildingsByType.get(type) ?? [];
            const sample = candidates.find(b=>selectedBuildings.has(Number(b.id))) ?? candidates.find(b=>selectedCenters.has(centerId(b))) ?? candidates[0];
            if (!sample) return;
            vehicleCatalogStatus.textContent = 'Fahrzeugtypen werden ergänzt …';
            try {
                const doc = await fetchPage(`/buildings/${sample.id}/vehicles/new`);
                const options = new Map();
                for (const link of doc.querySelectorAll('section.purchase a[href]')) {
                    const parts = new URL(link.getAttribute('href'),location.origin).pathname.split('/').filter(Boolean);
                    if (parts.length !== 4 || parts[0] !== 'vehicle' || parts[3] !== 'credits' || !Number.isSafeInteger(Number(parts[2]))) continue;
                    const section = link.closest('section.purchase');
                    const id = Number(parts[2]);
                    options.set(id, section.dataset.vehicleName || section.closest('.vehicle_type')?.querySelector('b')?.textContent?.trim() || vehicleTypes.find(x=>x[0]===id)?.[1] || `Fahrzeug ${id}`);
                }
                vehicleCatalogCache.set(type,options);
                if (Number(buildingType.value)===type) { populateVehicleCatalog(); vehicleSearch.oninput(); }
            } catch (error) {
                if (Number(buildingType.value)===type) vehicleCatalogStatus.textContent = 'Fahrzeugmarkt konnte nicht geladen werden. Die Liste zeigt die bekannten Fahrzeugtypen.';
            }
        }

        function addVehicleRow(saved = {}) {
            const available = knownVehicleOptions(buildingType.value);
            const existing = new Set([...vehicleList.children].map(line=>line.querySelector('select')?.value).filter(Boolean).map(Number));
            const options = saved.type != null ? [[saved.type,saved.name ?? available.get(Number(saved.type)) ?? vehicleTypes.find(x=>x[0]===Number(saved.type))?.[1] ?? `Fahrzeug ${saved.type}`]] : [['', 'Fahrzeugtyp wählen'], ...vehicleTypes.filter(([id])=>!existing.has(id))];

            if (
                saved.type != null &&
                !options.some(
                    item =>
                        Number(item[0]) === Number(saved.type)
                )
            ) {
                options.push([
                    saved.type,
                    saved.name ?? `Fahrzeug ${saved.type}`
                ]);
            }

            const type = select(options);
            type.value = saved.type ?? '';

            const count = input(
                'number',
                'Unverändert'
            );

            count.value =
                saved.countByStaff === true
                    ? ''
                    : saved.count ?? '';

            const max = input(
                'number',
                'Unverändert'
            );

            max.value = saved.max ?? '';

            const crew = input(
                'number',
                'Unverändert'
            );

            crew.value = saved.crew ?? '';

            const mode = select(CREW_MODES);
            mode.value = saved.crewMode ?? 'add';

            const remove = button(
                'Entfernen',
                'danger'
            );

            const line = el(
                'div',
                'aio-vehicle'
            );

            line.append(type,count,max,crew,mode,remove);
            for (const [control,label] of [[type,'Fahrzeugtyp'],[count,'Sollbestand'],[max,'Maximalpersonal'],[crew,'Zielbesatzung'],[mode,'Personalaktion']]) control.setAttribute('aria-label',label);
            for (const control of [count,max,crew]) control.placeholder = '–';
            remove.textContent = '×';
            remove.title = 'Fahrzeugzeile entfernen';
            function markVehicleRow() {
                line.classList.toggle('aio-selected-row',[count,max,crew].some(x=>x.value!==''));
            }
            for (const control of [count,max,crew]) control.addEventListener('input',markVehicleRow);
            markVehicleRow();

            remove.onclick = () => {
                line.remove();
                invalidate();
                saveCurrentSettings();
            };

            vehicleList.append(line);
            for (const [id,col] of [['vehicle',1],['max',2],['crew',3],['crew',4]]) line.children[col].classList.toggle('aio-unused-column',!confirmedActions.has(id));
        }

        addVehicle.onclick = () => {
            addVehicleRow();
            invalidate();
        };

        // =================================================
        // VORLAGEN
        // =================================================

        const templatesPage = pages.get('templates');

        templatesPage.append(panel(
            'Vorlagenverwaltung',
            'Konfigurationen speichern und wiederverwenden.'
        ));

        const templatePicker = select([
            ['', 'Neue Vorlage']
        ]);

        const templateName = input(
            'text',
            'Vorlagenname'
        );

        const saveTemplateButton = button(
            'Vorlage speichern',
            'success'
        );

        const deleteTemplateButton = button(
            'Vorlage löschen',
            'danger'
        );

        const bepolPreset = button(
            'BePo-Verband übernehmen'
        );

        templatesPage.append(
            row(
                field('Vorlage', templatePicker),
                field('Name', templateName)
            ),
            row(
                saveTemplateButton,
                deleteTemplateButton,
                bepolPreset
            )
        );

        const centralPrefix = input('text', 'z. B. BePol');
        const centralStaff = input('number', 'Unverändert');
        const centralHiring = input('checkbox');
        const centralSave = button('Gebäudetyp-Einstellungen speichern', 'success');
        const centralLoad = button('Gespeicherte Einstellungen laden');
        const centralTypeLabel = el('p', 'aio-muted');
        templatesPage.prepend(panel('Zentrale Einstellungen je Gebäudetyp',
            'Wähle unter „Einstellungen“ den Gebäudetyp und lege dort Ausbaustufe, Erweiterungen und Fahrzeugbestand fest.'),
            centralTypeLabel, row(field('Namenspräfix', centralPrefix),
            field('Soll-Personal', centralStaff), field('Automatische Werbung', centralHiring)), row(centralSave, centralLoad));
        function applyCentralSettings() {
            const type = buildingType.value;
            const cfg = centralSettings[type];
            centralTypeLabel.textContent = `Gebäudetyp: ${buildingType.selectedOptions[0]?.textContent ?? '–'}`;
            centralPrefix.value = cfg?.prefix ?? (type === '11' ? 'BePol' : FALLBACK_BUILDINGS.get(Number(type)) ?? '');
            centralStaff.value = cfg?.staff ?? '';
            centralHiring.checked = Boolean(cfg?.hiring);
            targetLevel.value = cfg?.level ?? '';
            buildingState.value = stateTo(cfg?.enabled);
            vehicleList.replaceChildren();
            for (const rule of cfg?.vehicles ?? []) addVehicleRow(rule);
            populateVehicleCatalog();
            drawExtensions(cfg?.extensions ?? []);
            toolsStaffTarget.value = cfg?.staff ?? '';
            toolsAutomatic.checked = Boolean(cfg?.hiring);
            clearToolPreview();
            invalidate();
        }
        centralLoad.onclick = applyCentralSettings;
        centralSave.onclick = async () => {
            try {
                const cfg = {...readTemplate(), prefix: centralPrefix.value.trim(), staff: numeric(centralStaff), hiring: centralHiring.checked};
                const next = {...centralSettings, [cfg.type]: cfg};
                await GM.setValue(centralKey, next);
                centralSettings = next;
                toolsStaffTarget.value = cfg.staff ?? '';
                toolsAutomatic.checked = cfg.hiring;
                invalidate();
                clearToolPreview();
                log('Gebäudetyp-Einstellungen gespeichert.');
            } catch (error) { moduleError('Zentrale Einstellungen', 'Speichern', error); }
        };
        function refreshTemplatePicker(chosen = '') {
            templatePicker.replaceChildren();

            const blank = el(
                'option',
                '',
                'Neue Vorlage'
            );

            blank.value = '';
            templatePicker.append(blank);

            for (
                const [id, template]
                of Object.entries(templates).sort(
                    (a, b) =>
                        String(a[1].name).localeCompare(
                            String(b[1].name),
                            'de'
                        )
                )
            ) {
                const option = el(
                    'option',
                    '',
                    template.name
                );

                option.value = id;
                templatePicker.append(option);
            }

            templatePicker.value = chosen;
        }

        function readTemplate() {
            if (!buildingType.value) {
                throw new Error(
                    'Bitte Gebäudetyp auswählen.'
                );
            }

            const vehicleRules = [
                ...vehicleList.children
            ].map(line => {
                const [type, mode] =
                    line.querySelectorAll('select');

                const [
                    countInput,
                    maxInput,
                    crewInput
                ] = line.querySelectorAll(
                    'input[type="number"]'
                );

                if (!type.value && [countInput,maxInput,crewInput].every(x=>x.value==='')) return null;
                if (!type.value) throw new Error('Fahrzeugtyp fehlt in einer Zeile.');

                const count = numeric(countInput);
                const max = numeric(maxInput);
                const crew = numeric(crewInput);

                if (
                    max != null &&
                    crew != null &&
                    crew > max
                ) {
                    throw new Error(
                        'Zielbesatzung größer als Maximalpersonal.'
                    );
                }

                return {
                    type: Number(type.value),
                    name:
                        type.selectedOptions[0].textContent,
                    count,
                    max,
                    crew,
                    crewMode: mode.value
                };
            }).filter(item => item && (
                item.count != null || item.max != null || item.crew != null
            ));

            if (
                new Set(
                    vehicleRules.map(item => item.type)
                ).size !== vehicleRules.length
            ) {
                throw new Error(
                    'Doppelter Fahrzeugtyp.'
                );
            }

            const extensionRules = [
                ...extensionList.children
            ].filter(node =>
                node.dataset.type != null
            ).map(node => {
                const buy = node.querySelector(
                    'input[type="checkbox"]'
                );

                const enabled =
                    node.querySelector('select');

                const type = Number(
                    node.dataset.type
                );

                return {
                    type,
                    name: extName(
                        buildingType.value,
                        type
                    ),
                    buy: buy.checked,
                    enabled: stateFrom(enabled)
                };
            }).filter(item =>
                item.buy ||
                item.enabled != null
            );

            return {
                name: templateName.value.trim(),
                type: Number(buildingType.value),
                level: numeric(targetLevel),
                enabled: stateFrom(buildingState),
                extensions: extensionRules,
                vehicles: vehicleRules
            };
        }

        function loadTemplate() {
            const template =
                templates[templatePicker.value];

            templateName.value =
                template?.name ?? '';

            buildingType.value =
                template?.type ?? '';

            targetLevel.value =
                template?.level ?? '';

            buildingState.value =
                stateTo(template?.enabled);

            selectedBuildings.clear();
            stationPageIndex = 0;

            vehicleList.replaceChildren();

            for (
                const rule
                of template?.vehicles ?? []
            ) {
                addVehicleRow(rule);
            }

            drawExtensions(
                template?.extensions ?? []
            );

            drawStations();
            invalidate();
        }

        templatePicker.onchange = loadTemplate;

        saveTemplateButton.onclick = async () => {
            try {
                const template = readTemplate();

                if (!template.name) {
                    throw new Error(
                        'Vorlagenname fehlt.'
                    );
                }

                const id =
                    templatePicker.value ||
                    crypto.randomUUID();

                const updated = {
                    ...templates,
                    [id]: template
                };

                await GM.setValue(
                    templatesKey,
                    updated
                );

                templates = updated;
                refreshTemplatePicker(id);

                log(
                    `Vorlage gespeichert: ${template.name}`
                );
            } catch (error) {
                moduleError('Vorlagen', 'Speichern', error);
            }
        };

        deleteTemplateButton.onclick = async () => {
            const id = templatePicker.value;

            if (
                !id ||
                !window.confirm('Vorlage löschen?')
            ) {
                return;
            }

            try {
                const updated = { ...templates };
                delete updated[id];
                await GM.setValue(templatesKey, updated);
                templates = updated;
                refreshTemplatePicker();
                loadTemplate();
                log('Vorlage gelöscht.');
            } catch (error) {
                moduleError('Vorlagen', 'Löschen', error);
            }
        };

        bepolPreset.onclick = () => {
            templatePicker.value = '';
            loadTemplate();

            buildingType.value = '11';
            templateName.value = 'BePo-Verband';

            addVehicleRow({
                type: 50,
                name: 'GruKw',
                count: null,
                max: 1,
                crewMode: 'both'
            });

            drawExtensions();
            drawStations();

            invalidate();
            showTab('vehicles');
        };

        // =================================================
        // ABLAUFANZEIGE
        // =================================================

        const runPage = pages.get('run');
        const corePhaseIds = ['level', 'extensions', 'state', 'vehicle', 'max', 'crew'];
        const queuedCorePhases = new Set();
        const queuedManualModules = new Set();
        const manualModules = new Map();
        let previewScope = null;

        runPage.append(panel(
            'Gesamtlauf',
            'Mit „Gesamtvorschau“ prüfst du die Aufträge. Erst „Gesamtlauf starten“ führt sie aus.'
        ));
        const queuedModulesText = el('p', 'aio-muted', 'Noch keine Module hinzugefügt.');
        const totalProgressText = el('p', 'aio-muted');
        const totalProgressBar = el('div', 'aio-preview-progress');
        const totalProgressFill = el('div', 'aio-preview-fill');
        totalProgressBar.append(totalProgressFill);
        totalProgressBar.hidden = true;
        runPage.append(queuedModulesText, totalProgressText, totalProgressBar);

        function scopedTemplate(template, phases) {
            if (!template || !phases) return template;
            return {
                ...template,
                level: phases.has('level') ? template.level : null,
                extensions: phases.has('extensions') ? template.extensions : [],
                enabled: phases.has('state') ? template.enabled : null,
                vehicles: phases.has('vehicle') || phases.has('max') ||
                    phases.has('crew')
                    ? template.vehicles.map(rule => ({
                        ...rule,
                        count: phases.has('vehicle') ? rule.count : null,
                        max: phases.has('max') ? rule.max : null,
                        crew: phases.has('crew') ? rule.crew : null
                    })).filter(rule => rule.count != null ||
                        rule.max != null || rule.crew != null)
                    : []
            };
        }

        function updateQueuedModules() {
            const names = corePhaseIds.filter(id => queuedCorePhases.has(id))
                .map(id => PHASES.find(phase => phase.id === id).title);
            if (recruitEnabled.checked) names.push('Personal verschieben');
            for (const id of queuedManualModules) {
                names.push(manualModules.get(id)?.title ?? id);
            }
            queuedModulesText.textContent = names.length
                ? `Im Gesamtlauf: ${names.join(' · ')}`
                : 'Noch keine Module hinzugefügt.';
            if (typeof syncConfigurationSelection === 'function') syncConfigurationSelection();
            drawSummary();
            invalidate();
        }

        for (const id of corePhaseIds) {
            const title = PHASES.find(phase => phase.id === id).title;
            const preview = button('Vorschau');
            const run = button('Starten', 'primary');
            const add = button('Zum Gesamtlauf');
            const feedback = el('p', 'aio-muted', 'Noch keine Vorschau.');
            run.disabled = true;
            preview.onclick = async () => {
                previewScope = new Set([id]);
                await previewButton.onclick();
                run.disabled = !prepared || preparedScope !== id;
                feedback.textContent = preparedScope === id
                    ? planText.textContent : 'Vorschau fehlgeschlagen. Protokoll prüfen.';
                startButton.disabled = true;
            };
            run.onclick = async () => {
                if (!prepared || preparedScope !== id) return;
                await startButton.onclick();
            };
            add.onclick = () => {
                if (queuedCorePhases.has(id)) queuedCorePhases.delete(id);
                else queuedCorePhases.add(id);
                add.textContent = queuedCorePhases.has(id)
                    ? 'Aus Gesamtlauf entfernen' : 'Zum Gesamtlauf';
                updateQueuedModules();
            };
            coreModuleControls.set(id, { preview, run, add });
            const target = id === 'level' || id === 'state'
                ? pages.get('buildings')
                : id === 'extensions' ? pages.get('extensions')
                : pages.get('vehicles');
            target.append(panel(title,
                id === 'max' || id === 'crew'
                    ? 'Die Vorgabe gilt je Fahrzeug.'
                    : 'Die Vorschau zeigt, wo noch etwas zu tun ist.'),
                row(preview, run, add), feedback);
        }

        const summary = el(
            'div',
            'aio-summary'
        );

        const phaseText = el(
            'p',
            'aio-phase',
            'Bereit'
        );

        const planText = el(
            'p',
            'aio-muted'
        );

        runPage.append(
            summary,
            phaseText,
            planText
        );

        // Planung verwendet ausschließlich die Daten der Gesamtvorschau.
        const schedule = el('div', 'aio-schedule');
        const liveStep = el('div', 'aio-live-step');
        const moduleList = el('div');
        const issueList = el('div');
        schedule.hidden = true;
        schedule.append(liveStep, moduleList, issueList);
        runPage.append(schedule);
        const boards = new Map();
        let currentModule = '', workingOn = '';

        function planGroups(id, core, snapshot) {
            const groups = new Map();
            const template = core?.template;
            const jobs = core?.jobs ?? [];
            const names = new Map(vehicleTypes);
            const vt = type => names.get(Number(type)) ?? 'Typ ' + type;
            function group(name, unit = '', size = core?.ids.length) {
                if (!groups.has(name)) groups.set(name, { name, unit, size, sites: new Map(), amount: 0 });
                const g = groups.get(name);
                return (site, detail = '', count = 1) => {
                    const key = Number(site);
                    if (!g.sites.has(key)) g.sites.set(key, []);
                    g.sites.get(key).push(detail);
                    g.amount += count;
                };
            }
            if (id === 'level' && template?.level != null) {
                const add = group('Auf Stufe ' + template.level);
                for (const j of jobs) if (j.level != null && !j.checkLevel)
                    add(j.id, 'Stufe ' + levelOf(buildingById.get(j.id)) + ' → ' + j.level);
                for (const j of jobs) if (j.checkLevel) group('Stufe vor Ort prüfen')(j.id);
            } else if (id === 'extensions') {
                const buy = rule => group(rule.name + ' · kaufen');
                const toggle = rule => group(rule.name + (rule.enabled ? ' · aktivieren' : ' · deaktivieren'));
                for (const rule of template?.extensions ?? []) {
                    if (rule.buy) buy(rule);
                    if (rule.enabled != null) toggle(rule);
                }
                for (const j of jobs) {
                    for (const rule of j.extensionsBuy) buy(rule)(j.id);
                    for (const rule of j.extensionsState) toggle(rule)(j.id);
                    for (const rule of j.checkExtensions) group(rule.name + ' · Bestand prüfen')(j.id);
                }
            } else if (id === 'state' && template?.enabled != null) {
                const add = group(template.enabled ? 'Aktivieren' : 'Deaktivieren');
                for (const j of jobs) {
                    if (j.checkEnabled) group('Status prüfen')(j.id);
                    else if (j.buildingEnabled != null) add(j.id);
                }
            } else if (id === 'vehicle') {
                const buy = rule => group(rule.name + ' · Soll ' + (rule.target ?? rule.count), 'Fahrzeuge');
                for (const rule of template?.vehicles ?? []) if (rule.count != null) buy(rule);
                for (const j of jobs) for (const p of j.purchases)
                    buy(p)(j.id, p.before + ' → ' + p.target + ' (+' + p.missing + ')', p.missing);
            } else if (id === 'crew' || id === 'max') {
                const key = id === 'max' ? 'max' : 'crew';
                for (const j of jobs) {
                    for (const t of j.personnel) if (t[key + 'Needed'])
                        group(t.name + ' · Soll ' + t[key + 'Target'], 'Fahrzeuge')(j.id, '#' + t.vehicleId);
                    for (const rule of j.personnelAfterPurchase) if (rule[key] != null)
                        group(rule.name + ' · nach Kauf prüfen', 'Fahrzeuge')(j.id, 'Soll ' + rule[key],
                            j.purchases.find(p => p.type === rule.type)?.missing ?? 0);
                }
            } else if (id === 'recruit' && core?.recruitment) {
                const { config, targets, selectedTargetIds, needs } = core.recruitment;
                const add = label => group(label, 'Personen', selectedTargetIds.length);
                if (config.mode === 'mixed') {
                    for (const goal of config.goals) add(goal.label);
                    for (const [site, missing] of needs) for (const goal of missing)
                        add(goal.label)(site, '+' + goal.target, goal.target);
                } else {
                    const move = add('Ohne Ausbildung · Ziel ' + config.target);
                    for (const t of targets) {
                        if (t.personal_count == null || !Number.isFinite(Number(t.personal_count)))
                            group('Personalbestand prüfen', '', selectedTargetIds.length)(t.id);
                        else {
                            const n = config.target - Number(t.personal_count);
                            move(t.id, '+' + n, n);
                        }
                    }
                }
            } else if (snapshot) {
                const rows = snapshot.plan ?? snapshot.tasks ?? snapshot.targets ?? [];
                const manual = (name, unit = '') => group(name, unit, null);
                for (const t of rows) {
                    if (id === 'refit') manual(vt(snapshot.type) + ' · umrüsten', 'Fahrzeuge')(t.building, '#' + t.id);
                    else if (id === 'vehicleDelete' || id === 'vehicleStatus')
                        manual(vt(t.type) + (id === 'vehicleDelete' ? ' · löschen' : ' · FMS ' + t.target),
                            'Fahrzeuge')(t.buildingId, t.name + ' (#' + t.id + ')');
                    else if (id === 'sharing') manual((t.type === 'cells' ? 'Zellen' : 'Krankenhaus') + (snapshot.config.mode === 'share' ? ' · freigeben' : ' · zurückziehen'))(t.id);
                    else if (id === 'quickSettings') manual('Leitstellen ändern')(t.id,
                        (t.deactivate ? 'Inaktiv' : 'Aktiv') + (t.ownArea ? ' · eigene Einsätze' : ''));
                    else manual('Geplante Änderungen')(t.id, [t.before, t.after].filter(Boolean).join(' → '));
                }
                if (id === 'trailer') {
                    for (const t of snapshot.result.plan)
                        manual('Zugfahrzeug zuweisen', 'Anhänger')(t.buildingId, t.name + ' → #' + t.towId);
                    for (const t of snapshot.result.blocked)
                        manual('Kein freies Zugfahrzeug', 'Anhänger')(t.buildingId, t.name);
                }
            }
            return [...groups.values()];
        }

        // Große Auswahlen erst beim Öffnen und seitenweise in den DOM übernehmen.
        function planDetails(title, columns, rows, cls = '') {
            const wrap = el('details', 'aio-plan-details ' + cls);
            const label = el('summary', '', title);
            const body = el('div', 'aio-plan-scroll');
            wrap.append(label, body);
            let shown = 0;
            const more = button('Weitere 100 anzeigen');
            const table = el('table', 'aio-quick-table');
            const head = el('tr');
            for (const col of columns) head.append(el('th', '', col));
            const data = el('tbody');
            table.append(head, data);
            body.append(table, more);
            function draw(limit) {
                while (shown < Math.min(limit, rows.length)) {
                    const tr = el('tr');
                    for (const value of rows[shown++]) tr.append(el('td', '', String(value || '–')));
                    data.append(tr);
                }
                more.hidden = shown >= rows.length;
            }
            more.onclick = () => draw(shown + 100);
            wrap.ontoggle = () => { if (wrap.open) draw(Math.max(100, shown)); };
            return { wrap, label, update() { if (wrap.open) draw(Math.max(100, shown)); } };
        }

        function showDemand(board, groups) {
            board.demand.replaceChildren();
            for (const g of groups) {
                const count = fmt(g.sites.size) + (g.size == null ? '' : ' / ' + fmt(g.size));
                const sites = board.id === 'quickSettings' ? ' Leitstellen' : ' Wachen';
                const title = g.name + ' · ' + count + sites + (g.unit ? ' · ' + fmt(g.amount) + ' ' + g.unit : '');
                if (!g.sites.size) board.demand.append(el('div', 'aio-muted', title));
                else {
                    const rows = Array.from(g.sites, ([site, items]) =>
                        [buildingLabel(site), items.filter(Boolean).join(', ') || g.name]);
                    board.demand.append(planDetails(title, ['Wache / Leitstelle', 'Auftrag'], rows).wrap);
                }
            }
        }

        function paintBoard(row) {
            const b = boards.get(row.id);
            if (!b) return;
            const state = row.status === 'warning' ? 'failed' : row.status;
            const status = {running:'Läuft', pending:'Wartet', stopped:'Angehalten',
                done:'Fertig', failed:'Fehler', skipped:'Kein Bedarf', blocked:'Nicht gestartet'}[state] ?? state;
            if (state === 'running' && b.startedAt == null) b.startedAt = performance.now();
            b.total = row.total;
            b.processed = Math.min(row.total, row.done + (row.errors || 0));
            b.node.dataset.state = state;
            b.badge.textContent = status;
            b.count.textContent = fmt(row.done) + ' / ' + fmt(row.total) + ' ' + b.unit + ' erfolgreich' +
                (row.errors ? ' · ' + fmt(row.errors) + ' Fehler' : '') + (row.note ? ' · ' + row.note : '');
            b.bar.style.width = (row.total ? Math.min(100, 100 * row.done / row.total) : 0) + '%';
        }

        function buildSchedule(plan) {
            boards.clear();
            moduleList.replaceChildren();
            issueList.replaceChildren();
            schedule.hidden = false;
            liveStep.textContent = 'Klappe eine Zeile auf, um die betroffenen Wachen zu sehen. Oben im Modul siehst du, wie viele Aufträge erfolgreich waren.';
            const core = plan.coreSnapshot;
            function add(id, title, unit, total, snapshot) {
                const node = el('section', 'aio-plan-module');
                const head = el('div', 'aio-plan-head');
                const count = el('span');
                const badge = el('strong');
                const track = el('div', 'aio-plan-track');
                const bar = el('div');
                const demand = el('div', 'aio-plan-demand');
                head.append(el('strong', '', (boards.size + 1) + '. ' + title), count, badge);
                track.append(bar);
                node.append(head, track, demand);
                moduleList.append(node);
                const b = { id, title, unit, node, count, badge, bar, demand, issues: [], total, ok: 0, failed: 0 };
                boards.set(id, b);
                showDemand(b, planGroups(id, core, snapshot));
                if (id === 'recruit' && core?.recruitSkippedReason) demand.append(el('div', '', core.recruitSkippedReason));
                const later = core?.phaseIds.includes('vehicle') && (['trailer','vehicleStatus'].includes(id) ||
                    (['crew','max'].includes(id) && core.jobs.some(j =>
                        j.personnelAfterPurchase.some(rule => rule[id] != null))));
                if (later) demand.append(el('div', 'aio-muted', 'Nach dem Fahrzeugkauf wird die Anzahl neu berechnet.'));
                paintBoard({ id, total, done: 0, status: total || later ? 'pending' : 'skipped' });
            }
            for (const p of PHASES) if (queuedCorePhases.has(p.id) || (p.id === 'recruit' && recruitEnabled.checked))
                add(p.id, p.title, p.unit, core?.phaseIds.includes(p.id) ? progressCards[p.id].total : 0);
            for (const m of plan.manual) add(m.id, m.title,
                m.id === 'quickSettings' ? 'Leitstellen' : m.id === 'trailer' ? 'Anhänger' :
                m.id.startsWith('vehicle') || m.id === 'refit' ? 'Fahrzeuge' : 'Wachen', m.count, m.snapshot);
            for (const issue of core?.recruitment?.issues ?? []) {
                planIssue('recruit', issue.id, 'Vorschau – Wache übersprungen', issue.reason, true);
            }
        }

        function planIssue(id, site, task, reason, preview = false) {
            if (!scheduleRunning && !preview) return;
            const b = boards.get(id);
            const owner = b ?? globalIssues;
            owner.issues.push([site ? buildingLabel(site) : 'Gesamtlauf', task, reason]);
            if (!owner.details) {
                owner.details = planDetails('', ['Wache / Leitstelle', 'Schritt / Fahrzeug', 'Grund'], owner.issues, 'aio-plan-errors');
                (b?.node ?? issueList).append(owner.details.wrap);
            }
            owner.details.label.textContent = (b?.title ?? 'Gesamtlauf') + ' · ' + fmt(owner.issues.length) + ' Fehlerdetails';
            owner.details.update();
        }

        let globalIssues = { issues: [] };
        function planStep(id, site, task) {
            if (!scheduleRunning) return;
            if (id !== currentModule) planText.textContent = '';
            currentModule = id;
            workingOn = task;
            const title = boards.get(id)?.title;
            liveStep.textContent = [title, site && buildingLabel(site), task === title ? '' : task]
                .filter(Boolean).join(' · ');
        }

        // Die Schätzung beginnt bei jedem Modul neu. Künftige Module haben noch keine Messwerte.
        function moduleProgressText(board, now) {
            if (!board || board.node.dataset.state !== 'running' || !board.total) return '';
            const { processed, total, unit, startedAt } = board;
            const label = 'Aktuelles Modul · ' + fmt(processed) + ' / ' + fmt(total) + ' ' + unit + ' bearbeitet';
            if (processed >= total) return label;
            if (processed < Math.min(3, total - 1) || !processed || startedAt == null)
                return label + ' · Restzeit wird ermittelt';
            const seconds = (now - startedAt) / 1000 / processed * (total - processed);
            return label + ' · Restzeit im Modul ca. ' + durationText(Math.max(1, seconds));
        }

        function manualDone(id, ok, errors) {
            if (!scheduleRunning) return;
            const b = boards.get(id);
            if (!b) return;
            b.ok = ok;
            b.failed = errors;
            paintBoard({ id, done: ok, total: b.total, errors, status: 'running' });
        }


        function drawSummary() {
            summary.replaceChildren();

            for (
                const [label, value]
                of [
                    ['Leitstellen', selectedCenters.size],
                    ['Wachen', selectedBuildings.size],
                    [
                        'Gebäudetyp',
                        buildingType.selectedOptions[0]
                            ?.textContent ??
                            'Nicht gewählt'
                    ],
                    [
                        'Module im Gesamtlauf',
                        queuedCorePhases.size + queuedManualModules.size + Number(recruitEnabled.checked)
                    ]
                ]
            ) {
                const item = el(
                    'div',
                    'aio-summary-item'
                );

                item.append(
                    el('small', '', label),
                    el(
                        'strong',
                        '',
                        String(value)
                    )
                );

                summary.append(item);
            }
        }

        function setPhase(message) {
            if (scheduleRunning) return;
            phaseText.textContent = message;
            setStatus(message);
        }

        // =================================================
        // SOLL-IST-ARBEITSPLAN
        // =================================================

        function needsCrew(current, target, mode) {
            if (current == null) {
                return true;
            }

            if (mode === 'add') {
                return current < target;
            }

            if (mode === 'remove') {
                return current > target;
            }

            return current !== target;
        }

        function personalTask(
            vehicle,
            rule,
            buildingId,
            isNew = false
        ) {
            const maxCurrent = vehicleMax(vehicle);
            const crewCurrent = vehicleCrew(vehicle);

            const maxNeeded =
                rule.max != null &&
                (
                    maxCurrent == null ||
                    maxCurrent !== rule.max
                );

            const crewNeeded =
                rule.crew != null &&
                needsCrew(
                    crewCurrent,
                    rule.crew,
                    rule.crewMode ?? 'add'
                );

            if (!maxNeeded && !crewNeeded) {
                return null;
            }

            return {
                buildingId,
                vehicleId: Number(vehicle.id),
                vehicleType: rule.type,
                name: rule.name,
                maxTarget: rule.max,
                crewTarget: rule.crew,
                crewMode: rule.crewMode ?? 'add',
                maxNeeded,
                crewNeeded,
                maxUnknown: maxCurrent == null,
                crewUnknown: crewCurrent == null,
                isNew
            };
        }

        /* Personal allein erzeugt keine Gebäude- oder Kaufphase. */

        function hasPhaseOneWork(job) {
            return Boolean(
                job.level != null ||
                job.checkLevel ||
                job.extensionsBuy.length ||
                job.extensionsState.length ||
                job.checkExtensions.length ||
                job.buildingEnabled != null ||
                job.checkEnabled ||
                job.purchases.length
            );
        }

        function hasPersonnelWork(job) {
            return Boolean(
                job.personnel.length ||
                job.personnelAfterPurchase.length
            );
        }

        function jobNeedsStage(job, stage) {
            switch (stage) {
                case 'level':
                    return job.level != null || job.checkLevel;
                case 'extensions':
                    return Boolean(
                        job.extensionsBuy.length ||
                        job.extensionsState.length ||
                        job.checkExtensions.length
                    );
                case 'state':
                    return job.buildingEnabled != null || job.checkEnabled;
                case 'vehicle':
                    return job.purchases.length > 0;
                default:
                    return false;
            }
        }

        const BUILDING_STAGES = [
            'level', 'extensions', 'state', 'vehicle'
        ];

        function phaseIdsForPlan(jobs, lists) {
            const ids = BUILDING_STAGES.filter(stage =>
                lists.buildingJobs.some(job => jobNeedsStage(job, stage))
            );
            const afterPurchase = jobs.flatMap(job =>
                job.personnelAfterPurchase
            );

            if (lists.maxTasks.length ||
                afterPurchase.some(rule => rule.max != null)) {
                ids.push('max');
            }

            if (lists.crewTasks.length ||
                afterPurchase.some(rule => rule.crew != null)) {
                ids.push('crew');
            }

            return ids;
        }

        function buildJob(building, template) {
            const id = Number(building.id);

            if (
                Number(building.building_type) !==
                template.type
            ) {
                throw new Error(
                    `${building.caption}: Falscher Gebäudetyp.`
                );
            }

            const job = {
                id,
                level: null,
                checkLevel: false,
                extensionsBuy: [],
                extensionsState: [],
                checkExtensions: [],
                buildingEnabled: null,
                checkEnabled: false,
                purchases: [],
                existingVehicleIds: {},
                personnel: [],
                personnelAfterPurchase: [],
                description: [],
                hasPhaseOne: false,
                hasPersonnel: false,
                hasWork: false
            };

            if (template.level != null) {
                const current = levelOf(building);

                if (current == null) {
                    job.level = template.level;
                    job.checkLevel = true;

                    job.description.push(
                        `Ausbaustufe prüfen · Soll ${template.level}`
                    );
                } else if (current < template.level) {
                    job.level = template.level;

                    job.description.push(
                        `Ausbaustufe: ${current} → ${template.level}`
                    );
                }
            }

            for (const rule of template.extensions) {
                if (!Array.isArray(building.extensions)) {
                    job.checkExtensions.push({
                        ...rule
                    });

                    job.description.push(
                        `${rule.name}: Istzustand prüfen`
                    );

                    continue;
                }

                const current = extension(
                    building,
                    rule.type
                );

                if (!current) {
                    if (rule.buy) {
                        job.extensionsBuy.push({
                            ...rule
                        });

                        job.description.push(
                            `${rule.name}: Kaufen`
                        );

                        if (rule.enabled != null) {
                            job.extensionsState.push({
                                ...rule
                            });
                        }
                    }

                    continue;
                }

                if (rule.enabled != null) {
                    if (
                        typeof current.enabled !==
                        'boolean'
                    ) {
                        job.checkExtensions.push({
                            ...rule
                        });

                        job.description.push(
                            `${rule.name}: Status prüfen`
                        );
                    } else if (
                        current.enabled !== rule.enabled
                    ) {
                        job.extensionsState.push({
                            ...rule
                        });

                        job.description.push(
                            `${rule.name}: ` +
                            (
                                rule.enabled
                                    ? 'Aktivieren'
                                    : 'Deaktivieren'
                            )
                        );
                    }
                }
            }

            if (template.enabled != null) {
                if (
                    typeof building.enabled !==
                    'boolean'
                ) {
                    job.checkEnabled = true;
                    job.buildingEnabled =
                        template.enabled;

                    job.description.push(
                        'Gebäudestatus prüfen'
                    );
                } else if (
                    building.enabled !==
                    template.enabled
                ) {
                    job.buildingEnabled =
                        template.enabled;

                    job.description.push(
                        template.enabled
                            ? 'Gebäude aktivieren'
                            : 'Gebäude deaktivieren'
                    );
                }
            }

            for (const rule of template.vehicles) {
                const existing = vehiclesOf(
                    id,
                    rule.type
                );

                job.existingVehicleIds[rule.type] =
                    existing.map(vehicle =>
                        Number(vehicle.id)
                    );

                if (rule.count != null) {
                    const missing = Math.max(
                        0,
                        Number(rule.count) -
                            existing.length
                    );

                    if (missing > 0) {
                        job.purchases.push({
                            type: rule.type,
                            name: rule.name,
                            before: existing.length,
                            missing,
                            target: Number(rule.count)
                        });

                        job.description.push(
                            `${rule.name}: ` +
                            `${existing.length} → ${rule.count} · ` +
                            `${missing} kaufen`
                        );
                    }
                }

                if (
                    rule.max == null &&
                    rule.crew == null
                ) {
                    continue;
                }

                for (const vehicle of existing) {
                    const task = personalTask(
                        vehicle,
                        rule,
                        id,
                        false
                    );

                    if (task) {
                        job.personnel.push(task);
                    }
                }

                if (
                    rule.count != null &&
                    Number(rule.count) >
                        existing.length
                ) {
                    job.personnelAfterPurchase.push({
                        ...rule
                    });
                }
            }

            const maxTasks = job.personnel.filter(
                task => task.maxNeeded
            ).length;

            const crewTasks = job.personnel.filter(
                task => task.crewNeeded
            ).length;

            if (maxTasks) {
                job.description.push(
                    `Maximalpersonal: ${maxTasks} vorhandene Fahrzeuge`
                );
            }

            if (crewTasks) {
                job.description.push(
                    `Personalzuweisung: ${crewTasks} vorhandene Fahrzeuge`
                );
            }

            if (job.personnelAfterPurchase.length) {
                job.description.push(
                    'Neue Fahrzeuge nach Kaufbestätigung prüfen'
                );
            }

            job.hasPhaseOne = hasPhaseOneWork(job);
            job.hasPersonnel = hasPersonnelWork(job);

            job.hasWork =
                job.hasPhaseOne ||
                job.hasPersonnel;

            return job;
        }

        /* Gebäude-/Kaufaufträge und konkrete Personalaufträge
         * bleiben getrennt. Neue Fahrzeuge werden nach erfolgreicher
         * Kaufbestätigung ergänzt. */

        function splitPlan(jobs) {
            const buildingJobs = jobs.filter(
                job => job.hasPhaseOne
            );

            const maxTasks = [];
            const crewTasks = [];

            for (const job of jobs) {
                for (const task of job.personnel) {
                    if (task.maxNeeded) {
                        maxTasks.push(task);
                    }

                    if (task.crewNeeded) {
                        crewTasks.push(task);
                    }
                }
            }

            return {
                buildingJobs,
                maxTasks,
                crewTasks
            };
        }

        // =================================================
        // VORSCHAU
        // =================================================

        previewButton.onclick = async () => {
            if (busy) return;

            invalidate();
            setBusy(true);
            drawSummary();
            let previewStep = 'Einstellungen prüfen';

            try {
                const activePhases = previewScope ?? new Set(queuedCorePhases);
                const includeRecruit = previewScope
                    ? previewScope.has('recruit')
                    : recruitEnabled.checked;
                let template = activePhases.size
                    ? scopedTemplate(readTemplate(), activePhases) : null;
                if (template && template.level == null &&
                    template.enabled == null &&
                    !template.extensions.length && !template.vehicles.length) {
                    if (!includeRecruit) {
                        throw new Error(
                            'Keine Gebäude-, Erweiterungs- oder Fahrzeugaktion ' +
                            'gewählt. Einstellungen prüfen und Vorschau neu erstellen.'
                        );
                    }
                    template = null;
                }
                const ids = [...selectedBuildings];

                if (!selectedCenters.size) {
                    throw new Error(
                        'Keine Leitstelle ausgewählt.'
                    );
                }

                if (!ids.length) {
                    throw new Error(
                        'Keine Wache ausgewählt.'
                    );
                }

                clearLog();
                resetPhases();
                showPhaseCards([]);

                log(
                    '--- API-v2-Abgleich vor der Vorschau ---'
                );

                previewStep = 'Gebäude-API abgleichen';
                await loadBuildings(true);

                if (template?.vehicles.length) {
                    previewStep = 'Fahrzeug-API abgleichen';
                    await previewVehicles();
                }

                if (template) {
                const valid = new Set(
                    (
                        buildingsByType.get(
                            template.type
                        ) ?? []
                    ).filter(building =>
                        selectedCenters.has(
                            centerId(building)
                        )
                    ).map(building =>
                        Number(building.id)
                    )
                );

                if (
                    ids.some(id => !valid.has(id))
                ) {
                    throw new Error(
                        'Wachenauswahl stimmt nicht mit Leitstellen überein.'
                    );
                }
                }

                log(
                    '--- Offene Aufträge je Wache ---'
                );

                const jobs = [];
                let skipped = 0;
                let errors = 0;
                let shown = 0;

                setPreviewProgress(
                    0,
                    ids.length
                );
                previewStep = 'ausgewählte Wachen auswerten';

                for (
                    let index = 0;
                    index < ids.length;
                    index++
                ) {
                    const id = ids[index];

                    try {
                        const building =
                            buildingById.get(id);

                        if (!building) {
                            throw new Error(
                                `${buildingLabel(id)} fehlt im Cache.`
                            );
                        }

                        const job = template
                            ? buildJob(building, template)
                            : null;

                        if (job?.hasWork) {
                            jobs.push(job);

                            if (shown < DETAIL_LIMIT) {
                                log(
                                    `\n${buildingLabel(id)}:\n  ` +
                                    job.description.join(
                                        '\n  '
                                    )
                                );

                                shown++;
                            }
                        } else {
                            skipped++;
                        }
                    } catch (error) {
                        errors++;

                        log(
                            `FEHLER Vorschau · Wache ${buildingLabel(id)}: ` +
                            error.message
                        );
                    }

                    if (
                        (index + 1) % PREVIEW_BATCH ===
                            0 ||
                        index === ids.length - 1
                    ) {
                        setPreviewProgress(
                            index + 1,
                            ids.length
                        );

                        await yieldUI();
                    }
                }

                if (errors) {
                    throw new Error(
                        `${errors} Wachen konnten nicht ausgewertet werden.`
                    );
                }

                // Nur Wachen mit offenen Gebäude-/Kaufaktionen vormerken.
                const lists = splitPlan(jobs);
                const phaseIds = phaseIdsForPlan(jobs, lists);
                let recruitment = null;
                let recruitSkippedReason = '';
                if (includeRecruit) {
                    previewStep = 'Personalverschiebung planen';
                    const wantedType = Number(recruitType.value);
                    const matching = selectedToolBuildings().some(building =>
                        Number(building.building_type) === wantedType);
                    if (template && !matching) {
                        recruitSkippedReason =
                            'Personalverschiebung nicht eingeplant: ' +
                            `Als Ziel sind ${recruitType.selectedOptions[0]
                                ?.textContent ?? 'andere Zielwachen'} eingestellt, ` +
                            'unter „Einstellungen“ ist keine passende Wache ' +
                            'ausgewählt. Andere Phasen bleiben erhalten.';
                        recruitStatus.textContent = recruitSkippedReason;
                        log(`HINWEIS ${recruitSkippedReason}`);
                    } else {
                        recruitment = await prepareRecruitment();
                    }
                }

                if (recruitCount(recruitment)) {
                    phaseIds.push('recruit');
                }

                if (!template && !recruitment) {
                    throw new Error('Mindestens ein Modul für den Ablauf wählen.');
                }

                previewStep = 'Arbeitsphasen anzeigen';

                prepared = {
                    createdAt: Date.now(),
                    template,
                    ids,
                    jobs,
                    skipped,
                    phaseIds,
                    buildingJobs: lists.buildingJobs,
                    initialMaxTasks: lists.maxTasks,
                    initialCrewTasks: lists.crewTasks,
                    recruitment,
                    recruitSkippedReason
                };
                preparedScope = previewScope?.size === 1
                    ? [...previewScope][0] : 'total';
                prepared.scope = preparedScope;

                const phaseOneSkipped =
                    ids.length - lists.buildingJobs.length;

                log(
                    '\n--- Ergebnis der Vorschau ---'
                );

                log(
                    `Ausgewählte Wachen: ${fmt(ids.length)}`
                );

                if (template) {
                    log(`${recruitment ? 'Wachen ohne offene Bau- oder Fahrzeugaufträge' :
                        'Wachen ohne offene Aufträge'}: ${fmt(skipped)}`);
                    log(`${fmt(phaseOneSkipped)} Wachen ohne Gebäude- ` +
                        'oder Kaufaktionen.');
                }

                if (recruitment) {
                    log(`Personal-Zielwachen: ${fmt(
                        recruitment.targets.length
                    )}`);
                    log(`Personal bereits bei Soll: ${fmt(
                        recruitment.alreadyComplete
                    )}`);
                }

                const newVehicleRules = jobs.reduce(
                    (sum, job) =>
                        sum + job.personnelAfterPurchase.length,
                    0
                );

                if (newVehicleRules) {
                    log(
                        'Zusätzliche Personalaufträge für neue Fahrzeuge ' +
                        'werden nach der Kaufbestätigung ergänzt.'
                    );
                }

                showPhaseCards(phaseIds);

                for (const stage of BUILDING_STAGES) {
                    if (!phaseIds.includes(stage)) continue;

                    const count = lists.buildingJobs.filter(job =>
                        jobNeedsStage(job, stage)
                    ).length;

                    previewPhase(stage, count, `${fmt(count)} Wachen offen`);
                }

                for (const [id, tasks] of [
                    ['max', lists.maxTasks],
                    ['crew', lists.crewTasks]
                ]) {
                    if (!phaseIds.includes(id)) continue;

                    previewPhase(id, tasks.length,
                        `${fmt(tasks.length)} Fahrzeuge offen`);

                    if (!tasks.length) {
                        progressCards[id].status = 'pending';
                        progressCards[id].current.textContent =
                            'Aufträge nach Fahrzeugkauf ermitteln';
                        paintPhase(id);
                    }
                }

                if (recruitment) {
                    previewPhase('recruit', recruitCount(recruitment),
                        `${fmt(recruitment.targets.length)} Zielwachen offen` + recruitWarning(recruitment));
                }

                const phaseSummary = phaseIds.map(id => {
                    const config = PHASES.find(item => item.id === id);
                    const count = progressCards[id].total;
                    return `${config.title}: ${fmt(count)}`;
                });

                planText.textContent = phaseSummary.length
                    ? (template
                        ? `${fmt(skipped)} Wachen ohne offene Bau- oder Fahrzeugaufträge · `
                        : '') + phaseSummary.join(' · ')
                    : 'An den ausgewählten Wachen ist nichts mehr zu tun.';

                planText.textContent += recruitWarning(recruitment);
                if (recruitSkippedReason) {
                    planText.textContent += ` · ${recruitSkippedReason}`;
                }

                setStatus(
                    'Arbeitsplan bereit'
                );

                log(`${phaseIds.length} benötigte Arbeitsphasen erstellt.`);

            } catch (error) {
                invalidate();
                moduleError('Vorschau', previewStep, error, planText);
                setStatus(`Vorschau fehlgeschlagen · ${previewStep}`);
            } finally {
                previewScope = null;
                setBusy(false);
            }
        };

        // =================================================
        // AUSFÜHRUNG
        // =================================================

        function check() {
            if (cancelled) {
                throw new DOMException('Ablauf angehalten.', 'AbortError');
            }
        }

        async function act(message, operation) {
            check();

            log(`  ${message}`);
            await operation();

            await sleep(ACTION_DELAY);
        }

        async function runBuildingJob(job, ledger, stage) {
            check();

            const id = job.id;

            if (stage === 'level' && job.level != null) {
                let level =
                    job.checkLevel
                        ? await liveLevel(id)
                        : levelOf(
                            buildingById.get(id)
                        );

                if (level == null) {
                    level = await liveLevel(id);
                }

                if (level < job.level) {
                    check();

                    const expected = job.level;

                    planStep(stage, id, 'Stufe ' + expected + ' kaufen');
                    await act(
                        `Ausbaustufe ${expected} kaufen`,
                        () => postCredit(
                            `/buildings/${id}/expand_do/credits` +
                            `?level=${expected - 1}`,
                            'get'
                        )
                    );

                    level = await confirmChange(
                        () => liveLevel(id),
                        value => value >= expected,
                        'Ausbaustufe'
                    );
                }
            }

            if (stage === 'extensions') {
            // Der Sammel-Cache wird inkrementell aktualisiert. Gerade
            // gekaufte Erweiterungen deshalb vor dem Kauf am einzelnen
            // Gebäude live prüfen.
            let liveBefore = await liveBuilding(id);

            if (!Array.isArray(liveBefore.extensions)) {
                throw new Error('Die Erweiterungen dieser Wache konnten nicht geladen werden.');
            }

            const buyRules = [
                ...job.extensionsBuy
            ];

            const stateRules = [
                ...job.extensionsState
            ];

            if (job.checkExtensions.length) {
                for (
                    const rule
                    of job.checkExtensions
                ) {
                    const existing = extension(
                        liveBefore,
                        rule.type
                    );

                    if (!existing && rule.buy) {
                        buyRules.push(rule);
                    }

                    if (
                        rule.enabled != null &&
                        (existing || rule.buy)
                    ) {
                        stateRules.push(rule);
                    }
                }
            }

            for (const rule of buyRules) {
                planStep(stage, id, rule.name + ' kaufen');
                check();

                if (extension(liveBefore, rule.type)) {
                    log(`  ${rule.name}: bereits an der Wache vorhanden`);
                    continue;
                }

                const offers = await extensionOffers(id);
                const url = offers.get(rule.type);

                if (!url) {
                    // Zwischen Vorschau und Durchlauf kann die Erweiterung
                    // auch auf anderem Weg gekauft worden sein.
                    const current = await liveBuilding(id);

                    if (extension(current, rule.type)) {
                        liveBefore = current;
                        log(`  ${rule.name}: inzwischen vorhanden`);
                        continue;
                    }

                    const liveTypes = Array.isArray(current.extensions)
                        ? current.extensions
                            .map(item => item.type_id)
                            .filter(value => value != null)
                            .slice(0, 25)
                            .join(', ')
                        : 'unbekannt';

                    throw new Error(
                        `${rule.name} (Typ-ID ${rule.type}): weder im ` +
                        'Bestand noch im Kaufmenü gefunden. ' +
                        `Vorhandene Erweiterungs-IDs: ${liveTypes || 'keine'}`
                    );
                }

                await act(
                    `${rule.name} kaufen`,
                    () => postCredit(url, 'post')
                );

                liveBefore = await confirmChange(
                    () => liveBuilding(id),
                    value =>
                        Boolean(
                            extension(value, rule.type)
                        ),
                    rule.name
                );
            }

            for (const rule of stateRules) {
                planStep(stage, id, rule.name + (rule.enabled ? ' aktivieren' : ' deaktivieren'));
                check();

                const live = liveBefore;
                const existing = extension(
                    live,
                    rule.type
                );

                if (!existing) {
                    throw new Error(
                        `${rule.name}: Erweiterung fehlt.`
                    );
                }

                if (
                    existing.enabled === rule.enabled
                ) {
                    continue;
                }

                if (
                    typeof existing.enabled !==
                    'boolean'
                ) {
                    throw new Error(
                        `${rule.name}: Status unbekannt.`
                    );
                }

                const url = await extensionToggleUrl(
                    id,
                    rule.type
                );

                await act(
                    `${rule.name} ` +
                    (
                        rule.enabled
                            ? 'aktivieren'
                            : 'deaktivieren'
                    ),
                    () => postCredit(url, 'post')
                );

                liveBefore = await confirmChange(
                    () => liveBuilding(id),
                    value =>
                        extension(
                            value,
                            rule.type
                        )?.enabled === rule.enabled,
                    rule.name
                );
            }

            }

            if (stage === 'state' && job.buildingEnabled != null) {
                // Der Spiel-Link schaltet um. Ein inzwischen passender Status muss erhalten bleiben.
                const live = await liveBuilding(id);
                check();
                if (typeof live.enabled !== 'boolean') throw new Error('Gebäudestatus unbekannt.');
                if (live.enabled !== job.buildingEnabled) {
                    await act(
                        job.buildingEnabled
                            ? 'Gebäude aktivieren'
                            : 'Gebäude deaktivieren',
                        () => toggleBuilding(id, check)
                    );

                    await confirmChange(
                        () => liveBuilding(id),
                        value =>
                            value.enabled ===
                            job.buildingEnabled,
                        'Gebäudestatus'
                    );
                }
            }

            if (stage === 'vehicle') {
            for (const purchase of job.purchases) {
                planStep(stage, id, purchase.name + ' · Kaufangebot prüfen');
                check();

                let missing =
                    purchase.missing;

                const entry = {
                    buildingId: id,
                    type: purchase.type,
                    name: purchase.name,
                    before: purchase.before,
                    requested: 0,
                    requests: 0,
                    expected: purchase.before,
                    confirmed: false
                };

                ledger.set(
                    purchaseKey(id, purchase.type),
                    entry
                );

                while (missing > 0) {
                    check();

                    const available =
                        await availablePurchase(
                            id,
                            purchase.type
                        );

                    if (!available) {
                        throw new Error(
                            `${purchase.name}: ${missing} fehlen, ` +
                            'derzeit nicht kaufbar.'
                        );
                    }

                    const quantity = Math.min(
                        missing,
                        available
                    );

                    planStep(stage, id, purchase.name + ' · ' + quantity + ' kaufen');
                    await act(
                        `${purchase.name}: ${quantity} kaufen ` +
                        `(Massenkauf ${entry.requests + 1})`,
                        () => buyVehicle(
                            id,
                            purchase.type,
                            quantity
                        )
                    );

                    entry.requested += quantity;
                    entry.requests++;

                    entry.expected =
                        entry.before +
                        entry.requested;

                    missing -= quantity;

                    log(
                        `  ${purchase.name}: ` +
                        `${entry.requested}/${purchase.missing} ` +
                        'angefordert'
                    );
                }
            }
            }
        }

        // =================================================
        // FAHRZEUGBESTÄTIGUNG
        // =================================================

        async function verifyPurchases(ledger) {
            if (!ledger.size) {
                log(
                    'Keine Fahrzeugkäufe – abschließender ' +
                    'Fahrzeug-API-Abgleich entfällt.'
                );

                return;
            }

            log(
                '\n--- Fahrzeugprüfung nach dem Kauf ---'
            );

            planStep('vehicle', null, 'Käufe bestätigen');
            if (scheduleRunning) {
                const phase = progressCards.vehicle;
                paintBoard({id:'vehicle', status:'running', total:phase.total,
                    done:Math.max(0, phase.done - phase.errors), errors:phase.errors, note:'Käufe prüfen'});
            }
            setPhase(
                'Fahrzeug-API synchronisieren'
            );

            await readVehicleChanges();
            if (runRefresh) runRefresh.purchases = true;

            for (const entry of ledger.values()) {
                const actual = vehiclesOf(
                    entry.buildingId,
                    entry.type
                ).length;

                entry.actual = actual;
                entry.confirmed =
                    actual >= entry.expected;

                log(
                    (
                        entry.confirmed
                            ? 'BESTÄTIGT'
                            : 'NICHT BESTÄTIGT'
                    ) +
                    `: ${buildingLabel(entry.buildingId)} · ` +
                    `${entry.name} · ` +
                    `${entry.before} → ${actual} · ` +
                    `Soll ${entry.expected}`
                );
                if (!entry.confirmed) planIssue('vehicle', entry.buildingId, entry.name, 'Soll ' + entry.expected + ' · Ist ' + actual + ' · Kauf nicht bestätigt');
            }
            const missing = [...ledger.values()].filter(entry => !entry.confirmed);
            if (missing.length) {
                throw new Error(fmt(missing.length) + ' Fahrzeugkäufe nicht bestätigt.');
            }
        }

        // =================================================
        // PERSONALAUFTRÄGE ZUSAMMENSTELLEN
        // =================================================

        function createPersonnelQueue(
            snapshot,
            ledger,
            failedBuildings, failedPurchases,
            verificationFailed
        ) {
            const tasks = [];

            for (const job of snapshot.jobs) {
                if (!job.hasPersonnel) continue;
                if (failedBuildings.has(job.id) && !failedPurchases.has(job.id)) {
                    log('Personal übersprungen: ' + buildingLabel(job.id) + ' · Gebäudeaktion fehlgeschlagen.');
                    continue;
                }

                const purchaseBlocked = failedPurchases.has(job.id) ||
                    (verificationFailed && job.purchases.length > 0) ||
                    job.purchases.some(p => !ledger.get(purchaseKey(job.id, p.type))?.confirmed);

                if (purchaseBlocked) {
                    // Nur schon in der Vorschau enthaltene Fahrzeuge derselben Wache und desselben Typs.
                    // Keine neuen IDs, keine Besatzungsänderung und kein weiterer Kaufversuch.
                    const existing = job.personnel.filter(t => t.maxNeeded && !t.isNew);
                    if (existing.length) {
                        const local = new Map(vehiclesAt(job.id).map(v => [Number(v.id), vehicleType(v)]));
                        for (const task of existing) {
                            if (local.get(task.vehicleId) !== Number(task.vehicleType)) {
                                log('Maximalpersonal: Fahrzeug #' + task.vehicleId + ' nicht mehr an dieser Wache oder anderer Typ.');
                                continue;
                            }
                            tasks.push({ ...task, crewNeeded: false });
                        }
                    }
                    continue;
                }

                for (const task of job.personnel) {
                    tasks.push({ ...task });
                }

                for (
                    const rule
                    of job.personnelAfterPurchase
                ) {
                    const knownIds = new Set(
                        job.existingVehicleIds[
                            rule.type
                        ] ?? []
                    );

                    const newVehicles = vehiclesOf(
                        job.id,
                        rule.type
                    ).filter(vehicle =>
                        !knownIds.has(
                            Number(vehicle.id)
                        )
                    );

                    for (const vehicle of newVehicles) {
                        const task = personalTask(
                            vehicle,
                            rule,
                            job.id,
                            true
                        );

                        if (task) {
                            tasks.push(task);
                        }
                    }
                }
            }

            const unique = new Map();

            for (const task of tasks) {
                unique.set(
                    task.vehicleId,
                    task
                );
            }

            return [
                ...unique.values()
            ];
        }

        // =================================================
        // PHASE 2: MAXIMALPERSONAL
        // =================================================

        async function runMaxPhase(tasks, onError = () => {}) {
            const maxTasks = tasks.filter(
                task => task.maxNeeded
            );

            beginPhase(
                'max',
                maxTasks.length
            );

            if (!maxTasks.length) {
                log(
                    'Keine Maximalpersonal-Änderungen erforderlich.'
                );

                finishPhase('max');
                return 0;
            }

            log(
                `\n--- Maximalpersonal (${maxTasks.length} Fahrzeuge) ---`
            );

            let done = 0;
            let nextIndex = 0;

            async function worker() {
                while (!cancelled) {
                    const index = nextIndex++;

                    if (index >= maxTasks.length) {
                        return;
                    }

                    const task = maxTasks[index];

                    const detail =
                        `${buildingLabel(task.buildingId)} · ` +
                        `${task.name} #${task.vehicleId}`;

                    planStep('max', task.buildingId, task.name + ' #' + task.vehicleId);
                    setPhase(
                        `Maximalpersonal: ${done + 1}/${maxTasks.length}`
                    );

                    progressCards.max.current.textContent =
                        detail;

                    paintPhase('max');

                    let error = false;

                    try {
                        let needsChange = true;

                        if (task.maxUnknown) {
                            const current = await readMax(
                                task.vehicleId
                            );

                            needsChange =
                                current !== task.maxTarget;
                        }

                        if (needsChange) {
                            await act(
                                `${detail}: Maximalpersonal ${task.maxTarget}`,
                                () => writeMax(
                                    task.vehicleId,
                                    task.maxTarget
                                )
                            );

                            await confirmChange(
                                () => readMax(
                                    task.vehicleId
                                ),
                                value =>
                                    value === task.maxTarget,
                                'Maximalpersonal'
                            );
                        }
                    } catch (exception) {
                        if (cancelled && exception.name === 'AbortError') return;
                        error = true;
                        planIssue('max', task.buildingId, task.name + ' #' + task.vehicleId, exception.message);
                        onError('Maximalpersonal', detail, exception);

                        log(
                            `FEHLER Maximalpersonal ${detail}: ` +
                            exception.message
                        );
                    }

                    done++;

                    updatePhase(
                        'max',
                        done,
                        detail,
                        error
                    );

                    await yieldUI();
                }
            }

            await Promise.all(
                Array.from(
                    { length: Math.min(3, maxTasks.length) },
                    worker
                )
            );

            finishPhase(
                'max',
                cancelled
            );

            return progressCards.max.errors;
        }

        // =================================================
        // PHASE 3: PERSONALZUWEISUNG
        // =================================================

        async function runCrewPhase(tasks, onError = () => {}) {
            const crewTasks = tasks.filter(
                task => task.crewNeeded
            );

            beginPhase(
                'crew',
                crewTasks.length
            );

            if (!crewTasks.length) {
                log(
                    'Keine Personalzuweisungen erforderlich.'
                );

                finishPhase('crew');
                return 0;
            }

            log(
                `\n--- Personalzuweisung (${crewTasks.length} Fahrzeuge) ---`
            );

            let done = 0;

            for (const task of crewTasks) {
                if (cancelled) break;

                const detail =
                    `${buildingLabel(task.buildingId)} · ` +
                    `${task.name} #${task.vehicleId}`;

                planStep('crew', task.buildingId, task.name + ' #' + task.vehicleId);
                setPhase(
                    `Personalzuweisung: ${done + 1}/${crewTasks.length}`
                );

                progressCards.crew.current.textContent =
                    detail;

                paintPhase('crew');

                let error = false;

                try {
                    await changeCrew(
                        {
                            id: task.vehicleId,
                            vehicle_type:
                                task.vehicleType
                        },
                        task.crewTarget,
                        task.crewMode,
                        act,
                        check
                    );
                } catch (exception) {
                    if (cancelled && exception.name === 'AbortError') break;
                    error = true;
                    planIssue('crew', task.buildingId, task.name + ' #' + task.vehicleId, exception.message);
                    onError('Personalzuweisung', detail, exception);

                    log(
                        `FEHLER Personal ${detail}: ` +
                        exception.message
                    );
                }

                done++;

                updatePhase(
                    'crew',
                    done,
                    detail,
                    error
                );

                await yieldUI();
            }

            finishPhase(
                'crew',
                cancelled
            );

            return progressCards.crew.errors;
        }

        // =================================================
        // GESAMTABLAUF
        // =================================================

        startButton.onclick = async () => {
            if (busy || !prepared) {
                return;
            }
            lastCoreResult = null;

            if (
                Date.now() - prepared.createdAt >
                PLAN_MAX_AGE
            ) {
                invalidate();

                log(
                    'Vorschau älter als ' + PLAN_MAX_AGE / 60000 + ' Minuten. ' +
                    'Bitte neu erstellen.'
                );

                setStatus(
                    'Neue Vorschau erforderlich'
                );

                return;
            }

            const snapshot = prepared;

            if (!snapshot.jobs.length && !recruitCount(snapshot.recruitment)) {
                log(
                    'An den ausgewählten Wachen ist nichts mehr zu tun.'
                );

                setStatus(
                    'Keine Änderungen nötig'
                );

                showPhaseCards([]);
                lastCoreResult = { done: 0, errors: 0, stopped: false,
                    fatal: false, noChanges: true };

                return;
            }

            const selectedPhases = snapshot.phaseIds.map((id, index) => {
                const config = PHASES.find(item => item.id === id);
                const count = BUILDING_STAGES.includes(id)
                    ? snapshot.buildingJobs.filter(job =>
                        jobNeedsStage(job, id)).length
                    : id === 'recruit'
                        ? recruitCount(snapshot.recruitment)
                    : id === 'max'
                        ? snapshot.initialMaxTasks.length
                        : snapshot.initialCrewTasks.length;

                return `Phase ${index + 1}: ${config.title} – ` +
                    `${count} ${config.unit}`;
            });

            if (!suppressCoreConfirm && !window.confirm(
                `${snapshot.jobs.length} Wachen mit Bau- oder Fahrzeugaufträgen` +
                (snapshot.recruitment
                    ? `, ${snapshot.recruitment.targets.length} Personal-Zielwachen` + recruitWarning(snapshot.recruitment)
                    : '') + '.\n\n' +
                selectedPhases.join('\n') + '\n\n' +
                (snapshot.phaseIds.includes('vehicle')
                    ? 'Neue Fahrzeuge können nach dem Kauf dazukommen.\n\n'
                    : '') +
                'Jetzt starten?'
            )) {
                return;
            }

            invalidate();
            cancelled = false;

            setBusy(true, true);
            showTab('run');

            resetPhases();
            showPhaseCards(snapshot.phaseIds);

            const ledger = new Map();
            const failedPurchases = new Set();
            const runErrors = [];

            let failed = 0;
            let verificationFailed = false;
            let runStarted = false;
            let runStep = 'Prüfen, ob schon ein Lauf aktiv ist';

            try {
                if (!navigator.locks?.request) {
                    throw new Error(
                        'Browser unterstützt keine Lauf-Sperre.'
                    );
                }

                await navigator.locks.request(
                    `nilspe.mastermind.${account}`,
                    {
                        ifAvailable: true
                    },
                    async lock => {
                        if (!lock) {
                            throw new Error(
                                'Ein anderer Durchlauf ist aktiv.'
                            );
                        }

                        runStarted = true;

                        // Nur die tatsächlich benötigten Gebäude- und
                        // Kaufphasen ausführen, in bisheriger Reihenfolge.
                        const failedBuildings = new Set();

                        for (const stage of BUILDING_STAGES) {
                            if (!snapshot.phaseIds.includes(stage)) continue;

                            const config = PHASES.find(item => item.id === stage);
                            runStep = config.title;
                            const stageJobs = snapshot.buildingJobs.filter(
                                job => jobNeedsStage(job, stage)
                            );
                            let processed = 0;

                            beginPhase(stage, stageJobs.length);
                            log(`\n--- ${config.title}: ${stageJobs.length} Wachen ---`);

                            for (const job of stageJobs) {
                                if (cancelled) break;

                                const detail = buildingLabel(job.id);
                                let error = false;

                                planStep(stage, job.id, config.title);
                                if (failedBuildings.has(job.id)) {
                                    planIssue(stage, job.id, config.title, 'Übersprungen wegen Fehler im vorherigen Schritt');
                                    log(`Übersprungen ${detail}: vorheriger Schritt fehlgeschlagen.`);
                                    error = true;
                                } else {
                                    setPhase(
                                        `${config.title}: ` +
                                        `${processed + 1}/${stageJobs.length} · ` +
                                        detail
                                    );
                                    progressCards[stage].current.textContent = detail;
                                    paintPhase(stage);

                                    log(`\n--- ${detail} ---`);

                                    try {
                                        await runBuildingJob(job, ledger, stage);
                                    } catch (exception) {
                                        if (cancelled && exception.name === 'AbortError') break;
                                        planIssue(stage, job.id, workingOn, exception.message);
                                        failed++;
                                        error = true;
                                        failedBuildings.add(job.id);
                                        if (stage === 'vehicle') failedPurchases.add(job.id);
                                        runErrors.push(
                                            `${config.title} · ${detail}: ` +
                                            exception.message
                                        );
                                        log(`FEHLER ${config.title} · ` +
                                            `${detail}: ${exception.message}`);
                                    }
                                }

                                processed++;
                                updatePhase(stage, processed, detail, error);
                                await sleep(BUILDING_DELAY);
                                await yieldUI();
                            }

                            finishPhase(stage, cancelled);

                            if (cancelled) break;
                        }

                        // =================================
                        // KAUFBESTÄTIGUNG NUR BEI KÄUFEN
                        // =================================

                        if ([...ledger.values()].some(entry => entry.requests > 0)) {
                            runStep = 'Fahrzeugkäufe bestätigen';
                            try {
                                await verifyPurchases(
                                    ledger
                                );
                            } catch (exception) {
                                for (const entry of ledger.values()) {
                                    if (!entry.requests || entry.confirmed || failedBuildings.has(entry.buildingId)) continue;
                                    if (entry.actual == null) planIssue('vehicle', entry.buildingId, entry.name, exception.message);
                                }
                                const uncertain = new Set([...ledger.values()].filter(entry =>
                                    entry.requests && !entry.confirmed && !failedBuildings.has(entry.buildingId)
                                ).map(entry => entry.buildingId));
                                progressCards.vehicle.unconfirmed = uncertain.size;
                                verificationFailed = true;
                                failed++;
                                runErrors.push(
                                    `Fahrzeugprüfung: ${exception.message}`
                                );

                                log(
                                    'FEHLER Fahrzeugprüfung: ' +
                                    exception.message
                                );
                            }
                            if (scheduleRunning) {
                                const phase = progressCards.vehicle;
                                const missing = phase.unconfirmed || 0;
                                paintBoard({ id: 'vehicle', total: phase.total,
                                    done: Math.max(0, phase.done - phase.errors - missing),
                                    errors: phase.errors + (verificationFailed ? missing || 1 : 0),
                                    status: verificationFailed ? 'failed' : phase.status });
                            }
                        } else if (snapshot.phaseIds.includes('vehicle')) {
                            log(
                                'Kein Fahrzeugkauf durchgeführt. ' +
                                'Fahrzeug-API-Abgleich übersprungen.'
                            );
                        }

                        if (cancelled) {
                            return;
                        }

                        // =================================
                        // PERSONALAUFTRÄGE
                        // =================================

                        const hasPersonnelPhases =
                            snapshot.phaseIds.includes('max') ||
                            snapshot.phaseIds.includes('crew');
                        runStep = 'Fahrzeugpersonal planen';
                        const tasks = hasPersonnelPhases
                            ? createPersonnelQueue(
                                snapshot,
                                ledger,
                                failedBuildings, failedPurchases,
                                verificationFailed
                            )
                            : [];

                        if (hasPersonnelPhases && scheduleRunning && (failedBuildings.size || snapshot.phaseIds.includes('vehicle'))) {
                            // Kaufabhängige Vorschau durch die tatsächlich eingeplanten Aufträge ersetzen.
                            const bySite = new Map();
                            for (const task of tasks) {
                                const id = task.buildingId;
                                if (!bySite.has(id)) bySite.set(id, { id, personnel: [], personnelAfterPurchase: [] });
                                bySite.get(id).personnel.push(task);
                            }
                            const actual = { ids: snapshot.ids, jobs: [...bySite.values()] };
                            for (const id of ['max', 'crew']) {
                                const board = boards.get(id);
                                if (!board || !snapshot.phaseIds.includes(id)) continue;
                                board.total = tasks.filter(task => task[id + 'Needed']).length;
                                showDemand(board, planGroups(id, actual));
                                paintBoard({ id, total: board.total, done: 0, status: board.total ? 'pending' : 'skipped' });
                            }
                        }

                        if (hasPersonnelPhases) {
                            log('\n--- Personalplanung ---');

                            if (snapshot.phaseIds.includes('max')) {
                                log(`Maximalpersonal: ${fmt(
                                    tasks.filter(task => task.maxNeeded).length
                                )} Fahrzeuge`);
                            }

                            if (snapshot.phaseIds.includes('crew')) {
                                log(`Personalzuweisung: ${fmt(
                                    tasks.filter(task => task.crewNeeded).length
                                )} Fahrzeuge`);
                            }
                        }

                        // =================================
                        // PHASE 2
                        // =================================

                        if (snapshot.phaseIds.includes('max')) {
                            runStep = 'Maximalpersonal';
                            failed += await runMaxPhase(
                                tasks,
                                (phase, detail, exception) =>
                                    runErrors.push(
                                        `${phase} · ${detail}: ` +
                                        exception.message
                                    )
                            );
                        }

                        if (cancelled) {
                            return;
                        }

                        // =================================
                        // PHASE 3
                        // =================================

                        if (snapshot.phaseIds.includes('crew')) {
                            runStep = 'Personalzuweisung';
                            failed += await runCrewPhase(
                                tasks,
                                (phase, detail, exception) =>
                                    runErrors.push(
                                        `${phase} · ${detail}: ` +
                                        exception.message
                                    )
                            );
                        }

                        if (cancelled) {
                            return;
                        }

                        if (snapshot.phaseIds.includes('recruit')) {
                            runStep = 'Polizei-/BePo-Personal verschieben';
                            failed += await runRecruitment(
                                snapshot.recruitment,
                                detail => runErrors.push(detail)
                            );
                        }
                    }
                );

                if (!runStarted) {
                    return;
                }

                log(
                    '\n--- Zusammenfassung ---'
                );

                log(
                    `Ausgewählte Wachen: ${fmt(snapshot.ids.length)}`
                );

                for (const [index, id] of snapshot.phaseIds.entries()) {
                    const config = PHASES.find(item => item.id === id);
                    const item = progressCards[id];

                    log(
                        `Phase ${index + 1} ${config.title}: ` +
                        `${fmt(item.done)} / ${fmt(item.total)} ${config.unit}`
                    );
                }

                if (snapshot.phaseIds.includes('vehicle')) {
                    const purchases = [...ledger.values()];

                    log(`Fahrzeuge angefordert: ${fmt(
                        purchases.reduce((sum, item) =>
                            sum + item.requested, 0)
                    )}`);
                    log(`Kaufanfragen: ${fmt(
                        purchases.reduce((sum, item) =>
                            sum + item.requests, 0)
                    )}`);
                }

                if (snapshot.recruitment) {
                    log(`Personal-Zielwachen: ${fmt(
                        snapshot.recruitment.targets.length
                    )}`);
                }

                log(
                    `Fehler: ${fmt(failed)}`
                );

                if (runErrors.length) {
                    log('\n--- Fehlerdetails ---');

                    for (const detail of runErrors.slice(0, 50)) {
                        log(`FEHLER ${detail}`);
                    }

                    if (runErrors.length > 50) {
                        log(`${runErrors.length - 50} weitere Fehler ` +
                            'stehen im vorangehenden Protokoll.');
                    }
                }

                setPhase(
                    cancelled
                        ? 'Angehalten'
                        : failed || verificationFailed
                            ? 'Abgeschlossen mit Fehlern'
                            : 'Abgeschlossen'
                );
                lastCoreResult = {
                    done: snapshot.phaseIds.reduce((sum, id) =>
                        sum + Math.max(0, progressCards[id].done -
                            progressCards[id].errors), 0),
                    errors: failed,
                    stopped: cancelled,
                    verificationFailed,
                    fatal: false
                };
                const transfer = progressCards.recruit.transfers;
                showCompletion(snapshot.scope === 'total'
                    ? 'Gesamtlauf'
                    : PHASES.find(phase => phase.id === snapshot.scope)
                        ?.title ?? 'Modul',
                    lastCoreResult.done,
                    failed, cancelled, snapshot.scope === 'recruit' && transfer ? [{
                        title: 'Bestätigte Übernahmen', done: transfer.confirmed, total: transfer.expected,
                        errors: failed, status: cancelled ? 'stopped' : failed ? 'failed' : 'done'
                    }] : []);

            } catch (error) {
                if (cancelled) {
                    setPhase('Angehalten');
                } else {
                    moduleError('Ablauf', runStep, error, phaseText);
                    setStatus(`Ablauf fehlgeschlagen · ${runStep}`);
                }
                lastCoreResult = {
                    done: 0, errors: 1, stopped: cancelled, fatal: true,
                    verificationFailed,
                    errorPhase: PHASES.find(phase => phase.title === runStep)?.id ??
                        ({ 'Personalzuweisung': 'crew',
                            'Polizei-/BePo-Personal verschieben': 'recruit',
                            'Fahrzeugkäufe bestätigen': 'vehicle' })[runStep] ?? null
                };
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        stopButton.onclick = () => {
            if (!running) {
                return;
            }

            cancelled = true;
            stopButton.disabled = true;

            log(
                'Stopp angefordert. Keine weiteren Aktionen ' +
                'nach dem laufenden Schritt.'
            );
        };

        // =================================================
        // EIGENSTÄNDIGE WACHEN-AKTIONEN
        // Diese Aktionen verändern den Drei-Phasen-Plan nicht.
        // =================================================

        const buildingToolsPage = pages.get('buildingTools');
        const toolsIntro = panel(
            'Wachen-Aktionen',
            'Wähle die Wachen unter „Einstellungen“ aus. ' +
            'Prüfe vor dem Start die Vorschau.'
        );
        const toolsTargetCenter = select([
            ['', 'Ziel-Leitstelle wählen']
        ]);
        const toolsMovePreview = button('Verschieben: Vorschau');
        const toolsMoveRun = button('Verschieben', 'primary');
        const toolsName = input('text', 'z. B. Berlin');
        const toolsMoveName = input('text', 'Teil des Wachennamens');
        const toolsStart = input('number', '1');
        const toolsDigits = input('number', '3');
        const toolsRenamePreview = button('Umbenennen: Vorschau');
        const toolsRenameRun = button('Umbenennen', 'primary');
        const toolsStaffTarget = input('number', 'Soll-Personal');
        const toolsAutomatic = input('checkbox');
        const toolsStaffPreview = button('Wachenpersonal: Vorschau');
        const toolsStaffRun = button('Soll-Personal festlegen', 'primary');
        const toolsActivatePreview = button('Aktivieren: Vorschau');
        const toolsActivateRun = button('Wachen aktivieren', 'primary');
        const toolsDeactivatePreview = button('Deaktivieren: Vorschau');
        const toolsDeactivateRun = button('Wachen deaktivieren', 'warning');
        const toolsDeleteStart = input('number', '1');
        const toolsDeleteEvery = input('number', '1');
        const toolsDeletePreview = button('Löschen: Vorschau');
        const toolsDeleteRun = button('Wachen endgültig löschen', 'danger');
        const toolsStatus = el('p', 'aio-tool-status', 'Keine Vorschau erstellt.');
        const toolsProgress = el('div', 'aio-preview-progress');
        const toolsProgressFill = el('div', 'aio-preview-fill');
        const toolsPreviewList = el('pre', 'aio-log');
        let toolsSnapshot = null;

        toolsProgress.append(toolsProgressFill);

        buildingToolsPage.append(
            toolsIntro,
            panel('Verschieben', 'Ohne Namensfilter verschiebst du die ausgewählten Wachen. Mit Filter verschiebst du alle Treffer in den gewählten Leitstellen, auch bei anderen Gebäudetypen.'),
            row(
                field('Ziel-Leitstelle', toolsTargetCenter),
                field('Namensfilter (leer: ausgewählte Wachen)', toolsMoveName),
                toolsMovePreview,
                toolsMoveRun
            ),
            panel('Umbenennen',
                'Die Wachen werden nach Gebäude-ID sortiert und ab der Startnummer durchnummeriert.'
            ),
            row(
                field('Orts-/Namenszusatz', toolsName),
                field('Startnummer', toolsStart),
                field('Stellen', toolsDigits),
                toolsRenamePreview,
                toolsRenameRun
            ),
            panel('Wachenpersonal',
                'Lege fest, wie viel Personal jede Wache haben soll. Bei Bedarf kannst du gleichzeitig die automatische Werbung starten.'
            ),
            row(
                field('Soll-Personal', toolsStaffTarget),
                field('Automatische Werbung aktivieren', toolsAutomatic),
                toolsStaffPreview,
                toolsStaffRun
            ),
            panel('Wachenstatus',
                'Nur Wachen mit abweichendem Status werden umgeschaltet.'
            ),
            row(
                toolsActivatePreview,
                toolsActivateRun,
                toolsDeactivatePreview,
                toolsDeactivateRun
            ),
            panel('Löschen',
                'Prüfe die Liste vor dem Start. Gelöschte Wachen lassen sich nicht wiederherstellen.'
            ),
            row(
                field('Ab Wache Nr.', toolsDeleteStart),
                field('Jede n-te Wache', toolsDeleteEvery),
                toolsDeletePreview,
                toolsDeleteRun
            ),
            toolsStatus,
            toolsProgress,
            toolsPreviewList
        );

        toolsStart.value = '1';
        toolsDigits.value = '3';
        toolsDeleteStart.value = '1';
        toolsDeleteEvery.value = '1';
        toolsMoveRun.disabled = true;
        toolsRenameRun.disabled = true;
        toolsStaffRun.disabled = true;
        toolsActivateRun.disabled = true;
        toolsDeactivateRun.disabled = true;
        toolsDeleteRun.disabled = true;

        const toolTitles = {
            move: 'Wachen verschieben',
            rename: 'Wachen umbenennen',
            staff: 'Wachenpersonal setzen',
            activate: 'Wachen aktivieren',
            deactivate: 'Wachen deaktivieren',
            delete: 'Wachen löschen'
        };

        function hasAutomaticHiring(building) {
            return building.hiring_automatic === true ||
                building.hiring_automatic === 1 ||
                building.hiring_automatic === '1' ||
                building.hiring_automatic === 'true';
        }

        function needsStaffAction(building, target, automatic) {
            return Number(building.personal_count_target) !== target ||
                (automatic && !hasAutomaticHiring(building));
        }

        function selectedToolBuildings() {
            return [...selectedBuildings]
                .map(id => buildingById.get(Number(id)))
                .filter(Boolean)
                .sort((a, b) => Number(a.id) - Number(b.id));
        }

        let staffCenterRows = new Map();

        function staffRowsFromDocument(doc) {
            const table = doc.querySelector('#building_table') ??
                doc.querySelector('table');
            const rows = new Map();
            if (!table) {
                for (const link of doc.querySelectorAll(
                    'a.btn-hire[duration="automatic"], ' +
                    'a.btn-hire[data-duration="automatic"]')) {
                    const href = link.getAttribute('href') ?? '';
                    const id = Number(href.match(
                        /\/buildings\/(\d+)\/hire_do\/automatic(?:[/?#]|$)/)?.[1]);
                    if (Number.isSafeInteger(id) && id > 0) {
                        rows.set(id, { href, target: null });
                    }
                }
                return rows;
            }

            const headers = [...table.querySelectorAll('thead th')];
            const targetColumn = headers.findIndex(node =>
                /personal\s*\(soll\)/i.test(node.textContent ?? ''));

            for (const row of table.querySelectorAll('tbody tr')) {
                const hireLink = row.querySelector(
                    'a.btn-hire[duration="automatic"], ' +
                    'a.btn-hire[data-duration="automatic"]');
                const href = hireLink?.getAttribute('href') ?? '';
                const buildingLink = [...row.querySelectorAll('a[href]')]
                    .map(node => node.getAttribute('href') ?? '')
                    .find(value => /^\/buildings\/\d+\/?(?:\?.*)?$/.test(value));
                const id = Number(href.match(
                    /\/buildings\/(\d+)\/hire_do\/automatic(?:[/?#]|$)/)?.[1]
                    ?? buildingLink?.match(/^\/buildings\/(\d+)/)?.[1]);
                if (!Number.isSafeInteger(id) || id <= 0) continue;

                const rawTarget = targetColumn >= 0
                    ? row.cells[targetColumn]?.textContent?.trim() : null;
                const target = rawTarget && /^\d[\d.\s]*$/.test(rawTarget)
                    ? Number(rawTarget.replace(/[^\d]/g, '')) : null;
                rows.set(id, { href, target });
            }
            return rows;
        }

        async function loadStaffCenterRows(center, requireHire) {
            try {
                const doc = await fetchPage(
                    `/buildings/${center}/leitstelle-buildings`);
                const rows = staffRowsFromDocument(doc);
                if (rows.size && (!requireHire ||
                    [...rows.values()].some(item => item.href))) return rows;
            } catch (error) {
                if (error.message === 'Anmeldung erforderlich.') throw error;
                log(`Leitstelle ${center}: Tabellenabruf: ${error.message}`);
            }

            // Einige Leitstellenseiten füllen die Tabelle erst nach dem
            // Öffnen des Gebäudetabs per JavaScript.
            const frame = el('iframe');
            frame.style.cssText =
                'position:absolute;left:-10000px;top:0;width:1px;height:1px';
            const loaded = new Promise((resolve, reject) => {
                const timer = setTimeout(() =>
                    reject(new Error('Leitstellenseite lädt nicht.')), 20000);
                frame.onload = () => {
                    clearTimeout(timer);
                    resolve();
                };
                frame.onerror = () => {
                    clearTimeout(timer);
                    reject(new Error('Leitstellenseite nicht erreichbar.'));
                };
            });
            frame.src = `/buildings/${center}`;
            document.body.append(frame);
            try {
                await loaded;
                const frameDoc = frame.contentDocument;
                if (!frameDoc) {
                    throw new Error('Leitstellenseite nicht zugreifbar.');
                }
                frameDoc.querySelector(
                    'a[href="#tab_buildings"], ' +
                    'a[data-target="#tab_buildings"]')?.click();
                const timeoutAt = Date.now() + 20000;
                while (Date.now() < timeoutAt && !cancelled) {
                    const found = staffRowsFromDocument(frameDoc);
                    if (found.size) return found;
                    await sleep(100);
                }
                throw new Error('Gebäudetabelle mit Automatik-Links ' +
                    'nicht geladen.');
            } finally {
                frame.remove();
            }
        }

        async function loadSelectedStaffRows() {
            const target = Number(toolsStaffTarget.value);
            const candidates = selectedToolBuildings().filter(building =>
                needsStaffAction(building, target, toolsAutomatic.checked));
            const needsHiring = new Map();
            for (const building of candidates) {
                const center = centerId(building);
                needsHiring.set(center, Boolean(needsHiring.get(center) ||
                    (toolsAutomatic.checked && !hasAutomaticHiring(building))));
            }
            const centersToLoad = [...needsHiring.keys()];
            if (centersToLoad.some(id => !id)) {
                throw new Error('Leitstelle einer Wache nicht bekannt.');
            }
            const result = new Map();
            const errors = [];
            let next = 0;
            let done = 0;
            toolsProgressFill.style.width = '0%';
            await Promise.all(Array.from({ length: 3 }, async () => {
                while (!cancelled && next < centersToLoad.length) {
                    const center = centersToLoad[next++];
                    try {
                        const requireHire = needsHiring.get(center);
                        const rows = await loadStaffCenterRows(
                            center, requireHire);
                        for (const [id, state] of rows) result.set(id, state);
                    } catch (error) {
                        errors.push(`${buildingLabel(center)}: ${error.message}`);
                    }
                    done++;
                    toolsProgressFill.style.width =
                        `${Math.round(done / centersToLoad.length * 100)}%`;
                    toolsStatus.textContent =
                        `Leitstellen-Gebäudetabellen: ${done}/` +
                        `${centersToLoad.length} · ${errors.length} Fehler`;
                    await sleep(ACTION_DELAY);
                }
            }));
            if (cancelled) throw new Error('Prüfung angehalten.');
            if (errors.length) {
                throw new Error(`${errors.length} Leitstellentabellen nicht ` +
                    `geladen. ${errors[0]}`);
            }
            if (toolsAutomatic.checked) {
                const missing = candidates.filter(building =>
                    !hasAutomaticHiring(building) &&
                    !result.get(Number(building.id))?.href);
                if (missing.length) {
                    log(`${missing.length} Automatik-Links nicht in den ` +
                        'Leitstellentabellen enthalten; bekannte ' +
                        'Automatik-Route wird für diese Wachen verwendet.');
                }
            }
            return result;
        }

        function toolPlan(kind) {
            const query = toolsMoveName.value.trim().toLocaleLowerCase('de');
            if (kind === 'move' && query && !selectedCenters.size) throw new Error('Zuerst Quell-Leitstellen auswählen.');
            const chosen = kind === 'move' && query
                ? buildings.filter(b => selectedCenters.has(centerId(b)) && Number(b.building_type) !== 7 && String(b.caption ?? '').toLocaleLowerCase('de').includes(query)).sort((a,b) => Number(a.id)-Number(b.id))
                : selectedToolBuildings();

            if (!chosen.length) {
                throw new Error('Wähle unter „Einstellungen“ zuerst die Wachen aus.');
            }

            if (kind === 'move') {
                const target = Number(toolsTargetCenter.value);

                if (!target || !centers.some(center => Number(center.id) === target)) {
                    throw new Error('Gültige Ziel-Leitstelle auswählen.');
                }

                return chosen.filter(building => centerId(building) !== target)
                    .map(building => ({
                        id: Number(building.id),
                        before: building.caption ?? `Wache ${building.id}`,
                        after: `${toolsTargetCenter.selectedOptions[0].textContent}`,
                        target
                    }));
            }

            if (kind === 'rename') {
                const stem = toolsName.value.trim();
                const start = Number(toolsStart.value);
                const digits = Number(toolsDigits.value);

                if (!Number.isSafeInteger(start) || start < 0 ||
                    !Number.isSafeInteger(digits) || digits < 1 || digits > 8) {
                    throw new Error('Die Startnummer muss mindestens 0 sein. Wähle 1 bis 8 Stellen.');
                }

                const counters = new Map();
                return chosen.map(building => {
                    const type = Number(building.building_type);
                    const prefix = (Number(buildingType.value)===type ? centralPrefix.value.trim() : centralSettings[type]?.prefix) || (type === 11 ? 'BePol' : FALLBACK_BUILDINGS.get(type) ?? `Gebäude ${type}`);
                    const number = counters.get(type) ?? start;
                    counters.set(type, number + 1);
                    return { id: Number(building.id), before: building.caption ?? '',
                        after: [prefix, stem, String(number).padStart(digits, '0')].filter(Boolean).join(' ') };
                }).filter(item => item.before !== item.after);
            }

            if (kind === 'staff') {
                const target = Number(toolsStaffTarget.value);

                if (!Number.isSafeInteger(target) || target < 0 ||
                    toolsStaffTarget.value.trim() === '') {
                    throw new Error('Gültiges Soll-Personal eingeben.');
                }

                return chosen.map(building => {
                    const currentTarget = staffCenterRows.get(
                        Number(building.id))?.target ??
                        Number(building.personal_count_target);
                    return {
                        id: Number(building.id),
                        before: `${building.caption ?? building.id}: ` +
                            `Soll ${Number.isFinite(currentTarget)
                                ? currentTarget : '?'}`,
                        after: `Soll ${target}` +
                            (toolsAutomatic.checked ? ' · Automatik an' : ''),
                        target,
                        automatic: toolsAutomatic.checked,
                        needsTarget: currentTarget !== target,
                        needsAutomatic: toolsAutomatic.checked &&
                            !hasAutomaticHiring(building)
                    };
                }).filter(item => item.needsTarget || item.needsAutomatic);
            }

            if (kind === 'activate' || kind === 'deactivate') {
                const desired = kind === 'activate';

                return chosen.filter(building =>
                    typeof building.enabled !== 'boolean' ||
                    building.enabled !== desired
                ).map(building => ({
                    id: Number(building.id),
                    before: `${building.caption ?? building.id}: ` +
                        (building.enabled ? 'aktiv' : 'inaktiv'),
                    after: desired ? 'aktivieren' : 'deaktivieren',
                    desired
                }));
            }

            const startAt = Number(toolsDeleteStart.value);
            const every = Number(toolsDeleteEvery.value);

            if (!Number.isSafeInteger(startAt) || startAt < 1 ||
                !Number.isSafeInteger(every) || every < 1) {
                throw new Error('Lösch-Startnummer und Abstand prüfen.');
            }

            return chosen.filter((_, index) =>
                index + 1 >= startAt &&
                (index + 1 - startAt) % every === 0
            ).map(building => ({
                id: Number(building.id),
                before: building.caption ?? `Wache ${building.id}`,
                after: 'LÖSCHEN'
            }));
        }

        function clearToolPreview() {
            toolsSnapshot = null;
            staffCenterRows = new Map();
            toolsMoveRun.disabled = true;
            toolsRenameRun.disabled = true;
            toolsStaffRun.disabled = true;
            toolsActivateRun.disabled = true;
            toolsDeactivateRun.disabled = true;
            toolsDeleteRun.disabled = true;
        }

        function toolSignature(kind, plan) {
            return JSON.stringify({
                kind,
                selectedCenters: [...selectedCenters].sort((a, b) => a - b),
                selectedBuildings: [...selectedBuildings].sort((a, b) => a - b),
                plan
            });
        }

        async function showToolPreview(kind) {
            if (busy) return;
            clearToolPreview();
            try {
                if (kind === 'staff') {
                    toolPlan('staff');
                    cancelled = false;
                    setBusy(true, true);
                    staffCenterRows = await loadSelectedStaffRows();
                }

                const plan = toolPlan(kind);

                if (kind === 'delete' && plan.length > 100) {
                    throw new Error(
                        'Zum Löschen höchstens 100 Wachen auswählen, ' +
                        'damit alle Treffer in der Vorschau sichtbar sind.'
                    );
                }

                toolsPreviewList.textContent = plan.slice(0, 100)
                    .map(item => `${item.id}: ${item.before} → ${item.after}`)
                    .join('\n');

                if (plan.length > 100) {
                    toolsPreviewList.textContent +=
                        `\n… und ${plan.length - 100} weitere Wachen`;
                }

                toolsStatus.textContent =
                    `${toolTitles[kind]}: ${fmt(plan.length)} Änderungen ` +
                    'in der Vorschau.';

                if (!plan.length) {
                    return;
                }

                toolsSnapshot = toolSignature(kind, plan);
                ({
                    move: toolsMoveRun,
                    rename: toolsRenameRun,
                    staff: toolsStaffRun,
                    activate: toolsActivateRun,
                    deactivate: toolsDeactivateRun,
                    delete: toolsDeleteRun
                })[kind].disabled = false;
            } catch (error) {
                moduleError(toolTitles[kind], 'Vorschau', error, toolsStatus);
                toolsPreviewList.textContent = '';
            } finally {
                if (kind === 'staff') {
                    cancelled = false;
                    setBusy(false);
                }
            }
        }

        async function toolRequest(kind, item, staffRows) {
            if (kind === 'activate' || kind === 'deactivate') {
                const current = await liveBuilding(item.id);

                if (typeof current.enabled !== 'boolean') {
                    throw new Error('Aktueller Gebäudestatus unbekannt.');
                }

                if (cancelled) return false;
                if (current.enabled !== item.desired) {
                    await toggleBuilding(item.id, check);
                    await confirmChange(
                        async () => (await liveBuilding(item.id)).enabled,
                        enabled => enabled === item.desired,
                        `Gebäudestatus ${item.id}`
                    );
                }

                return;
            }

            if (kind === 'delete') {
                const current = await liveBuilding(item.id);

                if (cancelled) return false;
                if (String(current.caption ?? current.name ?? '') !==
                    String(item.before)) {
                    throw new Error(
                        'Gebäudename seit der Vorschau geändert; nicht gelöscht.'
                    );
                }
            }

            if (kind === 'staff') {
                if (item.needsTarget) {
                    const token = csrf();
                    const body = new URLSearchParams({
                        'building[personal_count_target]': String(item.target),
                        _method: 'put'
                    });

                    if (token) {
                        body.set('authenticity_token', token);
                    }

                    const response = await fetch(
                        `/buildings/${item.id}?personal_count_target_only=1`,
                        {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'Content-Type':
                                    'application/x-www-form-urlencoded; charset=UTF-8',
                                'X-CSRF-Token': token,
                                'X-Requested-With': 'XMLHttpRequest'
                            },
                            body
                        }
                    );

                    if (!response.ok) {
                        throw new Error(`Personal-Soll HTTP ${response.status}`);
                    }
                }

                if (item.needsAutomatic) {
                    if (cancelled) return false;
                    const href = staffRows?.get(item.id)?.href ||
                        `/buildings/${item.id}/hire_do/automatic`;

                    const url = new URL(href, location.origin);
                    if (url.origin !== location.origin ||
                        url.pathname !==
                            `/buildings/${item.id}/hire_do/automatic`) {
                        throw new Error('Automatik-Link ungültig.');
                    }

                    const response = await fetch(
                        url.href, {
                        credentials: 'same-origin',
                        headers: { 'X-Requested-With': 'XMLHttpRequest' }
                        }
                    );

                    if (!response.ok) {
                        throw new Error(`Personalwerbung HTTP ${response.status}`);
                    }
                }

                return;
            }

            if (kind === 'move') {
                const response = await fetch(
                    `/buildings/${item.id}/leitstelle-set/${item.target}`,
                    {
                        credentials: 'same-origin',
                        headers: { 'X-Requested-With': 'XMLHttpRequest' }
                    }
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                return;
            }

            const token = csrf();

            if (!token) {
                throw new Error('CSRF-Token fehlt.');
            }

            const body = new URLSearchParams({
                _method: kind === 'delete' ? 'delete' : 'patch',
                authenticity_token: token
            });

            if (kind === 'rename') {
                body.set('building[name]', item.after);
                body.set('commit', 'Speichern');
            }

            const response = await fetch(`/buildings/${item.id}`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type':
                        'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-CSRF-Token': token,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body,
                redirect: kind === 'rename' ? 'manual' : 'follow'
            });

            if (kind === 'rename' && response.type === 'opaqueredirect') {
                return;
            }

            if (!response.ok && !(kind === 'rename' && response.status === 302)) {
                throw new Error(`HTTP ${response.status}`);
            }
        }

        async function runTool(kind) {
            if (busy || !toolsSnapshot) {
                return;
            }

            let plan;

            try {
                plan = toolPlan(kind);

                if (toolSignature(kind, plan) !== toolsSnapshot) {
                    throw new Error('Auswahl geändert – bitte neue Vorschau erstellen.');
                }
            } catch (error) {
                clearToolPreview();
                moduleError(toolTitles[kind], 'Startprüfung', error,
                    toolsStatus);
                return;
            }

            const staffRows = staffCenterRows;
            let partialStaffUpdate = false;
            clearToolPreview();
            cancelled = false;
            setBusy(true, true);
            toolsProgressFill.style.width = '0%';
            let done = 0;
            let failed = 0;

            try {
                log(`\n--- ${toolTitles[kind]}: ${plan.length} Wachen ---`);
                const concurrency = kind === 'staff' ? 3 : 1;
                const startedAt = performance.now();
                let next = 0;
                await Promise.all(Array.from({ length: concurrency },
                    async () => {
                        while (!cancelled && next < plan.length) {
                            const index = next++;
                            if (kind === 'staff') {
                                const wait = startedAt +
                                    index * ACTION_DELAY - performance.now();
                                if (wait > 0) await sleep(wait);
                            }
                            if (cancelled) break;
                            const item = plan[index];
                            const label = buildingLabel(item.id);
                            planStep('tool:' + kind, item.id, item.after ?? toolTitles[kind]);
                            toolsStatus.textContent =
                                `${toolTitles[kind]}: ${index + 1}/` +
                                `${plan.length} gestartet · ${label}`;
                            try {
                                if (await toolRequest(kind, item, staffRows) === false) {
                                    if (kind === 'staff' && item.needsTarget) partialStaffUpdate = true;
                                    log('Angehalten · ' + label + ' · Auftrag nicht vollständig ausgeführt.');
                                    break;
                                }
                                done++;
                                log(`OK ${toolTitles[kind]} ${label}: ` +
                                    `${item.before} → ${item.after}`);
                            } catch (error) {
                                if (cancelled && error.name === 'AbortError') break;
                                failed++;
                                planIssue('tool:' + kind, item.id, item.after ?? toolTitles[kind], error.message);
                                log(`FEHLER ${toolTitles[kind]} ${label}: ` +
                                    error.message);
                            }
                            toolsStatus.textContent =
                                `${toolTitles[kind]}: ` +
                                `${done + failed}/${plan.length} · ` +
                                `${done} erfolgreich · ${failed} Fehler · ` +
                                label;
                            manualDone('tool:' + kind, done, failed);
                            toolsProgressFill.style.width =
                                `${Math.round((done + failed) /
                                    plan.length * 100)}%`;
                            if (kind !== 'staff') await sleep(ACTION_DELAY);
                        }
                    }));

                log(`${toolTitles[kind]}: ${done} erfolgreich, ` +
                    `${failed} Fehler${cancelled ? ', angehalten' : ''}.`);

                invalidate();
                if (done || failed || partialStaffUpdate) await afterBuildingChanges();
                toolsStatus.textContent += cancelled
                    ? ' · angehalten'
                    : ' · abgeschlossen';
                finishModule(toolTitles[kind], done, failed, cancelled);
            } catch (error) {
                moduleError(toolTitles[kind], 'Ablauf', error, toolsStatus);
                finishModule(toolTitles[kind], done, failed + 1, cancelled);
            } finally {
                cancelled = false;
                setBusy(false);
                clearToolPreview();
            }
        }

        toolsMovePreview.onclick = () => showToolPreview('move');
        toolsRenamePreview.onclick = () => showToolPreview('rename');
        toolsStaffPreview.onclick = () => showToolPreview('staff');
        toolsActivatePreview.onclick = () => showToolPreview('activate');
        toolsDeactivatePreview.onclick = () => showToolPreview('deactivate');
        toolsDeletePreview.onclick = () => showToolPreview('delete');
        toolsMoveRun.onclick = () => runTool('move');
        toolsRenameRun.onclick = () => runTool('rename');
        toolsStaffRun.onclick = () => runTool('staff');
        toolsActivateRun.onclick = () => runTool('activate');
        toolsDeactivateRun.onclick = () => runTool('deactivate');
        toolsDeleteRun.onclick = () => runTool('delete');

        toolsTargetCenter.addEventListener('change', () => {
            GM.setValue(toolsTargetKey, toolsTargetCenter.value)
                .catch(error => log(`Ziel-Leitstelle nicht gespeichert: ${error}`));
        });

        buildingToolsPage.addEventListener('input', clearToolPreview);
        buildingToolsPage.addEventListener('change', clearToolPreview);
        buildingsPage.addEventListener('change', clearToolPreview);
        centersPage.addEventListener('change', clearToolPreview);

        // =================================================
        // FAHRZEUGE LÖSCHEN (EIGENSTÄNDIGE AKTION)
        // =================================================

        const vehicleToolsPage = pages.get('vehicleTools');
        const vehicleDeleteType = select([
            ['', 'Fahrzeugtyp wählen']
        ]);
        const vehicleKeep = input('number', '0');
        const vehicleEveryStation = input('number', '1');
        const vehicleDeletePreview = button('Löschen: Vorschau');
        const vehicleDeleteRun = button('Fahrzeuge endgültig löschen', 'danger');
        const vehicleDeleteStatus = el(
            'p', '', 'Noch keine Fahrzeug-Vorschau erstellt.'
        );
        const vehicleDeleteList = el('pre', 'aio-log');
        const vehicleDeleteProgress = el('div', 'aio-preview-progress');
        const vehicleDeleteFill = el('div', 'aio-preview-fill');
        let vehicleDeleteSnapshot = null;

        vehicleKeep.value = '0';
        vehicleEveryStation.value = '1';
        vehicleDeleteRun.disabled = true;
        vehicleDeleteProgress.append(vehicleDeleteFill);
        vehicleToolsPage.append(
            panel('Fahrzeuge löschen',
                '„Pro Wache behalten“ gibt an, wie viele Fahrzeuge dieses Typs bleiben. Die übrigen werden an den betroffenen Wachen endgültig gelöscht.'
            ),
            row(
                field('Fahrzeugtyp', vehicleDeleteType),
                field('Pro Wache behalten', vehicleKeep),
                field('Jede n-te Wache', vehicleEveryStation)
            ),
            row(vehicleDeletePreview, vehicleDeleteRun),
            vehicleDeleteStatus,
            vehicleDeleteProgress,
            vehicleDeleteList
        );

        function clearVehicleDeletePreview() {
            vehicleDeleteSnapshot = null;
            vehicleDeleteRun.disabled = true;
        }

        function vehicleDeletePlan() {
            const type = Number(vehicleDeleteType.value);
            const keep = Number(vehicleKeep.value);
            const every = Number(vehicleEveryStation.value);

            if (!vehicleDeleteType.value ||
                !vehicleTypes.some(([id]) => id === type)) {
                throw new Error('Fahrzeugtyp auswählen.');
            }

            if (!Number.isSafeInteger(keep) || keep < 0 ||
                !Number.isSafeInteger(every) || every < 1) {
                throw new Error('Prüfe die Felder „Pro Wache behalten“ und „Jede n-te Wache“.');
            }

            const stations = selectedToolBuildings();

            if (!stations.length) {
                throw new Error('Wähle unter „Einstellungen“ zuerst die Wachen aus.');
            }

            return stations
                .filter((_, index) => (index + 1) % every === 0)
                .flatMap(building =>
                    vehiclesOf(building.id, type)
                        .slice()
                        .sort((a, b) => Number(a.id) - Number(b.id))
                        .slice(keep)
                        .map(vehicle => ({
                            id: Number(vehicle.id),
                            buildingId: Number(building.id),
                            type,
                            name: String(vehicle.caption ??
                                vehicle.name ?? `Fahrzeug ${vehicle.id}`),
                            station: String(building.caption ?? building.id)
                        }))
                );
        }

        function vehicleDeleteSignature(plan) {
            return JSON.stringify({
                type: vehicleDeleteType.value,
                keep: vehicleKeep.value,
                every: vehicleEveryStation.value,
                buildings: [...selectedBuildings].sort((a, b) => a - b),
                plan
            });
        }

        vehicleDeletePreview.onclick = async () => {
            if (busy) {
                return;
            }

            clearVehicleDeletePreview();
            vehicleDeleteList.textContent = '';
            setBusy(true);

            try {
                vehicleDeleteStatus.textContent = 'Fahrzeuge werden abgeglichen …';
                await previewVehicles();
                const plan = vehicleDeletePlan();


                vehicleDeleteList.textContent = plan.map(item =>
                    `${item.id}: ${item.name} · ${item.station}`
                ).join('\n');
                vehicleDeleteStatus.textContent =
                    `${fmt(plan.length)} Fahrzeuge in der Vorschau.`;

                if (plan.length) {
                    vehicleDeleteSnapshot = vehicleDeleteSignature(plan);
                }
            } catch (error) {
                moduleError('Fahrzeuge löschen', 'Vorschau', error,
                    vehicleDeleteStatus);
            } finally {
                setBusy(false);
            }
        };

        vehicleDeleteRun.onclick = async () => {
            if (busy || !vehicleDeleteSnapshot) {
                return;
            }

            let plan;

            try {
                plan = vehicleDeletePlan();

                if (vehicleDeleteSignature(plan) !== vehicleDeleteSnapshot) {
                    throw new Error('Auswahl geändert – neue Vorschau erstellen.');
                }
            } catch (error) {
                clearVehicleDeletePreview();
                moduleError('Fahrzeuge löschen', 'Startprüfung', error,
                    vehicleDeleteStatus);
                return;
            }

            if (!window.confirm(`${fmt(plan.length)} Fahrzeuge endgültig löschen?\nDiese Aktion kann nicht rückgängig gemacht werden.`)) return;
            clearVehicleDeletePreview();
            cancelled = false;
            setBusy(true, true);
            vehicleDeleteFill.style.width = '0%';
            let success = 0;
            let errors = 0;

            try {
                for (const item of plan) {
                    if (cancelled) {
                        break;
                    }

                    planStep('vehicleDelete', item.buildingId, item.name + ' #' + item.id);
                    try {
                        const currentResponse = await fetch(
                            `/api/v2/vehicles/${item.id}`,
                            {
                                credentials: 'same-origin',
                                cache: 'no-store',
                                headers: { Accept: 'application/json' }
                            }
                        );

                        if (!currentResponse.ok) {
                            throw new Error(`Prüfung HTTP ${currentResponse.status}`);
                        }

                        const payload = await currentResponse.json();
                        const current = payload.result ?? payload;
                        if (cancelled) break;

                        if (Number(current.id) !== item.id ||
                            Number(current.building_id) !== item.buildingId ||
                            vehicleType(current) !== item.type) {
                            throw new Error('Fahrzeug-Zuordnung geändert.');
                        }

                        const token = csrf();

                        if (!token) {
                            throw new Error('CSRF-Token fehlt.');
                        }

                        const response = await fetch(`/vehicles/${item.id}`, {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'Content-Type':
                                    'application/x-www-form-urlencoded; charset=UTF-8',
                                'X-CSRF-Token': token,
                                'X-Requested-With': 'XMLHttpRequest'
                            },
                            body: new URLSearchParams({
                                _method: 'delete',
                                authenticity_token: token
                            })
                        });

                        if (!response.ok) {
                            throw new Error(`Löschen HTTP ${response.status}`);
                        }

                        success++;
                    } catch (error) {
                        errors++;
                        planIssue('vehicleDelete', item.buildingId, item.name + ' #' + item.id, error.message);
                        log(`FEHLER Fahrzeuge löschen · ${item.name} ` +
                            `(${item.id}): ${error.message}`);
                    }

                    manualDone('vehicleDelete', success, errors);
                    vehicleDeleteStatus.textContent =
                        `${success + errors}/${plan.length} · ` +
                        `${success} gelöscht · ${errors} Fehler`;
                    vehicleDeleteFill.style.width =
                        `${Math.round((success + errors) / plan.length * 100)}%`;
                    await sleep(ACTION_DELAY);
                }

                invalidate();
                if (success || errors) {
                    if (runRefresh) runRefresh.vehicles = true;
                    else await loadVehicles();
                }
                vehicleDeleteStatus.textContent += cancelled
                    ? ' · angehalten'
                    : ' · abgeschlossen';
                finishModule('Fahrzeuge löschen', success, errors, cancelled);
            } catch (error) {
                moduleError('Fahrzeuge löschen', 'Ablauf', error,
                    vehicleDeleteStatus);
                finishModule('Fahrzeuge löschen', success, errors + 1, cancelled);
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        vehicleToolsPage.addEventListener('input', clearVehicleDeletePreview);
        vehicleToolsPage.addEventListener('change', clearVehicleDeletePreview);
        buildingsPage.addEventListener('change', clearVehicleDeletePreview);
        centersPage.addEventListener('change', clearVehicleDeletePreview);

        // =================================================
        // FAHRZEUGSTATUS 2 / 6
        // =================================================

        const vehicleStatusType = select([
            ['', 'Fahrzeugtyp wählen']
        ]);
        const vehicleStatusTarget = select([
            ['6', 'Status 6 setzen'],
            ['2', 'Status 2 setzen']
        ]);
        const vehicleStatusKeep = input('number', '0');
        const vehicleStatusPreview = button('Status: Vorschau');
        const vehicleStatusRun = button('Status ändern', 'primary');
        const vehicleStatusText = el('p', '', 'Noch keine Status-Vorschau.');
        const vehicleStatusList = el('pre', 'aio-log');
        const vehicleStatusProgress = el('div', 'aio-preview-progress');
        const vehicleStatusFill = el('div', 'aio-preview-fill');
        let vehicleStatusSnapshot = null;

        vehicleStatusKeep.value = '0';
        vehicleStatusRun.disabled = true;
        vehicleStatusProgress.append(vehicleStatusFill);
        vehicleToolsPage.append(
            panel('Fahrzeugstatus 2/6',
                'Mit Status 2 holst du Fahrzeuge aus Status 6 zurück. Beim Wechsel in Status 6 kannst du ' +
                'je Wache Fahrzeuge ausnehmen.'
            ),
            row(
                field('Fahrzeugtyp', vehicleStatusType),
                field('Zielstatus', vehicleStatusTarget),
                field('Bei Status 6 je Wache ausnehmen', vehicleStatusKeep)
            ),
            row(vehicleStatusPreview, vehicleStatusRun),
            vehicleStatusText,
            vehicleStatusProgress,
            vehicleStatusList
        );

        function statusOf(vehicle) {
            return knownNumber(vehicle, [
                'fms', 'fms_real', 'fms_status', 'status'
            ]);
        }

        function clearVehicleStatusPreview() {
            vehicleStatusSnapshot = null;
            vehicleStatusRun.disabled = true;
        }

        function vehicleStatusPlan() {
            const type = Number(vehicleStatusType.value);
            const target = Number(vehicleStatusTarget.value);
            const keep = Number(vehicleStatusKeep.value);

            if (!vehicleStatusType.value ||
                !vehicleTypes.some(([id]) => id === type)) {
                throw new Error('Fahrzeugtyp auswählen.');
            }

            if (!Number.isSafeInteger(keep) || keep < 0) {
                throw new Error('Anzahl der zu behaltenden Fahrzeuge prüfen.');
            }

            const stations = selectedToolBuildings();

            if (!stations.length) {
                throw new Error('Wähle unter „Einstellungen“ zuerst die Wachen aus.');
            }

            const all = stations.flatMap(building => vehiclesOf(building.id, type));

            if (all.some(vehicle => statusOf(vehicle) == null)) {
                throw new Error(
                    'Fahrzeug-API liefert nicht für alle Fahrzeuge einen ' +
                    'eindeutigen FMS-Status. Keine Änderung gestartet.'
                );
            }

            return stations.flatMap(building => {
                const matching = vehiclesOf(building.id, type)
                    .filter(vehicle => target === 6
                        ? statusOf(vehicle) !== 6
                        : statusOf(vehicle) === 6)
                    .sort((a, b) => Number(a.id) - Number(b.id));

                return (target === 6 ? matching.slice(keep) : matching)
                    .map(vehicle => ({
                        id: Number(vehicle.id),
                        type,
                        buildingId: Number(building.id),
                        previous: statusOf(vehicle),
                        target,
                        name: String(vehicle.caption ??
                            vehicle.name ?? vehicle.id)
                    }));
            });
        }

        function vehicleStatusSignature(plan) {
            return JSON.stringify({
                type: vehicleStatusType.value,
                target: vehicleStatusTarget.value,
                keep: vehicleStatusKeep.value,
                buildings: [...selectedBuildings].sort((a, b) => a - b),
                plan
            });
        }

        vehicleStatusPreview.onclick = async () => {
            if (busy) {
                return;
            }

            clearVehicleStatusPreview();
            setBusy(true);

            try {
                vehicleStatusText.textContent = 'Fahrzeugstatus wird abgeglichen …';
                await previewVehicles();
                const plan = vehicleStatusPlan();
                vehicleStatusList.textContent = plan.slice(0, 100)
                    .map(item =>
                        `${item.id}: ${item.name} · ${item.previous} → ${item.target}`
                    ).join('\n');

                if (plan.length > 100) {
                    vehicleStatusList.textContent +=
                        `\n… und ${plan.length - 100} weitere Fahrzeuge`;
                }

                vehicleStatusText.textContent =
                    `${fmt(plan.length)} Statusänderungen in der Vorschau.`;

                if (plan.length) {
                    vehicleStatusSnapshot = vehicleStatusSignature(plan);
                }
            } catch (error) {
                moduleError('Fahrzeugstatus', 'Vorschau', error,
                    vehicleStatusText);
                vehicleStatusList.textContent = '';
            } finally {
                setBusy(false);
            }
        };

        vehicleStatusRun.onclick = async () => {
            if (busy || !vehicleStatusSnapshot) {
                return;
            }

            let plan;

            try {
                plan = vehicleStatusPlan();

                if (vehicleStatusSignature(plan) !== vehicleStatusSnapshot) {
                    throw new Error('Auswahl geändert – neue Vorschau erstellen.');
                }
            } catch (error) {
                clearVehicleStatusPreview();
                moduleError('Fahrzeugstatus', 'Startprüfung', error,
                    vehicleStatusText);
                return;
            }

            clearVehicleStatusPreview();
            cancelled = false;
            setBusy(true, true);
            vehicleStatusFill.style.width = '0%';
            let success = 0;
            let errors = 0;

            try {
                for (const item of plan) {
                    if (cancelled) {
                        break;
                    }

                    planStep('vehicleStatus', item.buildingId, item.name + ' #' + item.id);
                    try {
                        const response = await fetch(
                            `/vehicles/${item.id}/set_fms/${item.target}`,
                            {
                                credentials: 'same-origin',
                                headers: {
                                    'X-Requested-With': 'XMLHttpRequest'
                                }
                            }
                        );

                        if (!response.ok) {
                            throw new Error(`Status HTTP ${response.status}`);
                        }

                        success++;
                    } catch (error) {
                        errors++;
                        planIssue('vehicleStatus', item.buildingId, item.name + ' #' + item.id, error.message);
                        log(`FEHLER Fahrzeugstatus · ${item.name} ` +
                            `(${item.id}): ${error.message}`);
                    }

                    manualDone('vehicleStatus', success, errors);
                    vehicleStatusText.textContent =
                        `${success + errors}/${plan.length} · ` +
                        `${success} geändert · ${errors} Fehler`;
                    vehicleStatusFill.style.width =
                        `${Math.round((success + errors) / plan.length * 100)}%`;
                    await sleep(ACTION_DELAY);
                }

                invalidate();
                vehicleStatusText.textContent += cancelled
                    ? ' · angehalten'
                    : ' · abgeschlossen';
                finishModule('Fahrzeugstatus', success, errors, cancelled);
            } catch (error) {
                moduleError('Fahrzeugstatus', 'Ablauf', error,
                    vehicleStatusText);
                finishModule('Fahrzeugstatus', success, errors + 1, cancelled);
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        vehicleToolsPage.addEventListener('input', clearVehicleStatusPreview);
        vehicleToolsPage.addEventListener('change', clearVehicleStatusPreview);
        buildingsPage.addEventListener('change', clearVehicleStatusPreview);
        centersPage.addEventListener('change', clearVehicleStatusPreview);

        // =================================================
        // ANHÄNGER FESTEN ZUGFAHRZEUGEN ZUWEISEN
        // =================================================

        const trailerPage = pages.get('trailers');
        const trailerFields = new Map();
        const trailerTable = el('table', 'aio-quick-table aio-trailer-table');
        const trailerHead = el('thead');
        const trailerHeading = el('tr');
        trailerHeading.append(el('th', '', 'Anhänger'), el('th', '', 'Zugfahrzeug'));
        trailerHead.append(trailerHeading);
        const trailerBody = el('tbody');
        trailerTable.append(trailerHead, trailerBody);
        const trailerPreview = button('Vorschau');
        const trailerRun = button('Anhänger zuweisen', 'primary');
        const trailerStatus = el('p', '', 'Noch keine Vorschau.');
        const trailerList = el('pre', 'aio-log');
        const trailerProgress = el('div', 'aio-preview-progress');
        const trailerFill = el('div', 'aio-preview-fill');
        // LSS-Manager/LSSM-V.4, src/i18n/de_DE/vehicles.ts (ccb032ca),
        // ergänzt um FW-Zugfahrzeuge aus LSS-Forum, Thema 25675, Beitrag 67.
        // Keine Abrollbehälter oder Außenlasten. Die konkrete ID prüft das Spiel-Formular.
        const trailerRules = new Map([
            [43, { buildings: [9], tows: [42] }], // BRmG R
            [44, { buildings: [9], tows: [39, 40, 41, 45] }], // Anh DLE
            [66, { buildings: [9], tows: [65] }], // Anh MzB
            [67, { buildings: [9], tows: [65] }], // Anh SchlB
            [68, { buildings: [9], tows: [65] }], // Anh MzAB
            [70, { buildings: [0, 12, 15, 18], tows: [63, 64] }], // MZB
            [92, { buildings: [9], tows: [93] }], // Anh Hund
            [101, { buildings: [9], tows: [100, 123] }], // Anh SwPu
            [102, { buildings: [9], tows: [100, 123] }], // Anh 7
            [110, { buildings: [9], tows: [41] }], // NEA50
            [111, { buildings: [0, 18], tows: [1, 4, 6, 8, 9, 15, 16, 18, 21, 22, 27, 46, 53, 83, 90, 104, 105] }], // NEA50
            [112, { buildings: [9], tows: [122] }], // NEA200
            [113, { buildings: [0], tows: [1, 4, 6, 8, 9, 15, 16, 18, 21, 22, 27, 46, 53, 90, 104, 105] }], // NEA200
            [115, { buildings: [0, 18], tows: [1, 4, 5, 6, 8, 9, 15, 16, 18, 21, 22, 27, 46, 53, 83, 90, 104, 105] }], // Anh Lüfter
            [132, { buildings: [12], tows: [133] }], // FKH
            [136, { buildings: [11, 24], tows: [134, 135, 137] }], // Anh Pferdetransport
            [141, { buildings: [0, 18], tows: [138] }], // FKH
            [143, { buildings: [0, 18], tows: [1, 4, 5, 6, 8, 9, 15, 16, 18, 21, 22, 27, 36, 37, 53, 88, 89, 90, 104, 105] }], // Anh Schlauch
            [146, { buildings: [9], tows: [145] }], // Anh FüLa
            [155, { buildings: [25], tows: [149, 150] }], // Anh Höhenrettung (Bergrettung)
            [168, { buildings: [0, 18], tows: [1, 4, 6, 8, 9, 15, 16, 18, 21, 22, 27, 36, 37, 53, 88, 89, 90, 104, 105] }], // Anh Sonderlöschmittel
            [174, { buildings: [12], tows: [171, 173] }], // Anh TeSi
            [175, { buildings: [12], tows: [172] }], // Anh NEA 50
            [178, { buildings: [9], tows: [176] }], // Anh 12 Lbw (FGr Log-V)
            [183, { buildings: [9], tows: [181] }], // Anh Plattform (FGr BrB)
            [186, { buildings: [0, 18], tows: [1, 4, 5, 6, 8, 9, 15, 16, 18, 21, 22, 27, 36, 37, 53, 88, 89, 90, 104, 105, 185] }], // Anh Tierrettung
            [191, { buildings: [0, 18], tows: [11, 104, 105, 106, 107, 190] }], // Anh Waldbrand
        ]);
        function trailersFor(type) {
            if (type === '') return [];
            return [...trailerRules].filter(([, rule]) =>
                rule.buildings.includes(Number(type))).map(([id]) => id);
        }

        function trailerSelection() {
            return [...trailerFields].filter(([, field]) => field.value !== '')
                .map(([id, field]) => [id, Number(field.value)]);
        }

        function refreshTrailerTypes(saved = []) {
            const previous = new Map(saved);
            const names = new Map(vehicleTypes);
            trailerFields.clear();
            trailerBody.replaceChildren();
            const types = trailersFor(buildingType.value).sort((a, b) =>
                String(names.get(a) ?? a).localeCompare(String(names.get(b) ?? b), 'de'));
            for (const id of types) {
                const title = names.get(id) ?? 'Anhänger ' + id;
                const choices = vehicleTypes.filter(([type]) => trailerRules.get(id).tows.includes(type));
                const field = select([['', 'Unverändert'], ...choices]);
                field.setAttribute('aria-label', 'Zugfahrzeug für ' + title);
                if (choices.some(([type]) => type === previous.get(id))) {
                    field.value = String(previous.get(id));
                }
                field.onchange = () => {
                    clearTrailerPreview();
                    trailerList.textContent = '';
                    trailerStatus.textContent = 'Neue Vorschau erforderlich.';
                };
                trailerFields.set(id, field);
                const line = el('tr');
                const cell = el('td');
                cell.append(field);
                line.append(el('td', '', title), cell);
                trailerBody.append(line);
            }
            clearTrailerPreview();
            trailerList.textContent = '';
            trailerStatus.textContent = 'Noch keine Prüfung.';
        }
        let trailerSnapshot = null;

        trailerRun.disabled = true;
        trailerProgress.append(trailerFill);
        trailerPage.append(
            panel('Anhänger zuweisen',
                'Wähle neben jedem Anhänger das passende Zugfahrzeug. „Unverändert“ lässt die Zuordnung bestehen. Jedes Zugfahrzeug wird nur einmal vergeben.'),
            trailerTable,
            row(trailerPreview, trailerRun),
            trailerStatus,
            trailerProgress,
            trailerList
        );

        function trailerTaskCount(snapshot) {
            return snapshot ? snapshot.result.plan.length + snapshot.result.missing : 0;
        }

        function clearTrailerPreview() {
            trailerSnapshot = null;
            trailerRun.disabled = true;
        }

        async function trailerAssignment(id) {
            const doc = await fetchPage(`/vehicles/${id}/edit`);
            const selectNode = doc.querySelector(
                'select[name="vehicle[tractive_vehicle_id]"]'
            );

            if (!selectNode) {
                throw new Error(`Anhänger ${id}: Zugfahrzeug-Feld fehlt.`);
            }

            return {
                towId: Number(selectNode.value) || null,
                allowedTowIds: [...selectNode.options]
                    .map(option => Number(option.value))
                    .filter(id => Number.isSafeInteger(id) && id > 0),
                random: Boolean(doc.querySelector(
                    'input[name="vehicle[tractive_random]"]'
                )?.checked)
            };
        }

        async function makeTrailerPlan() {
            const pairs = new Map(trailerSelection());
            if (!pairs.size) throw new Error('Mindestens ein Zugfahrzeug auswählen.');
            const stations = selectedToolBuildings();
            if (!stations.length) throw new Error('Erst Wachen auswählen.');
            const plan = [];
            const blocked = [];
            let correct = 0;
            let checked = 0;
            for (const building of stations) {
                if (cancelled) throw new Error('Prüfung angehalten.');
                const types = new Set(trailersFor(building.building_type));
                for (const [type, tow] of pairs) {
                    if (!types.has(type) || !trailerRules.get(type).tows.includes(tow)) {
                        throw new Error('Ungültige Kombination für ' + buildingLabel(building.id));
                    }
                }
                const fleet = vehiclesAt(building.id);
                if (!fleet.some(v => pairs.has(vehicleType(v)))) continue;
                const trailers = fleet.filter(v => types.has(vehicleType(v)))
                    .sort((a, b) => Number(a.id) - Number(b.id));
                const byId = new Map(fleet.map(v => [Number(v.id), vehicleType(v)]));
                const reserved = new Set();
                const selected = [];
                // Eine gemeinsame Prüfung je Wache, auch für nicht bearbeitete Anhänger.
                for (const vehicle of trailers) {
                    if (cancelled) throw new Error('Prüfung angehalten.');
                    const id = Number(vehicle.id);
                    const assignment = await trailerAssignment(id);
                    if (pairs.has(vehicleType(vehicle))) {
                        selected.push({ vehicle, assignment, towType: pairs.get(vehicleType(vehicle)) });
                    } else if (!assignment.random && assignment.towId) {
                        reserved.add(assignment.towId);
                    }
                    trailerStatus.textContent = fmt(++checked) + ' Anhänger geprüft';
                    await sleep(20);
                }
                const repair = [];
                for (const item of selected) {
                    const { towId, random } = item.assignment;
                    if (!random && towId && byId.get(towId) === item.towType && !reserved.has(towId)) {
                        reserved.add(towId);
                        correct++;
                    } else {
                        repair.push(item);
                    }
                }
                // Noch belegte Zugfahrzeuge bleiben bis zur nächsten Vorschau gesperrt.
                for (const { assignment } of repair) {
                    if (!assignment.random && assignment.towId) reserved.add(assignment.towId);
                }
                for (const item of repair) {
                    item.candidates = item.assignment.allowedTowIds
                        .filter(id => byId.get(id) === item.towType && !reserved.has(id))
                        .sort((a, b) => a - b);
                }
                // Bei überlappenden Listen kann eine bestehende Planung auf einen freien Platz ausweichen.
                const owners = new Map();
                function assign(item, visited) {
                    for (const id of item.candidates) {
                        if (visited.has(id)) continue;
                        visited.add(id);
                        if (!owners.has(id) || assign(owners.get(id), visited)) {
                            owners.set(id, item);
                            item.towId = id;
                            return true;
                        }
                    }
                    return false;
                }
                for (const item of repair) assign(item, new Set());
                for (const { vehicle, assignment, towId } of repair) {
                    const entry = { id: Number(vehicle.id), buildingId: Number(building.id),
                        name: String(vehicle.caption ?? vehicle.name ?? vehicle.id),
                        station: String(building.caption ?? building.id) };
                    if (!towId) blocked.push(entry);
                    else plan.push({ ...entry, towId, previousTowId: assignment.towId,
                        wasRandom: assignment.random });
                }
            }
            return { plan, correct, blocked, missing: blocked.length };
        }

        function trailerSignature(result) {
            return JSON.stringify({
                pairs: trailerSelection(),
                buildings: [...selectedBuildings].sort((a, b) => a - b),
                result
            });
        }

        trailerPreview.onclick = async () => {
            if (busy) {
                return;
            }

            clearTrailerPreview();
            cancelled = false;
            setBusy(true, true);

            try {
                await previewVehicles();
                const result = await makeTrailerPlan();
                const lines = [
                    ...result.blocked.map(item => item.station + ' · ' + item.name +
                        ' (' + item.id + '): kein freies Zugfahrzeug'),
                    ...result.plan.map(item => item.station + ' · ' + item.name +
                        ' (' + item.id + ') → Zugfahrzeug ' + item.towId)
                ];
                trailerList.textContent = lines.slice(0, 100).join('\n') +
                    (lines.length > 100 ? '\n… und ' + (lines.length - 100) + ' weitere' : '');

                trailerStatus.textContent =
                    `${result.plan.length} zuweisen · ` +
                    `${result.correct} bereits richtig · ` +
                    `${result.missing} ohne freies Zugfahrzeug`;

                trailerSnapshot = trailerSignature(result);
            } catch (error) {
                moduleError('Anhänger zuweisen', 'Vorschau', error,
                    trailerStatus);
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        trailerRun.onclick = async () => {
            if (busy || !trailerSnapshot) {
                return;
            }

            const snapshot = trailerSnapshot;
            const result = JSON.parse(snapshot).result;
            clearTrailerPreview();
            cancelled = false;
            setBusy(true, true);
            trailerFill.style.width = '0%';
            let success = 0;
            let errors = result.missing;
            const total = result.plan.length + result.missing;

            try {
                if (trailerSignature(result) !== snapshot) {
                    throw new Error('Die Auswahl hat sich geändert. Erstelle eine neue Vorschau.');
                }

                for (const item of result.blocked) {
                    planIssue('trailer', item.buildingId, item.name + ' #' + item.id, 'Kein freies Zugfahrzeug');
                    log('FEHLER Anhänger · ' + item.station + ' · ' + item.name +
                        ' (' + item.id + '): kein freies Zugfahrzeug.');
                }
                for (const item of result.plan) {
                    if (cancelled) {
                        break;
                    }

                    planStep('trailer', item.buildingId, item.name + ' #' + item.id);
                    try {
                    const current = await trailerAssignment(item.id);
                    if (!current.allowedTowIds.includes(item.towId)) {
                        throw new Error('Zugfahrzeug nicht mehr zulässig.');
                    }

                        if (current.towId !== item.previousTowId ||
                            current.random !== item.wasRandom) {
                            throw new Error('Zuweisung seit Prüfung geändert.');
                        }

                        if (cancelled) break;
                        const token = csrf();

                        if (!token) {
                            throw new Error('CSRF-Token fehlt.');
                        }

                        const response = await fetch(`/vehicles/${item.id}`, {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'Content-Type':
                                    'application/x-www-form-urlencoded; charset=UTF-8',
                                'X-CSRF-Token': token,
                                'X-Requested-With': 'XMLHttpRequest'
                            },
                            body: new URLSearchParams({
                                _method: 'put',
                                authenticity_token: token,
                                'vehicle[tractive_random]': '0',
                                'vehicle[tractive_vehicle_id]': String(item.towId)
                            })
                        });

                        if (!response.ok) {
                            throw new Error(`Zuweisen HTTP ${response.status}`);
                        }
                        await confirmChange(() => trailerAssignment(item.id),
                            value => !value.random && value.towId === item.towId,
                            'Zugfahrzeug für ' + item.name);
                        success++;
                    } catch (error) {
                        errors++;
                        planIssue('trailer', item.buildingId, item.name + ' #' + item.id, error.message);
                        log(`FEHLER Anhänger zuweisen · ${item.name} ` +
                            `(${item.id}): ${error.message}`);
                    }

                    manualDone('trailer', success, errors);
                    trailerStatus.textContent =
                        `${success + errors}/${total} · ` +
                        `${success} zugewiesen · ${errors} Fehler`;
                    trailerFill.style.width =
                        `${Math.round((success + errors) / total * 100)}%`;
                    await sleep(ACTION_DELAY);
                }

                trailerStatus.textContent = success + '/' + total + ' zugewiesen · ' +
                    errors + ' Fehler · ' + result.missing + ' ohne freies Zugfahrzeug' +
                    (cancelled ? ' · angehalten' : '');
                finishModule('Anhänger zuweisen', success, errors, cancelled);
            } catch (error) {
                moduleError('Anhänger zuweisen', 'Ablauf', error,
                    trailerStatus);
                finishModule('Anhänger zuweisen', success, errors + 1, cancelled);
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        trailerPage.addEventListener('change', clearTrailerPreview);
        buildingsPage.addEventListener('change', clearTrailerPreview);
        centersPage.addEventListener('change', clearTrailerPreview);

        // =================================================
        // POLIZEI- UND BEPO-PERSONAL ÜBERNEHMEN
        // =================================================

        const recruitersPage = pages.get('recruiters');
        const recruitType = select([
            ['6', 'Polizeiwachen'],
            ['11', 'BePo-Wachen']
        ]);
        const recruitMode = select([
            ['untrained', 'Ohne Ausbildung'],
            ['mixed', 'Mit Ausbildung']
        ]);
        // Schlüssel, Feldbeschriftung und abweichende Namen in der Personalliste.
        const recruitCourses = [
            ['zugfuehrer', 'Zugführer (leBefKw)', 'Zugführer'],
            ['hundertschaftsfuehrer', 'Hundertschaftsführer (FüKw)', 'Hundertschaftsführer'],
            ['wasserwerfer', 'Wasserwerfer'],
            ['sek', 'SEK'],
            ['mek', 'MEK'],
            ['hundefuehrer', 'Hundeführer', 'Hundeführer (Schutzhund)'],
            ['lautsprecheroperator', 'Lautsprecheroperator (LauKw)', 'Lautsprecheroperator'],
            ['reiterstaffel', 'Reiterstaffel']
        ];
        const recruitTarget = input('number', '110');
        const recruitGoals = new Map([
            ...recruitCourses.map(([key, label]) => [key, { label, node: input('number', '0') }]),
            ['untrained', { label: 'Ohne Ausbildung', node: input('number', '0') }]
        ]);
        const recruitGoalControls = Object.fromEntries([...recruitGoals]
            .map(([key, goal]) => ['recruitGoal_' + key, goal.node]));
        const recruitGoalRows = row(...['untrained', ...recruitCourses.map(([key]) => key)]
            .map(key => field(recruitGoals.get(key).label, recruitGoals.get(key).node)));
        const recruitGoalNote = el('p', 'aio-muted',
            'Trage je Ausbildung die gewünschte Gesamtzahl pro Wache ein. ' +
            'Vorhandenes Personal zählt mit. Lass das Feld leer oder auf 0, wenn du für diese Gruppe niemanden verschieben möchtest.');
        function syncRecruitFields() {
            const bepo = recruitType.value === '11';
            if (!bepo) recruitMode.value = 'untrained';
            const mixed = bepo && recruitMode.value === 'mixed';
            recruitMode.disabled = busy || !bepo;
            recruitMode.closest('label').hidden = !bepo;
            recruitBepoReserve.closest('label').hidden = !bepo;
            recruitTarget.closest('label').hidden = mixed;
            recruitGoalRows.hidden = recruitGoalNote.hidden = !mixed;
        }
        const recruitPoliceReserve = input('number', '36');
        const recruitBepoReserve = input('number', '244');
        const recruitSourceScope = select([
            ['all', 'Alle Leitstellen'],
            ['selected', 'Nur ausgewählte Ziel-Leitstellen'],
            ['custom', 'Eigene Quell-Leitstellen']
        ]);
        const sourceCenterIds = new Set();
        const excludedCenterIds = new Set();
        const excludedStationIds = new Set();
        const sortedSourceIds = ids => [...ids].sort((a, b) => a - b);
        function restoreSourceIds(ids, values) {
            ids.clear();
            const list = Array.isArray(values) ? values : String(values ?? '').split(/[\s,;]+/);
            for (const id of list.map(Number)) if (Number.isSafeInteger(id) && id > 0) ids.add(id);
        }

        function sourcePicker(title, columns, selected, exclude = false) {
            const panel = el(exclude ? 'details' : 'section', 'aio-source-panel');
            const heading = el(exclude ? 'summary' : 'strong');
            const search = input('search', 'Name oder ID suchen …');
            search.setAttribute('aria-label', title + ' durchsuchen');
            const all = button(exclude ? 'Alle Treffer ausschließen' : 'Alle Treffer auswählen');
            const none = button(exclude ? 'Treffer freigeben' : 'Treffer abwählen');
            const only = input('checkbox');
            const filter = el('label', 'aio-inline');
            filter.append(only, el('span', '', exclude ? 'Nur ausgeschlossene' : 'Nur ausgewählte'));
            const count = el('span', 'aio-muted');
            const scroll = el('div', 'aio-list aio-quick-scroll');
            const table = el('table', 'aio-quick-table aio-center-table');
            table.setAttribute('aria-label', title);
            const head = el('thead');
            const line = el('tr');
            for (const label of [exclude ? 'Ausschluss' : 'Auswahl', ...columns]) {
                line.append(el('th', '', label));
            }
            head.append(line);
            const body = el('tbody');
            table.append(head, body);
            scroll.append(table);
            const pager = row();
            panel.append(heading, row(search, filter), row(all, none, count), scroll, pager);
            let page = 0;
            let records = [];
            function matches() {
                const query = search.value.trim().toLocaleLowerCase('de');
                return records.filter(item => (!only.checked || selected.has(item.id)) &&
                    (!query || item.cells.some(value => String(value).toLocaleLowerCase('de').includes(query))));
            }
            function change(items, checked) {
                if (busy || orchestrating) return;
                for (const item of items) {
                    if (checked) selected.add(item.id);
                    else selected.delete(item.id);
                }
                clearRecruitPreview();
                saveCurrentSettings();
                drawSourceCenters();
            }
            function draw() {
                const total = records.filter(item => selected.has(item.id)).length;
                heading.textContent = title + ' (' + fmt(total) + ')';
                if (panel.hidden || (exclude && !panel.open)) return;
                const filtered = matches();
                count.textContent = fmt(filtered.length) + ' Treffer';
                page = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1));
                const fragment = document.createDocumentFragment();
                for (const item of filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
                    const tr = el('tr');
                    const cell = el('td');
                    const box = input('checkbox');
                    box.checked = selected.has(item.id);
                    box.disabled = busy;
                    box.setAttribute('aria-label', title + ' · ' + item.cells.join(' · '));
                    box.onchange = () => change([item], box.checked);
                    cell.append(box);
                    tr.append(cell);
                    for (const value of item.cells) tr.append(el('td', '', String(value)));
                    tr.onclick = event => {
                        if (event.target !== box && !box.disabled && !busy && !orchestrating) box.click();
                    };
                    tr.classList.toggle('aio-source-selected', box.checked);
                    fragment.append(tr);
                }
                if (!filtered.length) {
                    const tr = el('tr');
                    const td = el('td', '', 'Keine Treffer');
                    td.colSpan = columns.length + 1;
                    tr.append(td);
                    fragment.append(tr);
                }
                body.replaceChildren(fragment);
                pager.hidden = filtered.length <= PAGE_SIZE;
                if (!pager.hidden) paginate(pager, page, filtered.length, index => {
                    page = index;
                    scroll.scrollTop = 0;
                    draw();
                });
            }
            function reset() {
                page = 0;
                scroll.scrollTop = 0;
                draw();
            }
            search.oninput = only.onchange = reset;
            all.onclick = () => change(matches(), true);
            none.onclick = () => change(matches(), false);
            if (exclude) panel.ontoggle = draw;
            // Die Suche verändert den Plan nicht. Auswahländerungen werden in change gespeichert.
            for (const event of ['input', 'change']) {
                panel.addEventListener(event, e => e.stopPropagation());
            }
            return { panel, update(items) { records = items; draw(); },
                reset() { search.value = ''; only.checked = false; page = 0; scroll.scrollTop = 0; } };
        }
        const includeCenters = sourcePicker('Quell-Leitstellen auswählen',
            ['Leitstelle', 'ID', 'Quellwachen'], sourceCenterIds);
        const excludeCenters = sourcePicker('Leitstellen ausschließen',
            ['Leitstelle', 'ID', 'Quellwachen'], excludedCenterIds, true);
        const excludeStations = sourcePicker('Einzelne Quellwachen ausschließen',
            ['Wache', 'ID', 'Typ', 'Leitstelle', 'Personal'], excludedStationIds, true);
        const sourceHint = el('p', 'aio-muted');
        function sourceCandidates(type, targets) {
            return buildings.filter(item => (Number(item.building_type) === 6 ||
                (type === 11 && Number(item.building_type) === 11)) &&
                !targets.has(Number(item.id)));
        }
        function inSourceScope(item, scope, custom) {
            return scope === 'all' || (scope === 'selected' ? selectedCenters : custom).has(centerId(item));
        }
        function drawSourceCenters() {
            const scope = recruitSourceScope.value;
            includeCenters.panel.hidden = scope !== 'custom';
            const candidates = sourceCandidates(Number(recruitType.value), selectedBuildings);
            const counts = new Map();
            for (const item of candidates) counts.set(centerId(item), (counts.get(centerId(item)) ?? 0) + 1);
            const rows = centers.map(center => ({
                id: Number(center.id),
                cells: [center.caption ?? 'Leitstelle', center.id, counts.get(Number(center.id)) ?? 0]
            }));
            includeCenters.update(rows);
            excludeCenters.update(rows);
            const stations = [];
            let available = 0;
            for (const item of candidates) {
                const id = Number(item.id);
                const center = centerId(item);
                const included = inSourceScope(item, scope, sourceCenterIds) && !excludedCenterIds.has(center);
                if (included && !excludedStationIds.has(id)) available++;
                if (!included && !excludedStationIds.has(id)) continue;
                stations.push({ id, cells: [item.caption ?? 'Wache', id,
                    Number(item.building_type) === 11 ? 'BePo' : 'Polizei',
                    buildingById.get(center)?.caption ?? 'Ohne Leitstelle', item.personal_count ?? '–'] });
            }
            excludeStations.update(stations);
            sourceHint.textContent = ({
                all: 'Auch Wachen ohne Leitstelle können Personal abgeben.',
                selected: 'Als Quellen gelten die gleichen Leitstellen wie für die Zielwachen.',
                custom: 'Wähle unten aus, welche Leitstellen Personal abgeben dürfen.'
            })[scope] + ' Zielwachen und ausgeschlossene Wachen geben kein Personal ab. ' +
                fmt(available) + ' mögliche Quellwachen. Das Mindestpersonal wird beim Verschieben geprüft.';
        }
        recruitSourceScope.addEventListener('change', drawSourceCenters);
        const recruitEnabled = input('checkbox');
        recruitEnabled.checked = false;
        const recruitStatus = el('p', '',
            'Nur Wachen unterhalb der Zielzahl werden eingeplant.');
        const recruitList = el('pre', 'aio-log');
        const recruitPreview = button('Vorschau');
        const recruitRun = button('Starten', 'primary');
        const recruitAdd = button('Zum Gesamtlauf');
        recruitRun.disabled = true;
        recruitPreview.onclick = async () => {
            previewScope = new Set(['recruit']);
            await previewButton.onclick();
            recruitRun.disabled = !prepared || preparedScope !== 'recruit' || !prepared?.recruitment?.targets.length;
            recruitStatus.textContent = preparedScope === 'recruit'
                ? planText.textContent
                : 'Vorschau fehlgeschlagen. Protokoll prüfen.';
            startButton.disabled = true;
        };
        recruitRun.onclick = async () => {
            if (!prepared || preparedScope !== 'recruit') return;
            await startButton.onclick();
        };
        recruitAdd.onclick = () => {
            recruitEnabled.checked = !recruitEnabled.checked;
            recruitAdd.textContent = recruitEnabled.checked
                ? 'Aus Gesamtlauf entfernen' : 'Zum Gesamtlauf';
            updateQueuedModules();
        };

        recruitTarget.value = '36';
        recruitPoliceReserve.value = '36';
        recruitBepoReserve.value = '244';

        recruitersPage.append(
            panel('Personal auf Polizei- oder BePo-Wachen verschieben',
                'Jede ausgewählte Wache erhält nur das fehlende Personal. Zielwachen geben niemanden ab. Das Mindestpersonal bleibt an der Quellwache.'
            ),
            row(
                field('Zielwachen', recruitType),
                field('Personalart', recruitMode),

                field('Zielzahl', recruitTarget)
            ),
            recruitGoalNote, recruitGoalRows,
            row(
                field('Mindestpersonal Polizei', recruitPoliceReserve),
                field('Mindestpersonal BePo', recruitBepoReserve),
                field('Quell-Leitstellen', recruitSourceScope)
            ),
            sourceHint, includeCenters.panel, excludeCenters.panel, excludeStations.panel,
            row(recruitPreview, recruitRun, recruitAdd),
            recruitStatus,
            recruitList
        );

        const recruitEducationAliases = new Map(
            recruitCourses.map(([key, ...names]) => [key, names])
        );

        function normalizeEducation(value) {
            return String(value ?? '')
                .normalize('NFC')
                .replace(/\u00a0/g, ' ')
                .replace(/\s+/g, ' ')
                .trim()
                .toLocaleLowerCase('de-DE');
        }

        function clearRecruitPreview() {
            invalidate();
            recruitList.textContent = '';
        }

        function recruitConfig() {
            const type = Number(recruitType.value);
            const mode = recruitMode.value;
            const target = mode === 'mixed' ? 0 : Number(recruitTarget.value);
            const policeReserve = Number(recruitPoliceReserve.value);
            const bepoReserve = type === 11 ? Number(recruitBepoReserve.value) : 0;

            const goals = [];
            if (mode === 'mixed') {
                if (!recruitBepoReserve.value || !recruitPoliceReserve.value) {
                    throw new Error('Mindestpersonal für beide Quelltypen angeben.');
                }
                for (const [key, { label, node }] of recruitGoals) {
                    const value = Number(node.value);
                    if (!node.checkValidity() || !Number.isSafeInteger(value) || value < 0) {
                        throw new Error(label + ': ganze Zielzahl ab 0 eingeben.');
                    }
                    if (value) goals.push({ key, label, target: value });
                }
                if (!goals.length) throw new Error('Mindestens eine Zielzahl größer 0 eingeben.');
            }
            if ((mode !== 'mixed' && (!Number.isSafeInteger(target) || target < 0)) ||
                !Number.isSafeInteger(policeReserve) || policeReserve < 2 ||
                !Number.isSafeInteger(bepoReserve) || bepoReserve < 0) {
                throw new Error('Zielzahl und Mindestpersonal prüfen.');
            }

            if (mode !== 'untrained' && type !== 11) {
                throw new Error('Ausbildungsmodus ist nur für BePo verfügbar.');
            }

            if (recruitSourceScope.value === 'custom' && !centers.some(c => sourceCenterIds.has(Number(c.id)))) throw new Error('Mindestens eine gültige Quell-Leitstelle auswählen.');
            return {
                type, mode, target, goals, policeReserve, bepoReserve,
                sourceCenters: sortedSourceIds(sourceCenterIds),
                excludedCenters: sortedSourceIds(excludedCenterIds),
                sourceScope: recruitSourceScope.value,
                excludedSources: sortedSourceIds(excludedStationIds)
            };
        }



        async function recruitPersonnelDoc(id) {
            return fetchPage(`/buildings/${id}/schooling_personal_select`);
        }

        function describeGoals(goals) {
            return goals.map(goal => goal.target + ' × ' + goal.label).join(' · ');
        }

        function missingGoals(goals, groups) {
            return goals.map(goal => ({ ...goal,
                target: Math.max(0, goal.target - groups.counts.get(goal.key))
            })).filter(goal => goal.target > 0);
        }

        class RecruitListError extends Error {}

        function recruitCount(plan) {
            return (plan?.targets.length ?? 0) + (plan?.issues?.length ?? 0);
        }

        function recruitWarning(plan) {
            return plan?.issues?.length ? ' · Wegen Lesefehlern übersprungen: ' + plan.issues.length : '';
        }

        async function recruitListData(id, goals) {
            const doc = await recruitPersonnelDoc(id);
            const table = doc.getElementById(`personal_table_${id}`) ??
                (doc.querySelectorAll('table').length === 1 ? doc.querySelector('table') : null);
            if (!table) throw new RecruitListError(`Wache ${id}: Personalliste fehlt.`);
            const aliases = new Map();
            const ids = new Map();
            for (const goal of goals) {
                ids.set(goal.key, []);
                const names = goal.key === 'untrained' ? [''] : recruitEducationAliases.get(goal.key);
                for (const name of names) aliases.set(normalizeEducation(name), goal.key);
            }
            return { rows: table.querySelectorAll('tbody tr'), aliases, ids };
        }

        function recruitInput(cell) {
            return cell.querySelector('input[type="checkbox"][value]') ??
                cell.querySelector('input:not([type="hidden"])[value]');
        }

        async function recruitTargetStock(id, goals, verify = false) {
            const { rows, aliases, ids } = await recruitListData(id, goals);
            const counts = new Map(goals.map(goal => [goal.key, 0]));
            const seen = new Set();
            let total = 0;
            let line = 0;
            for (const row of rows) {
                line++;
                const cells = row.querySelectorAll('td');
                if (cells.length < 2) continue;
                if (cells.length < 3 || !normalizeEducation(cells[1].textContent)) {
                    throw new RecruitListError(`Wache ${id}: Personalzeile ${line} unvollständig.`);
                }
                // Für den Bedarf zählt jede Person der Zielwache, auch im Einsatz.
                const key = aliases.get(normalizeEducation(cells[2].textContent));
                total++;
                if (key) counts.set(key, counts.get(key) + 1);

                // Nur beim Lauf die IDs für den Vorher-/Nachher-Vergleich sammeln.
                if (!verify) continue;
                const value = recruitInput(cells[0])?.value;
                if (!value || !/^\d+$/.test(value) || seen.has(value)) continue;
                seen.add(value);
                if (key) ids.get(key).push(value);
            }
            return { counts, total, ids, seen };
        }

        async function recruitSourcePool(id, goals) {
            const { rows, aliases, ids } = await recruitListData(id, goals);
            const seen = new Set();
            for (const row of rows) {
                const cells = row.querySelectorAll('td');
                if (cells.length < 4) continue;
                const person = recruitInput(cells[0]);
                if (!person || !/^\d+$/.test(person.value) || seen.has(person.value)) continue;
                seen.add(person.value);
                const status = normalizeEducation(cells[4]?.textContent);
                if (person.disabled || normalizeEducation(cells[3].textContent) ||
                    (status && status !== 'verfügbar')) continue;
                const key = aliases.get(normalizeEducation(cells[2].textContent));
                if (key) ids.get(key).push(person.value);
            }
            return { ids, total: seen.size };
        }

        async function adoptPersonnel(targetId, chosen) {
            const token = csrf();
            if (!token) throw new Error('CSRF-Token fehlt.');
            const body = new URLSearchParams({
                utf8: '✓', authenticity_token: token, commit: 'Personal übernehmen'
            });
            for (const id of chosen) body.append('personal_ids[]', id);
            const response = await fetch(`/buildings/${targetId}/adopt`, {
                method: 'POST', credentials: 'same-origin', body, redirect: 'manual'
            });
            if (response.status >= 400) throw new Error('Übernahme HTTP ' + response.status);
        }

        async function fillRecruitGroups(target, config, sources, pools, used, totals) {
            const mixed = config.mode === 'mixed';
            const goals = mixed ? config.goals :
                [{ key: 'untrained', label: 'Ohne Ausbildung', target: config.target }];
            const before = await recruitTargetStock(target.id, goals, true);
            // Ohne Ausbildung gilt die Gesamtstärke, im BePo-Mix die Stärke jeder Gruppe.
            const deficits = state => mixed ? missingGoals(goals, state) :
                state.total < config.target ? [{ ...goals[0], target: config.target - state.total }] : [];
            const needed = deficits(before);
            const expected = needed.reduce((sum, goal) => sum + goal.target, 0);
            if (cancelled) return;
            totals.expected += expected;
            if (!expected) {
                log(buildingLabel(target.id) + ': Ziel bereits erreicht.');
                return;
            }
            const chosen = [];
            const requested = new Map();
            // Fachkräfte zuerst. Alle Gruppen teilen dieselbe Reserve der Quellwache.
            for (const goal of needed) {
                let left = goal.target;
                for (const source of sources) {
                    if (cancelled || !left) break;
                    if (!source.available) continue;
                    if (!pools.has(source.id)) {
                        try {
                            const groups = await recruitSourcePool(source.id, goals);
                            source.available = Math.max(0, Math.min(source.available,
                                groups.total - source.reserve));
                            pools.set(source.id, groups.ids);
                            await sleep(ACTION_DELAY);
                        } catch (error) {
                            source.available = 0;
                            planIssue('recruit', source.id, 'Quelle für ' + buildingLabel(target.id), error.message);
                            log('FEHLER Quelle ' + buildingLabel(source.id) + ': ' + error.message);
                            continue;
                        }
                    }
                    const group = pools.get(source.id).get(goal.key);
                    while (left && source.available && group.length) {
                        const id = group.pop();
                        if (used.has(id) || before.seen.has(id)) continue;
                        used.add(id);
                        requested.set(id, goal.key);
                        chosen.push(id);
                        source.available--;
                        left--;
                    }
                }
            }
            if (cancelled) return;
            let after = before;
            let confirmed = 0;
            if (chosen.length) {
                // Keine Wiederholung des POST bei unklarem Ergebnis.
                try {
                    planStep('recruit', target.id, chosen.length + ' Personen übernehmen und prüfen');
                    await adoptPersonnel(target.id, chosen);
                } catch (error) {
                    log(buildingLabel(target.id) + ': Übernahme nicht quittiert · ' + error.message);
                }
                let readError;
                for (const delay of CONFIRM_DELAYS) {
                    if (delay) await sleep(delay);
                    try {
                        after = await recruitTargetStock(target.id, goals, true);
                        const arrived = new Map();
                        for (const [key, ids] of after.ids) {
                            for (const id of ids) arrived.set(id, key);
                        }
                        confirmed = chosen.filter(id => arrived.get(id) === requested.get(id)).length;
                        readError = null;
                        if (confirmed === chosen.length && after.total - before.total === confirmed) break;
                    } catch (error) {
                        readError = error;
                    }
                }
                if (readError) throw new Error('Soll ' + expected +
                    ' · Ist nicht prüfbar · ' + readError.message);
            }
            totals.confirmed += confirmed;
            const missing = deficits(after);
            const delta = after.total - before.total;
            const summary = confirmed + '/' + expected + ' Übernahmen bestätigt';
            if (confirmed !== expected || delta !== expected || missing.length) {
                throw new Error([summary,
                    missing.length ? 'Fehlt: ' + describeGoals(missing) : '',
                    delta !== confirmed ? 'Bestandsänderung: ' + delta : ''
                ].filter(Boolean).join(' · '));
            }
            log(buildingLabel(target.id) + ': ' + summary);
        }

        function recruitTargets(config) {
            const chosen = selectedToolBuildings()
                .filter(building => Number(building.building_type) ===
                    config.type);

            if (!chosen.length) {
                throw new Error(
                    `${recruitType.selectedOptions[0]?.textContent ??
                        'Zielwachen'} eingestellt, aber keine passende ` +
                    'Wache unter „Einstellungen“ ausgewählt.'
                );
            }

            return chosen;
        }

        function recruitSignature(config, targets) {
            return JSON.stringify({
                config,
                targets: targets.map(item => Number(item.id)),
                centers: [...selectedCenters].sort((a, b) => a - b)
            });
        }

        recruitType.onchange = () => {
            if (recruitType.value === '6') {
                recruitMode.value = 'untrained';
                recruitTarget.value = '36';
            } else {
                recruitTarget.value = '110';
            }
            syncRecruitFields();
            clearRecruitPreview();
        };

        recruitMode.onchange = () => {
            syncRecruitFields();
            clearRecruitPreview();
        };

        async function prepareRecruitment() {
            const config = recruitConfig();
            const selectedTargets = recruitTargets(config);
            if (config.mode === 'mixed') {
                const targets = [];
                const needs = new Map();
                const lines = [];
                let checked = 0;
                const issues = [];
                const signature = recruitSignature(config, selectedTargets);
                for (const station of selectedTargets) {
                    if (overallStopRequested && !previewScope) throw new Error('Vorschau angehalten.');
                    let counts;
                    try {
                        counts = await recruitTargetStock(station.id, config.goals);
                    } catch (error) {
                        if (!(error instanceof RecruitListError)) throw error;
                        issues.push({ id: station.id, reason: error.message });
                        log('FEHLER Personalvorschau · übersprungen · ' + error.message);
                    }
                    const needed = counts ? missingGoals(config.goals, counts) : [];
                    if (needed.length) {
                        targets.push(station);
                        needs.set(station.id, needed);
                        if (lines.length < 100) lines.push(buildingLabel(station.id) +
                            ' · fehlt: ' + describeGoals(needed));
                    }
                    recruitStatus.textContent = `${++checked} / ${selectedTargets.length} geprüft`;
                    await sleep(ACTION_DELAY);
                }
                recruitList.textContent = 'Soll je Wache: ' + describeGoals(config.goals) +
                    '\n' + lines.join('\n') + (targets.length > 100 ? '\n…' : '');
                if (issues.length) recruitList.textContent += '\nÜbersprungen:\n' +
                    issues.map(issue => issue.reason).join('\n');
                recruitStatus.textContent = targets.length + ' Zielwachen offen' + recruitWarning({ issues });
                return { config, targets, needs, issues, signature,
                    alreadyComplete: selectedTargets.length - targets.length - issues.length,
                    selectedTargetIds: selectedTargets.map(station => Number(station.id)) };
            }
            const targets = selectedTargets.filter(item => {
                    const current = item.personal_count;
                    return current == null ||
                        !Number.isFinite(Number(current)) ||
                        Number(current) < config.target;
            });
            const alreadyComplete = selectedTargets.length - targets.length;
            recruitList.textContent = targets.slice(0, 100)
                .map(item => `${item.id}: ${item.caption} · ` +
                    `${item.personal_count ?? '?'} vorhanden`)
                .join('\n');
            recruitStatus.textContent =
                `${targets.length} Zielwachen offen · ${alreadyComplete} ` +
                'bereits bei Soll laut Gebäude-API. Offene Wachen werden ' +
                'beim Start erneut geprüft.';
            return {
                config,
                targets,
                alreadyComplete,
                selectedTargetIds: selectedTargets.map(item => Number(item.id)),
                signature: recruitSignature(config, selectedTargets)
            };
        }

        async function runRecruitment(recruitment, onError) {
            const { config, targets, issues = [] } = recruitment;
            if (recruitSignature(recruitConfig(), recruitTargets(config)) !==
                recruitment.signature) {
                throw new Error('Personalauswahl geändert – neue Vorschau erstellen.');
            }
            if (!csrf()) {
                throw new Error('CSRF-Token fehlt.');
            }

            beginPhase('recruit', recruitCount(recruitment));
            log(`\n--- Polizei-/BePo-Personal: ${targets.length} Wachen ---`);
            // Auch bereits fertige Zielwachen bleiben als Quellen gesperrt.
            const targetIds = new Set(recruitment.selectedTargetIds);
            const excludedSources = new Set(config.excludedSources);
            const blockedCenters = new Set(config.excludedCenters);
            const custom = new Set(config.sourceCenters);
            const sources = sourceCandidates(config.type, targetIds)
                .filter(item => inSourceScope(item, config.sourceScope, custom) &&
                    !blockedCenters.has(centerId(item)) && !excludedSources.has(Number(item.id)))
                .map(item => {
                    const reserve = Number(item.building_type) === 11
                        ? config.bepoReserve : config.policeReserve;
                    return { id: Number(item.id), reserve,
                        available: Math.max(Number(item.personal_count ?? 0) - reserve, 0) };
                })
                .filter(item => item.available > 0)
                .sort((a, b) => b.available - a.available || a.id - b.id);
            const pools = new Map();
            const used = new Set();
            const totals = { expected: 0, confirmed: 0 };
            progressCards.recruit.transfers = totals;
            let errors = 0;

            try {
                for (const issue of issues) {
                    onError('Personalvorschau · übersprungen · ' + issue.reason);
                    updatePhase('recruit', ++errors, buildingLabel(issue.id), true);
                }
                for (let index = 0; index < targets.length; index++) {
                    if (cancelled) {
                        break;
                    }

                    const target = targets[index];
                    let failed = false;
                    planStep('recruit', target.id, 'Personalbestand prüfen');
                    setPhase(`Polizei-/BePo-Personal: ${index + 1}/` +
                        `${targets.length} · ${buildingLabel(target.id)}`);

                    try {
                        await fillRecruitGroups(target, config, sources, pools, used, totals);
                        if (cancelled) break;
                    } catch (error) {
                        errors++;
                        failed = true;
                        planIssue('recruit', target.id, 'Übernahme', error.message);
                        onError(`Personalübernahme · ${buildingLabel(target.id)}: ` +
                            error.message);
                        log(`FEHLER Personalverschiebung · Ziel ` +
                            `${buildingLabel(target.id)}: ${error.message}`);
                    }

                    recruitStatus.textContent =
                        `${index + 1}/${targets.length} Wachen · ` +
                        `${totals.confirmed}/${totals.expected} Übernahmen bestätigt · ${errors} Fehler`;
                    updatePhase('recruit', issues.length + index + 1,
                        buildingLabel(target.id), failed);
                    await sleep(ACTION_DELAY);
                }

                recruitStatus.textContent += cancelled ? ' · angehalten'
                    : errors ? ' · unvollständig' : ' · abgeschlossen';
                finishPhase('recruit', cancelled);
                if (totals.confirmed || errors > issues.length) await afterBuildingChanges();
            } catch (error) {
                recruitStatus.textContent =
                    `Fehler Personalverschiebung · Ablauf: ${error.message}`;
                // Bei einem Abbruch durch eine Ausnahme den echten Fortschritt erhalten.
                finishPhase('recruit', true);
                if (!cancelled) {
                    progressCards.recruit.status = 'warning';
                    paintPhase('recruit');
                }
                throw error;
            }
            return errors;
        }

        recruitersPage.addEventListener('input', clearRecruitPreview);
        recruitersPage.addEventListener('change', clearRecruitPreview);
        buildingsPage.addEventListener('change', clearRecruitPreview);
        centersPage.addEventListener('change', clearRecruitPreview);

        // =================================================
        // KRANKENHAUSBETTEN / ZELLEN IM VERBAND FREIGEBEN
        // =================================================

        const sharingPage = pages.get('sharing');
        const shareCenter = select([['', 'Leitstelle wählen']]);
        const shareMode = select([
            ['share', 'Im Verband freigeben'],
            ['unshare', 'Freigabe beenden']
        ]);
        const shareHospitals = input('checkbox');
        const shareCells = input('checkbox');
        const sharePercentOptions = [0, 10, 20, 30, 40, 50]
            .map(value => [String(value), `${value} %`]);
        const shareHospitalPercent = select(sharePercentOptions);
        const shareCellPercent = select(sharePercentOptions);
        const sharePreview = button('Vorschau');
        const shareRun = button('Freigaben anwenden', 'primary');
        const shareStatus = el('p', '', 'Noch keine Prüfung.');
        const shareList = el('pre', 'aio-log');
        const shareProgress = el('div', 'aio-preview-progress');
        const shareFill = el('div', 'aio-preview-fill');
        let shareSnapshot = null;

        shareHospitals.checked = true;
        shareCells.checked = true;
        shareRun.disabled = true;
        shareProgress.append(shareFill);
        const sharingOptions = el('div', 'aio-sharing-options');
        const sharingHead = el('div', 'aio-sharing-row aio-sharing-head');
        sharingHead.append(el('strong','','Freigeben'),el('strong','','Bereich'),el('strong','','Gebühr'));
        sharingOptions.append(sharingHead);
        for (const [name,checkbox,percent] of [
            ['Krankenhausbetten',shareHospitals,shareHospitalPercent],
            ['Zellen',shareCells,shareCellPercent]
        ]) {
            const line = el('div','aio-sharing-row');
            const label = el('label','aio-sharing-check');
            label.append(checkbox);
            checkbox.setAttribute('aria-label',name+' auswählen');
            percent.setAttribute('aria-label','Gebühr '+name);
            line.append(label,el('span','',name),percent);
            sharingOptions.append(line);
        }
        shareList.classList.add('aio-sharing-log');
        sharingPage.append(
            panel('Im Verband freigeben',
                'Krankenhausbetten und Zellen der Leitstelle freigeben ' +
                'oder Freigabe beenden.'
            ),
            row(
                field('Leitstelle', shareCenter),
                field('Aktion', shareMode)
            ),
            sharingOptions,
            row(sharePreview, shareRun),
            shareStatus,
            shareProgress,
            shareList
        );

        function clearSharePreview() {
            shareSnapshot = null;
            shareRun.disabled = true;
        }

        function shareConfig() {
            const center = Number(shareCenter.value);

            if (!center || !centers.some(item => Number(item.id) === center)) {
                throw new Error('Leitstelle auswählen.');
            }

            if (!shareHospitals.checked && !shareCells.checked) {
                throw new Error('Krankenhausbetten oder Zellen auswählen.');
            }

            return {
                center,
                mode: shareMode.value,
                hospitals: shareHospitals.checked,
                cells: shareCells.checked,
                hospitalStep: Number(shareHospitalPercent.value) / 10,
                cellStep: Number(shareCellPercent.value) / 10
            };
        }

        function normalizedShareText(value) {
            return String(value ?? '').replace(/\s+/g, ' ')
                .trim().toLocaleLowerCase('de-DE');
        }

        async function loadSharingTable(centerId) {
            const frame = el('iframe');
            frame.style.cssText =
                'position:absolute;left:-10000px;top:0;width:1px;height:1px';
            const loaded = new Promise((resolve, reject) => {
                const timer = setTimeout(() =>
                    reject(new Error('Leitstellenseite lädt nicht.')), 20000);
                frame.onload = () => {
                    clearTimeout(timer);
                    resolve();
                };
                frame.onerror = () => {
                    clearTimeout(timer);
                    reject(new Error('Leitstellenseite nicht erreichbar.'));
                };
            });
            frame.src = `/buildings/${centerId}`;
            document.body.append(frame);

            try {
                await loaded;

                const doc = frame.contentDocument;

                if (!doc) {
                    throw new Error('Leitstellenseite nicht zugreifbar.');
                }

                doc.querySelector(
                    'a[href="#tab_extensions"], ' +
                    'a[data-target="#tab_extensions"]'
                )?.click();
                const timeoutAt = Date.now() + 20000;

                while (Date.now() < timeoutAt && !cancelled) {
                    const table = doc.querySelector('#tab_extensions table');

                    if (table?.querySelector('tr a.btn')) {
                        return table.cloneNode(true);
                    }

                    await sleep(100);
                }

                throw new Error(
                    'Erweiterungsliste nicht geladen. Bitte die ' +
                    'Leitstelle im Spiel öffnen und erneut versuchen.'
                );
            } finally {
                frame.remove();
            }
        }

        function sharingTargets(table, config) {
            const rows = [...table.querySelectorAll('tr')];
            const header = row => [...row.querySelectorAll('a.btn')]
                .some(link => normalizedShareText(link.textContent)
                    .includes('im verband freigeben'));
            const targets = [];

            for (let index = 0; index < rows.length; index++) {
                const row = rows[index];

                if (!header(row)) {
                    continue;
                }

                const block = [row];
                let next = index + 1;

                while (next < rows.length && !header(rows[next])) {
                    block.push(rows[next++]);
                }

                const blockText = normalizedShareText(
                    block.map(item => item.textContent).join(' ')
                );
                const type = blockText.includes('zellen')
                    ? 'cells'
                    : blockText.includes('krankenhaus') ||
                        blockText.includes('betten')
                        ? 'hospital'
                        : null;

                if (!type || !(type === 'cells'
                    ? config.cells : config.hospitals)) {
                    continue;
                }

                const links = block.flatMap(item =>
                    [...item.querySelectorAll('a[href]')]);
                const buildingLink = links.find(link =>
                    /\/buildings\/\d+/.test(link.getAttribute('href') ?? '')
                );
                const id = Number(buildingLink?.getAttribute('href')
                    ?.match(/\/buildings\/(\d+)/)?.[1]);

                if (!id) {
                    continue;
                }

                const share = links.find(link =>
                    link.classList.contains('btn-success') &&
                    normalizedShareText(link.textContent)
                        .includes('im verband freigeben'));
                const unshare = links.find(link =>
                    normalizedShareText(link.textContent)
                        .includes('nicht im verband freigeben'));
                const step = type === 'cells'
                    ? config.cellStep : config.hospitalStep;
                const fee = links.find(link =>
                    Number(link.getAttribute('href')
                        ?.match(/\/alliance_costs\/(\d+)/)?.[1]) === step
                );

                targets.push({
                    id,
                    type,
                    shareHref: share?.getAttribute('href') ?? null,
                    unshareHref: unshare?.getAttribute('href') ?? null,
                    feeHref: fee?.getAttribute('href') ??
                        `/buildings/${id}/alliance_costs/${step}`
                });
            }

            return [...new Map(targets.map(item =>
                [`${item.type}:${item.id}`, item])).values()];
        }

        sharePreview.onclick = async () => {
            if (busy) {
                return;
            }

            clearSharePreview();
            cancelled = false;
            setBusy(true, true);

            try {
                const config = shareConfig();
                shareStatus.textContent = 'Erweiterungsliste wird geladen …';
                const table = await loadSharingTable(config.center);
                const targets = sharingTargets(table, config);
                shareList.textContent = targets.slice(0, 100)
                    .map(item => `${item.id}: ${item.type}`)
                    .join('\n');
                shareStatus.textContent =
                    `${targets.length} Freigabe-Ziele gefunden.`;

                if (targets.length) {
                    shareSnapshot = JSON.stringify({ config, targets });
                }
            } catch (error) {
                moduleError('Freigaben', 'Vorschau', error, shareStatus);
                shareList.textContent = '';
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        shareRun.onclick = async () => {
            if (busy || !shareSnapshot) {
                return;
            }

            const snapshot = JSON.parse(shareSnapshot);
            let currentConfig;

            try {
                currentConfig = shareConfig();
            } catch (error) {
                clearSharePreview();
                moduleError('Freigaben', 'Startprüfung', error, shareStatus);
                return;
            }

            if (JSON.stringify(currentConfig) !==
                JSON.stringify(snapshot.config)) {
                clearSharePreview();
                shareStatus.textContent =
                    'Freigaben · Startprüfung: Auswahl geändert – ' +
                    'Vorschau erneut erstellen.';
                return;
            }

            clearSharePreview();
            cancelled = false;
            setBusy(true, true);
            shareFill.style.width = '0%';
            let success = 0;
            let errors = 0;

            try {
                for (const item of snapshot.targets) {
                    if (cancelled) {
                        break;
                    }

                    planStep('sharing', item.id, item.type);
                    try {
                        const hrefs = snapshot.config.mode === 'share'
                            ? [item.shareHref, item.feeHref].filter(Boolean)
                            : [item.unshareHref].filter(Boolean);

                        if (!hrefs.length) {
                            throw new Error('Freigabe-Link fehlt.');
                        }

                        for (const href of hrefs) {
                            check();
                            const response = await fetch(
                                new URL(href, location.origin).href, {
                                    credentials: 'same-origin',
                                    headers: {
                                        'X-Requested-With': 'XMLHttpRequest'
                                    }
                                }
                            );

                            if (!response.ok) {
                                throw new Error(`HTTP ${response.status}`);
                            }
                        }

                        success++;
                    } catch (error) {
                        if (cancelled && error.name === 'AbortError') break;
                        errors++;
                        planIssue('sharing', item.id, item.type, error.message);
                        log(`FEHLER Freigaben · Gebäude ${item.id} ` +
                            `(${item.type}): ${error.message}`);
                    }

                    manualDone('sharing', success, errors);
                    shareStatus.textContent =
                        `${success + errors}/${snapshot.targets.length} · ` +
                        `${success} erfolgreich · ${errors} Fehler`;
                    shareFill.style.width =
                        `${Math.round((success + errors) /
                            snapshot.targets.length * 100)}%`;
                    await sleep(ACTION_DELAY);
                }

                shareStatus.textContent += cancelled
                    ? ' · angehalten'
                    : ' · abgeschlossen';
                finishModule('Freigaben', success, errors, cancelled);
            } catch (error) {
                moduleError('Freigaben', 'Ablauf', error, shareStatus);
                finishModule('Freigaben', success, errors + 1, cancelled);
            } finally {
                cancelled = false;
                setBusy(false);
            }
        };

        sharingPage.addEventListener('change', clearSharePreview);

        // Alle eigenständigen Aktionen nutzen für Einzel- und Gesamtlauf
        // dieselbe geprüfte Vorschau und dieselben Ausführungsfunktionen.
        function registerManualModule(id, title, preview, run, snapshot, count) {
            const add = button('Zum Gesamtlauf');
            run.after(add);
            const module = { id, title, preview, run, add, snapshot, count };
            manualModules.set(id, module);
            add.onclick = () => {
                if (busy || orchestrating) return;
                if (queuedManualModules.has(id)) queuedManualModules.delete(id);
                else queuedManualModules.add(id);
                add.textContent = queuedManualModules.has(id)
                    ? 'Aus Gesamtlauf entfernen' : 'Zum Gesamtlauf';
                updateQueuedModules();
            };
        }

        for (const [kind, title, preview, run] of [
            ['move', 'Wachen verschieben', toolsMovePreview, toolsMoveRun],
            ['rename', 'Wachen umbenennen', toolsRenamePreview, toolsRenameRun],
            ['staff', 'Wachenpersonal setzen', toolsStaffPreview, toolsStaffRun],
            ['activate', 'Wachen aktivieren', toolsActivatePreview, toolsActivateRun],
            ['deactivate', 'Wachen deaktivieren', toolsDeactivatePreview,
                toolsDeactivateRun],
            ['delete', 'Wachen löschen', toolsDeletePreview, toolsDeleteRun]
        ]) {
            registerManualModule(`tool:${kind}`, title, preview, run,
                () => toolsSnapshot?.startsWith(`{"kind":"${kind}"`)
                    ? JSON.parse(toolsSnapshot) : null,
                snapshot => snapshot?.plan.length ?? 0);
        }
        registerManualModule('vehicleDelete', 'Fahrzeuge löschen',
            vehicleDeletePreview, vehicleDeleteRun,
            () => vehicleDeleteSnapshot && JSON.parse(vehicleDeleteSnapshot),
            snapshot => snapshot?.plan.length ?? 0);
        registerManualModule('vehicleStatus', 'Fahrzeugstatus',
            vehicleStatusPreview, vehicleStatusRun,
            () => vehicleStatusSnapshot && JSON.parse(vehicleStatusSnapshot),
            snapshot => snapshot?.plan.length ?? 0);
        registerManualModule('trailer', 'Anhänger zuweisen',
            trailerPreview, trailerRun,
            () => trailerSnapshot && JSON.parse(trailerSnapshot),
            trailerTaskCount);
        registerManualModule('sharing', 'Freigaben', sharePreview, shareRun,
            () => shareSnapshot && JSON.parse(shareSnapshot),
            snapshot => snapshot?.targets.length ?? 0);
        registerManualModule('quickSettings', 'Leitstellen-Einstellungen',
            quickPreview, quickSaveAll,
            () => quickSnapshot && JSON.parse(quickSnapshot),
            snapshot => snapshot?.plan.length ?? 0);

        const manualOrder = [
            'quickSettings', 'sharing', 'tool:move', 'tool:rename', 'tool:staff',
            'tool:activate', 'tool:deactivate', 'vehicleStatus', 'trailer',
            'vehicleDelete', 'refit', 'tool:delete'
        ];

        function manualStatus(id) {
            return id === 'quickSettings' ? quickStatus
                : id.startsWith('tool:') ? toolsStatus
                : id === 'vehicleDelete' ? vehicleDeleteStatus
                : id === 'vehicleStatus' ? vehicleStatusText
                : id === 'refit' ? refitStatus : id === 'trailer' ? trailerStatus : shareStatus;
        }

        function durationText(seconds) {
            const value = Math.max(0, Math.round(seconds));
            const hours = Math.floor(value / 3600);
            const minutes = Math.floor(value % 3600 / 60);
            const rest = value % 60;
            return hours ? `${hours} h ${minutes} min`
                : minutes ? `${minutes} min ${rest} s` : `${rest} s`;
        }

        function totalSettingsSignature() {
            const controls = [
                centralPrefix, toolsTargetCenter, toolsMoveName, toolsName, toolsStart, toolsDigits,
                toolsStaffTarget, toolsAutomatic, toolsDeleteStart,
                toolsDeleteEvery, vehicleDeleteType, vehicleKeep,
                vehicleEveryStation, vehicleStatusType, vehicleStatusTarget,
                vehicleStatusKeep, recruitType,
                recruitMode, recruitTarget, ...Object.values(recruitGoalControls),
                recruitPoliceReserve, recruitBepoReserve,
                recruitSourceScope, shareCenter,
                shareMode, shareHospitals, shareCells,
                shareHospitalPercent, shareCellPercent
            ];
            return JSON.stringify({
                core: [...queuedCorePhases].sort(),
                recruit: recruitEnabled.checked,
                manual: [...queuedManualModules].sort(),
                template: queuedCorePhases.size ? readTemplate() : null,
                controls: controls.map(node => node.type === 'checkbox'
                    ? node.checked : node.value),
                trailerPairs: trailerSelection(),
                sourceCenters: sortedSourceIds(sourceCenterIds),
                excludedCenters: sortedSourceIds(excludedCenterIds),
                excludedSources: sortedSourceIds(excludedStationIds),
                refit: queuedManualModules.has('refit') ? refitSignature() : null,
                quick: queuedManualModules.has('quickSettings')
                    ? quickChanges() : null
            });
        }

        function checkTotalConflicts(manualIds, coreIds) {
            const has = id => manualIds.includes(id);
            if (has('tool:activate') && has('tool:deactivate')) {
                throw new Error('Wachen aktivieren und deaktivieren können ' +
                    'nicht im selben Gesamtlauf stehen.');
            }
            if (has('tool:move') && (coreIds.size || recruitEnabled.checked ||
                manualIds.some(id => !['tool:move', 'quickSettings',
                    'sharing'].includes(id)))) {
                throw new Error('Wachen verschieben bitte getrennt von ' +
                    'Wachen-/Fahrzeugaktionen ausführen: Die ' +
                    'Leitstellen-Zuordnung ändert sich.');
            }
            if (coreIds.has('state') &&
                (has('tool:activate') || has('tool:deactivate'))) {
                throw new Error('Gebäudestatus nicht zugleich über Vorlage ' +
                    'und Wachen-Aktion ändern.');
            }
            if (has('tool:delete') &&
                (manualIds.length > 1 || coreIds.size || recruitEnabled.checked)) {
                throw new Error('Wachen löschen muss aus Sicherheitsgründen ' +
                    'allein im Gesamtlauf stehen.');
            }
            if (has('refit') && (has('vehicleDelete') || has('vehicleStatus') || has('trailer') || coreIds.has('vehicle') || coreIds.has('max') || coreIds.has('crew'))) {
                throw new Error('Fahrzeugumrüstung bitte getrennt von Fahrzeugkauf, Fahrzeugstatus, Personalzuweisung, Maximalpersonal, Anhängerzuweisung und Fahrzeuglöschung ausführen.');
            }
            if (has('vehicleDelete') && (has('vehicleStatus') || has('trailer') ||
                ['vehicle', 'max', 'crew'].some(id => coreIds.has(id)))) {
                throw new Error('Fahrzeuge löschen nicht mit Kauf, Personal, ' +
                    'Fahrzeugstatus oder Anhänger-Zuweisung kombinieren.');
            }
        }

        // Werkzeuge teilen sich ein Formular. Den jeweils geprüften Plan wiederherstellen,
        // statt bei jedem Modul die vollständige Vorschau erneut abzurufen.
        function vehicleDataExpired() {
            return !vehicleReadFrom || Date.now() - Date.parse(vehicleReadFrom) > 60000;
        }

        async function restoreManualPlan(item) {
            const { id, snapshot } = item;
            if (id.startsWith('tool:')) {
                toolsSnapshot = JSON.stringify(snapshot);
                staffCenterRows = item.staffRows ?? new Map();
            } else if (id === 'sharing') {
                shareSnapshot = JSON.stringify(snapshot);
            } else if (id === 'quickSettings') {
                quickSnapshot = JSON.stringify(snapshot);
            } else if (id === 'refit') {
                refitPlan = snapshot;
            } else if (id === 'vehicleDelete') {
                // Keine zusätzlichen Löschziele aus einer späteren Bestandsänderung übernehmen.
                await readVehicleChanges();
                vehicleDeleteSnapshot = JSON.stringify(snapshot);
            } else if (id === 'vehicleStatus') {
                if (vehicleDataExpired()) {
                    await readVehicleChanges();
                }
                const signature = vehicleStatusSignature(vehicleStatusPlan());
                if (!runRefresh.purchases && signature !== JSON.stringify(snapshot)) {
                    throw new Error('Fahrzeugstatus seit der Vorschau geändert. Bitte neu planen.');
                }
                vehicleStatusSnapshot = signature;
            } else if (id === 'trailer') {
                // Änderungen nach Käufen berücksichtigen. Keine zweite Fahrzeug-Synchronisierung.
                trailerSnapshot = runRefresh.purchases
                    ? trailerSignature(await makeTrailerPlan()) : JSON.stringify(snapshot);
            } else {
                throw new Error('Unbekanntes Modul: ' + item.title);
            }
        }

        const previewCore = previewButton.onclick;
        const runCore = startButton.onclick;
        const stopCurrent = stopButton.onclick;

        previewButton.textContent = 'Gesamtvorschau';
        startButton.textContent = 'Gesamtlauf starten';
        stopButton.onclick = () => {
            overallStopRequested = true;
            stopCurrent();
        };

        previewButton.onclick = async () => {
            if (previewScope) {
                schedule.hidden = true;
                totalProgressBar.hidden = true;
                totalProgressText.textContent = '';
                return previewCore();
            }
            if (busy || orchestrating || previewReads) return;
            previewReads = {};
            overallStopRequested = false;
            schedule.hidden = true;
            boards.clear();
            globalIssues = { issues: [] };
            moduleList.replaceChildren();
            issueList.replaceChildren();
            totalProgressBar.hidden = true;
            totalProgressText.textContent = '';
            phaseText.textContent = '';
            startButton.disabled = true;
            totalPlan = null;
            const manualIds = manualOrder.filter(id => queuedManualModules.has(id));
            const coreIds = new Set(queuedCorePhases);
            const hasCore = coreIds.size || recruitEnabled.checked;
            try {
                if (selectionDirty && (confirmedActions.size || hasCore ||
                    manualIds.some(id => actionBoxes.has(id)) || !manualIds.length)) {
                    throw new Error('Klicke unter „Einstellungen“ erst auf „Auswahl übernehmen“.');
                }
                checkTotalConflicts(manualIds, coreIds);
                if (!hasCore && !manualIds.length) {
                    throw new Error('Wähle unter „Einstellungen“ mindestens ein Modul aus und klicke auf „Auswahl übernehmen“.');
                }
                let coreSnapshot = null;
                if (hasCore) {
                    await previewCore();
                    coreSnapshot = prepared;
                    if (!coreSnapshot) throw new Error(planText.textContent ||
                        'Die Vorschau für Wachen, Fahrzeuge oder Personal ist fehlgeschlagen. Details stehen im Protokoll.');
                } else {
                    invalidate();
                    clearLog();
                    showPhaseCards([]);
                }
                const manual = [];
                for (const id of manualIds) {
                    if (overallStopRequested) {
                        throw new Error('Vorschau angehalten.');
                    }
                    const module = manualModules.get(id);
                    await module.preview.onclick();
                    if (id === 'refit' && !module.snapshot()) throw new Error(refitStatus.textContent);
                    if (overallStopRequested) {
                        throw new Error('Vorschau angehalten.');
                    }
                    const snapshot = module.snapshot();
                    const count = module.count(snapshot);
                    if (!snapshot && (/^Fehler\b/i.test(
                        manualStatus(id).textContent.trim()) ||
                        (id === 'quickSettings' && !/^0 Änderungen/.test(
                            quickStatus.textContent.trim())))) {
                        throw new Error(`${module.title}: ${manualStatus(id).textContent.trim() || 'Vorschau fehlgeschlagen.'}`);
                    }
                    manual.push({ id, title: module.title, count, snapshot,
                        staffRows: id === 'tool:staff' ? staffCenterRows : null });
                    log(`${module.title}: ${fmt(count)} offene Aufgaben.` +
                        (id === 'trailer' && snapshot?.result.missing
                            ? ' Davon ' + snapshot.result.missing + ' ohne freies Zugfahrzeug.' : ''));
                }
                totalPlan = {
                    createdAt: coreSnapshot?.createdAt ?? Date.now(), coreSnapshot, manual,
                    settings: totalSettingsSignature(),
                    selection: JSON.stringify({
                        centers: [...selectedCenters].sort((a, b) => a - b),
                        buildings: [...selectedBuildings].sort((a, b) => a - b)
                    })
                };
                const coreCount = coreSnapshot?.phaseIds.reduce((sum, id) =>
                    sum + (progressCards[id]?.total ?? 0), 0) ?? 0;
                const manualCount = manual.reduce((sum, item) =>
                    sum + item.count, 0);
                totalPlan.taskTotal = coreCount + manualCount;
                totalProgressBar.hidden = totalPlan.taskTotal === 0;
                totalProgressFill.style.width = '0%';
                totalProgressText.textContent = totalPlan.taskTotal
                    ? `0 / ${fmt(totalPlan.taskTotal)} Aufgaben` : '';
                planText.textContent = `Gesamtvorschau: ${fmt(coreCount + manualCount)} ` +
                    `offene Aufgaben in ${fmt((coreSnapshot?.phaseIds.length ?? 0) +
                        manual.filter(item => item.count).length)} Modulen.`;
                planText.textContent += recruitWarning(coreSnapshot?.recruitment);
                buildSchedule(totalPlan);
                phaseText.textContent = '';
                phaseProgress.hidden = true;
                startButton.disabled = totalPlan.taskTotal <= (coreSnapshot?.recruitment?.issues?.length ?? 0);
                showTab('run');
                runPage.scrollIntoView({ block: 'start' });
            } catch (error) {
                totalPlan = null;
                startButton.disabled = true;
                totalProgressBar.hidden = true;
                totalProgressText.textContent = '';
                schedule.hidden = true;
                moduleError('Gesamtvorschau', 'Planung', error, planText);
                setStatus(planText.textContent);
            } finally {
                previewReads = null;
            }
        };

        startButton.onclick = async () => {
            if (preparedScope && preparedScope !== 'total') return runCore();
            if (busy || orchestrating || !totalPlan) return;
            const plan = totalPlan;
            const currentSelection = JSON.stringify({
                centers: [...selectedCenters].sort((a, b) => a - b),
                buildings: [...selectedBuildings].sort((a, b) => a - b)
            });
            let currentSettings;
            try {
                currentSettings = totalSettingsSignature();
            } catch (error) {
                currentSettings = null;
            }
            if (Date.now() - plan.createdAt > PLAN_MAX_AGE ||
                currentSelection !== plan.selection ||
                currentSettings !== plan.settings) {
                invalidate();
                moduleError('Gesamtlauf', 'Startprüfung',
                    new Error('Vorschau veraltet oder Einstellungen geändert. ' +
                        'Bitte Gesamtvorschau neu erstellen.'), planText);
                return;
            }
            const includesPurchases = plan.coreSnapshot?.phaseIds.includes('vehicle');
            const parts = [
                ...(plan.coreSnapshot?.phaseIds.map(id =>
                    PHASES.find(phase => phase.id === id)?.title) ?? []),
                ...plan.manual.filter(item => item.count || (includesPurchases &&
                    ['vehicleStatus', 'trailer'].includes(item.id))).map(item => item.title)
            ].filter(Boolean);
            if (!window.confirm(`${parts.length} Module starten?\n\n` +
                parts.join('\n'))) return;
            orchestrating = true;
            scheduleRunning = true;
            phaseText.textContent = planText.textContent = '';
            setStatus('Gesamtlauf aktiv');
            showTab('run');
            planStep('', null, 'Gesamtlauf wird vorbereitet …');
            totalProgressText.scrollIntoView({ block: 'start' });
            runRefresh = { buildings: false, vehicles: false, purchases: false };
            overallStopRequested = false;
            suppressCompletion = true;
            startButton.disabled = true;
            let done = 0;
            let errors = 0;
            const results = [
                ...(plan.coreSnapshot?.phaseIds.map(id => ({
                    id, title: PHASES.find(phase => phase.id === id)?.title ?? id,
                    total: progressCards[id]?.total ?? 0, done: 0, errors: 0,
                    status: 'pending'
                })) ?? []),
                ...plan.manual.map(item => ({
                    id: item.id, title: item.title, total: item.count,
                    done: 0, errors: 0, status: item.count ? 'pending' : 'skipped'
                }))
            ];
            const resultById = new Map(results.map(item => [item.id, item]));
            let activeResult = null;
            let activeProgress = null;
            let aborted = false;
            const startedAt = performance.now();
            const updateTotalProgress = () => {

                let processed = 0;
                plan.taskTotal = 0;
                for (const row of results) {
                    const board = boards.get(row.id);
                    const corePhase = activeProgress?.kind === 'core' && plan.coreSnapshot.phaseIds.includes(row.id)
                        ? progressCards[row.id] : null;
                    const total = board?.total ?? row.total;
                    plan.taskTotal += total;
                    processed += Math.min(total, corePhase ? corePhase.done :
                        activeProgress?.id === row.id ? board.ok + board.failed : row.done + row.errors);
                }
                totalProgressFill.style.width = plan.taskTotal
                    ? `${Math.round(processed / plan.taskTotal * 100)}%` : '0%';
                const now = performance.now();
                planText.textContent = moduleProgressText(boards.get(currentModule), now);
                totalProgressText.textContent = fmt(processed) + ' / ' + fmt(plan.taskTotal) +
                    ' Aufgaben bearbeitet · Laufzeit ' + durationText((now - startedAt) / 1000);
            };
            updateTotalProgress();
            const progressTimer = setInterval(updateTotalProgress, 500);
            try {
                if (plan.coreSnapshot?.phaseIds.length) {
                    activeProgress = { kind: 'core' };
                    prepared = plan.coreSnapshot;
                    preparedScope = 'total';
                    suppressCoreConfirm = true;
                    try {
                        await runCore();
                    } finally {
                        suppressCoreConfirm = false;
                    }
                    const core = lastCoreResult;
                    let coreErrors = 0;
                    if (core) {
                        for (const id of plan.coreSnapshot.phaseIds) {
                            const row = resultById.get(id);
                            const phase = progressCards[id];
                            if (core.noChanges) {
                                Object.assign(row, { total: 0, status: 'skipped' });
                            } else if (phase.status !== 'pending') {
                                Object.assign(row, {
                                    total: phase.total,
                                    done: Math.max(0, phase.done - phase.errors),
                                    errors: phase.errors,
                                    status: phase.status === 'warning' ? 'failed'
                                        : phase.status === 'running' ? 'failed' : phase.status
                                });
                            }
                            if (id === 'recruit' && phase.transfers && phase.status !== 'pending') {
                                row.note = phase.transfers.confirmed + '/' + phase.transfers.expected +
                                    ' Übernahmen bestätigt';
                            }
                            if (id === 'vehicle' && core.verificationFailed) {
                                row.done = Math.max(0, row.done - (phase.unconfirmed || 0));
                                row.errors += phase.unconfirmed || 1;
                                row.status = 'failed';
                            }
                            if (id === core.errorPhase && core.fatal) {
                                row.errors++;
                                row.status = 'failed';
                            }
                            paintBoard(row);
                            done += row.done;
                            coreErrors += row.errors;
                        }
                    }
                    errors += Math.max(core?.errors ?? 1, coreErrors);
                    activeProgress = null;
                    updateTotalProgress();
                    if (core?.stopped) overallStopRequested = true;
                    if (core?.verificationFailed) runRefresh.purchaseFailed = true;
                    if (!core || core.fatal) {
                        aborted = true;
                        log('Der Lauf wurde abgebrochen. Die übrigen Module wurden nicht gestartet.');
                    }
                }
                for (const item of plan.manual) {
                    if (overallStopRequested || aborted) break;
                    const dependsOnFleet = item.id === 'vehicleStatus' || item.id === 'trailer';
                    if (!item.count && !(dependsOnFleet && runRefresh.purchases)) continue;
                    activeResult = resultById.get(item.id);
                    const module = manualModules.get(item.id);
                    phaseText.textContent = '';
                    planStep(item.id, null, 'Vorbereitung');
                    paintBoard({ ...activeResult, status: 'running' });
                    if (dependsOnFleet && runRefresh.purchaseFailed) {
                        activeResult.status = 'failed';
                        activeResult.note = 'Fahrzeugkauf nicht bestätigt';
                        activeResult.errors = 1;
                        errors++;
                        planIssue(item.id, null, 'Voraussetzung', activeResult.note); paintBoard(activeResult);
                        activeResult = null;
                        continue;
                    }
                    const readsLive = item.id === 'vehicleDelete' ||
                        (item.id === 'vehicleStatus' && vehicleDataExpired()) ||
                        (item.id === 'trailer' && runRefresh.purchases);
                    if (readsLive) setBusy(true, true);
                    cancelled = false;
                    try {
                        await restoreManualPlan(item);
                    } finally {
                        if (readsLive) setBusy(false);
                    }
                    if (overallStopRequested) {
                        activeResult = null;
                        break;
                    }
                    const fresh = module.snapshot();
                    if (!fresh) {
                        log(`FEHLER ${module.title}: Vorschau vor Start ` +
                            'nicht mehr verfügbar. Modul übersprungen.');
                        errors++;
                        Object.assign(activeResult, { errors: 1, status: 'failed' });
                        planIssue(item.id, null, 'Start', 'Vorschau nicht mehr verfügbar'); paintBoard(activeResult);
                        activeResult = null;
                        continue;
                    }
                    activeResult.total = module.count(fresh);
                    const board = boards.get(item.id);
                    board.total = activeResult.total;
                    if (dependsOnFleet && (readsLive || runRefresh.purchases))
                        showDemand(board, planGroups(item.id, null, fresh));
                    if (item.id === 'trailer' && fresh.result.missing) {
                        activeResult.note = fresh.result.missing + ' ohne freies Zugfahrzeug';
                    }
                    if (!activeResult.total) {
                        activeResult.status = 'skipped';
                        paintBoard(activeResult);
                        activeResult = null;
                        continue;
                    }
                    lastModuleResults.delete(module.title);
                    if (item.id === 'quickSettings') suppressCoreConfirm = true;
                    activeProgress = {
                        kind: 'manual', id: item.id
                    };
                    try {
                        await module.run.onclick();
                    } finally {
                        suppressCoreConfirm = false;
                    }
                    activeProgress = null;
                    const result = lastModuleResults.get(module.title);
                    if (!result) {
                        errors++;
                        log(`FEHLER ${module.title}: Ablauf nicht abgeschlossen.`);
                        Object.assign(activeResult, { errors: 1, status: 'failed' });
                        planIssue(item.id, null, 'Ausführung', 'Ablauf nicht abgeschlossen'); paintBoard(activeResult);
                        activeResult = null;
                        continue;
                    }
                    done += result.done;
                    errors += result.errors;
                    Object.assign(activeResult, {
                        done: result.done, errors: result.errors,
                        status: result.stopped ? 'stopped'
                            : result.errors ? 'failed' : 'done'
                    });
                    paintBoard(activeResult);
                    updateTotalProgress();
                    activeResult = null;
                    if (result.stopped) {
                        overallStopRequested = true;
                    }
                }
                planText.textContent = overallStopRequested ? 'Angehalten'
                    : errors || results.some(item => !completionModuleOk(item))
                        ? 'Abgeschlossen mit Fehlern' : 'Abgeschlossen';
            } catch (error) {
                aborted = true;
                errors++;
                if (activeResult) {
                    activeResult.errors++;
                    activeResult.status = 'failed';
                }
                moduleError('Gesamtlauf', 'Ausführung', error, planText);
            } finally {
                clearInterval(progressTimer);
                activeProgress = null;
                const changes = runRefresh;
                runRefresh = null;
                planStep('', null, 'Abschlussabgleich …');
                await finishRunRefresh(changes);
                if (changes.failed) {
                    errors++;
                    results.push({ title: 'Abschlussabgleich', done: 0, total: 0,
                        errors: 1, status: 'failed' });
                }
                const actualTotal = results.reduce((sum, item) => sum + item.total, 0);
                const complete = !overallStopRequested && !aborted && !errors &&
                    results.every(completionModuleOk);
                totalProgressFill.style.width = complete ? '100%' :
                    (actualTotal ? (100 * done / actualTotal) + '%' : '0%');
                totalProgressText.textContent = fmt(done) + ' / ' + fmt(actualTotal) +
                    ' Aufgaben erfolgreich · ' + (overallStopRequested ? 'angehalten' :
                        complete ? 'fertig' : 'mit Fehlern beendet');
                scheduleRunning = false;
                for (const result of results) {
                    if (result.id) paintBoard(result.status === 'pending' ? { ...result, status: 'blocked' } : result);
                }
                for (const b of boards.values()) {
                    if (b.node.dataset.state === 'pending') paintBoard({ id: b.id, total: b.total,
                        done: 0, status: overallStopRequested || aborted ? 'blocked' : 'skipped' });
                }
                const outcome = overallStopRequested ? 'Angehalten' : complete ? 'Abgeschlossen' : 'Mit Fehlern beendet';
                liveStep.textContent = outcome + ' · Laufzeit ' + durationText((performance.now() - startedAt) / 1000) +
                    (errors ? ' · Fehlerdetails aufklappen' : '');
                phaseText.textContent = '';
                planText.textContent = '';
                setStatus(outcome);
                currentModule = '';
                log('\n--- Gesamtlauf: Ergebnis ---');
                for (const result of results) {
                    log(`${result.title}: ${fmt(result.done)} / ${fmt(result.total)} erfolgreich · ` +
                        completionModuleStatus(result));
                }
                log(`Module: ${fmt(results.length)}`);
                log(`Erfolgreich: ${fmt(done)}`);
                log(`Fehler: ${fmt(errors)}`);
                if (overallStopRequested) log('Gesamtlauf angehalten.');
                suppressCompletion = false;
                orchestrating = false;
                totalPlan = null;
                startButton.disabled = true;
                showCompletion('Gesamtlauf', done, errors, overallStopRequested, results);
            }
        };

        // =================================================
        // MANUELLE API-AKTUALISIERUNG
        // =================================================

        async function manualRefresh(mode) {
            if (busy || orchestrating || previewReads) {
                return;
            }

            const scope = {
                all: 'Gebäude und Fahrzeuge',
                buildings: 'Gebäude',
                rebuild: 'Gebäude vollständig',
                vehicles: 'Fahrzeuge'
            }[mode] ?? mode;

            const extensionSelection = [...extensionList.children]
                .filter(node => node.dataset.type != null)
                .map(node => ({
                    type: Number(node.dataset.type),
                    buy: node.querySelector('input[type="checkbox"]').checked,
                    enabled: stateFrom(node.querySelector('select'))
                }));

            invalidate();
            setBusy(true);

            try {
                if (
                    mode === 'all' ||
                    mode === 'buildings' || mode === 'rebuild'
                ) {
                    if (mode === 'rebuild') {
                        const state = await getSyncState(db, 'buildings');
                        if (state?.inProgress) throw new Error('Laufende Synchronisierung zuerst abschließen.');
                        await writeSyncState(db, 'buildings', {
                            ...state, complete: false, checkedAt: 0, fullSyncAt: 0
                        });
                    }
                    await loadBuildings(true);

                    drawCenters();
                    drawQuickSettings();
                    drawStations();
                    drawExtensions(extensionSelection);
                }

                if (
                    mode === 'all' ||
                    mode === 'vehicles'
                ) {
                    await loadVehicles();
                }

                setStatus(
                    'API-Aktualisierung abgeschlossen'
                );

                log(
                    `API-Aktualisierung abgeschlossen: ${scope}`
                );
            } catch (error) {
                moduleError('API-Aktualisierung', scope, error);
                setStatus(`API-Aktualisierung fehlgeschlagen · ${scope}`);
            } finally {
                setBusy(false);
            }
        }

        refreshAll.onclick = () =>
            manualRefresh('all');

        refreshBuildings.onclick = () =>
            manualRefresh('buildings');

        refreshVehicles.onclick = () =>
            manualRefresh('vehicles');
        rebuildBuildingCache.onclick = () => manualRefresh('rebuild');

        for (const [pageId, pageNode] of pages) {
            if (['stats', 'run', 'buildingTools', 'vehicleTools', 'trailers',
                'recruiters', 'sharing', 'quickSettings'].includes(pageId)) {
                continue;
            }

            pageNode.addEventListener(
                'input',
                event => {
                    if (
                        event.target !== centerSearch &&
                        event.target !== stationSearch &&
                        event.target !== quickSearch
                    ) {
                        invalidate();
                    }
                }
            );

            pageNode.addEventListener(
                'change', event => {
                    if (![quickSearch, centerSearch, stationSearch]
                        .includes(event.target)) {
                        invalidate();
                        drawSummary();
                    }
                }
            );
        }

        // =================================================
        // Restzeit für Vorschau und eigenständige Modul-Fortschrittsbalken.
        // Die Kernphasen haben zusätzlich ihre eigene Zeitberechnung.
        for (const bar of root.querySelectorAll('.aio-preview-progress')) {
            if (bar === totalProgressBar) continue;
            const fill = bar.querySelector('.aio-preview-fill');
            const eta = el('span', 'aio-module-eta');
            bar.after(eta);
            let startedAt = 0;

            const updateEta = () => {
                eta.hidden = bar.hidden;
                if (bar.hidden) {
                    eta.textContent = '';
                    startedAt = 0;
                    return;
                }
                const percent = Number.parseFloat(fill.style.width) || 0;

                if (!startedAt || percent <= 0) {
                    startedAt = performance.now();
                    eta.textContent = 'Restzeit wird ermittelt';
                    return;
                }

                if (percent >= 100) {
                    eta.textContent = '';
                    startedAt = 0;
                    return;
                }

                const elapsed = performance.now() - startedAt;
                const seconds = Math.ceil(
                    elapsed / Math.max(percent, 1) * (100 - percent) / 1000
                );
                const hours = Math.floor(seconds / 3600);
                const minutes = Math.floor(seconds % 3600 / 60);
                const rest = seconds % 60;
                eta.textContent = hours
                    ? `Rest ca. ${hours} h ${minutes} min`
                    : minutes
                        ? `Rest ca. ${minutes} min ${rest} s`
                        : `Rest ca. ${rest} s`;
            };
            const etaObserver = new MutationObserver(updateEta);
            etaObserver.observe(fill,
                { attributes: true, attributeFilter: ['style'] });
            etaObserver.observe(bar,
                { attributes: true, attributeFilter: ['hidden'] });
            eta.hidden = bar.hidden;
        }

        // =================================================
        // STATISTIK – ausschließlich lesende Auswertung des lokalen Caches
        // =================================================
        const statsPage = pages.get('stats');
        const statsScope = select([['all','Alle Leitstellen'],['selected','Ausgewählte Leitstellen']]);
        const statsOrg = select([['','Alle Organisationen'],...['Feuerwehr','Polizei','BePol','Rettungsdienst','THW','Sonstige'].map(x=>[x,x])]);
        const statsBuilding = select([['','Alle Gebäudetypen']]);
        const statsVehicle = select([['','Alle Fahrzeugtypen']]);
        const statsView = select([['overview','Übersicht'],['buildings','Gebäude'],['vehicles','Fahrzeuge'],['staff','Personal'],['extensions','Erweiterungen']]);
        const statsGroup = select([['type','Nach Typ'],['center','Nach Leitstelle'],['org','Nach Organisation']]);
        const statsSearch = input('search','Tabelle durchsuchen …');
        const statsRefresh = button('Gespeicherte Daten neu einlesen');
        const statsExportType = select([['vehicles','Fahrzeugbestand nach Typ'],['buildings','Gebäudebestand nach Typ'],['centers','Leitstellenübersicht'],['extensions','Erweiterungen nach Typ'],['matrix','Bestandsmatrix je Leitstelle'],['summary','Aktuelle Statistiktabelle']]);
        const statsExport = button('CSV exportieren');
        const statsInfo = el('p','aio-muted');
        const statsCards = el('div','aio-summary');
        const statsCharts = el('div','aio-stats-charts');
        const statsScroll = el('div','aio-list aio-quick-scroll');
        const statsTable = el('table','aio-quick-table aio-stats-table');
        statsScroll.append(statsTable);
        const statsPager = el('div','aio-pagination');
        let statsSnapshot = null, statsLoading = false, statsIndex = 0, statsSort = 1, statsAscending = false;
        let statsRows = [], statsHeaders = [], statsBuildingNames = new Map(), statsVehicleNames = new Map();
        let statsFiltered = null;
        const statsOrganization = type => {
            if ([0,1,18].includes(type)) return 'Feuerwehr';
            if ([6,8,13,19,29].includes(type)) return 'Polizei';
            if ([11,17,24].includes(type)) return 'BePol';
            if ([2,3,4,5,12,15,20,21,25,26,28].includes(type)) return 'Rettungsdienst';
            if ([9,10].includes(type)) return 'THW';
            return 'Sonstige';
        };
        const statsVehicleOrg = (v,b) => [28,29,74].includes(vehicleType(v)) ? 'Rettungsdienst' :
            [52,94].includes(vehicleType(v)) ? 'BePol' : statsOrganization(Number(b?.building_type));
        const statsColors = ['#4c91ce','#5cb85c','#e4a344','#a68bd1','#db7777','#4eb5ad','#8c9aaa','#c4b65d'];
        statsPage.append(panel('Bestandsstatistik','Die Statistik verwendet die im Browser gespeicherten Daten. Für aktuelle Zahlen kannst du unten die Gebäude- und Fahrzeugdaten aktualisieren.'),
            row(field('Leitstellen',statsScope),field('Organisation',statsOrg),field('Gebäudetyp',statsBuilding),field('Fahrzeugtyp',statsVehicle)),
            row(field('Auswertung',statsView),field('Gruppierung',statsGroup),statsRefresh),
            row(field('CSV-Auswertung',statsExportType),statsExport),
            statsInfo,statsCards,statsCharts,statsSearch,statsScroll,statsPager);
        statsExport.disabled = true;
        function statsSetOptions(control, blank, values) {
            const previous=control.value;
            control.replaceChildren(new Option(blank,''),...values.map(([id,name])=>new Option(name,String(id))));
            if([...control.options].some(o=>o.value===previous))control.value=previous;
        }
        async function readStatsCache() {
            if (statsLoading) return;
            statsLoading=true;statsRefresh.disabled=true;statsExport.disabled=true;
            statsInfo.textContent='Lokale Bestandsdaten werden gelesen …';
            try {
                const [bs,vs,bt,vt,state]=await Promise.all([
                    getAllData(db,'buildings'),getAllData(db,'vehicles'),
                    getAllData(db,'buildingTypes'),getAllData(db,'vehicleTypes'),getSyncState(db,'vehicles')
                ]);
                statsBuildingNames=new Map(FALLBACK_BUILDINGS);
                for(const b of bt)statsBuildingNames.set(Number(b.id),b.caption??'Gebäudetyp '+b.id);
                statsVehicleNames=new Map(vt.map(v=>[Number(v.id),v.caption??'Fahrzeug '+v.id]));
                const byId=new Map(bs.map(b=>[Number(b.id),b]));
                statsSnapshot={bs,vs,byId,complete:Boolean(state?.complete)&&!state?.inProgress,readAt:new Date()};
                statsSetOptions(statsBuilding,'Alle Gebäudetypen',[...new Map(bs.map(b=>[Number(b.building_type),statsBuildingNames.get(Number(b.building_type))??'Gebäudetyp '+b.building_type]))].sort((a,b)=>a[1].localeCompare(b[1],'de')));
                statsSetOptions(statsVehicle,'Alle Fahrzeugtypen',[...new Map(vs.map(v=>[vehicleType(v),statsVehicleNames.get(vehicleType(v))??'Fahrzeug '+vehicleType(v)]))].sort((a,b)=>a[1].localeCompare(b[1],'de')));
                resetStatsPage();
            } catch(error) {
                statsSnapshot=null;statsFiltered=null;statsInfo.textContent='Gespeicherte Daten konnten nicht geladen werden: '+error.message;
                statsCards.replaceChildren();statsCharts.replaceChildren();statsTable.replaceChildren();statsPager.replaceChildren();
            } finally {statsLoading=false;statsRefresh.disabled=busy;statsExport.disabled=busy||!statsSnapshot;}
        }
        statsRefresh.onclick=readStatsCache;
        function resetStatsPage(){statsIndex=0;renderStats();}
        for(const c of [statsScope,statsOrg,statsBuilding,statsVehicle,statsView,statsGroup])c.onchange=()=>{
            statsSort=1;statsAscending=false;resetStatsPage();
        };
        statsSearch.oninput=()=>{statsIndex=0;drawStatsTable();};
        function statsCount(map,key,n=1){map.set(key,(map.get(key)??0)+n);}
        function statsGroupName(b,v=null) {
            const t=Number(b?.building_type);
            if(statsGroup.value==='center'){
                const id=t===7?Number(b.id):centerId(b??{});
                return statsSnapshot.byId.get(id)?.caption??(id?'Leitstelle '+id:'Ohne Leitstelle');
            }
            if(statsGroup.value==='org')return v?statsVehicleOrg(v,b):statsOrganization(t);
            return v?(statsVehicleNames.get(vehicleType(v))??'Fahrzeug '+vehicleType(v)):(statsBuildingNames.get(t)??'Gebäudetyp '+t);
        }
        function statsCard(label,value){
            const card=el('div','aio-summary-item');
            card.append(el('small','',label),el('strong','',String(value)));statsCards.append(card);
        }
        function statsChart(title,map,pie=false){
            const section=el('section','aio-stats-chart');
            section.append(el('h3','',title));
            let entries=[...map].filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
            if(!entries.length){section.append(el('p','aio-muted','Keine Daten für diese Auswahl.'));statsCharts.append(section);return;}
            const total=entries.reduce((a,x)=>a+x[1],0);
            if(entries.length>10)entries=[...entries.slice(0,9),['Weitere',entries.slice(9).reduce((a,x)=>a+x[1],0)]];
            const layout=el('div','aio-stats-chart-layout'),legend=el('div','aio-stats-legend');
            if(pie){
                let angle=0;
                const stops=entries.map(([,n],i)=>{const start=angle;angle+=100*n/total;return statsColors[i%statsColors.length]+' '+start+'% '+angle+'%';});
                const donut=el('div','aio-stats-donut');donut.style.background='conic-gradient('+stops.join(',')+')';
                const hole=el('div','aio-stats-donut-hole');hole.append(el('strong','',fmt(total)),el('small','','Gesamt'));donut.append(hole);layout.append(donut);
            }
            for(const [i,[name,n]] of entries.entries()){
                const item=el('div','aio-stats-legend-item');
                const dot=el('span','aio-stats-dot');dot.style.background=statsColors[i%statsColors.length];
                item.append(dot,el('span','aio-stats-name',name),el('strong','',fmt(n)));
                if(!pie){const track=el('div','aio-stats-bar-track'),bar=el('div','aio-stats-bar');bar.style.width=(100*n/entries[0][1])+'%';bar.style.background=statsColors[i%statsColors.length];track.append(bar);item.append(track);}
                legend.append(item);
            }
            layout.append(legend);section.append(layout);statsCharts.append(section);
        }
        function renderStats(){
            if(!statsSnapshot)return;
            const {bs,vs,byId,complete,readAt}=statsSnapshot;
            const centerSet=selectedCenters;
            const base=bs.filter(b=>{
                const t=Number(b.building_type),id=t===7?Number(b.id):centerId(b);
                return (statsScope.value==='all'||centerSet.has(id))&&(!statsBuilding.value||t===Number(statsBuilding.value));
            });
            const baseIds=new Set(base.map(b=>Number(b.id)));
            const filteredVehicles=vs.filter(v=>{
                const b=byId.get(Number(v.building_id));
                return (b?baseIds.has(Number(b.id)):(statsScope.value==='all'&&!statsBuilding.value))&&
                    (!statsOrg.value||statsVehicleOrg(v,b)===statsOrg.value)&&
                    (!statsVehicle.value||vehicleType(v)===Number(statsVehicle.value));
            });
            const matchingVehicleBuildings=statsVehicle.value?new Set(filteredVehicles.map(v=>Number(v.building_id))):null;
            const filteredBuildings=base.filter(b=>(!statsOrg.value||statsOrganization(Number(b.building_type))===statsOrg.value)&&(!matchingVehicleBuildings||matchingVehicleBuildings.has(Number(b.id))));
            statsFiltered = { buildings:filteredBuildings, vehicles:filteredVehicles };
            const orgB=new Map(),orgV=new Map(),typeB=new Map(),typeV=new Map(),groupsB=new Map(),groupsV=new Map(),groupsStaff=new Map(),groupsExt=new Map(),fms=new Map();
            const centerIds=new Set();let staff=0,staffKnown=0,active=0,extCount=0;
            for(const b of filteredBuildings){
                const t=Number(b.building_type),org=statsOrganization(t),name=statsBuildingNames.get(t)??'Gebäudetyp '+t;
                const key=statsGroupName(b),cid=t===7?Number(b.id):centerId(b);
                if(cid)centerIds.add(cid);
                statsCount(orgB,org);statsCount(typeB,name);
                const g=groupsB.get(key)??{n:0,on:0,off:0,unknown:0,levels:0,levelKnown:0};
                g.n++;if(b.enabled===true){g.on++;active++;}else if(b.enabled===false)g.off++;else g.unknown++;
                const level=levelOf(b);if(level!=null){g.levels+=level;g.levelKnown++;}groupsB.set(key,g);
                const p=knownNumber(b,['personal_count']),target=knownNumber(b,['personal_count_target']);
                const st=groupsStaff.get(key)??{n:0,p:0,pKnown:0,target:0,tKnown:0};
                st.n++;if(p!=null){staff+=p;staffKnown++;st.p+=p;st.pKnown++;}if(target!=null){st.target+=target;st.tKnown++;}groupsStaff.set(key,st);
                for(const ext of Array.isArray(b.extensions)?b.extensions:[]){
                    const eid=Number(ext.type_id),label=(statsBuildingNames.get(t)??'Typ '+t)+' · '+(ext.caption??extName(t,eid));
                    const ekey=statsGroup.value==='type'?label:key;
                    const e=groupsExt.get(ekey)??{n:0,on:0,off:0,unknown:0};e.n++;extCount++;
                    if(ext.enabled===true)e.on++;else if(ext.enabled===false)e.off++;else e.unknown++;groupsExt.set(ekey,e);
                }
            }
            for(const v of filteredVehicles){
                const b=byId.get(Number(v.building_id)),org=statsVehicleOrg(v,b),name=statsVehicleNames.get(vehicleType(v))??'Fahrzeug '+vehicleType(v);
                if(b&&centerId(b))centerIds.add(centerId(b));
                statsCount(orgV,org);statsCount(typeV,name);
                const key=statsGroupName(b,v),g=groupsV.get(key)??{n:0,f2:0,f6:0,other:0,unknown:0,crew:0,crewKnown:0,max:0,maxKnown:0};
                g.n++;const status=statusOf(v);if(status===2)g.f2++;else if(status===6)g.f6++;else if(status==null)g.unknown++;else g.other++;
                statsCount(fms,status==null?'Unbekannt':'FMS '+status);
                const crew=vehicleCrew(v),max=vehicleMax(v);if(crew!=null){g.crew+=crew;g.crewKnown++;}if(max!=null){g.max+=max;g.maxKnown++;}groupsV.set(key,g);
            }
            statsInfo.textContent='Daten eingelesen um '+readAt.toLocaleTimeString('de-DE')+' · '+(complete?'Fahrzeugdaten vollständig eingelesen':'Fahrzeugbestand möglicherweise unvollständig')+' · Für Wachen, Personal und Erweiterungen zählt der Wachentyp. Fahrzeuge werden nach ihrer Organisation gezählt.';
            statsCards.replaceChildren();statsCharts.replaceChildren();
            statsCard('Leitstellen',fmt(centerIds.size));statsCard('Gebäude',fmt(filteredBuildings.length));statsCard('Gespeicherte Fahrzeuge',fmt(filteredVehicles.length));
            statsCard('Personal (bekannte Werte)',staffKnown?fmt(staff):'–');statsCard('Erweiterungen',fmt(extCount));
            const view=statsView.value;
            if(view==='overview'){
                statsChart('Gebäude nach Organisation',orgB,true);statsChart('Häufigste Gebäudetypen',typeB);
                statsChart('Fahrzeuge nach Organisation',orgV,true);statsChart('Häufigste Fahrzeugtypen',typeV);
                const keys=new Set([...orgB.keys(),...orgV.keys()]);
                statsHeaders=['Organisation','Gebäude','Fahrzeuge'];
                statsRows=[...keys].map(k=>[k,orgB.get(k)??0,orgV.get(k)??0]);
            }else if(view==='buildings'){
                statsChart('Gebäudebestand',new Map([...groupsB].map(([k,g])=>[k,g.n])));
                statsChart('Gebäudestatus',new Map([['Aktiv',active],['Inaktiv',[...groupsB.values()].reduce((a,g)=>a+g.off,0)],['Unbekannt',[...groupsB.values()].reduce((a,g)=>a+g.unknown,0)]]),true);
                statsHeaders=['Gruppe','Gebäude','Aktiv','Inaktiv','Status unbekannt','Ø Ausbaustufe'];
                statsRows=[...groupsB].map(([k,g])=>[k,g.n,g.on,g.off,g.unknown,g.levelKnown?Math.round(g.levels/g.levelKnown*100)/100:null]);
            }else if(view==='vehicles'){
                statsChart('Fahrzeugbestand',new Map([...groupsV].map(([k,g])=>[k,g.n])));statsChart('Fahrzeugstatus (FMS)',fms,true);
                statsHeaders=['Gruppe','Fahrzeuge','FMS 2','FMS 6','Andere FMS','FMS unbekannt','Besatzung (bekannt)','Max. Personal (bekannt)'];
                statsRows=[...groupsV].map(([k,g])=>[k,g.n,g.f2,g.f6,g.other,g.unknown,g.crewKnown?g.crew:null,g.maxKnown?g.max:null]);
            }else if(view==='staff'){
                statsChart('Personalbestand (bekannte Werte)',new Map([...groupsStaff].map(([k,g])=>[k,g.p])));
                statsHeaders=['Gruppe','Gebäude','Personal Ist (bekannt)','Personal Soll (bekannt)','Ist bekannt bei','Soll bekannt bei'];
                statsRows=[...groupsStaff].map(([k,g])=>[k,g.n,g.pKnown?g.p:null,g.tKnown?g.target:null,g.pKnown,g.tKnown]);
            }else{
                statsChart('Erweiterungen nach Gruppe',new Map([...groupsExt].map(([k,g])=>[k,g.n])));
                statsHeaders=['Gruppe','Erweiterungen','Aktiv','Inaktiv','Status unbekannt'];
                statsRows=[...groupsExt].map(([k,g])=>[k,g.n,g.on,g.off,g.unknown]);
            }
            drawStatsTable();
        }
        function statsSortedRows(){
            const q=statsSearch.value.trim().toLocaleLowerCase('de');
            return statsRows.filter(r=>!q||String(r[0]).toLocaleLowerCase('de').includes(q)).sort((a,b)=>{
                const x=a[statsSort],y=b[statsSort];if(x==null)return y==null?0:1;if(y==null)return -1;
                return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'de',{numeric:true}))*(statsAscending?1:-1);
            });
        }
        function drawStatsTable(){
            const rows=statsSortedRows(),size=100;
            statsIndex=Math.min(statsIndex,Math.max(0,Math.ceil(rows.length/size)-1));
            const head=el('thead'),heading=el('tr'),body=el('tbody');
            statsHeaders.forEach((name,i)=>{
                const th=el('th'),sort=button(name+(statsSort===i?(statsAscending?' ▲':' ▼'):''));
                sort.classList.add('aio-stats-sort');
                sort.onclick=()=>{statsAscending=statsSort===i?!statsAscending:i===0;statsSort=i;statsIndex=0;drawStatsTable();};
                th.append(sort);heading.append(th);
            });
            head.append(heading);
            for(const r of rows.slice(statsIndex*size,(statsIndex+1)*size)){
                const tr=el('tr');
                r.forEach((v,i)=>{const td=el('td','',v==null?'–':typeof v==='number'?v.toLocaleString('de-DE'):String(v));if(i)td.classList.add('aio-stats-number');tr.append(td);});body.append(tr);
            }
            statsTable.replaceChildren(head,body);statsPager.replaceChildren();
            const prev=button('Zurück'),next=button('Weiter');prev.disabled=busy||statsIndex===0;next.disabled=busy||(statsIndex+1)*size>=rows.length;
            prev.onclick=()=>{statsIndex--;drawStatsTable();};next.onclick=()=>{statsIndex++;drawStatsTable();};
            statsPager.append(prev,el('span','',fmt(rows.length)+' Gruppen · Seite '+(statsIndex+1)+' / '+Math.max(1,Math.ceil(rows.length/size))),next);
            statsExport.disabled=busy||!statsSnapshot;
        }
        function statsExportData(kind) {
            const {buildings:bs,vehicles:vs}=statsFiltered;
            const {byId}=statsSnapshot;
            const btName=t=>statsBuildingNames.get(t)??'Gebäudetyp '+t;
            const vtName=t=>statsVehicleNames.get(t)??'Fahrzeug '+t;
            const cid=b=>!b?0:Number(b.building_type)===7?Number(b.id):centerId(b);
            const cname=id=>id?byId.get(id)?.caption??'Leitstelle '+id:'Ohne Leitstelle';
            const sorted=(map,name)=>[...map.entries()].sort((a,b)=>name(a[0]).localeCompare(name(b[0]),'de',{numeric:true})||a[0]-b[0]);
            function add(map,key,make){if(!map.has(key))map.set(key,make());return map.get(key);}
            if(kind==='summary')return {headers:statsHeaders,rows:statsSortedRows()};
            if(kind==='vehicles'){
                const groups=new Map();
                for(const v of vs){
                    const t=vehicleType(v),org=statsVehicleOrg(v,byId.get(Number(v.building_id))),key=t+'|'+org;
                    const g=add(groups,key,()=>({t,org,n:0,f2:0,f6:0,other:0,unknown:0,crew:0,crewKnown:0,max:0,maxKnown:0}));
                    g.n++;const f=statusOf(v),c=vehicleCrew(v),m=vehicleMax(v);
                    if(f===2)g.f2++;else if(f===6)g.f6++;else if(f==null)g.unknown++;else g.other++;
                    if(c!=null){g.crew+=c;g.crewKnown++;}if(m!=null){g.max+=m;g.maxKnown++;}
                }
                return {headers:['Fahrzeugtyp-ID','Fahrzeugtyp','Organisation','Anzahl','FMS 2','FMS 6','Andere FMS','FMS unbekannt','Besatzung gesamt (bekannt)','Besatzung bekannt bei','Maximalpersonal gesamt (bekannt)','Maximalpersonal bekannt bei'],
                    rows:[...groups.values()].sort((a,b)=>a.org.localeCompare(b.org,'de')||vtName(a.t).localeCompare(vtName(b.t),'de')).map(g=>[g.t,vtName(g.t),g.org,g.n,g.f2,g.f6,g.other,g.unknown,g.crewKnown?g.crew:null,g.crewKnown,g.maxKnown?g.max:null,g.maxKnown])};
            }
            if(kind==='buildings'){
                const groups=new Map();
                for(const b of bs){
                    const t=Number(b.building_type),g=add(groups,t,()=>({n:0,on:0,off:0,unknown:0,p:0,pKnown:0,target:0,tKnown:0,level:0,lKnown:0}));
                    g.n++;if(b.enabled===true)g.on++;else if(b.enabled===false)g.off++;else g.unknown++;
                    const p=knownNumber(b,['personal_count']),target=knownNumber(b,['personal_count_target']),l=levelOf(b);
                    if(p!=null){g.p+=p;g.pKnown++;}if(target!=null){g.target+=target;g.tKnown++;}if(l!=null){g.level+=l;g.lKnown++;}
                }
                return {headers:['Gebäudetyp-ID','Gebäudetyp','Organisation','Anzahl','Aktiv','Inaktiv','Status unbekannt','Personal Ist (bekannt)','Ist bekannt bei','Personal Soll (bekannt)','Soll bekannt bei','Ø Ausbaustufe'],
                    rows:sorted(groups,btName).map(([t,g])=>[t,btName(t),statsOrganization(t),g.n,g.on,g.off,g.unknown,g.pKnown?g.p:null,g.pKnown,g.tKnown?g.target:null,g.tKnown,g.lKnown?Math.round(g.level/g.lKnown*100)/100:null])};
            }
            if(kind==='extensions'){
                const groups=new Map();
                for(const b of bs)for(const e of Array.isArray(b.extensions)?b.extensions:[]){
                    const t=Number(b.building_type),id=e.type_id==null?null:Number(e.type_id),name=e.caption??(id==null?'Unbekannt':extName(t,id));
                    const g=add(groups,t+'|'+(id??name),()=>({t,id,name,n:0,on:0,off:0,unknown:0}));
                    g.n++;if(e.enabled===true)g.on++;else if(e.enabled===false)g.off++;else g.unknown++;
                }
                return {headers:['Gebäudetyp-ID','Gebäudetyp','Erweiterungstyp-ID','Erweiterung','Anzahl','Aktiv','Inaktiv','Status unbekannt'],
                    rows:[...groups.values()].sort((a,b)=>btName(a.t).localeCompare(btName(b.t),'de')||a.name.localeCompare(b.name,'de',{numeric:true})).map(g=>[g.t,btName(g.t),g.id,g.name,g.n,g.on,g.off,g.unknown])};
            }
            const groups=new Map(),bTypes=new Set(),vTypes=new Set();
            const group=id=>add(groups,id,()=>({b:0,v:0,p:0,pKnown:0,target:0,tKnown:0,ext:0,extKnown:0,bt:new Map(),vt:new Map()}));
            for(const b of bs){
                const g=group(cid(b)),t=Number(b.building_type);g.b++;bTypes.add(t);statsCount(g.bt,t);
                const p=knownNumber(b,['personal_count']),target=knownNumber(b,['personal_count_target']);
                if(p!=null){g.p+=p;g.pKnown++;}if(target!=null){g.target+=target;g.tKnown++;}
                if(Array.isArray(b.extensions)){g.ext+=b.extensions.length;g.extKnown++;}
            }
            for(const v of vs){const g=group(cid(byId.get(Number(v.building_id)))),t=vehicleType(v);g.v++;vTypes.add(t);statsCount(g.vt,t);}
            const headers=['Leitstellen-ID','Leitstelle','Gebäude gesamt','Fahrzeuge gesamt','Personal Ist (bekannt)','Ist bekannt bei','Personal Soll (bekannt)','Soll bekannt bei','Erweiterungen (bekannt)'];
            const bt=[...bTypes].sort((a,b)=>btName(a).localeCompare(btName(b),'de')||a-b);
            const vt=[...vTypes].sort((a,b)=>vtName(a).localeCompare(vtName(b),'de')||a-b);
            if(kind==='matrix')headers.push(...bt.map(t=>'Gebäude: '+btName(t)+' ['+t+']'),...vt.map(t=>'Fahrzeug: '+vtName(t)+' ['+t+']'));
            const rows=sorted(groups,cname).map(([id,g])=>{
                const r=[id||null,cname(id),g.b,g.v,g.pKnown?g.p:null,g.pKnown,g.tKnown?g.target:null,g.tKnown,g.extKnown?g.ext:null];
                if(kind==='matrix')r.push(...bt.map(t=>g.bt.get(t)??0),...vt.map(t=>g.vt.get(t)??0));
                return r;
            });
            return {headers,rows};
        }
        statsExport.onclick=()=>{
            if(!statsSnapshot||!statsFiltered||statsLoading)return;
            try{
                const kind=statsExportType.value,{headers,rows}=statsExportData(kind);
                const escapeCell=v=>{
                    if(v==null)return '';
                    if(typeof v==='number')return Number.isFinite(v)?String(v).replace('.',','):'';
                    let text=String(v);if(/^[=+\-@\t\r]/.test(text))text="'"+text;
                    return '"'+text.replace(/"/g,'""')+'"';
                };
                const csv=[headers,...rows].map(r=>r.map(escapeCell).join(';')).join('\r\n');
                const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
                const link=el('a');link.href=url;link.download='LSS-Statistik-'+kind+'-'+new Date().toISOString().slice(0,10)+'.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
                log('Statistik-CSV: '+fmt(rows.length)+' Datenzeilen exportiert.');
            }catch(error){log('CSV-Export fehlgeschlagen: '+error.message);}
        };

        // FAHRZEUGUMRÜSTUNG – separat, Formularschnittstelle nach
        // LSS Fahrzeug-Umrüstung 1.1.2 von SitterHase.
        const refitType=select([['','Fahrzeugtyp wählen']]);
        const refitTemplate=select([['','Vorlagen laden']]);
        const refitTarget=input('number','1');refitTarget.value='1';refitTarget.min='1';
        const refitLoad=button('Umrüstoptionen laden');
        const refitEditor=el('div','aio-refit-editor');
        const refitName=input('text','Pflichtfeld – mindestens 2 Zeichen');
        refitName.minLength=2;
        const refitReusable=input('checkbox');
        const refitNewOptions=row(field('Name der Umrüstung *',refitName),field('Im Spiel als Vorlage speichern',refitReusable));
        refitNewOptions.hidden=true;
        let refitLimits=new Map(),refitInputs=new Map(),refitLoadedType='';
        const refitPreview=button('Vorschau');
        const refitRun=button('Starten','primary');
        const refitProgress=el('div','aio-preview-progress');
        const refitFill=el('div','aio-preview-fill');refitProgress.append(refitFill);
        const refitStatus=el('p','aio-muted','Wähle einen Fahrzeugtyp und klicke auf „Umrüstoptionen laden“.');
        const refitLog=el('pre','aio-log aio-module-log');
        const refitNodes=[panel('Fahrzeugumrüstung','Umgerüstet werden nur Fahrzeuge in Status 2. Bezahlt wird mit Credits. Laufende Umrüstungen zählen zum Soll.'),
            row(field('Fahrzeugtyp',refitType),field('Umrüstvorlage',refitTemplate),refitLoad,field('Sollanzahl je Wache',refitTarget)),
            refitEditor,refitNewOptions,row(refitPreview,refitRun),refitStatus,refitProgress,refitLog];
        let refitPlan=null;
        const refitFields={cabin_size:'#vehicle-attr-max-personnel',water_tank_capacity:'#vehicle-attr-water-amount',pump_capacity:'#vehicle-attr-pump-amount',foam_capacity:'#vehicle-attr-foam-amount'};
        function clearRefit(){refitPlan=null;refitRun.disabled=true;}
        clearRefit();
        function refitNumber(text){
            if(text==null)return null;
            const m=String(text).trim().match(/^(\d+(?:[.'\s]\d{3})*)(?:\s|$)/);
            if(!m)return null;
            const n=Number(m[1].replace(/[.'\s]/g,''));
            return Number.isSafeInteger(n)?n:null;
        }
        function refitSignature(){return JSON.stringify([buildingType.value,[...selectedBuildings].sort(),refitType.value,refitTemplate.value,refitTarget.value,refitName.value,refitReusable.checked,[...refitInputs].map(([k,v])=>[k,v.value])]);}
        function refitRefreshTypes(){
            const previous=refitType.value;
            const options=knownVehicleOptions(buildingType.value);
            for(const b of selectedToolBuildings())for(const v of vehiclesAt(b.id))options.set(vehicleType(v),vehicleTypes.find(x=>x[0]===vehicleType(v))?.[1]??'Fahrzeug '+vehicleType(v));
            refitType.replaceChildren(new Option('Fahrzeugtyp wählen',''),...[...options].sort((a,b)=>a[1].localeCompare(b[1],'de')).map(([id,name])=>new Option(name,String(id))));
            if([...refitType.options].some(o=>o.value===previous))refitType.value=previous;
        }
        async function refitForm(id){
            const doc=await fetchPage('/vehicles/'+id+'/refit');
            const form=doc.querySelector('form[action*="/refit_vehicle/"]');
            if(!form)return null;
            const action=new URL(form.getAttribute('action'),location.origin);
            if(action.origin!==location.origin||!action.pathname.endsWith('/refit_vehicle/'+id))throw Error('Umrüstformular nicht eindeutig: '+id+' ('+action.pathname+')');
            const templates=[...(doc.querySelector('#fitting_template_select')?.options??[])].filter(o=>o.value.trim());
            const commit=[...doc.querySelectorAll('button,input[type="submit"],input[type="button"]')].map(e=>(e.value||e.textContent||'').trim()).find(t=>/fahrzeug umrüsten/i.test(t)&&/credits/i.test(t)&&!/coins/i.test(t));
            const limits=new Map();
            for(const k of Object.keys(refitFields)){
                const wrapper=form.querySelector('#'+k+'_progress');
                const slider=wrapper?.querySelector('input[type="range"]');
                const hidden=form.querySelector('input[name="'+k+'_new_value"]');
                if(!slider||!hidden)continue;
                const min=Number(slider.getAttribute('min')),max=Number(slider.getAttribute('max')),step=Number(slider.dataset.servstep),value=Number(hidden.value);
                if([min,max,step,value].every(Number.isSafeInteger)&&step>0&&max>=min&&value>=min&&value<=max)limits.set(k,{min,max,step,value,label:wrapper.querySelector('label')?.textContent.trim()??k});
            }
            return {form,action:action.href,templates,commit,limits};
        }
        async function refitValues(id){
            if(!/^\d+$/.test(id))throw Error('Ungültige Vorlagen-ID.');
            const response=await fetch('/vehicle_fitting_templates/'+id+'/fitting_values',{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});
            if(!response.ok)throw Error('Vorlage HTTP '+response.status);
            const data=await response.json();
            if(!data.success)throw Error('Vorlage nicht verfügbar.');
            const values=Object.fromEntries(Object.entries(data).filter(([k,v])=>k!=='success'&&v!=null));
            if(!Object.keys(values).length||Object.entries(values).some(([k,v])=>!Object.hasOwn(refitFields,k)||v===''||!Number.isSafeInteger(Number(v))||Number(v)<0))throw Error('Unbekannte oder ungültige Vorlagenwerte.');
            return Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v)]));
        }
        function refitRows(doc){
            const map=new Map();
            for(const a of doc.querySelectorAll('a[href*="/vehicles/"]')){
                const id=new URL(a.getAttribute('href'),location.origin).pathname.match(/^\/vehicles\/(\d+)$/)?.[1];
                const row=a.closest('tr');if(id&&row)map.set(Number(id),row);
            }
            return map;
        }
        function refitRunning(row,id){
            return Boolean(row?.querySelector('#vehicle_refit_timer_'+id+',a[href*="/refit_finish"],a[href*="/cancel_refit"]')||row?.textContent.includes('wird umgerüstet'));
        }
        async function refitInspect(id,values){
            const doc=await fetchPage('/vehicles/'+id);
            const actual=Object.fromEntries(Object.keys(values).map(k=>[k,refitNumber(doc.querySelector(refitFields[k])?.textContent)]));
            if(Object.values(actual).some(v=>v==null))throw Error('Fahrzeugwerte nicht vollständig lesbar: '+id);
            return {ready:refitNumber(doc.querySelector('#vehicle-attr-fms')?.textContent)===2,done:Object.keys(values).every(k=>actual[k]===values[k])};
        }
        function resetRefitEditor(){
            clearRefit();refitLoadedType='';refitLimits.clear();refitInputs.clear();refitEditor.replaceChildren();refitNewOptions.hidden=true;
            refitTemplate.replaceChildren(new Option('Umrüstoptionen laden',''));
        }
        function drawRefitEditor(){
            refitEditor.replaceChildren();refitInputs.clear();
            const custom=refitTemplate.value==='custom'&&refitLoadedType===refitType.value;
            refitNewOptions.hidden=!custom;
            if(!custom)return;
            for(const [key,limit] of refitLimits){
                const {min,max,step,value,label}=limit;
                const wrap=el('div','aio-refit-field'),number=input('number'),slider=input('range');
                number.min=slider.min=String(min);number.max=slider.max=String(max);
                number.step='1';slider.step='1';number.value=slider.value=String(value);
                const normalize=n=>n===value?value:Math.max(min,Math.min(max,min+Math.round((n-min)/step)*step));
                slider.oninput=()=>{number.value=slider.value=String(normalize(Number(slider.value)));clearRefit();};
                number.oninput=()=>{if(number.value!=='')slider.value=number.value;clearRefit();};
                number.onchange=()=>{if(number.value!=='')number.value=slider.value=String(normalize(Number(number.value)));clearRefit();};
                refitInputs.set(key,number);
                const line=el('div','aio-refit-line');line.append(number,slider);
                const scale=el('div','aio-refit-scale');scale.append(el('span','',fmt(min)),el('span','','Schrittweite '+fmt(step)),el('span','',fmt(max)));
                wrap.append(el('strong','',label),line,scale);refitEditor.append(wrap);
            }
            refitEditor.append(el('p','aio-muted','Die zulässigen Werte gibt das Spiel vor.'));
        }
        refitType.onchange=resetRefitEditor;
        refitTemplate.onchange=()=>{clearRefit();drawRefitEditor();};
        refitName.oninput=refitReusable.onchange=refitTarget.oninput=clearRefit;
        async function refitReadVehicleCache(){
            const state=await getSyncState(db,'vehicles');
            if(!state?.complete||state.inProgress)throw Error('Die Fahrzeugdaten sind noch nicht vollständig. Warte, bis die Aktualisierung abgeschlossen ist, oder klicke auf „Fahrzeug-API aktualisieren“.');
            const cached=await getAllData(db,'vehicles');
            if(!cached.length)throw Error('Es sind keine Fahrzeugdaten gespeichert. Klicke auf „Fahrzeug-API aktualisieren“.');
            vehicles=cached;rebuildVehicles();
            vehicleReadFrom = null;
        }
        refitLoad.onclick=async()=>{
            if(busy||orchestrating)return;
            clearRefit();setBusy(true);
            try{
                if(!refitType.value)throw Error('Fahrzeugtyp auswählen.');
                await refitReadVehicleCache();
                const list=selectedToolBuildings().flatMap(b=>vehiclesOf(b.id,Number(refitType.value)));
                const sample=list.find(v=>statusOf(v)===2)??list[0];
                if(!sample)throw Error('An den ausgewählten Wachen gibt es kein Fahrzeug dieses Typs.');
                const form=await refitForm(Number(sample.id));
                refitLimits=form?.limits??new Map();refitLoadedType=refitType.value;
                refitTemplate.replaceChildren(new Option('Umrüstung auswählen',''),...(refitLimits.size?[new Option('Eigene Umrüstung','custom')]:[]),...(form?.templates??[]).map(o=>new Option(o.textContent.trim(),o.value)));
                if(refitLimits.size)refitTemplate.value='custom';
                drawRefitEditor();
                refitStatus.textContent=refitLimits.size+' einstellbare Eigenschaften · '+(form?.templates.length??0)+' Spielvorlagen gefunden.';
            }catch(e){refitStatus.textContent='Fehler: '+e.message;}finally{setBusy(false);}
        };
        async function refitScan(b,type,values){
            const list=vehiclesOf(b.id,type).slice().sort((a,b)=>Number(a.id)-Number(b.id));
            if(!list.length)return {done:0,running:0,candidates:[],uncertain:false};
            const rows=refitRows(await fetchPage('/buildings/'+b.id));
            let done=0,running=0,uncertain=false;const candidates=[];
            for(const v of list){
                if(cancelled)throw Error('Abgebrochen.');
                const id=Number(v.id),row=rows.get(id);
                if(!row){uncertain=true;continue;}
                if(refitRunning(row,id)){running++;continue;}
                try{const state=await refitInspect(id,values);if(state.done)done++;else if(state.ready)candidates.push(id);}
                catch(e){uncertain=true;log('Umrüstung: '+e.message);}
                await sleep(ACTION_DELAY);
            }
            return {done,running,candidates,uncertain};
        }
        function refitAllowed(form,values){
            return Object.keys(values).length===form.limits.size&&Object.entries(values).every(([k,n])=>{const l=form.limits.get(k);return l&&n>=l.min&&n<=l.max&&(n===l.value||(n-l.min)%l.step===0);});
        }
        refitPreview.onclick=async()=>{
            if(busy)return;
            clearRefit();cancelled=false;setBusy(true,true);refitLog.textContent='';refitFill.style.width='0%';
            try{
                const target=Number(refitTarget.value),type=Number(refitType.value),template=refitTemplate.value;
                if(!refitType.value||!template||!Number.isSafeInteger(target)||target<1)throw Error('Wähle Fahrzeugtyp und Umrüstung. Die Sollanzahl je Wache muss mindestens 1 sein.');
                const stations=selectedToolBuildings();if(!stations.length)throw Error('Wachen auswählen.');
                await refitReadVehicleCache();
                const custom=template==='custom';
                if(custom&&refitName.value.trim().length<2)throw Error('Bitte einen Namen für die Umrüstung eingeben (mindestens 2 Zeichen).');
                if(custom&&(refitLoadedType!==refitType.value||!refitInputs.size))throw Error('Bitte zuerst die Umrüstoptionen für den gewählten Fahrzeugtyp laden.');
                const values=custom?Object.fromEntries([...refitInputs].map(([k,v])=>{
                    const n=Number(v.value),l=refitLimits.get(k);
                    if(v.value===''||!Number.isSafeInteger(n)||n<l.min||n>l.max||(n!==l.value&&(n-l.min)%l.step!==0))throw Error('Ungültiger Zielwert: '+l.label);
                    return [k,n];
                })):await refitValues(template),tasks=[];
                let complete=0,runningCount=0,blocked=0,index=0;
                for(const b of stations){
                    if(cancelled)throw Error('Vorschau abgebrochen.');
                    refitStatus.textContent='Prüfe Wache '+(++index)+' / '+stations.length;
                    refitFill.style.width=Math.round(index/stations.length*100)+'%';
                    const scan=await refitScan(b,type,values);
                    complete+=scan.done;runningCount+=scan.running;
                    if(scan.uncertain){blocked++;continue;}
                    for(const id of scan.candidates.slice(0,Math.max(0,target-scan.done-scan.running))){
                        const form=await refitForm(id);
                        if(custom){
                            if(!form?.commit||!refitAllowed(form,values)){blocked++;continue;}
                        }else{
                            if(!form?.commit||!form.templates.some(o=>o.value===template)){blocked++;continue;}
                        }
                        tasks.push({id,building:Number(b.id)});
                        await sleep(ACTION_DELAY);
                    }
                }
                refitPlan={signature:refitSignature(),time:Date.now(),template,type,target,values,tasks,custom,name:refitName.value.trim(),reusable:custom&&refitReusable.checked};
                refitStatus.textContent=fmt(tasks.length)+' Umrüstungen · '+fmt(complete)+' fertig · '+fmt(runningCount)+' laufend (vorsorglich angerechnet) · '+fmt(blocked)+' unklare Wachen/Fahrzeuge';
                refitLog.textContent=Object.entries(values).map(([k,v])=>({cabin_size:'Kabine',water_tank_capacity:'Wassertank',pump_capacity:'Pumpe',foam_capacity:'Schaummittel'}[k])+': '+fmt(v)).join(' · ')+'\n'+tasks.slice(0,100).map(t=>buildingLabel(t.building)+' · Fahrzeug '+t.id).join('\n')+(tasks.length>100?'\nWeitere '+(tasks.length-100)+' Aufgaben':'');
            }catch(e){clearRefit();moduleError('Fahrzeugumrüstung','Vorschau',e,refitStatus);refitLog.textContent='Fehler: '+e.message;}finally{setBusy(false);}
        };
        refitRun.onclick=async()=>{
            if(busy||!refitPlan)return;
            const plan=refitPlan;
            if(plan.signature!==refitSignature()||(!orchestrating&&Date.now()-plan.time>PLAN_MAX_AGE)){clearRefit();refitStatus.textContent='Vorschau veraltet – erneut prüfen.';return;}
            if(!plan.tasks.length)return;
            clearRefit();cancelled=false;setBusy(true,true);refitFill.style.width='0%';
            let done=0,errors=0;
            let activeRefit;
            try{
                if(!plan.custom){
                    const current=await refitValues(plan.template);
                    if(JSON.stringify(Object.entries(current).sort())!==JSON.stringify(Object.entries(plan.values).sort()))throw Error('Vorlage geändert – neue Vorschau erforderlich.');
                }
                const stationChecks=new Map();
                for(const task of plan.tasks){
                    if(cancelled||overallStopRequested&&orchestrating)break;
                    activeRefit = task; planStep('refit', task.building, 'Fahrzeug #' + task.id);
                    const b=buildingById.get(task.building);
                    if(!b)throw Error('Wache nicht gefunden.');
                    let scan=stationChecks.get(task.building);
                    if(!scan){scan=await refitScan(b,plan.type,plan.values);stationChecks.set(task.building,scan);}
                    if(scan.uncertain||scan.done+scan.running>=plan.target||!scan.candidates.includes(task.id))throw Error('Bestand geändert oder unklar – neue Vorschau erforderlich.');
                    const form=await refitForm(task.id);
                    if(!form?.commit||(plan.custom?!refitAllowed(form,plan.values):!form.templates.some(o=>o.value===plan.template)))throw Error('Credits-Formular oder Umrüstoptionen geändert.');
                    const data=new FormData(form.form);
                    data.set('vehicle_fitting_template[id]',plan.custom?'':plan.template);
                    for(const [k,v] of Object.entries(plan.values))data.set(k+'_new_value',String(v));
                    data.set('vehicle_fitting_template[template_caption]',plan.custom?plan.name:'');
                    data.delete('reusable_template');
                    if(plan.custom&&plan.reusable&&done===0)data.set('reusable_template','1');
                    data.set('refit_with_coins','');data.set('commit',form.commit);
                    if(cancelled)break;
                    const response=await fetch(form.action,{method:'POST',credentials:'same-origin',body:data,redirect:'follow'});
                    if(!response.ok)throw Error('POST HTTP '+response.status+' – keine automatische Wiederholung.');
                    let verified=false;
                    for(const delay of [0,300,500]){
                        await sleep(delay);
                        if(refitRunning(refitRows(await fetchPage('/buildings/'+task.building)).get(task.id),task.id)){verified=true;break;}
                    }
                    if(!verified)throw Error('Der Start der Umrüstung wurde nicht bestätigt. Prüfe das Fahrzeug vor einem erneuten Versuch.');
                    scan.running++;scan.candidates=scan.candidates.filter(id=>id!==task.id);
                    done++;log('Umrüstung gestartet: '+task.id);
                    manualDone('refit', done, errors);
                    refitFill.style.width=Math.round(done/plan.tasks.length*100)+'%';
                    refitStatus.textContent=fmt(done)+' / '+fmt(plan.tasks.length)+' gestartet';
                    await sleep(ACTION_DELAY);
                }
            }catch(e){errors++;planIssue('refit',activeRefit?.building,activeRefit?'Fahrzeug #'+activeRefit.id:'Vorlage',e.message);log('Umrüstung: '+e.message);refitLog.textContent+='\nFehler: '+e.message;}
            finally{refitStatus.textContent=fmt(done)+' gestartet · '+fmt(errors)+' Fehler'+(cancelled?' · angehalten':'')+' · neue Vorschau erforderlich';finishModule('Fahrzeugumrüstung',done,errors,cancelled);cancelled=false;setBusy(false);}
        };

        // ZENTRALE WACHENKONFIGURATION – bestehende Module und Eingaben
        // werden lediglich umgeordnet, nicht neu implementiert.
        function configurationSection(title, ids, nodes, manualId = null) {
            const details = el('section', 'aio-config-section');
            const head = el('div', 'aio-config-summary');
            const label = el('strong', '', title);
            const state = el('span', 'aio-muted', '');
            head.append(label, state);
            const body = el('div', 'aio-config-body');
            body.append(...nodes);
            // Gemeinsamer kompakter Modulrahmen. Vorhandene Controls,
            // Vorschauen und Handler bleiben unverändert.
            for (const node of body.children) {
                if (node.classList.contains('aio-panel')) {
                    const heading = node.querySelector('h2');
                    if (heading) {
                        if (ids.length > 1 && heading.textContent !== title) heading.classList.add('aio-module-subheading');
                        else heading.hidden = true;
                    }
                    node.classList.add('aio-module-intro');
                }
                if (node.classList.contains('aio-row')) {
                    const fields = [...node.children].filter(child => child.classList.contains('aio-field'));
                    node.classList.add(fields.length ? 'aio-module-fields' : 'aio-module-actions');
                }
                if (node.tagName === 'PRE') node.classList.add('aio-module-log');
            }
            details.append(head, body);
            const active = () => ids.some(id => queuedCorePhases.has(id)) ||
                (manualId && queuedManualModules.has(manualId));
            details.hidden = true;
            return {details, state, active, body, ids: [...ids, ...(manualId ? [manualId] : [])]};
        }
        const typeField = buildingType.closest('label');
        const levelField = targetLevel.closest('label');
        const statusField = buildingState.closest('label');
        const existingCoreNodes = id => {
            const c = coreModuleControls.get(id);
            const actions = c.preview.parentElement;
            return [actions.previousElementSibling, actions, actions.nextElementSibling];
        };
        const selection = el('section', 'aio-config-selection');
        selection.append(panel('Wachentyp & Aktionen',
            'Wähle den Gebäudetyp und die gewünschten Aktionen. Mit „Auswahl übernehmen“ fügst du sie dem Gesamtlauf hinzu.'),
            row(typeField));
        const selectionGrid = el('div', 'aio-config-grid');
        const applySelection = button('Auswahl übernehmen', 'primary');
        const selectionStatus = el('p', 'aio-muted', 'Noch keine Module ausgewählt.');
        const moduleSelection = el('div');
        moduleSelection.append(selectionGrid, row(applySelection), selectionStatus);
        moduleSelection.hidden = true;
        selection.append(moduleSelection);
        const savedSettings = el('section', 'aio-config-save');
        savedSettings.append(centralTypeLabel, row(field('Namenspräfix', centralPrefix),
            field('Soll-Personal', centralStaff), field('Automatische Werbung', centralHiring)),
            row(centralSave, centralLoad));
        // Die Einstellungen für Wachenpersonal bleiben mit der bisherigen
        // manuellen Aktion verknüpft; keine zweite Ausführungslogik.
        const sections = [
            configurationSection('Ausbaustufen', ['level'], [row(levelField), ...existingCoreNodes('level')]),
            configurationSection('Wachen aktivieren/deaktivieren', ['state'], [row(statusField), ...existingCoreNodes('state')]),
            configurationSection('Erweiterungen', ['extensions'], [...extensionsPage.children]),
            configurationSection('Fahrzeuge & Besatzung', ['vehicle','max','crew'], [...vehiclesPage.children]),
            configurationSection('Anhängerzuweisung', [], [...trailerPage.children], 'trailer')
        ];
        // Vorlagen bleiben als Import-/Kompatibilitätsansicht verfügbar.
        const oldCentralHeading = templatesPage.firstElementChild;
        // Die alten Container sind nach dem Verschieben leer; nur die
        // ursprüngliche Überschrift entfernen.
        if (oldCentralHeading?.textContent.includes('Zentrale Einstellungen je Gebäudetyp')) oldCentralHeading.remove();
        const oldTemplateIntro = templatesPage.querySelector('h2');
        if (oldTemplateIntro) oldTemplateIntro.textContent = 'Alte Vorlagen importieren / verwalten';
        const moduleArea = el('div', 'aio-config-modules');
        const moduleParking = el('div');
        moduleParking.hidden = true;
        const settingsFooter = el('div', 'aio-config-save');
        const autoSaveStatus = el('span','aio-muted','Änderungen werden automatisch gespeichert.');
        const resetSettings = button('Einstellungen dieses Gebäudetyps zurücksetzen','danger');
        settingsFooter.append(row(autoSaveStatus,resetSettings));
        buildingsPage.replaceChildren(selection, stationPanel, moduleArea, settingsFooter, moduleParking);
        settingsFooter.hidden = true;
        let confirmedActions = new Set();
        let selectionDirty = false;
        const actionNames = new Map([
            ['level','Ausbaustufen'], ['extensions','Erweiterungen'], ['state','Wachen aktivieren/deaktivieren'],
            ['vehicle','Fahrzeuge kaufen'], ['max','Maximalpersonal'], ['crew','Personal zuweisen'],
            ['tool:staff','Wachenpersonal'], ['trailer','Anhängerzuweisung'],
            ['tool:move','Wachen verschieben'], ['tool:rename','Wachen umbenennen'],
            ['tool:delete','Wachen löschen'],
            ['vehicleStatus','Fahrzeugstatus ändern'], ['vehicleDelete','Fahrzeuge löschen'], ['refit','Fahrzeugumrüstung'], ['recruit','Pol-/BePo-Werber']
        ]);
        const actionBoxes = new Map();
        for (const [id, label] of actionNames) {
            const box = input('checkbox');
            actionBoxes.set(id, box);
            box.onchange = () => {
                selectionDirty = true;
                selectionStatus.textContent = 'Auswahl geändert – bitte übernehmen.';
                invalidate();
                saveCurrentSettings();
            };
            selectionGrid.append(field(label, box));
        }
        const manualBuildingActions = [
            ['tool:staff','Wachenpersonal',toolsStaffPreview],
            ['tool:move','Wachen verschieben',toolsMovePreview],
            ['tool:rename','Wachen umbenennen',toolsRenamePreview],
            ['tool:delete','Wachen löschen',toolsDeletePreview]
        ];
        for (const [id,title,preview] of manualBuildingActions) {
            const actions = preview.parentElement;
            const heading = actions.previousElementSibling;
            const nodes = [heading,actions].filter(Boolean);
            if (id === 'tool:rename') nodes.unshift(row(field('Namenspräfix', centralPrefix)));
            sections.push(configurationSection(title, [], nodes, id));
        }
        // Fahrzeugwerkzeuge behalten ihre eigenen vollständigen Vorschauen.
        const vehicleToolsNodes = [...vehicleToolsPage.children];
        const vehicleStatusHeading = vehicleStatusType.closest('.aio-row').previousElementSibling;
        const split = vehicleToolsNodes.indexOf(vehicleStatusHeading);
        if (split < 1) throw new Error('Fahrzeugwerkzeuge konnten nicht getrennt werden.');
        sections.push(configurationSection('Fahrzeuge löschen', [], vehicleToolsNodes.slice(0,split), 'vehicleDelete'));
        sections.push(configurationSection('Fahrzeugstatus', [], vehicleToolsNodes.slice(split), 'vehicleStatus'));
        registerManualModule('refit','Fahrzeugumrüstung',refitPreview,refitRun,()=>refitPlan,p=>p?.tasks.length??0);
        sections.push(configurationSection('Fahrzeugumrüstung', [], refitNodes, 'refit'));
        const recruiterSection = configurationSection('Pol-/BePo-Werber', [], [...recruitersPage.children], 'recruit');
        recruiterSection.active = () => recruitEnabled.checked;
        sections.push(recruiterSection);
        const recruitField = recruitType.closest('label');
        recruitField.hidden = true;
        // Der globale Gebäudetyp ist auch die Zielwache des Werbers.
        function syncRecruitType() {
            const supported = ['6','11'].includes(buildingType.value);
            actionBoxes.get('recruit').closest('label').hidden = !supported;
            actionBoxes.get('trailer').closest('label').hidden = !trailersFor(buildingType.value).length;
            if (supported && recruitType.value !== buildingType.value) {
                recruitType.value = buildingType.value;
                recruitType.onchange();
            }
            recruitType.disabled = true;
        }
        // Gemeinsame Vorschau und Fortschritt der Wachen-Aktionen.
        const toolsFeedback = el('section','aio-config-section');
        toolsFeedback.append(toolsStatus, toolsProgress, toolsPreviewList);
        const manualBuildingIds = new Set(manualBuildingActions.map(x => x[0]));
        const vehiclePhaseIds = ['vehicle','max','crew'];
        function renderConfirmedModules() {
            const hasType = Boolean(buildingType.value);
            moduleSelection.hidden = !hasType;
            stationPanel.hidden = !hasType;
            const visible = hasType ? sections.filter(section => section.ids.some(id => confirmedActions.has(id))) : [];
            // Nicht ausgewählte Module bleiben als DOM-Objekte erhalten,
            // werden aber nicht in der Einstellungsseite angezeigt.
            for (const section of sections) section.details.hidden = !visible.includes(section);
            moduleParking.append(...sections.filter(section => !visible.includes(section)).map(section => section.details), toolsFeedback);
            moduleArea.replaceChildren(...visible.map(section => section.details));
            if ([...confirmedActions].some(id => manualBuildingIds.has(id))) moduleArea.append(toolsFeedback);
            settingsFooter.hidden = !buildingType.value;
            if (confirmedActions.has('recruit')) drawSourceCenters();
            if(confirmedActions.has('refit'))refitRefreshTypes();
            if (vehiclePhaseIds.some(id=>confirmedActions.has(id))) {
                populateVehicleCatalog();
                void discoverCurrentVehicleCatalog();
            }
            for (const id of vehiclePhaseIds) {
                const controls = coreModuleControls.get(id);
                const actions = controls.preview.parentElement;
                for (const node of [actions.previousElementSibling,actions,actions.nextElementSibling]) {
                    if (node) node.hidden = !confirmedActions.has(id);
                }
            }
            for (const [id,col] of [['vehicle',1],['max',2],['crew',3],['crew',4]]) {
                const hide = !confirmedActions.has(id);
                for (const line of [vehicleHead,...vehicleList.children]) if (line.children[col]) line.children[col].classList.toggle('aio-unused-column',hide);
            }
        }
        applySelection.onclick = () => {
            if (busy || orchestrating) return;
            if (!buildingType.value) {
                selectionStatus.textContent = 'Bitte zuerst einen Gebäudetyp auswählen.';
                return;
            }
            confirmedActions = new Set([...actionBoxes].filter(([,box]) => box.checked).map(([id]) => id));
            if (!['6','11'].includes(buildingType.value)) confirmedActions.delete('recruit');
            queuedManualModules.delete('tool:activate');
            queuedManualModules.delete('tool:deactivate');
            recruitEnabled.checked = confirmedActions.has('recruit');
            syncRecruitType();
            for (const id of actionBoxes.keys()) {
                if (id === 'recruit') continue;
                const queue = corePhaseIds.includes(id) ? queuedCorePhases : queuedManualModules;
                if (confirmedActions.has(id)) queue.add(id); else queue.delete(id);
            }
            selectionDirty = false;
            selectionStatus.textContent = confirmedActions.size
                ? `${confirmedActions.size} Module ausgewählt.` : 'Keine Module ausgewählt.';
            renderConfirmedModules();
            updateQueuedModules();
            saveCurrentSettings();
        };
        function syncConfigurationSelection() {
            for (const id of actionBoxes.keys()) {
                const selected = id === 'recruit' ? recruitEnabled.checked : queuedCorePhases.has(id) || queuedManualModules.has(id);
                if (id === 'recruit') recruitAdd.textContent = selected ? 'Aus Gesamtlauf entfernen' : 'Zum Gesamtlauf';
                // Modulauswahl ist unabhängig von der Freigabe zum Gesamtlauf.
                const core = coreModuleControls.get(id);
                const manual = manualModules.get(id);
                const add = core?.add ?? manual?.add;
                if (add) add.textContent = selected ? 'Aus Gesamtlauf entfernen' : 'Zum Gesamtlauf';
            }
            for (const section of sections) {
                section.state.textContent = (section === recruiterSection ? recruitEnabled.checked : section.active()) ? 'Im Gesamtlauf' : 'Einzelausführung';
            }
        }
        // Sichtbare Personalwerte und gespeicherte Werte synchron halten.
        toolsStaffTarget.addEventListener('input', () => { centralStaff.value = toolsStaffTarget.value; });
        toolsAutomatic.addEventListener('change', () => { centralHiring.checked = toolsAutomatic.checked; });
        const perTypeControls = {
            refitType, refitTarget,
            toolsName, toolsMoveName, toolsTargetCenter, toolsStart, toolsDigits,
            toolsDeleteStart, toolsDeleteEvery, vehicleDeleteType, vehicleKeep,
            vehicleEveryStation, vehicleStatusType, vehicleStatusTarget, vehicleStatusKeep,
            recruitMode, recruitTarget, ...recruitGoalControls,
            recruitPoliceReserve, recruitBepoReserve, recruitSourceScope
        };
        const perTypeDefaults = {
            refitType:'', refitTarget:'1',
            toolsName:'', toolsMoveName:'', toolsTargetCenter:'', toolsStart:'1', toolsDigits:'3',
            toolsDeleteStart:'1', toolsDeleteEvery:'1', vehicleDeleteType:'', vehicleKeep:'0',
            vehicleEveryStation:'1', vehicleStatusType:'', vehicleStatusTarget:'6', vehicleStatusKeep:'0',
            recruitMode:'untrained',
            recruitPoliceReserve:'36', recruitBepoReserve:'244', recruitSourceScope:'all'
        };
        function writeCentralSettings() {
            const snapshot = JSON.parse(JSON.stringify(centralSettings));
            settingsWrite = settingsWrite.catch(()=>{}).then(()=>GM.setValue(centralKey,snapshot));
            settingsWrite.catch(error => {
                autoSaveStatus.textContent = 'Speichern fehlgeschlagen: '+error.message;
                log('Automatische Speicherung fehlgeschlagen: '+error);
            });
        }
        function saveCurrentSettings() {
            if (!settingsReady || !buildingType.value) return;
            const key = buildingType.value;
            // Rohwerte speichern, auch wenn eine Eingabe während der Bearbeitung
            // noch ungültig ist. Die bestehende Startvalidierung bleibt maßgeblich.
            const rawNumber = control => control.value === '' ? null : Number(control.value);
            const vehicles = [...vehicleList.children].map(line => {
                const [type,mode] = line.querySelectorAll('select');
                const [count,max,crew] = line.querySelectorAll('input[type="number"]');
                if (!type?.value) return null;
                if ([count,max,crew].every(x=>x.value==='') && mode.value==='add') return null;
                return {type:Number(type.value), name:type.selectedOptions[0]?.textContent,
                    count:rawNumber(count),max:rawNumber(max),crew:rawNumber(crew),crewMode:mode.value};
            }).filter(Boolean);
            const extensions = [...extensionList.children].filter(x=>x.dataset.type!=null).map(line=>({
                type:Number(line.dataset.type),name:extName(key,Number(line.dataset.type)),
                buy:line.querySelector('input[type="checkbox"]').checked,enabled:stateFrom(line.querySelector('select'))
            }));
            centralSettings[key] = {...centralSettings[key],type:Number(key),
                prefix:centralPrefix.value.trim(),staff:rawNumber(toolsStaffTarget),hiring:toolsAutomatic.checked,
                level:rawNumber(targetLevel),enabled:stateFrom(buildingState),vehicles,extensions,
                modules:[...actionBoxes].filter(([,box])=>box.checked).map(([id])=>id),
                tools:Object.fromEntries(Object.entries(perTypeControls).map(([name,node])=>[name,node.value])),
                trailerPairs: trailerSelection(),
                sourceCenters: sortedSourceIds(sourceCenterIds),
                excludedCenters: sortedSourceIds(excludedCenterIds),
                excludedSources: sortedSourceIds(excludedStationIds) };
            autoSaveStatus.textContent = 'Änderungen werden automatisch gespeichert.';
            writeCentralSettings();
        }
        function restoreTypePreferences() {
            const key = buildingType.value;
            const cfg = centralSettings[key];
            refitRefreshTypes();
            refreshTrailerTypes(cfg?.trailerPairs ??
                [[Number(cfg?.tools?.trailerType), Number(cfg?.tools?.towType)]]);
            for (const [name,node] of Object.entries(perTypeControls)) {

                const value = String(cfg?.tools?.[name] ?? (name==='recruitTarget' ? (key==='11'?'110':'36') : perTypeDefaults[name] ?? ''));
                if (node.tagName !== 'SELECT' || [...node.options].some(x=>x.value===value)) node.value = value;
                else if (node.options.length) node.selectedIndex = 0;
            }
            if (key === '11' && cfg?.tools?.recruitMode === 'trained') {
                const previous = recruitGoals.get(cfg.tools.recruitEducation ?? 'zugfuehrer');
                for (const goal of recruitGoals.values()) goal.node.value = '';
                if (previous) previous.node.value = cfg.tools.recruitTarget ?? '';
                recruitMode.value = 'mixed';
                recruitTarget.value = '110';
            }
            syncRecruitFields();
            restoreSourceIds(sourceCenterIds, cfg?.sourceCenters);
            restoreSourceIds(excludedCenterIds, cfg?.excludedCenters);
            restoreSourceIds(excludedStationIds, cfg?.excludedSources ?? cfg?.tools?.recruitExcludeSources);
            for (const picker of [includeCenters, excludeCenters, excludeStations]) picker.reset();
            drawSourceCenters();
            for (const [id,box] of actionBoxes) {
                box.checked = (cfg?.modules ?? []).includes(id) &&
                    (id !== 'recruit' || ['6','11'].includes(key)) &&
                    (id !== 'trailer' || trailersFor(key).length > 0);
            }
        }
        resetSettings.onclick = () => {
            if (busy || orchestrating || !buildingType.value) return;
            if (!window.confirm('Alle gespeicherten Einstellungen für diesen Gebäudetyp zurücksetzen?')) return;
            delete centralSettings[buildingType.value];
            writeCentralSettings();
            buildingType.dispatchEvent(new Event('change'));
        };
        buildingType.addEventListener('change', () => {
            confirmedActions.clear();
            resetRefitEditor();
            recruitEnabled.checked = false;
            syncRecruitType();
            for (const [id,box] of actionBoxes) {
                box.checked = false;
                queuedCorePhases.delete(id);
                queuedManualModules.delete(id);
            }
            restoreTypePreferences();
            selectionDirty = [...actionBoxes.values()].some(box=>box.checked);
            selectionStatus.textContent = selectionDirty ? 'Letzte Modulauswahl geladen – bitte übernehmen.' : 'Module auswählen und Auswahl übernehmen.';
            renderConfirmedModules();
            updateQueuedModules();
            if (settingsReady) GM.setValue(lastTypeKey,buildingType.value).catch(error=>log(String(error)));
        });
        syncRecruitType();
        renderConfirmedModules();
        // Direktes Ändern der zentralen Personalwerte muss auch die
        // Vorschau der bestehenden Wachenpersonal-Aktion ungültig machen.
        centralStaff.addEventListener('input', () => {
            toolsStaffTarget.value = centralStaff.value;
            clearToolPreview();
            invalidate();
        });
        centralHiring.addEventListener('change', () => {
            toolsAutomatic.checked = centralHiring.checked;
            clearToolPreview();
            invalidate();
        });
        buildingsPage.addEventListener('input', event => {
            if (moduleArea.contains(event.target) && event.target!==vehicleSearch) saveCurrentSettings();
            if (event.target !== stationSearch) invalidate();
            if (moduleArea.contains(event.target)) {
                clearToolPreview();
                clearVehicleDeletePreview();
                clearVehicleStatusPreview();
                clearTrailerPreview();
                clearRecruitPreview();
            }
        });
        buildingsPage.addEventListener('change', event => {
            if (moduleArea.contains(event.target)) saveCurrentSettings();
            if (![...actionBoxes.values()].includes(event.target)) invalidate();
            if (moduleArea.contains(event.target)) {
                clearToolPreview();
                clearVehicleDeletePreview();
                clearVehicleStatusPreview();
                clearTrailerPreview();
                clearRecruitPreview();
            }
        });
        // INITIALISIERUNG
        // =================================================

        showTab('centers');
        setBusy(true);

        try {
            await Promise.all([
                loadBuildings(),
                updateVehicleTypes(db),
                updateBuildingTypes(db)
            ]);

            const [vehicleData, typeData] =
                await Promise.all([
                    getAllData(db, 'vehicleTypes'),
                    getAllData(db, 'buildingTypes')
                ]);

            vehicleTypes = vehicleData.map(item => [
                Number(item.id),
                item.caption ??
                    `Fahrzeug ${item.id}`
            ]).sort((a, b) =>
                String(a[1]).localeCompare(
                    String(b[1]),
                    'de'
                )
            );

            vehicleDeleteType.replaceChildren(
                new Option('Fahrzeugtyp wählen', ''),
                ...vehicleTypes.map(([id, name]) =>
                    new Option(name, String(id))
                )
            );
            vehicleStatusType.replaceChildren(
                new Option('Fahrzeugtyp wählen', ''),
                ...vehicleTypes.map(([id, name]) =>
                    new Option(name, String(id))
                )
            );
            refreshTrailerTypes();

            const buildingNames = new Map(
                typeData.map(item => [
                    Number(item.id),
                    item.caption ??
                        FALLBACK_BUILDINGS.get(
                            Number(item.id)
                        ) ??
                        `Gebäudetyp ${item.id}`
                ])
            );

            for (
                const [id, name]
                of FALLBACK_BUILDINGS
            ) {
                if (!buildingNames.has(id)) {
                    buildingNames.set(id, name);
                }
            }

            for (
                const type
                of buildingsByType.keys()
            ) {
                if (!buildingNames.has(type)) {
                    buildingNames.set(
                        type,
                        `Gebäudetyp ${type}`
                    );
                }
            }

            for (
                const [id, name]
                of [...buildingNames]
                    .filter(([id]) => id !== 7)
                    .sort((a, b) =>
                        String(a[1]).localeCompare(
                            String(b[1]),
                            'de'
                        )
                    )
            ) {
                const option = el(
                    'option',
                    '',
                    name
                );

                option.value = id;
                buildingType.append(option);
            }

            const validCenters = new Set(
                centers.map(
                    item => Number(item.id)
                )
            );

            for (const id of [...selectedCenters]) {
                if (!validCenters.has(id)) {
                    selectedCenters.delete(id);
                }
            }

            const vehicleCount =
                await getCount(db, 'vehicles');

            const vehicleState =
                await getSyncState(db, 'vehicles');

            const vehicleCard =
                apiCards.vehicles;

            vehicleCard.count.textContent =
                fmt(vehicleCount);

            const complete =
                Boolean(vehicleState?.complete) &&
                !vehicleState?.inProgress;

            vehicleCard.badge.textContent =
                complete
                    ? 'Daten vorhanden'
                    : vehicleCount
                        ? 'Daten unvollständig'
                        : 'Noch nicht geladen';

            vehicleCard.detail.textContent =
                'Die Fahrzeugdaten werden bei Bedarf vor der Vorschau aktualisiert.';

            if (complete) {
                vehicleCard.fill.style.width =
                    '100%';
            }

            refreshTemplatePicker();
            toolsTargetCenter.replaceChildren(
                new Option('Ziel-Leitstelle wählen', ''),
                ...centers
                    .slice()
                    .sort((a, b) =>
                        String(a.caption ?? '').localeCompare(
                            String(b.caption ?? ''), 'de'
                        )
                    )
                    .map(center => new Option(
                        `${center.caption} (${center.id})`,
                        String(center.id)
                    ))
            );
            if ([...toolsTargetCenter.options].some(
                option => option.value === storedToolTarget
            )) {
                toolsTargetCenter.value = storedToolTarget;
            }
            drawQuickSettings();
            shareCenter.replaceChildren(
                new Option('Leitstelle wählen', ''),
                ...centers
                    .slice()
                    .sort((a, b) =>
                        String(a.caption ?? '').localeCompare(
                            String(b.caption ?? ''), 'de'
                        )
                    )
                    .map(center => new Option(
                        `${center.caption} (${center.id})`,
                        String(center.id)
                    ))
            );
            const toolPreferences =
                await GM.getValue(toolsPreferencesKey, {});
            const preferenceControls = {
                toolsMoveName,
                toolsName,
                toolsStart,
                toolsDigits,
                toolsDeleteStart,
                toolsDeleteEvery,
                toolsStaffTarget,
                toolsAutomatic,
                vehicleDeleteType,
                vehicleKeep,
                vehicleEveryStation,
                vehicleStatusType,
                vehicleStatusTarget,
                vehicleStatusKeep,

                recruitType,
                recruitMode,

                recruitTarget,
                recruitPoliceReserve,
                recruitBepoReserve,
                recruitSourceScope,

                shareCenter,
                shareMode,
                shareHospitals,
                shareCells,
                shareHospitalPercent,
                shareCellPercent
            };

            for (const [key, control] of Object.entries(
                preferenceControls
            )) {
                const saved = toolPreferences?.[key];

                if (saved !== undefined) {
                    if (control.type === 'checkbox') {
                        control.checked = Boolean(saved);
                    } else if (control.tagName === 'SELECT') {
                        if ([...control.options].some(option =>
                            option.value === String(saved))) {
                            control.value = String(saved);
                        }
                    } else {
                        control.value = String(saved);
                    }
                }

                control.addEventListener('change', () => {
                    if (Object.values(perTypeControls).includes(control) || [toolsStaffTarget,toolsAutomatic,recruitType].includes(control)) return;
                    const values = {};

                    for (const [name, node] of Object.entries(
                        preferenceControls
                    )) {
                        values[name] = node.type === 'checkbox'
                            ? node.checked : node.value;
                    }

                    GM.setValue(toolsPreferencesKey, values)
                        .catch(error => log(
                            `Werkzeug-Einstellungen nicht gespeichert: ${error}`
                        ));
                });
            }

            syncRecruitFields();
            updateQueuedModules();
            drawCenters();
            syncRecruitType();
            drawSourceCenters();
            drawStations();
            if (lastType && [...buildingType.options].some(option=>option.value===lastType)) buildingType.value=lastType;
            if (buildingType.value) {
                applyCentralSettings();
                syncRecruitType();
                restoreTypePreferences();
                selectionDirty=[...actionBoxes.values()].some(box=>box.checked);
                selectionStatus.textContent=selectionDirty?'Letzte Modulauswahl geladen – bitte übernehmen.':'Module auswählen und Auswahl übernehmen.';
                drawStations();
                renderConfirmedModules();
            } else drawExtensions();
            settingsReady=true;
            drawSummary();

            clearLog();

            log(
                `${fmt(buildings.length)} Gebäude geladen.`
            );

            log(
                `${fmt(centers.length)} Leitstellen verfügbar.`
            );

            log(`LSS All in One v${VERSION} · bereit`);

            log(
                `Pausen: ${ACTION_DELAY} ms je Aktion · ${BUILDING_DELAY} ms je Wache · ` +
                `Bestätigung nach ${CONFIRM_DELAYS.join('/')} ms.`
            );

            setStatus('Bereit');
        } catch (error) {
            log(
                `Initialisierung fehlgeschlagen: ${error.message}`
            );

            setStatus('Fehler');
        } finally {
            setBusy(false);
        }
    }

    // ====================================================
    // DESIGN
    // ====================================================

    function addStyles() {
        const style = el('style');

        style.id = 'nilspe-aio-styles';

        style.textContent = `
            #nilspe-all-in-one {
                max-width: 1440px;
                margin: 0 auto;
                padding: 22px;
                color: inherit;
            }

            #nilspe-all-in-one * {
                box-sizing: border-box;
            }

            #nilspe-all-in-one .aio-config-selection,
            #nilspe-all-in-one .aio-config-save,
            #nilspe-all-in-one .aio-config-section {
                border: 1px solid #8885;
                border-radius: 6px;
                padding: 12px 16px;
                margin: 10px 0;
            }
            #nilspe-all-in-one .aio-config-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
                gap: 8px 18px;
            }
            #nilspe-all-in-one .aio-config-grid .aio-field {
                display: flex;
                flex-direction: row-reverse;
                justify-content: flex-end;
                align-items: center;
                gap: 8px;
            }
            #nilspe-all-in-one .aio-config-summary {
                padding: 5px 0;
            }
            #nilspe-all-in-one .aio-config-summary span {
                float: right;
                font-size: 12px;
            }
            #nilspe-all-in-one .aio-config-body { padding-top: 12px; }
            #nilspe-all-in-one .aio-source-panel {
                border: 1px solid #8885; border-radius: 5px; padding: 8px 10px;
            }
            #nilspe-all-in-one .aio-source-panel summary { cursor: pointer; font-weight: 600; }
            #nilspe-all-in-one .aio-source-panel .aio-row { align-items: center; margin: 6px 0; }
            #nilspe-all-in-one .aio-source-panel input[type="search"] {
                flex: 1 1 250px; width: auto; min-width: 0;
            }
            #nilspe-all-in-one .aio-source-panel label { margin: 0; }
            #nilspe-all-in-one .aio-source-panel input[type="checkbox"] {
                width: 16px !important; height: 16px !important; margin: 0; flex: none;
            }
            #nilspe-all-in-one .aio-source-panel .aio-list { max-height: min(45vh, 390px); }
            #nilspe-all-in-one .aio-source-panel tbody tr { cursor: pointer; }
            #nilspe-all-in-one .aio-source-panel tbody td { white-space: normal; overflow-wrap: anywhere; }
            #nilspe-all-in-one .aio-source-panel tbody td:nth-child(2) { min-width: 180px; }
            #nilspe-all-in-one .aio-source-panel tbody tr:hover { background: #8883; }
            #nilspe-all-in-one .aio-source-panel .aio-source-selected { background: #428bca35; }
            #nilspe-all-in-one details.aio-source-panel .aio-source-selected { background: #d9534f35; }
            #nilspe-all-in-one [hidden] { display: none !important; }
            #nilspe-all-in-one .aio-header {
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 16px;
                margin-bottom: 18px;
            }

            #nilspe-all-in-one h1 {
                font-size: 28px;
                font-weight: 400;
                margin: 0;
            }

            #nilspe-all-in-one .aio-version {
                border: 1px solid #8885;
                border-radius: 5px;
                padding: 6px 10px;
                font-size: 12px;
                opacity: .8;
            }

            #nilspe-all-in-one .aio-muted {
                opacity: .75;
                font-size: 13px;
            }

            #nilspe-all-in-one .aio-tabs {
                border-bottom: 1px solid #8885;
                padding-bottom: 10px;
                margin-bottom: 18px;
            }

            #nilspe-all-in-one .aio-tab-primary,
            #nilspe-all-in-one .aio-tab-group {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: flex-start;
                gap: 6px;
            }

            #nilspe-all-in-one .aio-tab-primary {
                margin-bottom: 8px;
            }

            #nilspe-all-in-one .aio-tab-group[hidden] {
                display: none;
            }

            #nilspe-all-in-one .aio-tab-secondary {
                padding: 8px;
                border-radius: 5px;
                background: #8881;
            }

            #nilspe-all-in-one .aio-tabs button {
                padding: 7px 12px;
                background: #8881;
                border: 1px solid #8884;
                border-radius: 4px;
                color: inherit;
            }

            #nilspe-all-in-one .aio-tab-secondary button {
                padding: 5px 10px;
            }

            #nilspe-all-in-one .aio-tabs button.active {
                background: #337ab7;
                border-color: #337ab7;
                color: white;
            }

            #nilspe-all-in-one .aio-panel {
                padding: 16px;
                border: 1px solid #8885;
                border-radius: 6px;
                margin-bottom: 15px;
            }

            #nilspe-all-in-one .aio-panel h2 {
                font-size: 21px;
                font-weight: 400;
                margin: 0 0 8px;
            }

            #nilspe-all-in-one .aio-row {
                display: flex;
                align-items: end;
                justify-content: flex-start;
                flex-wrap: wrap;
                gap: 8px;
                margin: 10px 0;
            }
            #nilspe-all-in-one .aio-trailer-table td { width: 50%; }
            #nilspe-all-in-one .aio-trailer-table select { width: 100%; max-width: 420px; }

            #nilspe-all-in-one .aio-field {
                display: flex;
                flex-direction: column;
                gap: 5px;
                min-width: 140px;
                max-width: 260px;
                flex: 0 1 220px;
                font-weight: normal;
                text-align: left;
            }

            #nilspe-all-in-one .aio-field > span {
                font-size: 13px;
                font-weight: 500;
            }

            #nilspe-all-in-one .aio-field input,
            #nilspe-all-in-one .aio-field select {
                height: 30px;
                color: #333;
            }

            #nilspe-all-in-one .aio-field input[type="checkbox"] {
                width: 16px !important;
                height: 16px !important;
                min-width: 16px;
                padding: 0;
                align-self: flex-start;
            }

            #nilspe-all-in-one .aio-list {
                border: 1px solid #8885;
                border-radius: 5px;
                max-height: 360px;
                overflow-y: auto;
                margin: 10px 0;
            }

            #nilspe-all-in-one .aio-center-list {
                max-height: min(65vh, 680px);
            }
            #nilspe-all-in-one .aio-center-table th:first-child,
            #nilspe-all-in-one .aio-center-table td:first-child { width: 84px; text-align: center; }
            #nilspe-all-in-one .aio-center-table td:nth-child(2) { cursor: pointer; }
            #nilspe-all-in-one .aio-quick-preview-log { min-height: 0; max-height: 240px; padding: 8px 10px; margin: 8px 0; }
            #nilspe-all-in-one .aio-quick-preview-log:empty { display: none; }

            #nilspe-all-in-one .aio-quick-scroll {
                max-height: min(65vh, 680px);
                overflow: auto;
            }

            #nilspe-all-in-one .aio-page > input[type="search"] {
                width: 100%;
                height: 30px;
                margin: 2px 0 8px;
            }

            #nilspe-all-in-one .aio-quick-table {
                width: 100%;
                border-collapse: collapse;
                text-align: left;
            }

            #nilspe-all-in-one .aio-quick-table th,
            #nilspe-all-in-one .aio-quick-table td {
                padding: 7px 10px;
                border-bottom: 1px solid #8883;
                text-align: left;
            }

            #nilspe-all-in-one .aio-quick-table th {
                position: sticky;
                top: 0;
                background: #4c4c4c;
                z-index: 1;
            }

            #nilspe-all-in-one .aio-quick-table tr:nth-child(even) {
                background: #8881;
            }

            #nilspe-all-in-one .aio-quick-table input[type="checkbox"] {
                position: static !important;
                width: 16px !important;
                height: 16px !important;
                margin: 0 !important;
            }

            #nilspe-all-in-one .aio-check {
                display: flex;
                align-items: center;
                justify-content: flex-start;
                gap: 8px;
                width: 100%;
                min-height: 30px;
                padding: 5px 9px;
                margin: 0;
                border-bottom: 1px solid #8883;
                background: #8881;
                font-weight: normal;
                text-align: left;
                cursor: pointer;
            }

            #nilspe-all-in-one .aio-check > span {
                flex: 1;
                min-width: 0;
                text-align: left;
            }

            #nilspe-all-in-one .aio-check:nth-child(even) {
                background: #8882;
            }

            #nilspe-all-in-one .aio-check input[type="checkbox"],
            #nilspe-all-in-one .aio-inline input[type="checkbox"] {
                display: inline-block;
                position: static !important;
                width: 16px !important;
                height: 16px !important;
                min-width: 16px;
                flex: 0 0 16px;
                padding: 0;
                margin: 0 !important;
                box-shadow: none;
            }

            #nilspe-all-in-one .aio-inline {
                display: flex;
                align-items: center;
                justify-content: flex-start;
                gap: 7px;
                font-weight: normal;
                margin: 0;
                text-align: left;
            }

            #nilspe-all-in-one .aio-pagination {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 12px;
                margin: 12px;
                font-size: 12px;
            }

            #nilspe-all-in-one .aio-extension {
                display: grid;
                grid-template-columns: 35px minmax(170px,1fr) 65px 145px 105px;
                gap: 8px;
                align-items: center;
                padding: 7px 9px;
                border: 1px solid #8885;
                border-radius: 4px;
                background: #8881;
                margin-bottom: 5px;
                text-align: left;
            }

            #nilspe-all-in-one .aio-vehicle {
                display: grid;
                grid-template-columns: minmax(180px,1fr) 95px 105px 100px minmax(145px,.7fr) 35px;
                gap: 8px;
                align-items: end;
                padding: 8px;
                margin-bottom: 6px;
                border: 1px solid rgba(92,184,92,.30);
                border-radius: 4px;
                background: rgba(92,184,92,.07);
                text-align: left;
            }

            #nilspe-all-in-one .aio-extension,
            #nilspe-all-in-one .aio-vehicle {
                align-items: center;
                padding: 3px 7px;
                margin: 0 0 2px;
                min-height: 34px;
                gap: 6px;
                background: transparent;
                border-color: #8884;
            }
            #nilspe-all-in-one .aio-compact-list { max-height: 440px; overflow: auto; }
            #nilspe-all-in-one .aio-extension.aio-selected-row,
            #nilspe-all-in-one .aio-vehicle.aio-selected-row { background: rgba(92,184,92,.14); border-color: rgba(92,184,92,.45); }
            #nilspe-all-in-one .aio-table-head { border: 0; background: #8882; font-size: 12px; }
            #nilspe-all-in-one .aio-compact-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
            #nilspe-all-in-one .aio-extension .aio-inline { margin: 0; justify-content: center; }
            #nilspe-all-in-one .aio-compact-arrows { display: flex; gap: 3px; justify-content: flex-end; }
            #nilspe-all-in-one .aio-compact-arrows button,
            #nilspe-all-in-one .aio-vehicle button { min-width: 24px; padding: 2px 6px; margin: 0; }
            #nilspe-all-in-one .aio-extension select,
            #nilspe-all-in-one .aio-vehicle select,
            #nilspe-all-in-one .aio-vehicle input { width: 100%; min-width: 0; height: 28px; margin: 0; }
            #nilspe-all-in-one .aio-drag-handle {
                cursor: grab; user-select: none; font-size: 19px;
                line-height: 24px; padding: 0 4px; opacity: .8;
            }
            #nilspe-all-in-one .aio-drag-handle:active { cursor: grabbing; }
            #nilspe-all-in-one .aio-extension.aio-dragging { opacity: .45; }
            #nilspe-all-in-one .aio-extension.aio-drop-before { box-shadow: inset 0 3px #5cb85c; }
            #nilspe-all-in-one .aio-extension.aio-drop-after { box-shadow: inset 0 -3px #5cb85c; }
            #nilspe-all-in-one .aio-config-modules .aio-config-section {
                margin: 8px 0; padding: 9px 12px;
            }
            #nilspe-all-in-one .aio-config-modules .aio-config-summary {
                padding: 3px 0 7px; border-bottom: 1px solid #8884;
                font-size: 13px;
            }
            #nilspe-all-in-one .aio-config-modules .aio-config-body { padding-top: 6px; }
            #nilspe-all-in-one .aio-config-body > .aio-module-intro {
                border: 0; padding: 0; margin: 3px 0 7px; background: transparent;
            }
            #nilspe-all-in-one .aio-module-intro p { margin: 0; }
            #nilspe-all-in-one .aio-module-intro .aio-module-subheading { font-size: 12px; margin: 7px 0 2px; font-weight: 600; }
            #nilspe-all-in-one .aio-config-body > .aio-module-fields {
                gap: 6px 12px; margin: 5px 0; align-items: flex-end;
            }
            #nilspe-all-in-one .aio-config-body .aio-field { margin: 0; gap: 3px; }
            #nilspe-all-in-one .aio-config-body .aio-field > span { font-size: 12px; }
            #nilspe-all-in-one .aio-config-body .aio-field > input:not([type="checkbox"]),
            #nilspe-all-in-one .aio-config-body .aio-field > select {
                height: 28px; min-height: 28px; padding: 3px 6px;
            }
            #nilspe-all-in-one .aio-config-body > .aio-module-actions {
                gap: 5px; margin: 6px 0; align-items: center;
            }
            #nilspe-all-in-one .aio-config-body > .aio-row button {
                padding: 3px 9px; min-height: 27px; margin: 0;
            }
            #nilspe-all-in-one .aio-config-body > p { margin: 5px 0; }
            #nilspe-all-in-one .aio-config-body .aio-module-log,
            #nilspe-all-in-one .aio-config-modules > .aio-config-section > .aio-log {
                min-height: 0; max-height: 240px; padding: 7px 9px; margin: 6px 0;
            }
            #nilspe-all-in-one .aio-module-log:empty { display: none; }
            #nilspe-all-in-one .aio-config-body .aio-source-panel { margin: 6px 0; }

            #nilspe-all-in-one .aio-sharing-options {
                width: 100%; max-width: 520px; margin: 10px 0 12px;
            }
            #nilspe-all-in-one .aio-sharing-row {
                display: grid;
                grid-template-columns: 76px minmax(120px,1fr) 145px;
                align-items: center; gap: 8px; padding: 5px 8px;
                border-bottom: 1px solid #8884;
            }
            #nilspe-all-in-one .aio-sharing-head {
                font-size: 12px; background: #8882;
            }
            #nilspe-all-in-one .aio-sharing-check {
                display: flex; align-items: center; justify-content: center; margin: 0;
            }
            #nilspe-all-in-one .aio-sharing-check input { margin: 0; }
            #nilspe-all-in-one .aio-sharing-row select {
                width: 100%; min-width: 0; height: 28px; margin: 0;
            }
            #nilspe-all-in-one .aio-sharing-log { min-height: 0; max-height: 240px; }
            #nilspe-all-in-one .aio-sharing-log:empty { display: none; }
            #nilspe-all-in-one .aio-stats-charts {
                display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0;
            }
            @media (max-width: 760px) { #nilspe-all-in-one .aio-stats-charts { grid-template-columns: minmax(0,1fr); } }
            #nilspe-all-in-one .aio-stats-chart {border:1px solid #8885;border-radius:5px;padding:12px;min-width:0;}
            #nilspe-all-in-one .aio-stats-chart h3 {font-size:14px;margin:0 0 12px;}
            #nilspe-all-in-one .aio-stats-chart-layout {display:flex;align-items:center;gap:14px;flex-wrap:wrap;}
            #nilspe-all-in-one .aio-stats-donut {width:140px;height:140px;border-radius:50%;display:grid;place-items:center;flex:0 0 140px;}
            #nilspe-all-in-one .aio-stats-donut-hole {width:100px;height:100px;border-radius:50%;background:#4c4c4c;color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;}
            #nilspe-all-in-one .aio-stats-donut-hole strong {font-size:17px;}
            #nilspe-all-in-one .aio-stats-legend {flex:1;min-width:150px;display:grid;gap:6px;}
            #nilspe-all-in-one .aio-stats-legend-item {display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:6px;align-items:center;font-size:12px;}
            #nilspe-all-in-one .aio-stats-dot {width:9px;height:9px;border-radius:2px;}
            #nilspe-all-in-one .aio-stats-name {overflow-wrap:anywhere;}
            #nilspe-all-in-one .aio-stats-bar-track {grid-column:2/4;height:7px;background:#8882;border-radius:3px;overflow:hidden;}
            #nilspe-all-in-one .aio-stats-bar {height:100%;border-radius:3px;}
            #nilspe-all-in-one .aio-stats-sort {background:transparent!important;color:inherit!important;border:0!important;box-shadow:none!important;text-align:left;padding:0!important;font-size:12px;white-space:normal;}
            #nilspe-all-in-one .aio-stats-number {text-align:right;font-variant-numeric:tabular-nums;}
            #nilspe-all-in-one .aio-stats-center-box {margin:8px 0;}

            #nilspe-all-in-one .aio-stats-table {min-width:600px;}
            #nilspe-all-in-one .aio-refit-editor {display:grid;gap:12px;margin:8px 0;}
            #nilspe-all-in-one .aio-refit-editor:empty {display:none;}
            #nilspe-all-in-one .aio-refit-field {border:1px solid #8884;border-radius:4px;padding:10px;}
            #nilspe-all-in-one .aio-refit-line {display:grid;grid-template-columns:110px minmax(0,1fr);align-items:center;gap:12px;margin-top:8px;}
            #nilspe-all-in-one .aio-refit-line input[type=range] {width:100%;padding:0;box-shadow:none;background:transparent;accent-color:#5cb85c;}
            #nilspe-all-in-one .aio-refit-scale {display:flex;justify-content:space-between;margin-left:122px;font-size:11px;opacity:.8;}
            #nilspe-all-in-one .aio-unused-column { visibility: hidden; }
            #nilspe-all-in-one .aio-summary {
                display: grid;
                grid-template-columns:
                    repeat(auto-fit, minmax(160px, 1fr));
                gap: 10px;
            }

            #nilspe-all-in-one .aio-summary-item {
                display: flex;
                flex-direction: column;
                gap: 6px;
                padding: 14px;
                border: 1px solid #8885;
                border-radius: 5px;
                background: #8881;
            }

            #nilspe-all-in-one .aio-summary-item small {
                opacity: .7;
            }

            #nilspe-all-in-one .aio-summary-item strong {
                font-size: 17px;
                font-weight: 500;
            }

            #nilspe-all-in-one .aio-phase {
                padding: 12px;
                border-left: 3px solid #337ab7;
                background: #8881;
                margin: 16px 0;
            }

            #nilspe-all-in-one .aio-footer {
                display: flex;
                align-items: center;
                flex-wrap: wrap;
                gap: 10px;
                padding: 15px;
                border: 1px solid #8885;
                border-radius: 5px;
                margin-top: 20px;
            }

            #nilspe-all-in-one .aio-status {
                margin-left: auto;
                opacity: .75;
            }

            #nilspe-all-in-one .aio-api-actions {
                display: flex;
                align-items: center;
                flex-wrap: wrap;
                gap: 6px;
            }

            #nilspe-all-in-one .aio-log {
                width: 100%;
                min-height: 160px;
                max-height: 370px;
                overflow: auto;
                white-space: pre-wrap;
                word-break: break-word;
                padding: 15px;
                margin-top: 14px;
                background: #8881;
                border: 1px solid #8885;
                border-radius: 5px;
                color: inherit;
                font: 12px/1.6 Consolas, monospace;
            }

            #nilspe-all-in-one .aio-api-dashboard {
                display: grid;
                grid-template-columns:
                    repeat(2, minmax(0, 1fr));
                gap: 14px;
                margin-bottom: 18px;
            }

            #nilspe-all-in-one .aio-api-card {
                padding: 15px;
                min-width: 0;
                border: 1px solid #8885;
                border-radius: 6px;
                background: #8881;
            }

            #nilspe-all-in-one .aio-api-heading {
                display: flex;
                justify-content: space-between;
                gap: 8px;
                margin-bottom: 14px;
            }

            #nilspe-all-in-one .aio-api-badge {
                font-size: 12px;
                opacity: .85;
            }

            #nilspe-all-in-one .aio-api-badge.success {
                color: #90cf90;
            }

            #nilspe-all-in-one .aio-api-badge.running {
                color: #8cb9ed;
            }

            #nilspe-all-in-one .aio-api-badge.error {
                color: #e78e8e;
            }

            #nilspe-all-in-one .aio-api-metrics {
                display: grid;
                grid-template-columns:
                    repeat(3, minmax(0, 1fr));
                gap: 8px;
            }

            #nilspe-all-in-one .aio-api-metrics > div {
                display: flex;
                flex-direction: column;
                gap: 5px;
                padding: 10px;
                border: 1px solid #8884;
                background: #8881;
                border-radius: 4px;
            }

            #nilspe-all-in-one .aio-api-metrics small {
                font-size: 10px;
                opacity: .75;
            }

            #nilspe-all-in-one .aio-api-count {
                font-size: 17px;
                font-weight: 500;
            }

            #nilspe-all-in-one .aio-api-bar {
                position: relative;
                height: 6px;
                background: #8883;
                border-radius: 4px;
                overflow: hidden;
            }

            #nilspe-all-in-one .aio-api-fill {
                height: 100%;
                width: 0;
                background: #337ab7;
            }

            #nilspe-all-in-one .aio-api-bar.running .aio-api-fill {
                position: absolute;
                width: 30%;
                animation:
                    aio-api-moving 1.6s ease-in-out infinite alternate;
            }

            @keyframes aio-api-moving {
                from { left: 0; }
                to { left: 70%; }
            }

            #nilspe-all-in-one .aio-phase-progress {
                display: grid;
                grid-template-columns: 1fr;
                gap: 9px;
                margin: 18px 0;
            }

            #nilspe-all-in-one .aio-phase-progress[hidden],
            #nilspe-all-in-one .aio-phase-card[hidden] {
                display: none;
            }

            #nilspe-all-in-one .aio-phase-card {
                border: 1px solid #8885;
                background: #8881;
                border-radius: 6px;
                padding: 13px 15px;
            }

            #nilspe-all-in-one .aio-phase-heading {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-wrap: wrap;
                margin-bottom: 10px;
            }

            #nilspe-all-in-one .aio-phase-heading strong {
                font-weight: 500;
                font-size: 14px;
            }

            #nilspe-all-in-one .aio-phase-state {
                font-size: 12px;
                opacity: .8;
            }

            #nilspe-all-in-one .aio-phase-state.running {
                color: #8cb9ed;
            }

            #nilspe-all-in-one .aio-phase-state.done,
            #nilspe-all-in-one .aio-phase-state.skipped {
                color: #90cf90;
            }

            #nilspe-all-in-one .aio-phase-state.warning,
            #nilspe-all-in-one .aio-phase-state.stopped {
                color: #e7a05c;
            }

            #nilspe-all-in-one .aio-phase-track {
                height: 11px;
                overflow: hidden;
                background: #8883;
                border-radius: 6px;
            }

            #nilspe-all-in-one .aio-phase-fill {
                width: 0%;
                height: 100%;
                background: #3985d3;
                transition: width .13s linear;
            }

            #nilspe-all-in-one
            .aio-phase-card[data-phase="max"]
            .aio-phase-fill {
                background: #4eaa7b;
            }

            #nilspe-all-in-one
            .aio-phase-card[data-phase="crew"]
            .aio-phase-fill {
                background: #9574cb;
            }

            #nilspe-all-in-one .aio-phase-detail-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                margin-top: 8px;
                font-size: 12px;
            }

            #nilspe-all-in-one .aio-phase-current {
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                opacity: .75;
            }

            #nilspe-all-in-one .aio-phase-count {
                flex-shrink: 0;
                font-variant-numeric: tabular-nums;
            }

            #nilspe-all-in-one .aio-phase-eta {
                flex-shrink: 0;
                margin-left: auto;
                opacity: .8;
                font-variant-numeric: tabular-nums;
            }

            #nilspe-all-in-one .aio-preview-progress {
                height: 8px;
                width: 100%;
                background: #8883;
                border-radius: 4px;
                margin-top: 12px;
                overflow: hidden;
            }

            #nilspe-all-in-one .aio-preview-progress[hidden] {
                display: none;
            }

            #nilspe-all-in-one .aio-preview-fill {
                width: 0;
                height: 100%;
                background: #337ab7;
            }

            #nilspe-all-in-one .aio-module-eta {
                display: block;
                min-height: 18px;
                margin-top: 4px;
                font-size: 12px;
                opacity: .8;
            }

            #nilspe-all-in-one .aio-module-eta[hidden] {
                display: none;
            }

            #nilspe-all-in-one .aio-schedule { margin: 14px 0; text-align:left; }
                        #nilspe-all-in-one .aio-live-step {
                            position:sticky; top:0; z-index:3; padding:11px 14px; border-radius:4px;
                            background:#285f8e; color:white; font-weight:600; overflow-wrap:anywhere;
                        }
                        #nilspe-all-in-one .aio-plan-module {
                            --plan-color:#888; margin:9px 0; padding:12px 14px;
                            border:1px solid #8885; border-left:4px solid var(--plan-color); border-radius:5px;
                        }
                        #nilspe-all-in-one .aio-plan-module[data-state="running"] { --plan-color:#428bca; background:#428bca10; }
                        #nilspe-all-in-one .aio-plan-module[data-state="done"] { --plan-color:#48a65a; }
                        #nilspe-all-in-one .aio-plan-module[data-state="failed"] { --plan-color:#d9534f; background:#d9534f0e; }
                        #nilspe-all-in-one .aio-plan-module[data-state="stopped"] { --plan-color:#cd8626; }
                        #nilspe-all-in-one .aio-plan-head { display:flex; flex-wrap:wrap; gap:8px 18px; align-items:center; }
                        #nilspe-all-in-one .aio-plan-head strong:first-child { margin-right:auto; }
                        #nilspe-all-in-one .aio-plan-head strong:last-child { padding:2px 8px; border:1px solid var(--plan-color); border-radius:4px; }
                        #nilspe-all-in-one .aio-plan-track { background:#8883; height:4px; margin-top:9px; }
                        #nilspe-all-in-one .aio-plan-track div { height:100%; background:var(--plan-color); }
                        #nilspe-all-in-one .aio-plan-demand > * { margin-top:6px; }
                        #nilspe-all-in-one .aio-plan-details summary { cursor:pointer; padding:4px 6px; background:#8881; }
                        #nilspe-all-in-one .aio-plan-details summary:hover { background:#8883; }
                        #nilspe-all-in-one .aio-plan-scroll { max-height:320px; overflow:auto; }
                        #nilspe-all-in-one .aio-plan-scroll td { overflow-wrap:anywhere; white-space:normal; }
                        #nilspe-all-in-one .aio-plan-scroll th { color:white; }
                        #nilspe-all-in-one .aio-plan-errors { margin-top:8px; }
                        #nilspe-all-in-one .aio-plan-errors summary { background:#a93431; color:white; font-weight:600; }
                        #nilspe-all-in-one .aio-plan-errors summary:hover { background:#912824; }

            @media (max-width: 1050px) {
                #nilspe-all-in-one .aio-vehicle { grid-template-columns: minmax(140px,1fr) 75px 85px 85px minmax(120px,.7fr) 30px; }
            }

            @media (max-width: 720px) {
                #nilspe-all-in-one {
                    padding: 12px;
                }

                #nilspe-all-in-one .aio-api-dashboard {
                    grid-template-columns: 1fr;
                }

                #nilspe-all-in-one .aio-extension { min-width: 490px; }
                #nilspe-all-in-one .aio-vehicle { min-width: 560px; }
                #nilspe-all-in-one .aio-config-body { overflow-x: auto; }

                #nilspe-all-in-one .aio-phase-detail-row {
                    align-items: flex-start;
                    flex-direction: column;
                    gap: 4px;
                }
            }
        `;

        document.head.append(style);
    }

    // ====================================================
    // START
    // ====================================================

    const params = new URLSearchParams(
        location.search
    );

    if (
        location.pathname === '/settings/index' &&
        params.has('lss_all_in_one')
    ) {
        document.title =
            'LSS All in One · Leitstellenspiel';

        addStyles();

        const root = el('main');
        root.id = 'nilspe-all-in-one';

        document.body.replaceChildren(root);

        try {
            await mount(root);
        } catch (error) {
            console.error(
                '[LSS All in One]',
                error
            );

            root.append(
                el(
                    'p',
                    'alert alert-danger',
                    `Start fehlgeschlagen: ${error.message}`
                )
            );
        }
    } else {
        const buildingId = location.pathname.match(
            /^\/buildings\/(\d+)\/?$/
        )?.[1];

        if (
            location.pathname === '/' ||
            buildingId
        ) {
            const link = el(
                'a',
                'btn btn-default',
                'LSS All in One'
            );

            link.href = PAGE_URL +
                (
                    buildingId
                        ? `&building=${buildingId}`
                        : ''
                );

            link.target = '_blank';
            link.rel = 'noopener';

            const heading = buildingId
                ? document.querySelector(
                    'h1[building_type]'
                )
                : null;

            if (heading) {
                heading.after(link);
            } else {
                link.style.cssText =
                    'position:fixed;right:12px;bottom:12px;z-index:1050';

                document.body.append(link);
            }
        }
    }

    console.log(
        '[LSS All in One]',
        `Version ${VERSION} geladen`
    );
})();

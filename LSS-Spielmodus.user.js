// ==UserScript==
// @name         LSS Spielmodus
// @namespace    NilsPe.lss.spielmodus
// @version      1.1.3
// @license      MIT
// @description  Umschalter fuer Baumodus, Einsatzmodus und beiden Modi gleichzeitig
// @author       NilsPe
// @homepageURL  https://github.com/NilsPee/LSS_V2_Scripts
// @supportURL   https://github.com/NilsPee/LSS_V2_Scripts/issues
// @downloadURL  https://raw.githubusercontent.com/NilsPee/LSS_V2_Scripts/main/LSS-Spielmodus.user.js
// @updateURL    https://raw.githubusercontent.com/NilsPee/LSS_V2_Scripts/main/LSS-Spielmodus.user.js
// @match        https://*.leitstellenspiel.de/*
// @match        https://leitstellenspiel.de/*
// @grant        none
// @icon         https://raw.githubusercontent.com/NilsPee/Profil_Picture/main/NilsPe_Profile.png
// @run-at       document-start
// @sandbox      raw
// @noframes
// ==/UserScript==

(() => {
'use strict';
if (window.top !== window.self || location.pathname !== '/' || new URLSearchParams(location.search).get('lss_worker') === '1') return;
if (window.__nilspeSpielmodusV1) return;
window.__nilspeSpielmodusV1 = true;
const STORAGE_KEY = 'nilspe.lss.spielmodus.v1';
const MODES = { off: 'Aus', build: 'Baumodus', missions: 'Einsatzmodus', both: 'Beides ausblenden' };
let mode = 'off';
try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (Object.hasOwn(MODES, saved)) mode = saved;
} catch (error) { console.warn('[LSS Spielmodus] Einstellung nicht lesbar.', error); }

function addStyle(css) {
    const style = document.createElement('style');
    style.textContent = css;
    if (document.documentElement) document.documentElement.append(style);
    else document.addEventListener('DOMContentLoaded', () => document.documentElement.append(style), { once: true });
}

function mountSwitcher() {
    const menu = document.querySelector('ul.dropdown-menu[aria-labelledby="menu_profile"]');
    if (!menu || document.getElementById('nilspe-mode-switcher')) return;
    const panel = document.createElement('li');
    panel.id = 'nilspe-mode-switcher';
    const icon = document.createElement('span');
    icon.className = 'glyphicon glyphicon-cog nilspe-mode-icon';
    icon.setAttribute('aria-hidden', 'true');
    // Keep Bootstrap's dropdown open while operating the native select.
    panel.addEventListener('click', event => event.stopPropagation());
    const label = document.createElement('label');
    label.htmlFor = 'nilspe-mode-select';
    label.textContent = 'Spielmodus: ';
    const select = document.createElement('select');
    select.id = label.htmlFor;
    for (const [value, caption] of Object.entries(MODES)) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = caption;
        select.append(option);
    }
    select.value = mode;
    select.addEventListener('change', () => {
        const next = select.value;
        select.value = mode;
        if (!Object.hasOwn(MODES, next) || next === mode) return;
        if (!window.confirm('Zu „' + MODES[next] + '“ wechseln? Die Spielseite wird einmal neu geladen.')) return;
        try { localStorage.setItem(STORAGE_KEY, next); }
        catch (error) {
            window.alert('Der Spielmodus konnte nicht gespeichert werden. Bitte Browserspeicher zulassen.');
            return;
        }
        select.disabled = true;
        window.location.reload();
    });
    panel.append(icon, label, select);
    const graphics = menu.querySelector('#graphic_packs');
    if (graphics) graphics.after(panel);
    else menu.append(panel);
}

function observeSwitcher() {
    mountSwitcher();
    new MutationObserver(mountSwitcher).observe(document.documentElement, { childList: true, subtree: true });
}

function enableMissionMode() {
    // Keep game-owned nodes: processBuildingWorkerResponse still appends to building_list.
    addStyle(`
        #building_list, #building_list_header_search_mobile, #btn-group-building-select,
        #buildings_outer > :not(#einsatzmodusWindowHeader):not(.big_map_window_head):not(.ui-resizable-handle) {
            display: none !important;
        }
        #einsatzmodusWindowHeader {
            padding:8px 10px; background:#333; color:#fff; text-align:center;
            font:600 12px/1.4 Arial,sans-serif;
        }
        .missionSideBarEntry { content-visibility:auto; contain-intrinsic-size:auto 50px; }
    `);
    const ensureHeader = () => {
        const outer = document.getElementById('buildings_outer');
        if (!outer || outer.querySelector('#einsatzmodusWindowHeader')) return;
        const header = document.createElement('div');
        header.id = 'einsatzmodusWindowHeader';
        header.textContent = 'Einsatzmodus - Gebäudeliste ausgeblendet';
        outer.prepend(header);
    };
    const start = () => {
        ensureHeader();
        let queued = false;
        new MutationObserver(() => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; ensureHeader(); });
        }).observe(document.documentElement, { childList: true, subtree: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
}

function enableBuildMode() {
   'use strict';
   // Im Command-Center-Worker keine LSS-Funktionen verändern.
   if (location.pathname !== '/' || new URLSearchParams(location.search).get('lss_worker') === '1') return;

   const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
   const DEBUG = false;
   const log = (...args) => { if (DEBUG) console.log('[LSS Baumodus]', ...args); };
   const HEADER_ID = 'baumodusWindowHeader';

   // Nur konkret bekannte GET-Endpunkte sperren, keine allgemeinen /missions/*,
   // /map/*, Gebäude- oder Fahrzeug-Endpunkte.
   function isMissionFeed(url, method = 'GET') {
     if (String(method || 'GET').toUpperCase() !== 'GET') return false;
     let parsed;
     try { parsed = new URL(String(url), location.href); } catch { return false; }
     if (parsed.origin !== location.origin) return false;
     const path = parsed.pathname.replace(/\/+$/, '') || '/';
     if (new Set([
       '/map/missions_json', '/mission_markers_own', '/mission_markers_alliance',
       '/mission_markers', '/mission_list', '/mission_lists', '/alliance_missions'
     ]).has(path)) return true;
     return path === '/missions' && parsed.searchParams.has('type');
   }

   function abortError() {
     return new DOMException('Standard-Einsatzabruf im Baumodus blockiert', 'AbortError');
   }

   function blockMissionFetch() {
     const original = page.fetch;
     if (typeof original !== 'function') return;
     page.fetch = function(input, init) {
       const url = typeof input === 'string' || input instanceof URL ? String(input) : input?.url;
       const method = init?.method || input?.method || 'GET';
       if (isMissionFeed(url, method)) {
         log('fetch unterdrückt:', url);
         return Promise.reject(abortError());
       }
       return original.apply(this, arguments);
     };
   }

   function blockMissionXhr() {
     const proto = page.XMLHttpRequest?.prototype;
     if (!proto) return;
     const nativeOpen = proto.open;
     const nativeSend = proto.send;
     proto.open = function(method, url) {
       this.__nilspeBaumodusMissionFeed = isMissionFeed(url, method);
       return nativeOpen.apply(this, arguments);
     };
     proto.send = function() {
       if (this.__nilspeBaumodusMissionFeed) {
         log('XHR unterdrückt');
         this.abort();
         return;
       }
       return nativeSend.apply(this, arguments);
     };
   }

   function fakeMissionWorker() {
     return {
       onmessage: null, onerror: null, onmessageerror: null,
       postMessage() {}, terminate() {}, addEventListener() {},
       removeEventListener() {}, dispatchEvent() { return false; }
     };
   }

   function blockMissionWorker() {
     const NativeWorker = page.Worker;
     if (typeof NativeWorker !== 'function') return;
     function PatchedWorker(url, options) {
       if (/missions_worker|m_workers_util/i.test(String(url || ''))) {
         log('Missions-Worker unterdrückt:', url);
         return fakeMissionWorker();
       }
       return options === undefined ? new NativeWorker(url) : new NativeWorker(url, options);
     }
     PatchedWorker.prototype = NativeWorker.prototype;
     Object.setPrototypeOf(PatchedWorker, NativeWorker);
     page.Worker = PatchedWorker;
   }

   // LSS darf bei fehlendem Worker nicht auf den alten Abruf zurückfallen.
   // Kein permanentes Überschreiben mit Timern: nur früh gesetzte Hooks.
   function blockMissionStart() {
     const noWorker = function() {
       page.missionsWorker = fakeMissionWorker();
       return page.missionsWorker;
     };
     try {
       Object.defineProperty(page, 'startMissionsWorkerIfSupported', {
         configurable: true, enumerable: true,
         get: () => noWorker,
         set: () => {}
       });
     } catch (error) {
       log('Worker-Start-Hook nicht installierbar:', error);
     }
   }

   function installCss() {
     addStyle(`
       #missions-panel, #missions-panel-main, #mission_list,
       #mission_list_alliance, #mission_list_alliance_event,
       #mission_list_sicherheitswache, #mission_list_sicherheitswache_alliance,
       #mission_list_combined, #mission_list_krankentransporte,
       #mission_list_krankentransport, .mission-panel, .mission_side_bar,
       .missionSideBar, .mission-list, .missionMarkerPanel,
       #missions_loading, #alliance_missions_loading,
       #missions_loading_error, #alliance_missions_loading_error,
       div.alert.alert-success[id^="alert_success_"] {
         display:none!important; visibility:hidden!important;
       }
       #missions_outer > :not(#${HEADER_ID}):not(.big_map_window_head):not(.ui-resizable-handle) {
         display:none!important;
       }
       #missions_outer > #${HEADER_ID} {
         display:block!important; visibility:visible!important;
         box-sizing:border-box; width:100%; margin:0; padding:8px 10px;
         background:#333; color:#fff; border:1px solid #555;
         border-radius:3px; text-align:center; font:600 12px/1.4 Arial,sans-serif;
       }
     `);
   }

   const idsToRemove = [
     'missions-panel', 'missions-panel-main', 'mission_list',
     'mission_list_alliance', 'mission_list_alliance_event',
     'mission_list_sicherheitswache', 'mission_list_sicherheitswache_alliance',
     'mission_list_combined', 'mission_list_krankentransporte',
     'mission_list_krankentransport'
   ];
   const selectorsToRemove = [
     '.mission-panel', '.mission_side_bar', '.missionSideBar',
     '.mission-list', '.missionMarkerPanel',
     'div.alert.alert-success[id^="alert_success_"]'
   ];

   function cleanup() {
     document.getElementById('baumodusBanner')?.remove();
     document.getElementById('einsatzmodusBanner')?.remove();
     for (const id of idsToRemove) document.getElementById(id)?.remove();
     for (const selector of selectorsToRemove) {
       document.querySelectorAll(selector).forEach(node => node.remove());
     }
     const outer = document.getElementById('missions_outer');
     if (!outer) return;
     let header = document.getElementById(HEADER_ID);
     if (!header) {
       header = document.createElement('div');
       header.id = HEADER_ID;
       header.textContent = 'Baumodus - Einsatzliste ausgeblendet';
     }
     if (header.parentElement !== outer) {
       const title = Array.from(outer.children).find(node => node.matches('.big_map_window_head'));
       if (title) title.after(header);
       else outer.prepend(header);
     }
   }

   function observeUi() {
     let queued = false;
     const schedule = () => {
       if (queued) return;
       queued = true;
       requestAnimationFrame(() => { queued = false; cleanup(); });
     };
     const start = () => {
       cleanup();
       new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
     };
     if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
     else start();
   }

   installCss();
   blockMissionFetch();
   blockMissionXhr();
   blockMissionWorker();
   blockMissionStart();
   observeUi();
   log('v1.3.0 aktiv');
 }

function enableBuildingFix() {
    'use strict';

    const marker = '__nilspeBuildingWorkerFixV1';
    if (window[marker] || typeof window.Worker !== 'function') return;
    const NativeWorker = window.Worker;
    const prefix = '[LSS Gebäudeliste-Fix]';

    // Runs inside a dedicated classic worker, not in the page or other workers.
    function bootstrap(originalURL) {
        const nativeImport = self.importScripts.bind(self);
        const nativeFetch = self.fetch.bind(self);
        const nativePost = self.postMessage.bind(self);

        function installTransferFix() {
            const originalSend = self.prepareResponseAndSend;
            if (typeof originalSend !== 'function' || originalSend.__nilspeFixed) return;
            function send(response) {
                if (response?.type === 'buildings' &&
                    response.buildingHTMLElements instanceof Map) {
                    // Structured cloning preserves both building Maps. JSON does not.
                    nativePost(response);
                    return;
                }
                return originalSend.apply(this, arguments);
            }
            send.__nilspeFixed = true;
            self.prepareResponseAndSend = send;
        }

        // Blob workers have no HTTP base URL. Preserve the original worker's
        // resolution for fetches and imports, including imports made onmessage.
        self.fetch = function (input, options) {
            const resolved = typeof input === 'string' || input instanceof URL
                ? new URL(input, originalURL).href : input;
            return nativeFetch(resolved, options);
        };
        self.importScripts = function (...urls) {
            nativeImport(...urls.map(url => new URL(url, originalURL).href));
            installTransferFix();
        };
        self.importScripts(originalURL);
    }

    window.Worker = new Proxy(NativeWorker, {
        construct(target, args, newTarget) {
            let url;
            try {
                url = new URL(args[0], document.baseURI);
            } catch {
                return Reflect.construct(target, args, newTarget);
            }
            if (url.origin !== location.origin ||
                !/^\/assets\/workers\/buildings_worker(?:-[a-f0-9]+)?\.js$/.test(url.pathname) ||
                (args[1]?.type && args[1].type !== 'classic')) {
                return Reflect.construct(target, args, newTarget);
            }

            const source = `(${bootstrap.toString()})(${JSON.stringify(url.href)});`;
            const blobURL = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
            let worker;
            try {
                worker = Reflect.construct(target, [blobURL, ...args.slice(1)], newTarget);
            } catch (error) {
                URL.revokeObjectURL(blobURL);
                console.warn(prefix, 'Worker-Wrapper nicht verfügbar; verwende Original.', error);
                return Reflect.construct(target, args, newTarget);
            }
            let released = false;
            const release = () => {
                if (released) return;
                released = true;
                URL.revokeObjectURL(blobURL);
            };
            const terminate = worker.terminate;
            worker.terminate = function (...params) {
                release();
                return terminate.apply(this, params);
            };
            worker.addEventListener('message', event => {
                release();
                if (event.data?.type === 'buildings') {
                    console.info(prefix, `${event.data.buildings?.length ?? '?'} Gebäude übertragen; Maps erhalten:`,
                        event.data.buildingHTMLElements instanceof Map);
                }
            }, { once: true });
            worker.addEventListener('error', event => {
                release();
                console.warn(prefix, 'Gebäude-Worker fehlgeschlagen:', event.message);
            }, { once: true });
            return worker;
        }
    });
    window[marker] = true;
    console.info(prefix, 'Aktiv – Gebäude-Worker werden mit verlustfreier Map-Übertragung gestartet.');
}
// Install hooks synchronously before the game starts its workers.
if (mode !== 'off') enableBuildingFix();
if (mode === 'build' || mode === 'both') enableBuildMode();
if (mode === 'missions' || mode === 'both') enableMissionMode();
addStyle(`
    #nilspe-mode-switcher {
        display:flex; align-items:center; gap:8px; padding:3px 15px;
        color:inherit; font:400 14px/20px "Helvetica Neue",Helvetica,Arial,sans-serif; white-space:nowrap;
    }
    #nilspe-mode-switcher label { display:inline; margin:0; color:inherit; font:inherit; }
    #nilspe-mode-switcher .nilspe-mode-icon {
        display:inline-block; flex:0 0 24px; width:24px; height:24px;
        top:0; font-size:20px; line-height:24px; text-align:center;
    }
    #nilspe-mode-select { background:#fff; color:#222; padding:3px; max-width:170px; font:inherit; }
`);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observeSwitcher, { once:true });
else observeSwitcher();
})();

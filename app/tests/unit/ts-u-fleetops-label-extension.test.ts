import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../../../ops/fleetbase/extensions/nutrezee-labels-engine/', import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), 'utf8');

const packageJson = JSON.parse(read('package.json')) as {
  name: string;
  version: string;
  keywords: string[];
  license: string;
};
const extensionJson = JSON.parse(read('extension.json')) as {
  version: string;
};
const extension = read('addon/extension.js');
const component = read('addon/components/order-label.js');
const template = read('addon/components/order-label.hbs');
const batchComponent = read('addon/components/batch-labels.js');
const batchTemplate = read('addon/components/batch-labels.hbs');
const normalize = read('addon/utils/normalize-label.js');
const styles = read('addon/styles/addon.css');
const routes = read('addon/routes.js');
const readme = read('README.md');
const adminGateway = readFileSync(new URL('../../../docker/nginx.admin.conf', import.meta.url), 'utf8');

describe('TS-U A28/A43/A44/A45 Fleet-Ops extension boundary', () => {
  it('is a separately identifiable supported Fleetbase Ember extension', () => {
    expect(packageJson.name).toBe('@nutrezee/fleetops-labels-engine');
    expect(packageJson.version).toBe('0.3.35');
    expect(extensionJson.version).toBe(packageJson.version);
    expect(packageJson.keywords).toContain('fleetbase-extension');
    expect(packageJson.keywords).toContain('ember-engine');
    expect(packageJson.license).toBe('AGPL-3.0-or-later');
  });

  it('brands the existing Fleet-Ops shell from extension-owned assets only', () => {
    expect(extension).toContain("const BRAND_THEME_VERSION = 'a45.1'");
    expect(extension).toContain("document.documentElement.dataset.nutrezeeBrand = 'official'");
    expect(extension).toContain("body.classList.add('nutrezee-brand-theme')");
    expect(extension).toContain("if (document.title !== 'Nutreeze | Fleet-Ops')");
    expect(extension).toContain("document.title = 'Nutreeze | Fleet-Ops'");
    expect(extension).toContain("'DOMContentLoaded'");
    expect(extension).toContain('/engines-dist/@nutrezee/fleetops-labels-engine/assets/engine.css');
    expect(extension).toContain("brandLink.setAttribute('aria-label', 'Nutreeze')");
    expect(extension).toContain("favicon.dataset.nutrezeeFavicon = 'official'");
    expect(extension).toContain('installBrandTheme();');
    expect(styles).toContain('body.nutrezee-brand-theme');
    expect(styles).toContain('--nz-brand: #956132');
    expect(styles).toContain('.next-view-header .navbar-logo::before');
    expect(styles).toContain('.next-sidebar-navigator-item.is-active');
    expect(styles).toContain('.next-table-wrapper tbody tr:hover td');
    expect(styles).toContain('@media (max-width: 760px)');
    expect(styles).toContain('.next-sidebar-footer .fleetbase-attribution-notice');
    expect(styles).not.toMatch(/fleetbase-attribution-notice[^{}]*\{[^}]*display:\s*none/);
    expect(readme).toMatch(/Fleetbase application\s+and vendor source remain unchanged/);
  });

  it('keeps the approved warm light presentation on the real Fleetbase DOM', () => {
    expect(extension).not.toContain("body.classList.remove('dark-theme')");
    expect(extension).not.toContain('approvedLightThemeObserver');
    expect(extension).not.toContain('installApprovedLightThemeGuard');
    expect(extension).not.toContain("body.dataset.theme = 'light'");
    expect(styles).not.toContain('--nz-bg: #120f0d');
    expect(styles).toContain('.next-table-wrapper tbody td {');
    expect(styles).toMatch(/next-table-wrapper tbody td \{[\s\S]*?background: var\(--nz-surface\) !important/);
    expect(styles).toContain('body.nutrezee-brand-theme .btn-magic');
    expect(styles).toMatch(/\.btn-magic \{[\s\S]*?background: var\(--nz-surface-raised\) !important/);
    expect(styles).toContain('[data-test-driver-identity-compact] .min-w-0.truncate');
    expect(styles).toContain('[data-test-resource-identity-meta-badge]');
    expect(styles).toContain('input.fleetbase-checkbox:checked');
    expect(styles).toContain('.available-status-badge .status-badge-inner-wrap');
    expect(styles).toContain('[role="tooltip"].ember-attacher');
    expect(styles).toContain('.floating-pagination .pagination-showing');
    expect(styles).not.toMatch(/\.dark-theme \.nz-label-state--/);
    expect(readme).toContain('0.7.48-a45.1');
  });

  it('does not retrigger its document observer by rewriting the title', () => {
    expect(extension).toMatch(
      /const observer = new MutationObserver\(\(\) => \{\s*if \(applyAccessibleBrandIdentity\(\)\) \{\s*observer\.disconnect\(\);\s*\}\s*\}\);/,
    );
  });

  it('registers individual and batch operations inside supported Fleet-Ops registries only', () => {
    expect(extension).toContain("universe.getService('menu')");
    expect(extension).toContain("'fleet-ops:component:order:details'");
    expect(extension).toContain("title: 'Nutrezee Label'");
    expect(extension).toContain("slug: 'nutrezee-label'");
    expect(extension).toContain("route: 'operations.orders.index.details.virtual'");
    expect(extension).toContain("'@nutrezee/fleetops-labels-engine'");
    expect(extension).toContain("'order-label'");
    expect(extension).toContain("'engine:fleet-ops'");
    expect(extension).toContain("title: 'Nutrezee Batch Labels'");
    expect(extension).toContain("slug: 'nutrezee-batch-labels'");
    expect(extension).toContain("section: 'management'");
    expect(extension).toContain("permission: 'fleet-ops list order'");
    expect(extension).toContain("'batch-labels'");
    // A72 — order status by customer phone: one read-only page in the same Resources registry.
    expect(extension).toContain("slug: 'nutrezee-order-status'");
    expect(extension).toContain("'order-status'");
    expect(read('addon/components/order-status.js')).toContain('/nz/fleet-ops/order-status?');
    expect(read('addon/components/order-status.js')).not.toMatch(/method:\s*'(POST|PUT|PATCH|DELETE)'/);
    expect(read('addon/components/order-status.hbs')).toContain('data-test-nutrezee-order-status');
    expect(read('addon/components/order-status.hbs')).not.toContain('<select');
    // A77 — move an area between drivers: one page, edits need the order-update permission.
    expect(extension).toContain("slug: 'nutrezee-move-area'");
    expect(extension).toContain("permission: 'fleet-ops update order'");
    expect(read('addon/components/move-area.js')).toContain('/nz/fleet-ops/area-moves');
    expect(read('addon/components/move-area.js')).not.toMatch(/^import [^;]*from\s+['"]\.{1,2}\//m);
    expect(read('addon/components/move-area.hbs')).toContain('data-test-nutrezee-move-area');
    expect(read('addon/components/move-area.hbs')).not.toContain('<select');
    // A97 — kitchen stickers: one page, edits need the order-update permission.
    expect(extension).toContain("slug: 'nutrezee-kitchen-stickers'");
    expect(read('addon/components/kitchen-stickers.js')).toContain('/nz/fleet-ops/kitchen-stickers');
    expect(read('addon/components/kitchen-stickers.hbs')).toContain('data-test-nutrezee-kitchen-stickers');
    expect(read('addon/components/kitchen-stickers.hbs')).not.toContain('<select');
    expect(routes).toContain('buildRoutes(function () {})');
    expect(extension).not.toContain('registerHeaderMenuItem');
    expect(extension).not.toContain('registerAdminMenuPanel');
  });

  it('A74: serves the hard-coded CARTO map tiles from OpenStreetMap and nothing else', () => {
    // A74.2: extension.js is copied alone into the Console app, so it may import packages only. A relative
    // import here stopped the whole Console at "Starting up…" (a74.1, rolled back within two minutes).
    expect(extension).not.toMatch(/^import [^;]*from\s+['"]\.{1,2}\//m);
    const source = /\/\/ <map-tiles>[^\n]*\n([\s\S]*?)\/\/ <\/map-tiles>/.exec(extension)?.[1] ?? '';
    expect(source).toContain('function rewriteTileUrl');
    const { rewriteTileUrl, installMapTileSource } = new Function(
      `${source}\nreturn { rewriteTileUrl, installMapTileSource };`,
    )() as {
      rewriteTileUrl: (url: unknown) => unknown;
      installMapTileSource: (prototype: object) => boolean;
    };
    expect(rewriteTileUrl('https://a.basemaps.cartocdn.com/light_all/12/2594/1721.png'))
      .toBe('https://tile.openstreetmap.org/12/2594/1721.png');
    expect(rewriteTileUrl('https://c.basemaps.cartocdn.com/dark_all/7/81/53@2x.png'))
      .toBe('https://tile.openstreetmap.org/7/81/53.png');
    expect(rewriteTileUrl('https://basemaps.cartocdn.com/rastertiles/voyager/3/4/2.png?x=1'))
      .toBe('https://tile.openstreetmap.org/3/4/2.png');
    for (const other of [
      'https://ops.nutreeze.com/assets/logo.png',
      'https://evil.example/a.basemaps.cartocdn.com/light_all/1/1/1.png',
      'https://a.basemaps.cartocdn.com.evil.example/light_all/1/1/1.png',
      'https://a.basemaps.cartocdn.com/light_all/1/1/1.jpg',
      'data:image/png;base64,AAAA',
    ]) expect(rewriteTileUrl(other)).toBe(other);
    expect(rewriteTileUrl(undefined)).toBeUndefined();

    let stored = '';
    const prototype = {};
    Object.defineProperty(prototype, 'src', { configurable: true, enumerable: true, get: () => stored, set: (v: string) => { stored = v; } });
    expect(installMapTileSource(prototype)).toBe(true);
    expect(installMapTileSource(prototype)).toBe(false); // installed once
    const image = Object.create(prototype) as { src: string };
    image.src = 'https://b.basemaps.cartocdn.com/light_all/10/5/6.png';
    expect(image.src).toBe('https://tile.openstreetmap.org/10/5/6.png');
    image.src = '/local.png';
    expect(image.src).toBe('/local.png');

    expect(extension).toContain('installMapTileSource();');
    expect(styles).toContain('.leaflet-attribution-flag { display: none !important; }');
  });

  it('documents both Fleetbase enablement layers and cache invalidation', () => {
    expect(readme).toContain('fleetbase.config.json');
    expect(readme).toContain('EXTENSIONS: "@nutrezee/fleetops-labels-engine"');
    expect(readme).toContain('/extensions.json');
    expect(readme).toContain('Cache-Control: no-cache, no-store, must-revalidate');
    expect(readme).toContain('0.7.48-a28.1');
    expect(readme).toContain('vendor.js');
    expect(readme).toContain('?v=a28.2');
    expect(readme).toContain('rotate Fleetbase');
    expect(readme).toContain('clearing one browser');
  });

  it('reuses the current Fleetbase bearer token and contains no second login', () => {
    expect(component).toContain('this.session?.data?.authenticated?.token');
    expect(component).toContain('Authorization: `Bearer ${token}`');
    expect(component).not.toContain('/auth/login');
    expect(component).not.toMatch(/\bpassword\b/i);
    expect(template).not.toMatch(/sign[\s-]?in/i);
  });

  it('resolves and records prints through the same-origin Nutrezee gateway', () => {
    expect(component).toContain("this.request('/nz/fleet-ops/labels/render'");
    expect(component).toContain('/nz/fleet-ops/labels/${encoded}/print-history');
    expect(component).toContain('/nz/fleet-ops/labels/${encoded}/printed');
    expect(component).toContain("kind: this.isReprint ? 'reprint' : 'print'");
    // A48: reprints are unlimited; no client-side reason gate, reason is optional.
    expect(component).not.toContain('A reprint reason is required.');
    expect(component).toContain('reason: this.isReprint && reason ? reason : undefined');
    expect(batchComponent).not.toContain('A reprint reason is required.');
    // Printing clones the sheet out of Fleetbase's transformed panel (A48.2) and the band values stay LTR.
    expect(component).toContain("printDetached('.nz-label-panel .nz-legacy-label', 'nutrezee-label-print-mode')");
    expect(batchComponent).toContain("printDetached('.nz-batch-panel .nz-batch-labels', 'nutrezee-batch-print-mode')");
    expect(component).not.toContain("document.body.classList.add('nutrezee-label-print-mode')");
    expect(styles).toContain('.nz-print-root');
    expect(styles).toMatch(/body\.nutrezee-label-print-mode > :not\(\.nz-print-root\)/);
    expect(styles).toMatch(/\.nz-driver-band strong \{[^}]*unicode-bidi: isolate/);
    // WP-OPS-07: Partner freshness is a pure same-origin read shown in both panels.
    expect(component).toContain('/nz/fleet-ops/labels/freshness');
    expect(batchComponent).toContain('/nz/fleet-ops/labels/freshness?delivery_date=');
    expect(template).toContain('data-test-partner-freshness');
    expect(batchTemplate).toContain('data-test-partner-freshness');
    expect(adminGateway).toMatch(/\|fleet-ops\)\(\/\|\$\)/);
  });

  it('supports one current-day batch by driver or area without false print recording', () => {
    expect(batchComponent).toContain('this.request(`/nz/fleet-ops/labels/batch/options${query}`)');
    expect(batchComponent).toContain("this.request('/nz/fleet-ops/labels/batch/preview'");
    expect(batchComponent).toContain("this.request('/nz/fleet-ops/labels/batch/printed'");
    expect(batchComponent).toContain("filter_type: this.isOrderFilter ? 'area' : this.filterType");
    expect(batchComponent).toContain("selection_ids: this.selectionIds");
    expect(batchComponent).not.toContain("document.body.classList.add('nutrezee-batch-print-mode')");
    expect(batchComponent).toContain('this.awaitingConfirmation = true');
    expect(batchComponent.indexOf('window.print()')).toBeLessThan(
      batchComponent.indexOf("this.request('/nz/fleet-ops/labels/batch/printed'"),
    );
    expect(batchComponent).toContain('Driver / السائق');
    expect(batchComponent).toContain('Area / المنطقة');
    expect(batchTemplate).toContain('nz-filter__dropdown');
    expect(batchComponent).toContain('All ${orders.length} orders / كل الطلبات');
    expect(batchTemplate).toContain('Nothing is recorded until you confirm');
    expect(batchTemplate).toContain('Cancel — do not record');
    expect(batchTemplate).toContain('A partial driver or area batch will not be printed');
    expect(styles).toContain('body.nutrezee-batch-print-mode .nz-batch-label');
    expect(styles).toContain('page-break-after: always');
    expect(styles).toContain('width: 100mm !important');
    expect(styles).toContain('height: 70mm !important');
    // A52: sticker stock is 150 x 100 mm; the 100 x 70 design is printed at a uniform zoom of 1.4286.
    expect(styles).toContain('size: 150mm 100mm');
    expect(styles).toMatch(/\.nz-print-root \.nz-legacy-label \{[^}]*zoom: 1\.4286/);
    expect(styles).toMatch(/\.nz-batch-label \{[^}]*zoom: 1\.4286/);
    expect(styles).not.toContain('size: 100mm 70mm');
    expect(batchTemplate).toContain('One 150 × 100 mm sticker per printed page');
  });

  it('A54: prints a chosen delivery day per driver and shows every label as a view', () => {
    // The operator picks the day (today by default, tomorrow for the night run) — the server window rules.
    expect(batchTemplate).toContain('data-test-batch-date');
    expect(batchTemplate).toContain('type="date"');
    expect(batchTemplate).toContain('min={{this.dateWindow.from}}');
    expect(batchTemplate).toContain('max={{this.dateWindow.to}}');
    expect(batchTemplate).toContain('Tomorrow / غدًا');
    expect(batchComponent).toContain('delivery_date: this.selectedDate');
    expect(batchComponent).toContain('?delivery_date=${encodeURIComponent(this.deliveryDate)}');
    // Drivers come first and are the default grouping; the labels load as soon as a driver is chosen.
    expect(batchComponent).toContain("@tracked filterType = 'driver';");
    expect(batchComponent).toContain('async showSelection()');
    expect(batchComponent).toContain('void this.showSelection();');
    // Still nothing is recorded by viewing: the print confirmation flow is untouched.
    expect(batchComponent).toContain('this.awaitingConfirmation = true');
    expect(batchTemplate).not.toContain('Reload today');
    // A55: searchable disclosure selectors replace the expanded cards and checkboxes.
    expect(batchTemplate).not.toContain('<select');
    expect(batchTemplate).not.toContain('nz-batch-choices');
    expect(batchTemplate).not.toContain('type="checkbox"');
    expect(batchComponent).toContain("name: 'group'");
    expect(batchComponent).toContain("name: 'scope'");
    expect(batchComponent).toContain("name: 'order'");
    expect(batchTemplate).not.toMatch(/<[A-Z]/);
    expect(batchTemplate).toContain('this.dropdowns');
    expect(batchComponent).toContain('chooseFilterValue(filterValue)');

  });

  it('A56: shows the current name as plain label data with an explicit missing-name state', () => {
    const source = normalize.replace(/^import .*;\n/gm, '')
      .replace('export default function', 'function').replace(/export function/g, 'function');
    const render = new Function('htmlSafe', `${source}; return normalizeLabel;`)((value: string) => value);
    expect(render({ driver_name: '  Current Driver  ', driver_phone: '+96550000001' }))
      .toMatchObject({ driverName: 'Current Driver', driverPhone: '+96550000001' });
    expect(render({ driver_name: ' ' }).driverName).toBe('Name unavailable / الاسم غير متوفر');
    expect(render({}).driverName).toBe('Name unavailable / الاسم غير متوفر');
  });

  it('preserves the legacy structure and adds one Code 128 footer', () => {
    expect(template.match(/<polygon/g)).toHaveLength(2);
    expect(template).toContain('Full Name :');
    expect(template).toContain('Subscription :');
    expect(template).toContain('Delivery Time :');
    expect(template).toContain('Days Remaining :');
    expect(template).toContain('Delivery Method :');
    expect(template).toContain('Dish Name');
    expect(template).toContain('Total Nutrition');
    expect(template).toContain('this.label.barcodeSvg');
    expect(template).toContain('this.label.barcodeValue');
    expect(styles).toContain('width: 100mm');
    expect(styles).toContain('height: 70mm');
    expect(styles).toContain('grid-template-columns: minmax(0, 51%) minmax(0, 49%)');
    expect(styles).toContain('border-bottom: 0.18mm dashed');
    expect(styles).toMatch(/\.nz-legacy-label__barcode\s*\{/);
  });

  it('A78: a written note prints in its own box beside the barcode, never over it', () => {
    const source = normalize.replace(/^import .*;\n/gm, '')
      .replace('export default function', 'function').replace(/export function/g, 'function');
    const render = new Function('htmlSafe', `${source}; return normalizeLabel;`)((value: string) => value);
    expect(render({ notes: 'Thursday Double Box' })).toMatchObject({ hasNotes: true, notesLong: false });
    expect(render({ notes: 'x'.repeat(150) }).notesLong).toBe(true);
    expect(render({}).hasNotes).toBe(false);
    expect(template).toContain("{{#unless this.label.hasNotes}}<div><strong>Notes:</strong> -</div>{{/unless}}");
    // A89: the note sits under the dishes and owns the column down to the bottom edge; the barcode
    // stays under the customer column.
    expect(template).toMatch(/nz-legacy-label--notes[\s\S]*nz-legacy-label__meals[\s\S]*nz-label-notes[\s\S]*this\.label\.notes[\s\S]*<\/section>[\s\S]*nz-legacy-label__barcode/);
    expect(styles).toMatch(/\.nz-legacy-label--notes \.nz-legacy-label__barcode \{[^}]*width: 51%;/);
    expect(styles).toMatch(/\.nz-label-notes \{[^}]*flex: 1 1 0;[^}]*overflow: hidden;[^}]*font-size: 3mm;/);
  });

  it('A88: a tall customer column is tightened until it fits above the barcode, never printed over it', () => {
    const source = readFileSync(new URL('../../../ops/fleetbase/extensions/nutrezee-labels-engine/addon/components/order-label.js', import.meta.url), 'utf8');
    const body = source.slice(source.indexOf('export function fitLabels'), source.indexOf('export function printDetached'))
      .replace('export function', 'function');
    const fitLabels = new Function(`${body}; return fitLabels;`)() as (root: unknown) => void;
    // a fake label whose column needs `needs` levels before it fits
    const label = (needs: number) => {
      const classes = new Set<string>(['nz-legacy-label']);
      const level = () => ['nz-fit-1', 'nz-fit-2', 'nz-fit-3'].findIndex((name) => classes.has(name)) + 1;
      const info = { clientHeight: 100, get scrollHeight() { return level() >= needs ? 100 : 130; } };
      return {
        classes,
        classList: { add: (...n: string[]) => n.forEach((x) => classes.add(x)), remove: (...n: string[]) => n.forEach((x) => classes.delete(x)) },
        querySelector: () => info,
      };
    };
    const labels = [label(0), label(1), label(3), label(9)];
    fitLabels({ querySelectorAll: () => labels });
    expect(labels.map((l) => [...l.classes].filter((c) => c.startsWith('nz-fit')))).toEqual([[], ['nz-fit-1'], ['nz-fit-3'], ['nz-fit-3']]);
    // running it again (reload, reprint) gives the same result
    fitLabels({ querySelectorAll: () => labels });
    expect([...labels[1]!.classes]).toEqual(['nz-legacy-label', 'nz-fit-1']);
    // A89: the note gets the largest type that fits its own box
    const noted = (needs: number) => {
      const classes = new Set<string>(['nz-legacy-label']);
      const level = () => Number([...classes].find((c) => c.startsWith('nz-notes-fit-'))?.slice(-1) ?? 0);
      const fits = { clientHeight: 100, scrollHeight: 100 };
      const notes = { clientHeight: 50, get scrollHeight() { return level() >= needs ? 50 : 70; } };
      return {
        classes,
        classList: { add: (...n: string[]) => n.forEach((x) => classes.add(x)), remove: (...n: string[]) => n.forEach((x) => classes.delete(x)) },
        querySelector: (selector: string) => (selector.includes('notes') ? notes : fits),
      };
    };
    const withNotes = [noted(0), noted(3), noted(9)];
    fitLabels({ querySelectorAll: () => withNotes });
    expect(withNotes.map((l) => [...l.classes].filter((c) => c.includes('notes')))).toEqual([[], ['nz-notes-fit-3'], ['nz-notes-fit-6']]);
    expect(styles).toMatch(/\.nz-legacy-label__info \{[^}]*overflow: hidden;/);
    expect(styles).toMatch(/\.nz-info-row em \{[^}]*white-space: nowrap;/);
    expect(source).toMatch(/export function printDetached[\s\S]*?fitLabels\(/);
  });

  it('A100: neither column can reach the barcode — the dishes table is tightened until it fits, and a note never stretches the customer column', () => {
    const source = readFileSync(new URL('../../../ops/fleetbase/extensions/nutrezee-labels-engine/addon/components/order-label.js', import.meta.url), 'utf8');
    const body = source.slice(source.indexOf('export function fitLabels'), source.indexOf('export function printDetached'))
      .replace('export function', 'function');
    const fitLabels = new Function(`${body}; return fitLabels;`)() as (root: unknown) => void;
    // a fake label whose dishes column needs `needs` meal levels before it fits; the customer column already fits
    const label = (needs: number) => {
      const classes = new Set<string>(['nz-legacy-label']);
      const level = () => ['nz-meals-fit-1', 'nz-meals-fit-2', 'nz-meals-fit-3'].findIndex((name) => classes.has(name)) + 1;
      const fits = { clientHeight: 100, scrollHeight: 100 };
      const meals = { clientHeight: 100, get scrollHeight() { return level() >= needs ? 100 : 140; } };
      return {
        classes,
        classList: { add: (...n: string[]) => n.forEach((x) => classes.add(x)), remove: (...n: string[]) => n.forEach((x) => classes.delete(x)) },
        querySelector: (selector: string) => (selector.includes('__meals') ? meals : selector.includes('notes') ? null : fits),
      };
    };
    const labels = [label(0), label(1), label(2), label(9)];
    fitLabels({ querySelectorAll: () => labels });
    expect(labels.map((l) => [...l.classes].filter((c) => c.startsWith('nz-meals-fit')))).toEqual([[], ['nz-meals-fit-1'], ['nz-meals-fit-2'], ['nz-meals-fit-3']]);
    expect([...labels[0]!.classes]).toEqual(['nz-legacy-label']);
    // the dishes column is clipped at its own area, and both columns keep 45.2 mm even when the note column is 55.8 mm
    expect(styles).toMatch(/\.nz-legacy-label__meals \{[^}]*height: 45\.2mm;[^}]*align-self: start;[^}]*overflow: hidden;/);
    expect(styles).toMatch(/\.nz-legacy-label__info \{[^}]*height: 45\.2mm;[^}]*align-self: start;[^}]*overflow: hidden;/);
    expect(styles).toMatch(/\.nz-legacy-label--notes \.nz-legacy-label__meals \{[^}]*height: 55\.8mm;/);
    for (const level of [1, 2, 3]) expect(styles).toMatch(new RegExp(`\\.nz-meals-fit-${level} \\.nz-meals-table \\{ font-size: 1\\.[0-9]+mm;`));
  });

  it('prints the driver box black-on-white with car number, name and phone only (A58)', () => {
    expect(template).toContain('CAR / سيارة');
    expect(template).toContain('this.label.driverName');
    expect(batchTemplate).toContain('item.label.driverName');
    expect(template).toContain('this.label.vehicleNumber');
    expect(template).toContain('this.label.driverPhone');
    expect(template).not.toContain('Driver ID');
    expect(template).not.toContain('driverColorClass');
    expect(batchTemplate).not.toContain('driverColorClass');
    expect(batchTemplate).toContain('item.label.vehicleNumber');
    expect(batchTemplate).toContain('item.label.driverPhone');
    expect(batchTemplate).not.toContain('order.driver_name');
    expect(normalize).not.toContain('DRIVER_COLORS');
    expect(normalize).not.toContain('driverColorClass');
    expect(styles).not.toContain('.nz-driver-color--');
    expect(styles).toMatch(/\.nz-driver-band\s*\{[^}]*background: #fff;[^}]*color: #000;/);
    expect(styles).toMatch(/\.nz-legacy-label\s*\{[^}]*--nz-label-fg: #000;[^}]*--nz-label-rule: #000;/);
    expect(styles).toContain('-webkit-print-color-adjust: exact');
    expect(styles).toMatch(/\.nz-barcode-svg svg[\s\S]*fill: #000/);
  });

  it('renders an explicit empty meal state instead of fabricated nutrition', () => {
    expect(template).toContain('No dish detail recorded for this date');
    expect(template).toContain('No authoritative dish detail is recorded');
    expect(normalize).toContain("nutritionMissing: document?.meal_source === 'no_dish_source'");
  });
});

describe('TS-U A108 data status line wording', () => {
  const start = normalize.indexOf('const FRESHNESS_STALE_MS');
  const end = normalize.indexOf('export default function normalizeLabel');
  const describeFreshness = new Function(
    `${normalize.slice(start, end).replace('export function', 'function')}; return describeFreshness;`,
  )() as (freshness: unknown, now?: number) => string;
  const now = Date.parse('2026-11-30T04:55:00Z');

  it('says the data is up to date and that an old app edit time is not a delay', () => {
    const line = describeFreshness(
      { last_checked_at: '2026-11-30T04:50:00Z', last_change_at: '2026-11-29T14:46:00Z' },
      now,
    );
    expect(line).toContain('✔ Orders data is up to date — checked 30 Nov, 07:50 (Kuwait)');
    expect(line).toContain('no changes in the app since 29 Nov, 17:46');
    expect(line).toContain('البيانات محدَّثة');
    expect(line).not.toContain('last change');
  });

  it('prints Kuwait time without Intl, which the Console polyfill forces to UTC', () => {
    expect(normalize.slice(start, end)).not.toContain('new Intl.');
    const realIntl = globalThis.Intl;
    // The Console's polyfill ignores timeZone and locale; the line must not depend on it at all.
    (globalThis as { Intl: unknown }).Intl = { DateTimeFormat: () => ({ format: () => 'Nov 30, 04:50 AM' }) };
    try {
      const line = describeFreshness(
        { last_checked_at: '2026-11-30T21:50:00Z', last_change_at: '2026-11-30T20:59:00Z' },
        Date.parse('2026-11-30T21:55:00Z'),
      );
      expect(line).toContain('checked 01 Dec, 00:50 (Kuwait)');
      expect(line).toContain('since 30 Nov, 23:59');
    } finally {
      (globalThis as { Intl: unknown }).Intl = realIntl;
    }
  });

  it('warns only when the last check itself is old', () => {
    const line = describeFreshness(
      { last_checked_at: '2026-11-30T01:00:00Z', last_change_at: '2026-11-29T14:46:00Z' },
      now,
    );
    expect(line).toContain('⚠ Orders data was last checked 30 Nov, 04:00 (Kuwait) — it may be old');
    expect(line).not.toContain('up to date');
  });

  it('keeps the not-synced and no-change-time cases readable', () => {
    expect(describeFreshness(null, now)).toContain('not synced yet for this date');
    const line = describeFreshness({ last_checked_at: '2026-11-30T04:50:00Z', last_change_at: null }, now);
    expect(line).toContain('up to date — checked 30 Nov, 07:50 (Kuwait)');
    expect(line).not.toContain('since');
  });
});

describe('TS-U A108 admin proxy reaches only the Nutrezee API', () => {
  it('targets the API by its own alias, never the shared name "api"', () => {
    const compose = readFileSync(new URL('../../../docker/compose.yml', import.meta.url), 'utf8');
    expect(adminGateway).not.toContain('proxy_pass http://api:3000');
    expect(adminGateway.match(/proxy_pass http:\/\/nutrezee-api:3000;/g)).toHaveLength(2);
    expect(compose).toMatch(/aliases:\n\s+- nutrezee-api\n/);
  });
});

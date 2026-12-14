const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'code.gs'), 'utf8');
const setup = fs.readFileSync(path.join(root, 'setup.gs'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function appsScript() {
  const state = { shares: 0, trash: 0, uploads: 0, settings: {}, flush: () => {} };
  const file = {
    setSharing() { state.shares++; if (state.failSharing) throw new Error('Sharing denied'); },
    getId: () => 'local-test-file',
    getUrl: () => 'https://drive.google.com/file/d/local-test-file/view',
    setTrashed() { state.trash++; }
  };
  const context = vm.createContext({
    console: { error() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {}, hasLock: () => true }) },
    SpreadsheetApp: { flush: () => state.flush() },
    DriveApp: { Access: { ANYONE_WITH_LINK: 1 }, Permission: { VIEW: 1 } },
    Utilities: {
      base64Decode: encoded => Array.from(Buffer.from(encoded, 'base64')),
      newBlob: (bytes, mime, name) => ({ bytes, mime, name }),
      getUuid: () => 'test-id-1234',
      formatDate: () => '202612'
    }
  });
  vm.runInContext(server, context);
  context.loadSettingsDictionary_ = () => state.settings;
  context.logAudit_ = () => {};
  context.verifyRoleAuthorization_ = (role, roles, token) => token === 'session' && roles.includes(role);
  context.getOrCreateStoreDriveFolder_ = () => ({ createFile(blob) { state.uploads++; state.blob = blob; return file; } });
  return { context, state };
}

const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP30AAAAASUVORK5CYII=';

test('Pages and Apps Script have identical templates and valid inline scripts', () => {
  assert.deepEqual(fs.readFileSync(path.join(root, 'index.html')), fs.readFileSync(path.join(root, 'storefront.html')));
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\b(?:src|type)=/.test(attributes)) assert.doesNotThrow(() => new vm.Script(code));
  }
  assert.doesNotThrow(() => new vm.Script(setup));
  const methods = server.slice(server.indexOf('function storefrontRpc('));
  const called = [...new Set([...html.matchAll(/\bcallApi\(['"](\w+)['"]/g)].map(match => match[1]))];
  for (const name of called) assert.match(methods, new RegExp('\\b' + name + ':\\s*' + name + '\\b'), name);
});

test('feature pauses protect direct Apps Script calls and bridge calls', () => {
  const { context, state } = appsScript();
  state.settings.DISABLED_STORE_FEATURES_JSON = JSON.stringify(['coupons', 'productDelete', 'bulkHangtags']);
  assert.equal(context.getPublicCoupons().coupons.length, 0);
  assert.equal(context.validateCoupon('TEST', 1000, {}).valid, false);
  assert.match(context.deleteProduct('PRD-001', 'Super Admin', 'session').message, /dijeda/);
  assert.match(context.storefrontRpc('deleteProduct', ['PRD-001', 'Super Admin', 'session']).message, /dijeda/);
  assert.deepEqual(Array.from(context.publicDisabledStoreFeatures_(state.settings)), ['coupons']);
});

test('only Super Admin can save controls and a stale snapshot cannot overwrite newer settings', () => {
  const { context, state } = appsScript();
  state.settings.DISABLED_STORE_FEATURES_JSON = '["tracking"]';
  let writes = 0;
  const sheet = {
    getDataRange: () => ({ getDisplayValues: () => [['key', 'value'], ['DISABLED_STORE_FEATURES_JSON', state.settings.DISABLED_STORE_FEATURES_JSON]] }),
    getRange: () => ({ setValue(value) { writes++; state.settings.DISABLED_STORE_FEATURES_JSON = value; } })
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => sheet });
  assert.equal(context.saveStoreFeatures([], ['tracking'], 'Store Manager', 'session').success, false);
  assert.equal(context.saveStoreFeatures([], [], 'Super Admin', 'session').success, false);
  assert.equal(writes, 0);
  assert.equal(context.saveStoreFeatures(['returns'], ['tracking'], 'Super Admin', 'session').success, true);
  assert.equal(state.settings.DISABLED_STORE_FEATURES_JSON, '["returns"]');
  assert.equal(writes, 1);
});

test('media response uses the shared Drive reference and upload failure is compensated', () => {
  const { context, state } = appsScript();
  const main = context.uploadProductImage(png, 'image/png', 'uji.png', 'PRD-001', 'hitam', 'Super Admin', 'session');
  assert.equal(main.success, true);
  assert.equal(main.imageUrl, main.url);
  assert.equal(main.fileId, 'local-test-file');
  assert.match(state.blob.name, /^uji_[\w-]+\.png$/);
  assert.equal(state.shares, 1);
  assert.equal(context.uploadProductImage(png, 'image/png', 'uji.png', 'PRD-001', '', 'Store Manager', 'session').success, false);
  assert.equal(context.uploadHeroImage(png, 'image/jpeg', 'uji.jpg', 'Super Admin', true, 'session').success, false);
  assert.equal(state.uploads, 1);
  state.failSharing = true;
  assert.equal(context.uploadHeroImage(png, 'image/png', 'uji.png', 'Super Admin', true, 'session').success, false);
  assert.equal(state.trash, 1);
});

test('proof upload checks ownership and status, and rolls back a failed Sheets commit', () => {
  const { context, state } = appsScript();
  const columns = vm.runInContext('COL_ORDERS', context);
  const row = [];
  row[columns.INVOICE_NO] = 'INV-202612-001';
  row[columns.WHATSAPP_NO] = context.normalizePhoneNumber_('081111111111');
  row[columns.STATUS] = 'Diproses';
  row[columns.PAYMENT_PROOF_URL] = '';
  const sheet = {
    getDataRange: () => ({ getDisplayValues: () => [[], row] }),
    getRange: () => ({ setValues([values]) {
      row[columns.PAYMENT_PROOF_URL] = values[0];
      row[columns.STATUS] = values[1];
    } })
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => sheet });
  const upload = phone => context.uploadPaymentProof(row[0], png, 'image/png', 'bukti.png', phone);
  assert.equal(upload('081111111111').success, false);
  assert.equal(upload('089999999999').success, false);
  assert.equal(state.uploads, 0);
  row[columns.STATUS] = 'Menunggu Pembayaran';
  let flushCount = 0;
  state.flush = () => { if (flushCount++ === 0) throw new Error('Flush failed'); };
  assert.equal(upload('081111111111').success, false);
  assert.equal(row[columns.STATUS], 'Menunggu Pembayaran');
  assert.equal(row[columns.PAYMENT_PROOF_URL], '');
  assert.equal(state.trash, 1);
  const saved = upload('081111111111');
  assert.equal(saved.success, true);
  assert.equal(row[columns.STATUS], 'Bukti Diupload');
  assert.equal(row[columns.PAYMENT_PROOF_URL], saved.url);
});

test('bundle editor preserves exact SKU, quantity, and Drive cover reference', () => {
  const { context } = appsScript();
  const products = [['PRD-001', 'Kaos uji', 'Tops', 100000]];
  const variants = [['VAR-0001', 'PRD-001', 'SHIRT-M', 'Hitam', 'M', 5]];
  context.campaignCatalog_ = () => ({ products, variants });
  const cover = 'https://lh3.googleusercontent.com/d/local-cover=w1000';
  const saved = context.saveCampaignItems_(['SHIRT-M*2'], cover, '');
  assert.deepEqual(JSON.parse(saved), [{
    product_id: 'PRD-001', variant_id: 'VAR-0001', sku: 'SHIRT-M', quantity: 2, bundle_image_url: cover
  }]);
  const item = context.resolveCampaignItems_(saved, { products, variants })[0];
  assert.equal(item.stock, 5);
  assert.equal(item.size, 'M');
  assert.equal(item.bundle_image_url, cover);
  assert.equal(context.campaignEndTime_('31:12:2026 23:59'), Date.parse('2026-12-31T23:59:00+07:00'));
});

test('return requests require invoice ownership and use the order ledger for the customer name', () => {
  const { context } = appsScript();
  const cols = vm.runInContext('COL_ORDERS', context);
  const order = [];
  order[cols.INVOICE_NO] = 'INV-202612-008';
  order[cols.CUSTOMER_NAME] = 'Pemesan dalam ledger';
  order[cols.WHATSAPP_NO] = context.normalizePhoneNumber_('081111111111');
  order[cols.STATUS] = 'Diproses';
  const written = [];
  const returns = { getLastRow: () => 1, appendRow: row => written.push(Array.from(row)) };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => returns });
  context.getSheetDisplayRows_ = name => name === 'Orders' ? [order] : written;
  const submit = phone => context.submitReturn({
    invoice_no: order[cols.INVOICE_NO], whatsapp_no: phone, reason: 'Tukar Ukuran', requested_size: 'L'
  });
  assert.equal(submit('081111111111').success, false);
  order[cols.STATUS] = 'Dikirim';
  assert.equal(submit('089999999999').success, false);
  assert.equal(submit('081111111111').success, true);
  assert.equal(written[0][2], 'Pemesan dalam ledger');
  assert.equal(submit('081111111111').success, false);
  assert.equal(written.length, 1);
});

test('cancelling a pending order restores repeated SKU quantities once', () => {
  const { context } = appsScript();
  const orderCols = vm.runInContext('COL_ORDERS', context);
  const variantCols = vm.runInContext('COL_VARIANTS', context);
  const order = [];
  order[orderCols.INVOICE_NO] = 'INV-202612-011';
  order[orderCols.STATUS] = 'Diproses';
  order[orderCols.ITEMS_JSON] = JSON.stringify([
    { variant_id: 'VAR-0001', sku: 'SHIRT-M', quantity: 2 },
    { variant_id: 'VAR-0001', sku: 'SHIRT-M', quantity: 1 }
  ]);
  const variant = ['VAR-0001', 'PRD-001', 'SHIRT-M', 'Hitam', 'M', 5];
  const orders = {
    getLastRow: () => 2,
    getLastColumn: () => 24,
    getRange(row, col) {
      return { getDisplayValues: () => [order.slice()], setValue(value) { order[col - 1] = value; } };
    }
  };
  const variants = {
    getDataRange: () => ({ getDisplayValues: () => [[], variant.slice()] }),
    getRange: (row, col) => ({ setValue(value) { variant[col - 1] = value; } })
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: name => name === 'Orders' ? orders : variants });
  context.syncCustomerOrderSummary_ = () => {};
  const cancel = role => context.updateOrderStatus(order[0], 'Dibatalkan', null, '', role, 'session');
  assert.equal(cancel('Store Manager').success, false);
  assert.equal(cancel('Super Admin').success, true);
  assert.equal(order[orderCols.STATUS], 'Dibatalkan');
  assert.equal(variant[variantCols.STOCK], 8);
  assert.equal(cancel('Super Admin').success, true);
  assert.equal(variant[variantCols.STOCK], 8);
});

test('getPublicConfig sanitizes CS_WHATSAPP_CONTACTS and code.gs exposes no non-underscore helpers', () => {
  const { context, state } = appsScript();
  state.settings.BRAND_NAME = 'Croosfaith Devotion';
  state.settings.WA_NUMBER = '081200009999';
  state.settings.STAFF_ACCOUNTS_JSON = JSON.stringify([
    { id: 'CS-01', role: 'Customer Service', name: 'rahma.login', pin: '1234', is_active: true, whatsapp_no: '081111112222' },
    { id: 'CS-02', role: 'Customer Service', name: 'budi.login', pin: '5678', is_active: true, whatsapp_no: '081333334444' }
  ]);
  const res = context.getPublicConfig();
  assert.equal(res.success, true);
  assert.equal(res.config.CS_WHATSAPP_CONTACTS.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(res.config.CS_WHATSAPP_CONTACTS[0])), {
    id: 'CS-DEFAULT',
    name: 'Layanan pelanggan Croosfaith Devotion',
    whatsapp_no: '6281111112222'
  });

  state.settings.STAFF_ACCOUNTS_JSON = JSON.stringify([
    { id: 'CS-03', role: 'Customer Service', name: 'nonaktif', pin: '9999', is_active: false, whatsapp_no: '081555556666' }
  ]);
  const fallback = context.getPublicConfig();
  assert.equal(fallback.config.CS_WHATSAPP_CONTACTS.length, 1);
  assert.equal(fallback.config.CS_WHATSAPP_CONTACTS[0].whatsapp_no, '6281200009999');

  const methodsBlock = server.slice(server.indexOf('function storefrontRpc('));
  const rpcAllowed = new Set([...methodsBlock.matchAll(/^\s+([A-Za-z0-9_$]+)\s*:\s*\1\b/gm)].map(m => m[1]));
  const topLevelPublic = [...server.matchAll(/^function\s+([A-Za-z0-9_$]+)\s*\(/gm)]
    .map(m => m[1])
    .filter(name => !name.endsWith('_'));
  for (const name of topLevelPublic) {
    assert.ok(name === 'doGet' || name === 'storefrontRpc' || rpcAllowed.has(name), 'Unexpected public GAS function: ' + name);
  }
});

test('admin console has favicon links, 4-tab unified settings, Bali origin, and 8-module feature groups', () => {
  const staffHtml = fs.readFileSync(path.join(root, 'staff', 'index.html'), 'utf8');
  assert.match(staffHtml, /<link\s+rel="icon"[^>]*logo\.webp\?v=20261214/i);
  assert.match(staffHtml, /<link\s+rel="icon"[^>]*favicon\.png\?v=20261214/i);
  assert.match(server, /\.setFaviconUrl\(/);

  const settingsStart = html.indexOf('id="admin-panel-settings"');
  const settingsEnd = html.indexOf('<!-- ADMIN ADD/EDIT PRODUCT MODAL -->');
  assert.ok(settingsStart > 0 && settingsEnd > settingsStart);
  const settingsBlock = html.slice(settingsStart, settingsEnd);

  assert.match(settingsBlock, /role="tablist"/);
  for (const key of ['store', 'shipping', 'presence', 'system']) {
    assert.match(settingsBlock, new RegExp(`<button[^>]*role="tab"[^>]*id="settings-tab-${key}"`));
    assert.match(settingsBlock, new RegExp(`id="settings-panel-${key}"[^>]*role="tabpanel"`));
  }
  assert.match(settingsBlock, /id="cfg-shipping-origin"/);
  assert.match(settingsBlock, /id="cfg-atelier-address"/);
  assert.match(settingsBlock, /id="cfg-og-sync-seo"/);
  assert.match(settingsBlock, /id="cfg-seo-desc"/);
  assert.match(settingsBlock, /id="cfg-seo-keywords"/);
  assert.match(settingsBlock, /id="admin-settings-save-bar"/);
  assert.match(settingsBlock, /id="admin-settings-dirty-status"/);
  assert.match(settingsBlock, /applyBaliShippingPreset\(/);

  const formMatch = settingsBlock.match(/<form\s+id="admin-settings-form"[\s\S]*?<\/form>/);
  assert.ok(formMatch, 'admin-settings-form block must exist');
  assert.equal((formMatch[0].match(/<form\b/g) || []).length, 1, 'admin-settings-form must not contain nested forms');
  assert.match(formMatch[0], /id="store-feature-controls"/, 'feature controls must be inside the unified settings form');

  assert.match(html, /id="cart-shipping-origin-badge"/);
  for (const presetId of ['BALI', 'JAWA_MADURA', 'NTB_NTT', 'SUMATERA', 'KALIMANTAN_SULAWESI', 'MALUKU_PAPUA']) {
    assert.match(html, new RegExp(`id:'${presetId}'`), 'missing Bali-based preset: ' + presetId);
  }

  const areaCardFn = html.slice(html.indexOf('function renderShippingAreaCard('), html.indexOf('function updateShippingAreaSummary('));
  assert.equal(areaCardFn.includes('\u2014'), false, 'renderShippingAreaCard must not contain em dash');

  const { context } = appsScript();
  const serverFeatures = Object.keys(vm.runInContext('STORE_FEATURES', context));
  const groupsMatch = html.match(/const STORE_FEATURE_GROUPS = (\[[\s\S]*?\]);/);
  assert.ok(groupsMatch, 'STORE_FEATURE_GROUPS must exist in index.html');
  const groups = vm.runInContext(groupsMatch[1], vm.createContext({}));
  assert.equal(groups.length, 8, 'expected 8 concise feature groups');
  const groupedKeys = groups.flatMap(g => g.keys);
  assert.equal(new Set(groupedKeys).size, groupedKeys.length, 'STORE_FEATURE_GROUPS must not duplicate feature keys');
  assert.deepEqual(new Set(groupedKeys), new Set(serverFeatures), 'STORE_FEATURE_GROUPS must cover 100% of STORE_FEATURES');
});

test('shipping origin defaults to Bali and saveShippingAreas validates Bali-based zones', () => {
  const { context, state } = appsScript();
  const pub = context.getPublicConfig();
  assert.equal(pub.success, true);
  assert.equal(pub.config.SHIPPING_ORIGIN_PROVINCE, 'Bali');
  assert.equal(context.mapProvinceToZone_('Bali'), 'BALI');
  assert.equal(context.mapProvinceToZone_('Nusa Tenggara Barat'), 'NTB_NTT');
  assert.equal(context.inferProvinceFromZone_('BALI'), 'Bali');

  state.settings.SHIPPING_RATES_JSON = '{"zones":{}}';
  const rows = [['key', 'value'], ['SHIPPING_RATES_JSON', state.settings.SHIPPING_RATES_JSON]];
  const sheet = {
    getDataRange: () => ({ getDisplayValues: () => rows }),
    getRange: (r, col) => ({ setValue(value) { rows[r - 1][col - 1] = value; state.settings.SHIPPING_RATES_JSON = value; } })
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => sheet });

  const badOrigin = context.saveShippingAreas({
    origin: 'Atlantis',
    zones: { BALI: { group: 'DOMESTIC', label_id: 'Bali', provinces: ['Bali'], flat: 10000, perKg: 5000 } }
  }, 'Super Admin', 'session');
  assert.equal(badOrigin.success, false);

  const dupProv = context.saveShippingAreas({
    origin: 'Bali',
    zones: {
      BALI: { group: 'DOMESTIC', label_id: 'Bali', provinces: ['Bali'], flat: 10000, perKg: 5000 },
      JAWA: { group: 'DOMESTIC', label_id: 'Jawa', provinces: ['Bali', 'Jawa Timur'], flat: 20000, perKg: 10000 }
    }
  }, 'Super Admin', 'session');
  assert.equal(dupProv.success, false);

  const ok = context.saveShippingAreas({
    origin: 'Bali',
    zones: {
      BALI: { group: 'DOMESTIC', label_id: 'Bali (Dalam Pulau)', provinces: ['Bali'], flat: 10000, perKg: 5000 },
      JAWA_MADURA: { group: 'DOMESTIC', label_id: 'Jawa & Madura', provinces: ['DKI Jakarta', 'Jawa Timur'], flat: 22000, perKg: 12000 }
    }
  }, 'Super Admin', 'session');
  assert.equal(ok.success, true);
  assert.equal(ok.matrix.origin, 'Bali');
  assert.equal(JSON.parse(state.settings.SHIPPING_RATES_JSON).origin, 'Bali');
});

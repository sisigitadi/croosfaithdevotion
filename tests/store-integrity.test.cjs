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
  const state = {
    shares: 0,
    privateShares: 0,
    trash: 0,
    uploads: 0,
    lockReleases: 0,
    paymentsFolderMissing: false,
    fileParentFolderId: 'payments-folder-id',
    settings: {},
    flush: () => {}
  };
  const file = {
    setSharing(access) {
      if (access === 1) state.shares++;
      else state.privateShares++;
      if (state.failSharing) throw new Error('Sharing denied');
    },
    getId: () => 'local-test-file',
    getName: () => 'bukti_bayar_INV-202612-001.png',
    isTrashed: () => false,
    getParents: () => {
      let done = false;
      return {
        hasNext: () => !done && Boolean(state.fileParentFolderId),
        next: () => {
          done = true;
          return { getId: () => state.fileParentFolderId };
        }
      };
    },
    getBlob: () => ({
      getContentType: () => 'image/png',
      getBytes: () => Array.from(Buffer.from(png, 'base64'))
    }),
    getUrl: () => 'https://drive.google.com/file/d/local-test-file/view',
    setTrashed() { state.trash++; }
  };
  const context = vm.createContext({
    console: { error() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() { state.lockReleases++; }, hasLock: () => true }) },
    SpreadsheetApp: { flush: () => state.flush() },
    DriveApp: {
      Access: { ANYONE_WITH_LINK: 1, PRIVATE: 2 },
      Permission: { VIEW: 1, NONE: 0 },
      getFileById: id => {
        if (id !== 'local-test-file') throw new Error('File not found');
        return file;
      },
      getFoldersByName: name => {
        let done = false;
        const match = !state.paymentsFolderMissing && name === 'CROOSFAITHDEVOTION_PAYMENTS';
        return {
          hasNext: () => match && !done,
          next: () => {
            done = true;
            return { getId: () => 'payments-folder-id', getName: () => name, setName() {} };
          }
        };
      }
    },
    Utilities: {
      base64Decode: encoded => Array.from(Buffer.from(encoded, 'base64')),
      base64Encode: bytes => Buffer.from(bytes).toString('base64'),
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
  assert.equal(saved.private, true);
  assert.equal(saved.has_payment_proof, true);
  assert.equal(saved.proof_url, '');
  assert.equal(saved.fileId, undefined);
  assert.equal(saved.url, undefined);
  assert.equal(saved.imageUrl, undefined);
  assert.equal(state.shares, 0);
  assert.equal(state.privateShares, 2);
  assert.equal(row[columns.STATUS], 'Bukti Diupload');
  assert.equal(row[columns.PAYMENT_PROOF_URL], 'drive-private://local-test-file');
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

test('getOrderPaymentProof enforces RBAC, fail-closed Drive folder ownership, and serves private proofs', () => {
  const { context, state } = appsScript();
  const cols = vm.runInContext('COL_ORDERS', context);
  const order = [];
  order[cols.INVOICE_NO] = 'INV-202612-003';
  order[cols.PAYMENT_PROOF_URL] = 'drive-private://local-test-file';
  context.getSheetDisplayRows_ = () => [order];

  assert.equal(context.getOrderPaymentProof('INV-202612-003', 'Store Manager', 'session').success, false);
  assert.equal(context.getOrderPaymentProof('INV-202612-003', 'Super Admin', '').success, false);

  state.paymentsFolderMissing = true;
  assert.equal(context.getOrderPaymentProof('INV-202612-003', 'Super Admin', 'session').success, false);
  state.paymentsFolderMissing = false;

  state.fileParentFolderId = 'rogue-folder';
  assert.equal(context.getOrderPaymentProof('INV-202612-003', 'Super Admin', 'session').success, false);
  state.fileParentFolderId = 'payments-folder-id';

  const sa = context.getOrderPaymentProof('INV-202612-003', 'Super Admin', 'session');
  assert.equal(sa.success, true);
  assert.match(sa.data_url, /^data:image\/png;base64,/);

  const cs = context.getOrderPaymentProof('INV-202612-003', 'Customer Service', 'session');
  assert.equal(cs.success, true);
  assert.equal(cs.file_id, 'local-test-file');
});

test('createOrder validates WhatsApp phone numbers and returns transparent bundle discount breakdown', () => {
  const { context, state } = appsScript();
  state.settings.SHIPPING_RATES_JSON = JSON.stringify({
    mode: 'areas',
    origin: 'Bali',
    zones: {
      BALI: { group: 'DOMESTIC', label_id: 'Bali', provinces: ['Bali'], flat: 15000, perKg: 5000 }
    }
  });
  const variantRows = [
    ['variant_id', 'product_id', 'sku', 'color', 'size', 'stock', 'image_url'],
    ['VAR-0001', 'PRD-001', 'TEST-BLK-M', 'Hitam', 'M', '5', '']
  ];
  const productRows = [
    ['PRD-001', 'Produk Uji', 'Tops', '150000', '', '', '', '', 'Test Product', '', '300']
  ];
  const campaignRows = [
    ['CMP-001', 'Paket Uji', 'Desc', '31:12:2099 23:59', 'TRUE', JSON.stringify([{ product_id: 'PRD-001', sku: 'TEST-BLK-M', quantity: 1 }]), '150000', '120000']
  ];
  const appendedOrders = [];
  const ordersSheet = {
    getLastRow: () => 1,
    appendRow: r => appendedOrders.push(r)
  };
  const variantsSheet = {
    getDataRange: () => ({ getDisplayValues: () => variantRows }),
    getRange: (r, col) => ({ setValue(v) { variantRows[r - 1][col - 1] = String(v); } })
  };
  const customersSheet = {
    getLastRow: () => 1,
    appendRow: () => {}
  };
  const productsSheet = {};
  const campaignsSheet = {};
  context.getSpreadsheet_ = () => ({
    getSheetByName: name => {
      if (name === 'Orders') return ordersSheet;
      if (name === 'ProductVariants') return variantsSheet;
      if (name === 'Customers') return customersSheet;
      if (name === 'Products') return productsSheet;
      if (name === 'CampaignsAndBundles') return campaignsSheet;
      return null;
    }
  });
  context.getSheetDisplayRows_ = name => {
    if (name === 'Products') return productRows;
    if (name === 'CampaignsAndBundles') return campaignRows;
    return [];
  };
  context.syncCustomerOrderSummary_ = () => {};
  context.recordStoreEvent_ = () => {};

  const badPhone = context.createOrder({
    customer_name: 'Tester',
    whatsapp_no: '123',
    customer_province: 'Bali',
    shipping_zone_key: 'BALI',
    country_code: 'ID',
    customer_address: { country: 'Indonesia', country_code: 'ID', province: 'Bali' },
    shipping_cost: 15000,
    items: [{ product_id: 'PRD-001', variant_id: 'VAR-0001', sku: 'TEST-BLK-M', quantity: 1 }]
  });
  assert.equal(badPhone.success, false);
  assert.match(badPhone.message, /WhatsApp tidak valid/i);
  assert.equal(variantRows[1][5], '5');
  assert.equal(appendedOrders.length, 0);

  const okOrder = context.createOrder({
    customer_name: 'Tester',
    whatsapp_no: '081234567890',
    customer_province: 'Bali',
    shipping_zone_key: 'BALI',
    country_code: 'ID',
    customer_address: { country: 'Indonesia', country_code: 'ID', province: 'Bali' },
    shipping_cost: 15000,
    items: [{ product_id: 'PRD-001', variant_id: 'VAR-0001', sku: 'TEST-BLK-M', quantity: 1 }]
  });
  assert.equal(okOrder.success, true);
  assert.equal(okOrder.items_subtotal, 150000);
  assert.equal(okOrder.bundle_discount, 30000);
  assert.equal(okOrder.subtotal, 120000);
  assert.equal(okOrder.grand_total, 135000);
  assert.equal(okOrder.applied_bundles.length, 1);
});

test('getProducts returns full catalog without 12-item cutoff and updateProduct can clear variant images', () => {
  const { context } = appsScript();
  const manyProducts = Array.from({ length: 15 }, (_, idx) => {
    const num = String(idx + 1).padStart(3, '0');
    return ['PRD-' + num, 'Item ' + num, 'Tops', '100000', '', '', '', '2026-12-01 00:00:00'];
  });
  const varRows = [
    ['variant_id', 'product_id', 'sku', 'color', 'size', 'stock', 'image_url'],
    ['VAR-0001', 'PRD-001', 'SKU-1', 'Hitam', 'M', '3', 'https://lh3.googleusercontent.com/d/old=w1000']
  ];
  const prodSheetRows = [['id'], ['PRD-001']];
  context.getSheetDisplayRows_ = name => name === 'Products' ? manyProducts : (name === 'ProductVariants' ? varRows.slice(1) : []);
  const resAll = context.getProducts({});
  assert.equal(resAll.success, true);
  assert.equal(resAll.products.length, 15);
  const resPaged = context.getProducts({ limit: 5 });
  assert.equal(resPaged.products.length, 5);

  const productsSheet = {
    getLastRow: () => 2,
    getLastColumn: () => 16,
    getRange: (r, c, nr, nc) => ({
      getDisplayValues: () => [prodSheetRows[1]],
      setValue() {}
    })
  };
  const variantsSheet = {
    getLastRow: () => 2,
    getLastColumn: () => 7,
    getRange: (r, c, nr, nc) => ({
      getDisplayValues: () => [varRows[1]],
      setValue(v) { varRows[r - 1][c - 1] = v; }
    })
  };
  context.getSpreadsheet_ = () => ({
    getSheetByName: name => name === 'Products' ? productsSheet : (name === 'ProductVariants' ? variantsSheet : null)
  });
  const upd = context.updateProduct({ id: 'PRD-001', clear_variant_images: true }, 'Super Admin', 'session');
  assert.equal(upd.success, true);
  assert.equal(varRows[1][6], '');
});

test('QA audit regression checks in index.html', () => {
  const cmsFormMatch = html.match(/<form\s+id="admin-cms-form"[\s\S]*?<\/form>/);
  assert.ok(cmsFormMatch, 'admin-cms-form must exist');
  assert.match(cmsFormMatch[0], /id="cms-hero-slides-list"/, 'QA-001: hero slides list must sit inside admin-cms-form');
  assert.match(html, /id="prod-form-hover-status"/, 'QA-004: prod-form-hover-status badge must exist');
  assert.match(html, /id="prod-sync-primary-to-colors-btn"/, 'QA-002: sync primary image button must exist');
  assert.match(html, /id="prod-form-clear-variant-images"/, 'QA-002: clear variant images checkbox must exist');
  assert.match(html, /image\/svg\+xml/, 'QA-009: SVG MIME must be explicitly checked and rejected');
  assert.match(html, /lg:grid-cols-2/, 'QA-010: feature controls grid must stack below lg to avoid 768px overflow');
  assert.match(html, /text-current/, 'QA-011: Linktree icons must use text-current');
  assert.equal(html.includes('19 Produk\n              Terkurasi') || html.includes('19 Produk Terkurasi'), false, 'QA-012: static 19 Produk Terkurasi placeholder must be removed');
  assert.match(html, /courierSel\.tagName === 'SELECT'/, 'QA-017: openAdminShippingModal must handle input#ship-form-courier');
  assert.match(html, /Dikirim dari:/, 'QA-018: origin label must include colon');
  assert.match(html, /const canManageCatalog = isAdminSuperAdmin\(\)/, 'QA-019: product row action buttons must require Super Admin');
  assert.match(html, /function clearAdminConsoleDom\(/, 'QA-019: logout must clear admin table DOM');
  assert.match(html, /<label for="cart-cust-name"/, 'QA-020: checkout fields must have accessible labels');
  assert.match(html, /<label for="tracker-file-input"/, 'QA-020: payment proof input must have accessible label');
  assert.match(html, /<label for="bundle-form-file-input"/, 'QA-020: bundle file input must have accessible label');
});

test('QA Round 2 backend fixes: lock release, dashboard proof redaction, phone/jastip validation, notes & CSV/Sheets exports, origin sync', () => {
  const { context, state } = appsScript();

  // QA-R2-002: saveShippingAreas must release ScriptLock even when shippingAreas feature is paused
  state.settings.DISABLED_STORE_FEATURES_JSON = JSON.stringify(['shippingAreas']);
  const pausedShip = context.saveShippingAreas({
    origin: 'Bali',
    zones: { BALI: { group: 'DOMESTIC', label_id: 'Bali', provinces: ['Bali'], flat: 10000, perKg: 5000 } }
  }, 'Super Admin', 'session');
  assert.equal(pausedShip.success, false);
  assert.equal(state.lockReleases, 1);
  state.settings.DISABLED_STORE_FEATURES_JSON = '[]';

  // QA-R2-003: getAdminDashboard must redact raw payment_proof_url in recentOrders
  const orderCols = vm.runInContext('COL_ORDERS', context);
  const dashOrder = new Array(24).fill('');
  dashOrder[orderCols.INVOICE_NO] = 'INV-202612-010';
  dashOrder[orderCols.CREATED_AT] = '2026-12-16 10:00:00';
  dashOrder[orderCols.CUSTOMER_NAME] = 'Pelanggan Uji';
  dashOrder[orderCols.WHATSAPP_NO] = '6281234567890';
  dashOrder[orderCols.ITEMS_JSON] = JSON.stringify([{ product_id: 'PRD-001', quantity: 1, price: 150000 }]);
  dashOrder[orderCols.GRAND_TOTAL] = '165000';
  dashOrder[orderCols.PAYMENT_PROOF_URL] = 'drive-private://secret-file-id';
  dashOrder[orderCols.STATUS] = 'Verifikasi Pembayaran';
  dashOrder[orderCols.SHIPPING_ZONE] = 'BALI';
  dashOrder[orderCols.PROVINCE] = 'Bali';
  dashOrder[orderCols.ADDRESS_JSON] = JSON.stringify({
    country: 'Indonesia',
    province: 'Bali',
    city: 'Denpasar',
    district: 'Denpasar Selatan',
    street: 'Jl. Suradipa I No. A2',
    postal_code: '80225'
  });

  context.getSheetDisplayRows_ = name => {
    if (name === 'Orders') return [dashOrder];
    if (name === 'Products') return [['PRD-001', 'Kaos Uji', 'Tops', '150000']];
    return [];
  };
  const dashRes = context.getAdminDashboard('Super Admin', 'session');
  assert.equal(dashRes.success, true);
  assert.equal(dashRes.recentOrders[0].payment_proof_url, 'private');
  assert.equal(dashRes.recentOrders[0].has_payment_proof, true);

  // QA-R2-009: exportOrdersCSV must read addrObj.street
  const csvRes = context.exportOrdersCSV('Super Admin', 'session');
  assert.equal(csvRes.success, true);
  assert.match(csvRes.csv, /Jl\. Suradipa I No\. A2/);

  // QA-R2-004: calculateJastipFee_ clamps (baseFee + pctFee) cleanly to [minFee, maxFee]
  const jCfg = { base_fee: 10000, fee_pct: 10, min_fee: 30000, max_fee: 60000, per_kg: 15000 };
  const minClamped = context.calculateJastipFee_(100000, 1000, false, jCfg);
  assert.equal(minClamped.serviceFee, 30000);
  assert.equal(minClamped.totalCost, 45000);
  const maxClamped = context.calculateJastipFee_(1000000, 1000, false, jCfg);
  assert.equal(maxClamped.serviceFee, 60000);
  assert.equal(maxClamped.totalCost, 75000);

  // QA-R2-005: isValidWhatsAppPhone_ rejects non-phone chars & 620...
  for (const bad of ['abc123456789', '6200000000', '+62 08123456789', '0812+3456789', '12345']) {
    assert.equal(context.isValidWhatsAppPhone_(bad), false, 'Should reject: ' + bad);
  }
  for (const good of ['08123456789', '+62 812-3456-7890', '+65 9123 4567']) {
    assert.equal(context.isValidWhatsAppPhone_(good), true, 'Should accept: ' + good);
  }

  // QA-R2-008: createOrder persists shipping_notes & jastip_note without overwriting
  state.settings.SHIPPING_RATES_JSON = JSON.stringify({
    mode: 'areas',
    origin: 'Bali',
    zones: { BALI: { group: 'DOMESTIC', label_id: 'Bali', provinces: ['Bali'], flat: 15000, perKg: 5000 } }
  });
  state.settings.JASTIP_CONFIG_JSON = JSON.stringify({
    enabled: true, domestic_enabled: true, intl_enabled: true,
    base_fee: 10000, intl_base_fee: 25000, fee_pct: 5, min_fee: 15000, max_fee: 50000,
    per_kg: 10000, intl_per_kg: 30000, payment_modes: ['FULL_PREPAID']
  });
  const variantRows = [
    ['variant_id', 'product_id', 'sku', 'color', 'size', 'stock', 'image_url'],
    ['VAR-0001', 'PRD-001', 'TEST-BLK-M', 'Hitam', 'M', '5', '']
  ];
  const appendedOrders = [];
  context.getSpreadsheet_ = () => ({
    getSheetByName: name => {
      if (name === 'Orders') return { getLastRow: () => 1, appendRow: r => appendedOrders.push(r) };
      if (name === 'ProductVariants') return { getDataRange: () => ({ getDisplayValues: () => variantRows }), getRange: () => ({ setValue() {} }) };
      if (name === 'Customers') return { getLastRow: () => 1, appendRow: () => {} };
      return {};
    }
  });
  context.getSheetDisplayRows_ = name => {
    if (name === 'Products') return [['PRD-001', 'Produk Uji', 'Tops', '200000', '', '', '', '', 'Test Product', '', '500']];
    return [];
  };
  context.syncCustomerOrderSummary_ = () => {};
  context.recordStoreEvent_ = () => {};
  const courierNoteRes = context.createOrder({
    customer_name: 'Tester Notes',
    whatsapp_no: '081234567890',
    customer_province: 'Bali',
    shipping_zone_key: 'BALI',
    country_code: 'ID',
    customer_address: { country: 'Indonesia', country_code: 'ID', province: 'Bali', street: 'Jl. Uji 1' },
    shipping_cost: 15000,
    shipping_notes: 'Titip satpam depan',
    items: [{ product_id: 'PRD-001', variant_id: 'VAR-0001', sku: 'TEST-BLK-M', quantity: 1 }]
  });
  assert.equal(courierNoteRes.success, true);
  assert.equal(appendedOrders[0][orderCols.SHIPPING_NOTES], 'Titip satpam depan');

  // QA-R2-011: updateSettings syncs SHIPPING_RATES_JSON.origin when SHIPPING_ORIGIN_PROVINCE changes
  const settingsRows = [
    ['key', 'value', 'description'],
    ['SHIPPING_ORIGIN_PROVINCE', 'Bali', ''],
    ['SHIPPING_RATES_JSON', JSON.stringify({ version: 2, mode: 'areas', origin: 'Bali', zones: { BALI: { flat: 10000, perKg: 5000, provinces: ['Bali'], group: 'DOMESTIC' } } }), '']
  ];
  state.settings.SHIPPING_ORIGIN_PROVINCE = 'Bali';
  state.settings.SHIPPING_RATES_JSON = settingsRows[2][1];
  const settingsSheet = {
    getLastRow: () => settingsRows.length,
    getLastColumn: () => 3,
    getRange: (r, col) => ({
      getDisplayValues: () => settingsRows.slice(1),
      setValue(v) { settingsRows[r - 1][col - 1] = v; }
    })
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => settingsSheet });
  const badOriginSet = context.updateSettings({ SHIPPING_ORIGIN_PROVINCE: 'Narnia' }, 'Super Admin', 'session');
  assert.equal(badOriginSet.success, false);
  const goodOriginSet = context.updateSettings({ SHIPPING_ORIGIN_PROVINCE: 'jawa timur' }, 'Super Admin', 'session');
  assert.equal(goodOriginSet.success, true);
  assert.equal(settingsRows[1][1], 'Jawa Timur');
  assert.equal(JSON.parse(settingsRows[2][1]).origin, 'Jawa Timur');

  // QA-R2-014: exportDashboardToGoogleSheet accepts sheets array & daily/statuses/segments tabs
  const createdSheets = [];
  const makeMockSheet = name => ({
    name,
    getRange: () => ({
      setValues() { return this; },
      setFontWeight() { return this; },
      setBackground() { return this; },
      setFontColor() { return this; },
      setHorizontalAlignment() { return this; },
      setNumberFormat() { return this; }
    }),
    setFrozenRows() {},
    autoResizeColumns() {}
  });
  context.SpreadsheetApp.create = () => {
    const defaultSheet = makeMockSheet('Sheet1');
    return {
      getSheets: () => [defaultSheet].concat(createdSheets),
      insertSheet: tabName => {
        const s = makeMockSheet(tabName);
        createdSheets.push(s);
        return s;
      },
      deleteSheet() {},
      getUrl: () => 'https://docs.google.com/spreadsheets/d/mock-kpi',
      getId: () => 'mock-kpi'
    };
  };
  context.getAdminDashboard = () => ({
    success: true,
    kpis: { revenue: 100000 },
    series_daily: [{ date_display: '16:12:2026', revenue: 100000, orders: 1, customers: 1 }],
    province_analytics: [],
    category_sales: {},
    status_breakdown: { Selesai: 1 },
    shipping_breakdown: { Terkirim: 1 },
    customer_segments: { new_customers: 1, total_customers: 1 }
  });
  const expRes = context.exportDashboardToGoogleSheet({
    title: 'KPI Test',
    sheets: [{ name: 'KPI_Ringkasan', rows: [] }, { name: 'Tren_Harian', rows: [] }, { name: 'Status_Pesanan', rows: [] }]
  }, 'Super Admin', 'session');
  assert.equal(expRes.success, true);
  assert.deepEqual(Array.from(expRes.tabs), ['Ringkasan KPI', 'Tren Harian', 'Status Pesanan']);
});

test('QA Round 2 regression checks in index.html', () => {
  assert.match(html, /function mergeCachedPublicConfig\(/, 'QA-R2-001: partial config updates must merge safely without poisoning localStorage');
  assert.match(html, /let paymentProofModalRequestSeq = 0;/, 'QA-R2-003: payment proof modal must ignore stale RPC responses');
  assert.match(html, /let serviceFee = subtotalIDR > 0 \? \(flat \+ rawPctFee\) : 0;/, 'QA-R2-004: client Jastip must clamp (flat + rawPctFee) identically to code.gs');
  assert.match(html, /rawDigits\.startsWith\('620'\)/, 'QA-R2-005: client WA validator must reject letters and 620...');
  assert.match(html, /cms-slide-img-\$\{idx\}/, 'QA-R2-006: hero slide upload must update DOM preview in-place without detaching status');
  assert.match(html, /function revalidateAppliedCouponAfterCartChange\(/, 'QA-R2-007: cart mutations must re-validate applied coupon');
  assert.match(html, /jastip_note: isJastip \? jastipNote : ''/, 'QA-R2-008: checkout payload must send jastip_note cleanly');
  assert.match(html, /async function openAdminShippingModal\(/, 'QA-R2-010: cold-click Input Resi must fetch orders if cache is empty');
  assert.match(html, /function resolveAllowedImageMime\(/, 'QA-R2-012: image upload must infer allowed MIME for empty file.type and reject SVG/HEIC');
  assert.match(html, /<label for="cart-cust-province-text"/, 'QA-R2-013: international province input must have accessible label');
  assert.match(html, /<label for="cart-coupon-social-handle"/, 'QA-R2-013: coupon social handle input must have accessible label');
  assert.match(html, /sections: sections, sheets: sheets/, 'QA-R2-014: Google Sheets KPI export must send selected sections');
});

test('QA Round 3 fixes: updateOrderShipping plain-text ISO date, tracker EN localization, jastip_note guard, and >=44px size chips', () => {
  const { context } = appsScript();
  const orderCols = vm.runInContext('COL_ORDERS', context);
  const orderRow = new Array(24).fill('');
  orderRow[orderCols.INVOICE_NO] = 'INV-202612-099';
  orderRow[orderCols.CUSTOMER_ID] = 'CST-001';
  orderRow[orderCols.SHIPPING_METHOD] = 'Ongkir manual area';
  orderRow[orderCols.STATUS] = 'Diproses';

  const cellFormats = {};
  const ordersSheet = {
    getLastColumn: () => 24,
    getLastRow: () => 2,
    getRange: (row, col, numRows, numCols) => {
      if (numRows) {
        return { getDisplayValues: () => [orderRow] };
      }
      return {
        setNumberFormat(fmt) { cellFormats[col - 1] = fmt; },
        setValue(val) { orderRow[col - 1] = val; }
      };
    }
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => ordersSheet });
  context.syncCustomerOrderSummary_ = () => {};

  const shipRes = context.updateOrderShipping('INV-202612-099', {
    shipping_method: 'JNE',
    tracking_number: 'RESI-R3-001',
    shipping_status: 'Dalam Pengiriman',
    shipped_at: '16:12:2026',
    shipping_notes: 'Tes tanggal',
    auto_update_status: true
  }, 'Super Admin', 'session');
  assert.equal(shipRes.success, true);
  assert.equal(orderRow[orderCols.SHIPPED_AT], '2026-12-16');
  assert.equal(cellFormats[orderCols.SHIPPED_AT], '@');

  // QA-R3-001 frontend date format checks
  assert.match(html, /return dd \+ '\/' \+ mm \+ '\/' \+ yyyy;/, 'QA-R3-001: formatDateDDMMYYYY must display slashes');
  assert.match(html, /let hiddenVal = yyyy \+ '-' \+ mm \+ '-' \+ dd;/, 'QA-R3-001: ship-date hidden value must use ISO yyyy-mm-dd');

  // QA-R3-002 i18n & jastip note checks
  assert.match(html, /data-i18n="tracker_ship_date_lbl"/, 'QA-R3-002: Shipped Date label must use data-i18n');
  assert.match(html, /data-i18n="tracker_ship_resi_lbl"/, 'QA-R3-002: Tracking Number label must use data-i18n');
  assert.match(html, /data-i18n="tracker_copy_resi_btn"/, 'QA-R3-002: Copy Tracking button must use data-i18n');
  assert.match(html, /function translateTrackerStatus\(/, 'QA-R3-002: Order status badge in tracker must translate to EN');
  assert.match(html, /function translateShippingStatus\(/, 'QA-R3-002: Shipping status badge in tracker must translate to EN');
  assert.match(html, /\(isJastip && jastipNote\) \? \('Jastip: ' \+ jastipNote\) : ''/, 'QA-R3-002: stale #cart-jastip-note must not leak into regular courier orders');

  // QA-R3-003 touch targets >=44px checks
  assert.match(html, /id="qb-variant-btn-\$\{v\.variant_id\}" class="px-3 py-2 border rounded-lg font-mono text-xs min-h-\[44px\] min-w-\[44px\]/, 'QA-R3-003: Quick-Buy size chips must be at least 44x44px');
  assert.match(html, /onclick="openQuickBuyModal\('\$\{p\.id\}', '\$\{escapeHtml\(sz\)\}'\)" class="min-h-\[44px\] min-w-\[44px\]/, 'QA-R3-003: Catalog card size chips must be at least 44x44px');
});

test('Hero carousel removes arrow overlays, supports configurable autoplay (default 5s), and prevents image cropping', () => {
  const { context, state } = appsScript();

  // Backend getPublicConfig normalizes HERO_AUTOPLAY_SECONDS (default 5, accepts 0 or 2..60)
  const defPub = context.getPublicConfig();
  assert.equal(defPub.success, true);
  assert.equal(defPub.config.HERO_AUTOPLAY_SECONDS, '5');

  state.settings.HERO_AUTOPLAY_SECONDS = '8';
  assert.equal(context.getPublicConfig().config.HERO_AUTOPLAY_SECONDS, '8');

  state.settings.HERO_AUTOPLAY_SECONDS = '0';
  assert.equal(context.getPublicConfig().config.HERO_AUTOPLAY_SECONDS, '0');

  state.settings.HERO_AUTOPLAY_SECONDS = '999';
  assert.equal(context.getPublicConfig().config.HERO_AUTOPLAY_SECONDS, '5');

  // Backend updateStorefrontContent validates HERO_AUTOPLAY_SECONDS
  const settingsRows = [
    ['key', 'value', 'description'],
    ['HERO_AUTOPLAY_SECONDS', '5', 'Interval geser otomatis slide']
  ];
  const settingsSheet = {
    getLastRow: () => settingsRows.length,
    getLastColumn: () => 3,
    getRange: (r, col) => ({
      getDisplayValues: () => settingsRows.slice(1),
      setValue(v) { settingsRows[r - 1][col - 1] = v; }
    })
  };
  context.getSpreadsheet_ = () => ({ getSheetByName: () => settingsSheet });

  assert.equal(context.updateStorefrontContent({ HERO_AUTOPLAY_SECONDS: '1' }, 'Super Admin', 'session').success, false);
  assert.equal(context.updateStorefrontContent({ HERO_AUTOPLAY_SECONDS: '61' }, 'Super Admin', 'session').success, false);
  assert.equal(context.updateStorefrontContent({ HERO_AUTOPLAY_SECONDS: 'abc' }, 'Super Admin', 'session').success, false);

  const okSec = context.updateStorefrontContent({ HERO_AUTOPLAY_SECONDS: '10' }, 'Super Admin', 'session');
  assert.equal(okSec.success, true);
  assert.equal(settingsRows[1][1], '10');

  const okOff = context.updateStorefrontContent({ HERO_AUTOPLAY_SECONDS: '0' }, 'Super Admin', 'session');
  assert.equal(okOff.success, true);
  assert.equal(settingsRows[1][1], '0');

  // setup.gs and code.gs seedDatabase_() both include HERO_AUTOPLAY_SECONDS
  assert.match(setup, /\['HERO_AUTOPLAY_SECONDS',\s*'5'/);
  assert.match(server, /\['HERO_AUTOPLAY_SECONDS',\s*'5'/);

  // Frontend hero markup & engine checks
  assert.equal(html.includes('id="hero-prev-btn"'), false, 'Hero prev arrow button must be removed');
  assert.equal(html.includes('id="hero-next-btn"'), false, 'Hero next arrow button must be removed');
  assert.equal(html.includes('id="hero-autoplay-toggle"'), false, 'Hero play/pause toggle button must be removed');
  assert.match(html, /id="hero-carousel-stage"[^>]*role="button"[^>]*aria-pressed="false"/);
  assert.match(html, /id="hero-carousel-footer"/);
  assert.match(html, /id="hero-carousel-status"/);
  assert.match(html, /function getHeroAutoplayIntervalMs\(/);
  assert.match(html, /function toggleHeroCarouselPause\(/);
  assert.match(html, /function updateHeroPauseIndicatorUI\(/);
  assert.match(html, /function syncHeroCarouselSlideState\(/);
  assert.match(html, /object-contain/);
  assert.match(html, /media="\(max-width: 639px\)"/);

  // Admin CMS form checks
  const cmsFormMatch = html.match(/<form\s+id="admin-cms-form"[\s\S]*?<\/form>/);
  assert.ok(cmsFormMatch, 'admin-cms-form must exist');
  assert.match(cmsFormMatch[0], /id="cms-hero-autoplay-seconds"/);
  assert.match(html, /id="cms-slide-fit-\$\{idx\}"/);
  assert.match(html, /id="cms-slide-pos-\$\{idx\}"/);
  assert.match(html, /id="cms-slide-mobile-url-\$\{idx\}"/);

  const heroEngineSlice = html.slice(html.indexOf('// 10.B Hero Campaign Carousel Engine'), html.indexOf('function handleHeroCtaAction('));
  assert.equal(heroEngineSlice.includes('\u2014'), false, 'Hero carousel engine must not contain em dash');
  const heroEditorSlice = html.slice(html.indexOf('function renderAdminHeroSlidesEditor('), html.indexOf('function entryIsActive('));
  assert.equal(heroEditorSlice.includes('\u2014'), false, 'Hero slide editor must not contain em dash');
});

test('Brand typography uses New Rocker via .font-brand cleanly and portal-klien remains isolated', () => {
  assert.match(html, /fonts\.googleapis\.com\/css2\?[^"]*family=New\+Rocker/);
  assert.match(html, /brand:\s*\['"New Rocker"'/);
  assert.match(html, /\.font-brand\s*\{[^}]*font-family:\s*'New Rocker'/);

  // Wordmarks and Hero H1 use .font-brand without italic
  const linktreeTitleMatch = html.match(/<h1[^>]*id="linktree-title"[^>]*>/);
  assert.ok(linktreeTitleMatch, 'linktree-title must exist');
  assert.match(linktreeTitleMatch[0], /font-brand/);
  assert.equal(/\bitalic\b/.test(linktreeTitleMatch[0]), false, 'linktree-title must not use italic');

  const brandSpans = [...html.matchAll(/<span[^>]*data-brand-name[^>]*>/g)].map(m => m[0]);
  assert.ok(brandSpans.length >= 4, 'Must have desktop, mobile, drawer, and footer brand spans');
  for (const spanTag of brandSpans) {
    if (spanTag.includes('font-brand') || spanTag.includes('font-display')) {
      assert.match(spanTag, /font-brand/);
      assert.equal(/\bitalic\b/.test(spanTag), false, 'Brand wordmark must not use faux-italic');
    }
  }

  assert.match(html, /<h1 class="\$\{rawTitle \? 'font-brand /);
  assert.match(html, /function applyBrandWordmarkElement\(el,\s*rawText\)/);
  const brandHelperSlice = html.slice(
    html.indexOf('function applyBrandWordmarkElement('),
    html.indexOf('function hydrateStorefrontContent(')
  );
  assert.equal(brandHelperSlice.includes('innerHTML'), false, 'applyBrandWordmarkElement must build DOM safely without innerHTML');

  const logoSvg = fs.readFileSync(path.join(root, 'logo.svg'), 'utf8');
  assert.match(logoSvg, /New Rocker/);
  assert.equal(/font-style="italic"/.test(logoSvg), false, 'logo.svg must not use italic');

  assert.match(html, /const STOREFRONT_API = 'https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec';/);
  const portalHtml = fs.readFileSync(path.join(root, 'docs', 'portal-klien.html'), 'utf8');
  assert.match(portalHtml, /const DEFAULT_PORTAL_API_URL = 'https:\/\/script\.google\.com\/macros\/s\/AKfycbyzV5CRGWQe2rp-lMnpUyOx2dVy6_IMJgIdhQ48Hi-Ahy9Zga5W9cDFVNUoI4C9Nk7B\/exec';/);
});

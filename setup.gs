/**
 * ================================================================================
 * CROOSFAITHDEVOTION E-COMMERCE ENGINE - DATABASE SETUP & SAFE MIGRATION SCRIPT v2.0
 * ================================================================================
 * File: setup.gs
 * Target: Google Apps Script + Google Sheets
 * Standard: RetroBOT v3.0 Database Architecture & Non-Destructive Safe Migration v2.0
 * 
 * Capabilities:
 * 1. Sheet tab names strictly without underscores ('Products', 'ProductVariants', etc.)
 * 2. Idempotent initialization: creates missing sheets, never calls clear() on existing data
 * 3. Safe rightmost-append column migration: if an existing sheet has fewer header columns
 *    than SCHEMA_DEFINITIONS[tabName].headers.length, appends only missing columns on the right
 * 4. Comprehensive idempotent seed data:
 *    - 19 curated editorial fashion articles across 5 categories (Outerwear, Tops, Bottoms, Footwear, Accessories)
 *    - 73 variant SKUs covering inclusive sizing (XS to 5XL) and editorial color swatches
 *    - Pre-production mode: schema and neutral settings only, no sample catalog or transactions
 *    - Promo coupons: WELCOME10, HEMAT50K, GLOBALSHIP
 *    - Sample customers, multi-currency international orders with UTM attribution, and returns
 *    - Complete v2.0 Settings: Brand, WA, Multi-currency rates, Domestic 8-zone + International 8-zone rates,
 *      Marketplace links, Social links, SEO metadata, and Ads Pixels
 * 5. Automatic SpreadsheetApp.flush() on all write transactions
 * 6. Google Sheets custom menu (onOpen) with '🛍️ Croosfaith Devotion > Inisialisasi Database'
 * ================================================================================
 */

// ================================================================================
// 1. COLUMN INDEX CONSTANTS (Zero-Based Mapping for All 10 Entities v2.0)
// ================================================================================

var COL_PRODUCTS = {
  ID: 0,
  NAME: 1,
  CATEGORY: 2,
  BASE_PRICE: 3,
  BADGE: 4,
  DESCRIPTION: 5,
  IMAGE_URL: 6,
  CREATED_AT: 7,
  NAME_EN: 8,
  DESCRIPTION_EN: 9,
  WEIGHT_GRAM: 10,
  MARKETPLACE_LINKS_JSON: 11,
  COLOR_IMAGES_JSON: 12,
  COMPARE_AT_PRICE: 13,
  MATERIAL_SPECS_JSON: 14,
  HOVER_IMAGE_URL: 15
};

var COL_VARIANTS = {
  VARIANT_ID: 0,
  PRODUCT_ID: 1,
  SKU: 2,
  COLOR: 3,
  SIZE: 4,
  STOCK: 5,
  IMAGE_URL: 6
};

var COL_CAMPAIGNS = {
  CAMPAIGN_ID: 0,
  BANNER_TITLE: 1,
  BANNER_DESC: 2,
  ENDS_AT: 3,
  IS_ACTIVE: 4,
  BUNDLE_ITEMS_JSON: 5,
  NORMAL_PRICE: 6,
  BUNDLE_PRICE: 7
};

var COL_ORDERS = {
  INVOICE_NO: 0,
  CREATED_AT: 1,
  CUSTOMER_ID: 2,
  CUSTOMER_NAME: 3,
  WHATSAPP_NO: 4,
  ITEMS_JSON: 5,
  SUBTOTAL: 6,
  COUPON_CODE: 7,
  COUPON_DISCOUNT: 8,
  SHIPPING_METHOD: 9,
  SHIPPING_COST: 10,
  GRAND_TOTAL: 11,
  PAYMENT_PROOF_URL: 12,
  STATUS: 13,
  SHIPPING_ZONE: 14,
  CURRENCY_CODE: 15,
  EXCHANGE_RATE: 16,
  UTM_SOURCE: 17,
  TRACKING_NUMBER: 18,
  SHIPPING_STATUS: 19,
  SHIPPED_AT: 20,
  SHIPPING_NOTES: 21,
  PROVINCE: 22,
  ADDRESS_JSON: 23
};

var COL_CUSTOMERS = {
  CUSTOMER_ID: 0,
  NAME: 1,
  WHATSAPP_NO: 2,
  TOTAL_ORDERS: 3,
  TOTAL_SPENT: 4,
  CREATED_AT: 5,
  NOTES: 6
};

var COL_COUPONS = {
  CODE: 0,
  DISCOUNT_TYPE: 1,
  DISCOUNT_VALUE: 2,
  MIN_SPEND: 3,
  DESCRIPTION: 4,
  IS_ACTIVE: 5,
  RULES_JSON: 6
};

var COL_RETURNS = {
  RETURN_ID: 0,
  INVOICE_NO: 1,
  CUSTOMER_NAME: 2,
  REASON: 3,
  REQUESTED_SIZE: 4,
  STATUS: 5,
  ADMIN_NOTES: 6
};

var COL_AUDIT_LOGS = {
  TIMESTAMP: 0,
  ACTOR_ROLE: 1,
  MODULE: 2,
  ACTION_DETAIL: 3
};

var COL_EVENT_LOGS = {
  TIMESTAMP: 0,
  EVENT_NAME: 1,
  PAYLOAD_JSON: 2
};

var COL_SETTINGS = {
  KEY: 0,
  VALUE: 1,
  DESCRIPTION: 2
};

// ================================================================================
// 2. MASTER SCHEMA DEFINITIONS (The 10 Non-Underscored Sheets v2.0)
// ================================================================================

var SCHEMA_DEFINITIONS = {
  Products: {
    headers: [
      'id',
      'name',
      'category',
      'base_price',
      'badge',
      'description',
      'image_url',
      'created_at',
      'name_en',
      'description_en',
      'weight_gram',
      'marketplace_links_json',
      'color_images_json',
      'compare_at_price',
      'material_specs_json',
      'hover_image_url'
    ],
    colMap: COL_PRODUCTS
  },
  ProductVariants: {
    headers: ['variant_id', 'product_id', 'sku', 'color', 'size', 'stock', 'image_url'],
    colMap: COL_VARIANTS
  },
  CampaignsAndBundles: {
    headers: [
      'campaign_id',
      'banner_title',
      'banner_desc',
      'ends_at',
      'is_active',
      'bundle_items_json',
      'normal_price',
      'bundle_price'
    ],
    colMap: COL_CAMPAIGNS
  },
  Orders: {
    headers: [
      'invoice_no',
      'created_at',
      'customer_id',
      'customer_name',
      'whatsapp_no',
      'items_json',
      'subtotal',
      'coupon_code',
      'coupon_discount',
      'shipping_method',
      'shipping_cost',
      'grand_total',
      'payment_proof_url',
      'status',
      'shipping_zone',
      'currency_code',
      'exchange_rate',
      'utm_source',
      'tracking_number',
      'shipping_status',
      'shipped_at',
      'shipping_notes',
      'customer_province',
      'customer_address_json'
    ],
    colMap: COL_ORDERS
  },
  Customers: {
    headers: ['customer_id', 'name', 'whatsapp_no', 'total_orders', 'total_spent', 'created_at', 'notes'],
    colMap: COL_CUSTOMERS
  },
  Coupons: {
    headers: ['code', 'discount_type', 'discount_value', 'min_spend', 'description', 'is_active', 'rules_json'],
    colMap: COL_COUPONS
  },
  Returns: {
    headers: ['return_id', 'invoice_no', 'customer_name', 'reason', 'requested_size', 'status', 'admin_notes'],
    colMap: COL_RETURNS
  },
  AuditLogs: {
    headers: ['timestamp', 'actor_role', 'module', 'action_detail'],
    colMap: COL_AUDIT_LOGS
  },
  EventLogs: {
    headers: ['timestamp', 'event_name', 'payload_json'],
    colMap: COL_EVENT_LOGS
  },
  Settings: {
    headers: ['key', 'value', 'description'],
    colMap: COL_SETTINGS
  }
};

// ================================================================================
// 3. HELPER UTILITIES
// ================================================================================

/**
 * Returns formatted timestamp in Asia/Jakarta timezone (WIB).
 * Falls back safely to ISO string if run outside GAS.
 */
function getTimestamp_() {
  if (typeof Utilities !== 'undefined' && Utilities.formatDate) {
    return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
  }
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

/**
 * Safely retrieves the active Spreadsheet instance.
 */
function getSpreadsheet_() {
  if (typeof SpreadsheetApp !== 'undefined') {
    return SpreadsheetApp.getActiveSpreadsheet();
  }
  return null;
}

// ================================================================================
// 4. MAIN SETUP & MIGRATION FUNCTION (Safe Rightmost-Append Migration)
// ================================================================================

/**
 * Initializes all 10 required database sheets, verifies/appends headers,
 * synchronizes missing columns strictly at the rightmost position without data loss,
 * and initializes only neutral configuration defaults. Existing business data is preserved.
 */
function setupDatabase_() {
  var ss = getSpreadsheet_();
  if (!ss) {
    throw new Error('SpreadsheetApp tidak tersedia. Pastikan script ini dijalankan di dalam Google Sheets container.');
  }

  var sheetNames = Object.keys(SCHEMA_DEFINITIONS);
  var migrationReport = [];

  for (var i = 0; i < sheetNames.length; i++) {
    var sheetName = sheetNames[i];
    var schema = SCHEMA_DEFINITIONS[sheetName];
    var sheet = ss.getSheetByName(sheetName);

    // 1. Create sheet if missing
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();

    // 2. If completely empty, write full expected headers
    if (lastRow === 0 || lastCol === 0) {
      sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
      formatHeaderRow_(sheet, schema.headers.length);
      migrationReport.push(sheetName + ': Lembar kerja dibuat dan header diinisialisasi (' + schema.headers.length + ' kolom).');
    } else {
      // 3. Safe rightmost-append: compare existing header row with schema
      var existingHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
      var missingHeaders = [];

      for (var h = 0; h < schema.headers.length; h++) {
        var expectedCol = schema.headers[h];
        if (existingHeaders.indexOf(expectedCol) === -1) {
          missingHeaders.push(expectedCol);
        }
      }

      if (missingHeaders.length > 0) {
        var startCol = lastCol + 1;
        sheet.getRange(1, startCol, 1, missingHeaders.length).setValues([missingHeaders]);
        sheet.getRange(1, startCol, 1, missingHeaders.length)
          .setFontWeight('bold')
          .setBackground('#F5F5F4')
          .setFontColor('#1C1917');
        migrationReport.push(sheetName + ': Menambahkan kolom baru (' + missingHeaders.join(', ') + ') di posisi kanan.');
      } else {
        migrationReport.push(sheetName + ': Skema sudah sinkron (' + lastCol + ' kolom).');
      }
    }
  }

  // 4. Apply only neutral defaults; never create sample commerce records
  var seedResult = seedDatabase_();

  // 5. Commit all writes
  SpreadsheetApp.flush();

  // 6. Log audit entry for migration
  logSystemAudit_('Super Admin', 'SYSTEM_MIGRATION', 'setupDatabase v2.0 executed successfully. ' + migrationReport.join(' | '));

  return {
    success: true,
    timestamp: getTimestamp_(),
    migrationReport: migrationReport,
    seedResult: seedResult
  };
}

/**
 * Formats the header row with clean, high-contrast Editorial styling.
 */
function formatHeaderRow_(sheet, colCount) {
  var headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange
    .setFontWeight('bold')
    .setBackground('#F5F5F4')
    .setFontColor('#1C1917')
    .setHorizontalAlignment('left');

  sheet.setFrozenRows(1);
}

// ================================================================================
// 5. PRE-PRODUCTION CONFIGURATION INITIALIZER
// ================================================================================

/**
 * Adds neutral settings only. Does not fabricate products, orders, customers, returns,
 * events, campaigns, coupons, staff credentials, or shipping prices.
 */
function seedDatabase_() {
  var ss = getSpreadsheet_();
  if (!ss) return { success: false, message: 'Spreadsheet not accessible' };

  var settingsSheet = ss.getSheetByName('Settings');
  if (!settingsSheet) return { success: false, message: 'Sheet Settings tidak tersedia' };

  var existingKeys = getExistingColumnValues_(settingsSheet, 0);
  var neutralSettings = [
    ['BRAND_NAME', 'Croosfaith Devotion', 'Nama brand'],
    ['DISABLED_STORE_FEATURES_JSON', '[]', 'Fitur toko yang dijeda'],
    ['PREPRODUCTION_MODE', 'FALSE', 'Mode produksi aktif; transaksi dan analitik dicatat'],
    ['WA_NUMBER', '', 'Nomor WhatsApp resmi; isi sebelum checkout diaktifkan'],
    ['CURRENCY_PREFIX', 'Rp ', 'Prefiks mata uang'],
    ['DEFAULT_LANGUAGE', 'id', 'Bahasa antarmuka default'],
    ['DEFAULT_CURRENCY', 'IDR', 'Mata uang default'],
    ['CURRENCY_AUTO_SYNC', 'FALSE', 'Aktifkan setelah sumber kurs diverifikasi'],
    ['CURRENCY_RATES_JSON', '{"IDR":1}', 'Kurs dikonfigurasi setelah sumber data diverifikasi'],
    ['FREE_SHIPPING_THRESHOLD_IDR', '', 'Ambang gratis ongkir ditetapkan setelah kebijakan disahkan'],
    ['SHIPPING_ORIGIN_PROVINCE', 'Bali', 'Provinsi asal pengiriman toko'],
    ['SHIPPING_RATES_JSON', '{"zones":{}}', 'Tarif kirim belum dikonfigurasi'],
    ['MARKETPLACE_LINKS_JSON', '{"shopee":"","tokopedia":"","tiktokshop":""}', 'Tautan marketplace resmi'],
    ['SOCIAL_LINKS_JSON', '{"instagram":"","tiktok":"","facebook":"","youtube":"","pinterest":"","whatsapp":""}', 'Tautan sosial resmi'],
    ['STORE_BASE_URL', 'https://croosfaithdevotion.com', 'URL domain resmi'],
    ['SEO_TITLE', 'Croosfaith Devotion | Pre-production', 'Judul sampai storefront siap'],
    ['SEO_DESCRIPTION', 'Storefront Croosfaith Devotion sedang disiapkan.', 'Deskripsi pre-production'],
    ['SEO_KEYWORDS', 'Croosfaith Devotion', 'Kata kunci brand'],
    ['PIN_SUPER_ADMIN', '', 'Wajib dipasangkan dengan SUPER_ADMIN_NAME sebelum login pertama'],
    ['SUPER_ADMIN_NAME', '', 'Nama login Super Admin; harus dipasangkan dengan PIN Super Admin'],
    ['STAFF_ACCOUNTS_JSON', '[]', 'Akun staff resmi; jangan gunakan data contoh'],
    ['DRIVE_FOLDER_NAME', 'CROOSFAITHDEVOTION_PAYMENTS', 'Folder Drive bukti pembayaran'],
    ['DRIVE_PRODUCTS_FOLDER_NAME', 'CROOSFAITHDEVOTION_PRODUCTS', 'Folder Drive aset produk'],
    ['HERO_SLIDES_JSON', '[]', 'Konten hero resmi'],
    ['HERO_AUTOPLAY_SECONDS', '5', 'Interval geser otomatis slide halaman utama (detik, default 5)'],
    ['COLLAB_EVENTS_JSON', '[]', 'Event resmi'],
    ['JASTIP_CONFIG_JSON', '{"enabled":false,"domestic_enabled":false,"intl_enabled":false,"payment_modes":[]}', 'Nonaktif sampai kebijakan dan tarif disahkan'],
    ['OG_TITLE', 'Croosfaith Devotion | Pre-production', 'Judul pratinjau sosial'],
    ['OG_DESCRIPTION', 'Storefront Croosfaith Devotion sedang disiapkan.', 'Deskripsi pratinjau sosial'],
    ['OG_IMAGE_URL', 'https://croosfaithdevotion.com/logo.webp', 'Gambar pratinjau sosial brand'],
    ['PRODUCT_OG_OVERRIDES_JSON', '{}', 'Override sosial per produk resmi']
  ];
  var added = 0;
  for (var i = 0; i < neutralSettings.length; i++) {
    var item = neutralSettings[i];
    if (existingKeys.indexOf(item[0]) === -1) {
      settingsSheet.appendRow(item);
      existingKeys.push(item[0]);
      added++;
    }
  }

  SpreadsheetApp.flush();
  return {
    success: true,
    settingsAdded: added,
    productsAdded: 0,
    productsUpdated: 0,
    variantsAdded: 0,
    campaignsAdded: 0,
    couponsAdded: 0,
    customersAdded: 0,
    ordersAdded: 0,
    returnsAdded: 0,
    auditLogsAdded: 0,
    eventLogsAdded: 0,
    message: 'Inisialisasi konfigurasi netral selesai; tidak ada data transaksi contoh dibuat.'
  };
}

/*
 * Retired AryaStore sample seeding is intentionally removed. The project's connected
 * spreadsheet is preserved as-is; setup never deletes or overwrites existing rows.
 */
function getExistingColumnValues_(sheet, colIndex) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  var data = sheet.getRange(2, colIndex + 1, lastRow - 1, 1).getDisplayValues();
  var values = [];
  for (var i = 0; i < data.length; i++) {
    values.push(data[i][0]);
  }
  return values;
}

/**
 * Appends a record to AuditLogs sheet.
 */
function logSystemAudit_(actorRole, moduleName, detail) {
  var ss = getSpreadsheet_();
  if (!ss) return;

  var auditSheet = ss.getSheetByName('AuditLogs');
  if (auditSheet) {
    auditSheet.appendRow([
      getTimestamp_(),
      actorRole || 'System',
      moduleName || 'GENERAL',
      detail || ''
    ]);
  }
}

// ================================================================================
// 6. HEALTH & STATUS CHECK FUNCTION v2.0
// ================================================================================

/**
 * Audits all 10 sheets and returns detailed status and row counts.
 */
function checkDatabaseStatus_() {
  var ss = getSpreadsheet_();
  if (!ss) return { error: 'Spreadsheet tidak dapat diakses' };

  var status = {
    sheets: {},
    isHealthy: true,
    totalSheets: 0,
    timestamp: getTimestamp_()
  };

  var expectedSheets = Object.keys(SCHEMA_DEFINITIONS);

  for (var i = 0; i < expectedSheets.length; i++) {
    var name = expectedSheets[i];
    var sheet = ss.getSheetByName(name);

    if (!sheet) {
      status.sheets[name] = { exists: false, rowCount: 0, colCount: 0 };
      status.isHealthy = false;
    } else {
      var lastRow = sheet.getLastRow();
      var lastCol = sheet.getLastColumn();
      var headers = lastRow > 0 && lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0] : [];

      status.sheets[name] = {
        exists: true,
        dataRowCount: Math.max(0, lastRow - 1),
        colCount: lastCol,
        headers: headers
      };
      status.totalSheets++;
    }
  }

  return status;
}

// ================================================================================
// 7. GOOGLE SHEETS UI INTEGRATION (onOpen Menu)
// ================================================================================

/**
 * Triggered automatically when the Google Sheet is opened.
 * Adds the official Croosfaith Devotion custom menu to execute database setup, seed migration, and health checks easily.
 */
function onOpen() {
  if (typeof SpreadsheetApp === 'undefined') return;

  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🛍️ Croosfaith Devotion')
    .addItem('Inisialisasi Skema Pre-production', 'menuSetupDatabase_')
    .addItem('Tambahkan Pengaturan Netral', 'menuSeedDatabase_')
    .addSeparator()
    .addItem('Periksa Status Skema Database', 'menuCheckDatabaseStatus_')
    .addToUi();
}

/**
 * UI Action: Runs setupDatabase with modal alert confirmation.
 */
function menuSetupDatabase_() {
  var ui = SpreadsheetApp.getUi();
  try {
    var res = setupDatabase_();
    ui.alert(
      'Inisialisasi Berhasil',
      'Database dan skema tabel telah berhasil disinkronkan ke v2.0.\n' +
      'Laporan migrasi:\n- ' + res.migrationReport.join('\n- '),
      ui.ButtonSet.OK
    );
  } catch (err) {
    ui.alert('Error Inisialisasi', err.toString(), ui.ButtonSet.OK);
  }
}

/**
 * UI Action: Runs seedDatabase with modal alert confirmation.
 */
function menuSeedDatabase_() {
  var ui = SpreadsheetApp.getUi();
  try {
    var res = seedDatabase_();
    ui.alert(
      'Inisialisasi Pengaturan Selesai',
      'Pengaturan netral yang belum ada telah ditambahkan: ' + res.settingsAdded + '.\n' +
      'Tidak ada produk, promosi, pelanggan, pesanan, retur, atau event contoh yang dibuat.\n' +
      'Baris yang sudah ada tidak dihapus atau diubah.',
      ui.ButtonSet.OK
    );
  } catch (err) {
    ui.alert('Error Seed Data', err.toString(), ui.ButtonSet.OK);
  }
}

/**
 * UI Action: Runs checkDatabaseStatus and displays status.
 */
function menuCheckDatabaseStatus_() {
  var ui = SpreadsheetApp.getUi();
  try {
    var status = checkDatabaseStatus_();
    var msg = 'Status Database: ' + (status.isHealthy ? 'SEHAT (Lengkap 10 Sheet v2.0)' : 'PERLU PERBAIKAN') + '\n\n';
    var sheetNames = Object.keys(status.sheets);

    for (var i = 0; i < sheetNames.length; i++) {
      var s = status.sheets[sheetNames[i]];
      msg += sheetNames[i] + ': ' + (s.exists ? s.dataRowCount + ' baris data (' + s.colCount + ' kolom)' : 'TIDAK DITEMUKAN') + '\n';
    }

    ui.alert('Pemeriksaan Status Skema', msg, ui.ButtonSet.OK);
  } catch (err) {
    ui.alert('Error Status Check', err.toString(), ui.ButtonSet.OK);
  }
}

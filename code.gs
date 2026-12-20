/**
 * ================================================================================
 * CROOSFAITHDEVOTION E-COMMERCE ENGINE - SERVER-SIDE BACKEND API (v2.0.0)
 * ================================================================================
 * File: code.gs
 * Target: Google Apps Script Web App (Serverless V8 Engine)
 * Standard: RetroBOT v3.0 & antislop Delivery Gate
 * Version: v2.0.0 (Global E-Commerce Expansion, Technical SEO & Internationalization)
 * 
 * Core Architectural Guarantees:
 * 1. Zero-based numeric index constants for all 10 sheets (strict v2.0 column layout)
 * 2. Sequential Mutex ID Generation (INV-YYYYMM-XXX and RTR-YYYYMM-XXX) via LockService (10s lock)
 * 3. getDisplayValues() on all sheet reads, SpreadsheetApp.flush() on all writes
 * 4. Backend-driven search, multi-attribute filtering, sorting, and pagination
 * 5. Full RBAC authorization matrix (Super Admin, Store Manager, Customer Service)
 * 6. Google Drive storage integration for payment proofs and per-color product images
 * 7. Real-time conversion funnel telemetry and audit logging
 * 8. getPublicConfig() secure configuration endpoint (strict PIN and secret redaction)
 * 9. Multi-currency, bilingual metadata, international shipping, and UTM attribution support
 * 10. Manual shipping areas with server-side rate calculation and destination validation
 * 11. Google Drive Product Image Upload & Multi-Color Gallery support (lh3 direct embed)
 * ================================================================================
 */
// ================================================================================
// 1. COLUMN INDEX CONSTANTS (Zero-Based Mapping for 10 Sheets v2.0)
// ================================================================================

// Production release explicitly approved by the project owner.
var CROOSFAITH_CLIENT_TEST_MODE = false;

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

var SHEET_NAMES = {
  PRODUCTS: 'Products',
  VARIANTS: 'ProductVariants',
  CAMPAIGNS: 'CampaignsAndBundles',
  ORDERS: 'Orders',
  CUSTOMERS: 'Customers',
  COUPONS: 'Coupons',
  RETURNS: 'Returns',
  AUDIT_LOGS: 'AuditLogs',
  EVENT_LOGS: 'EventLogs',
  SETTINGS: 'Settings'
};

var SCHEMA_DEFINITIONS = {
  Products: {
    headers: ['id', 'name', 'category', 'base_price', 'badge', 'description', 'image_url', 'created_at', 'name_en', 'description_en', 'weight_gram', 'marketplace_links_json', 'color_images_json', 'compare_at_price', 'material_specs_json', 'hover_image_url'],
    colMap: COL_PRODUCTS
  },
  ProductVariants: {
    headers: ['variant_id', 'product_id', 'sku', 'color', 'size', 'stock', 'image_url'],
    colMap: COL_VARIANTS
  },
  CampaignsAndBundles: {
    headers: ['campaign_id', 'banner_title', 'banner_desc', 'ends_at', 'is_active', 'bundle_items_json', 'normal_price', 'bundle_price'],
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
// 2. WEB APP ENTRY POINT (doGet) WITH SERVER-SIDE OG/TWITTER INJECTION
// ================================================================================

/**
 * Escapes text for safe HTML attribute and title injection.
 */
function escapeHtmlAttr_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Resolves dynamic OpenGraph and Twitter Card metadata from URL query parameters and Settings.
 */
function resolveDynamicOgMetadata_(params) {
  params = params || {};
  var settings = {};
  try {
    settings = loadSettingsDictionary_();
  } catch (e) {
    settings = {};
  }

  var brandName = settings['BRAND_NAME'] || 'Croosfaith Devotion';
  var baseUrl = (settings['STORE_BASE_URL'] || 'https://croosfaithdevotion.com').replace(/\/+$/, '');
  if (CROOSFAITH_CLIENT_TEST_MODE) {
    return {
      title: brandName + ' | Mode pengembang',
      description: 'Etalase Croosfaith Devotion. Checkout dijeda selama mode pengembang.',
      image: baseUrl + '/logo.webp',
      url: baseUrl + '/',
      type: 'website'
    };
  }
  var ogTitle = settings['OG_TITLE'] || settings['SEO_TITLE'] || (brandName + '. Brand Pakaian');
  var ogDesc = settings['OG_DESCRIPTION'] || settings['SEO_DESCRIPTION'] || 'Croosfaith Devotion. Brand Apparel Asal Bali yang mengusung konsep Dark Art dengan desain yang gahar dan berani tapi tetap tampil elegan.';
  var ogImage = settings['OG_IMAGE_URL'] || (baseUrl + '/logo.webp?v=20261214');
  var ogUrl = baseUrl + '/';
  var ogType = 'website';

  var productParam = params.product ? String(params.product).trim() : '';
  var bundleParam = params.bundle ? String(params.bundle).trim() : '';
  var eventParam = params.event ? String(params.event).trim() : '';
  var viewParam = params.view ? String(params.view).trim().toLowerCase() : '';

  if (productParam) {
    ogUrl = baseUrl + '/?product=' + encodeURIComponent(productParam);
    ogType = 'product';
    var overrides = {};
    try {
      if (settings['PRODUCT_OG_OVERRIDES_JSON']) {
        overrides = JSON.parse(settings['PRODUCT_OG_OVERRIDES_JSON']);
      }
    } catch (e) {
      overrides = {};
    }

    var prodRes = getProductDetail(productParam);
    var prod = prodRes && prodRes.success ? prodRes.product : null;
    if (prod) {
      ogTitle = prod.name + ' | ' + brandName;
      ogDesc = String(prod.description || ogDesc).substring(0, 160);
      ogImage = prod.image_url || ogImage;
    }

    var ov = overrides && overrides[productParam];
    if (ov && typeof ov === 'object') {
      if (ov.title) ogTitle = String(ov.title);
      if (ov.description) ogDesc = String(ov.description);
      if (ov.image_url) ogImage = String(ov.image_url);
    }
  } else if (bundleParam) {
    ogUrl = baseUrl + '/?bundle=' + encodeURIComponent(bundleParam);
    try {
      var cRows = getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS);
      for (var c = 0; c < cRows.length; c++) {
        if (String(cRows[c][COL_CAMPAIGNS.CAMPAIGN_ID]).trim() === bundleParam) {
          ogTitle = (cRows[c][COL_CAMPAIGNS.BANNER_TITLE] || 'Bundle Capsule') + ' | ' + brandName;
          ogDesc = String(cRows[c][COL_CAMPAIGNS.BANNER_DESC] || ogDesc).substring(0, 160);
          try {
            var bItems = JSON.parse(cRows[c][COL_CAMPAIGNS.BUNDLE_ITEMS_JSON] || '[]');
            if (bItems.length > 0 && bItems[0].bundle_image_url) {
              ogImage = bItems[0].bundle_image_url;
            }
          } catch (e2) {}
          break;
        }
      }
    } catch (e) {}
  } else if (eventParam) {
    ogUrl = baseUrl + '/?event=' + encodeURIComponent(eventParam);
    try {
      var evList = JSON.parse(settings['COLLAB_EVENTS_JSON'] || '[]');
      for (var ev = 0; ev < evList.length; ev++) {
        if (String(evList[ev].event_id || evList[ev].id) === eventParam && String(evList[ev].is_active).toUpperCase() !== 'FALSE') {
          ogTitle = (evList[ev].title || 'Collab Event') + ' | ' + brandName;
          ogDesc = String(evList[ev].description || evList[ev].subtitle || ogDesc).substring(0, 160);
          if (evList[ev].cover_image_url) ogImage = evList[ev].cover_image_url;
          break;
        }
      }
    } catch (e) {}
  } else if (viewParam === 'links') {
    ogUrl = baseUrl + '/?view=links';
    try {
      var lCfg = JSON.parse(settings['LINKS_PAGE_CONFIG_JSON'] || '{}');
      if (lCfg.title) ogTitle = lCfg.title + ' | Official Links';
      if (lCfg.bio) ogDesc = lCfg.bio;
    } catch (e) {}
  } else if (viewParam === 'home') {
    ogUrl = baseUrl + '/?view=home';
  }

  return {
    title: ogTitle,
    description: ogDesc,
    image: ogImage,
    url: ogUrl,
    type: ogType
  };
}

/**
 * Replaces or injects dynamic OpenGraph, Twitter, title, and description meta tags into HTML output.
 */
function injectOgMetaTagsIntoHtml_(htmlStr, ogMeta) {
  var escTitle = escapeHtmlAttr_(ogMeta.title);
  var escDesc = escapeHtmlAttr_(ogMeta.description);
  var escImg = escapeHtmlAttr_(ogMeta.image);
  var escUrl = escapeHtmlAttr_(ogMeta.url);
  var escType = escapeHtmlAttr_(ogMeta.type || 'website');

  var out = String(htmlStr || '');

  var replaceMeta = function(pattern, replacementTag) {
    if (pattern.test(out)) {
      out = out.replace(pattern, replacementTag);
      return true;
    }
    return false;
  };

  replaceMeta(/<title>[\s\S]*?<\/title>/i, '<title>' + escTitle + '</title>');

  var extraTags = [];
  if (!replaceMeta(/<meta\s+name=["']description["'][^>]*>/i, '<meta name="description" content="' + escDesc + '">')) {
    extraTags.push('<meta name="description" content="' + escDesc + '">');
  }
  if (!replaceMeta(/<meta\s+property=["']og:type["'][^>]*>/i, '<meta property="og:type" content="' + escType + '">')) {
    extraTags.push('<meta property="og:type" content="' + escType + '">');
  }
  if (!replaceMeta(/<meta\s+property=["']og:url["'][^>]*>/i, '<meta property="og:url" content="' + escUrl + '">')) {
    extraTags.push('<meta property="og:url" content="' + escUrl + '">');
  }
  if (!replaceMeta(/<meta\s+property=["']og:title["'][^>]*>/i, '<meta property="og:title" content="' + escTitle + '">')) {
    extraTags.push('<meta property="og:title" content="' + escTitle + '">');
  }
  if (!replaceMeta(/<meta\s+property=["']og:description["'][^>]*>/i, '<meta property="og:description" content="' + escDesc + '">')) {
    extraTags.push('<meta property="og:description" content="' + escDesc + '">');
  }
  if (!replaceMeta(/<meta\s+property=["']og:image["'][^>]*>/i, '<meta property="og:image" content="' + escImg + '">')) {
    extraTags.push('<meta property="og:image" content="' + escImg + '">');
  }
  if (!replaceMeta(/<meta\s+name=["']twitter:url["'][^>]*>/i, '<meta name="twitter:url" content="' + escUrl + '">')) {
    extraTags.push('<meta name="twitter:url" content="' + escUrl + '">');
  }
  if (!replaceMeta(/<meta\s+name=["']twitter:title["'][^>]*>/i, '<meta name="twitter:title" content="' + escTitle + '">')) {
    extraTags.push('<meta name="twitter:title" content="' + escTitle + '">');
  }
  if (!replaceMeta(/<meta\s+name=["']twitter:description["'][^>]*>/i, '<meta name="twitter:description" content="' + escDesc + '">')) {
    extraTags.push('<meta name="twitter:description" content="' + escDesc + '">');
  }
  if (!replaceMeta(/<meta\s+name=["']twitter:image["'][^>]*>/i, '<meta name="twitter:image" content="' + escImg + '">')) {
    extraTags.push('<meta name="twitter:image" content="' + escImg + '">');
  }

  if (extraTags.length > 0 && /<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, extraTags.join('\n  ') + '\n</head>');
  }

  return out;
}

/**
 * Serves the Single Page Application HTML interface with server-side dynamic OG/Twitter meta tags.
 */
function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  if (params.bridge === '1') {
    var channel = String(params.channel || '');
    if (!/^[a-f0-9]{64}$/.test(channel)) return HtmlService.createHtmlOutput('Invalid connection');
    var bridgeTemplate = HtmlService.createTemplateFromFile('bridge');
    bridgeTemplate.bridgeChannel = channel;
    return bridgeTemplate.evaluate().setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  var ogMeta = resolveDynamicOgMetadata_(params);
  var htmlOutput;
  try {
    var rawHtml = HtmlService.createHtmlOutputFromFile('storefront').getContent();
    if (params.staff === '1') {
      rawHtml = rawHtml.replace(/<body\b/i, '<body data-staff-entry="true"');
      rawHtml = rawHtml.replace(/<\/head>/i, '<meta name="robots" content="noindex,nofollow,noarchive"></head>');
    }
    var injectedHtml = injectOgMetaTagsIntoHtml_(rawHtml, ogMeta);
    htmlOutput = HtmlService.createHtmlOutput(injectedHtml);
  } catch (err) {
    htmlOutput = HtmlService.createHtmlOutput(
      '<!DOCTYPE html><html><head><title>' + escapeHtmlAttr_(ogMeta.title) + '</title>' +
      '<meta property="og:title" content="' + escapeHtmlAttr_(ogMeta.title) + '">' +
      '<meta property="og:description" content="' + escapeHtmlAttr_(ogMeta.description) + '">' +
      '<meta property="og:image" content="' + escapeHtmlAttr_(ogMeta.image) + '">' +
      '</head><body>' +
      '<h2>Croosfaith Devotion E-Commerce Engine</h2>' +
      '<p>Gagal memuat file storefront.html: ' + escapeHtmlAttr_(err.toString()) + '</p>' +
      '</body></html>'
    );
  }

  var faviconBase = String(ogMeta.url || 'https://croosfaithdevotion.com').split('?')[0].replace(/\/+$/, '');
  htmlOutput
    .setTitle(params.staff === '1' ? 'Konsol staf | Croosfaith Devotion' : ogMeta.title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  try {
    htmlOutput.setFaviconUrl(faviconBase + '/favicon.png');
  } catch (faviconErr) {}
  return htmlOutput;
}

// ================================================================================
// 3. CORE INTERNAL UTILITIES
// ================================================================================

/**
 * Formats current date and time in Asia/Jakarta (WIB) timezone.
 */
function getTimestamp_() {
  if (typeof Utilities !== 'undefined' && Utilities.formatDate) {
    return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
  }
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

function getProductPublicUrl_(productId, configuredBaseUrl) {
  var settings = configuredBaseUrl ? null : loadSettingsDictionary_();
  var baseUrl = String(configuredBaseUrl || settings['STORE_BASE_URL'] || 'https://croosfaithdevotion.com').trim().replace(/\/+$/, '');
  return baseUrl + '/?product=' + encodeURIComponent(String(productId || ''));
}

/** Rebuilds customer order counters from the Orders ledger so status changes stay idempotent. */
function syncCustomerOrderSummary_(customerId) {
  if (!customerId) return;
  var ss = getSpreadsheet_();
  if (!ss) return;
  var customersSheet = ss.getSheetByName(SHEET_NAMES.CUSTOMERS);
  var ordersSheet = ss.getSheetByName(SHEET_NAMES.ORDERS);
  if (!customersSheet || !ordersSheet) return;

  var customerLastRow = customersSheet.getLastRow();
  if (customerLastRow <= 1) return;
  var customerRows = customersSheet.getRange(2, 1, customerLastRow - 1, customersSheet.getLastColumn()).getDisplayValues();
  var customerRowIndex = -1;
  for (var c = 0; c < customerRows.length; c++) {
    if (String(customerRows[c][COL_CUSTOMERS.CUSTOMER_ID]) === String(customerId)) {
      customerRowIndex = c + 2;
      break;
    }
  }
  if (customerRowIndex < 0) return;

  var orderCount = 0;
  var totalSpent = 0;
  var orderLastRow = ordersSheet.getLastRow();
  if (orderLastRow > 1) {
    var orderRows = ordersSheet.getRange(2, 1, orderLastRow - 1, Math.max(ordersSheet.getLastColumn(), COL_ORDERS.ADDRESS_JSON + 1)).getDisplayValues();
    for (var o = 0; o < orderRows.length; o++) {
      var order = orderRows[o];
      if (String(order[COL_ORDERS.CUSTOMER_ID]) !== String(customerId)) continue;
      var status = String(order[COL_ORDERS.STATUS] || '');
      if (status !== 'Dibatalkan') orderCount++;
      if (status === 'Selesai') totalSpent += parseFloat(order[COL_ORDERS.GRAND_TOTAL]) || 0;
    }
  }
  customersSheet.getRange(customerRowIndex, COL_CUSTOMERS.TOTAL_ORDERS + 1, 1, 2).setValues([[orderCount, totalSpent]]);
}

/**
 * Safely accesses the active Google Spreadsheet.
 */
function getSpreadsheet_() {
  if (typeof SpreadsheetApp !== 'undefined') {
    return SpreadsheetApp.getActiveSpreadsheet();
  }
  return null;
}

/**
 * Reads all rows from a sheet as display strings (skipping header).
 */
function getSheetDisplayRows_(sheetName) {
  var ss = getSpreadsheet_();
  if (!ss) return [];
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1 || lastCol === 0) return [];
  return sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
}

/**
 * Writes an entry into the AuditLogs sheet.
 */
function logAudit_(actorRole, moduleName, actionDetail) {
  try {
    var ss = getSpreadsheet_();
    if (!ss) return;
    var sheet = ss.getSheetByName(SHEET_NAMES.AUDIT_LOGS);
    if (!sheet) return;
    sheet.appendRow([
      getTimestamp_(),
      actorRole || 'System',
      moduleName || 'GENERAL',
      actionDetail || ''
    ]);
  } catch (err) {
    if (typeof Logger !== 'undefined') {
      Logger.log('Audit log failure: ' + err.toString());
    }
  }
}

/**
 * Reads all configuration parameters into a key-value dictionary.
 */
function loadSettingsDictionary_() {
  var rows = getSheetDisplayRows_(SHEET_NAMES.SETTINGS);
  var dict = Object.create(null);
  for (var i = 0; i < rows.length; i++) {
    var key = rows[i][COL_SETTINGS.KEY];
    var val = rows[i][COL_SETTINGS.VALUE];
    if (key) {
      dict[key] = val;
    }
  }
  return dict;
}

/**
 * Normalizes Indonesian WhatsApp phone numbers to standard international format (628...).
 */
function normalizePhoneNumber_(phone) {
  if (!phone) return '';
  var cleaned = String(phone).replace(/[^0-9]/g, '');
  if (cleaned.indexOf('08') === 0) {
    return '62' + cleaned.substring(1);
  }
  if (cleaned.indexOf('8') === 0) {
    return '62' + cleaned;
  }
  return cleaned;
}

function isValidWhatsAppPhone_(rawPhone) {
  var raw = String(rawPhone || '').trim();
  if (!raw || !/^\+?[\d\s\-().]+$/.test(raw)) return false;
  var rawDigits = raw.replace(/[^0-9]/g, '');
  if (rawDigits.indexOf('620') === 0) return false;
  var clean = normalizePhoneNumber_(raw);
  if (!/^[1-9]\d{8,14}$/.test(clean)) return false;
  if (clean.indexOf('62') === 0 && !/^62[1-9]\d{7,12}$/.test(clean)) return false;
  return true;
}

/**
 * Infers a clean Indonesian province label from a shipping zone code when province column is empty.
 */
function inferProvinceFromZone_(zone) {
  var z = String(zone || '').trim().toUpperCase();
  if (!z) return 'Lainnya';
  if (z === 'JABODETABEK' || z.indexOf('JAKARTA') > -1) return 'DKI Jakarta';
  if (z === 'JAWA_BARAT' || z.indexOf('BANDUNG') > -1 || z.indexOf('BANTEN') > -1) return 'Jawa Barat';
  if (z === 'JAWA_TENGAH_DIY' || z.indexOf('SEMARANG') > -1 || z.indexOf('YOGYA') > -1) return 'Jawa Tengah';
  if (z === 'JAWA_TIMUR' || z.indexOf('SURABAYA') > -1) return 'Jawa Timur';
  if (z === 'BALI') return 'Bali';
  if (z === 'BALI_NTB_NTT' || z.indexOf('BALI') > -1 || z.indexOf('DENPASAR') > -1) return 'Bali';
  if (z === 'NTB_NTT') return 'Nusa Tenggara Barat';
  if (z === 'JAWA_MADURA') return 'Jawa Timur';
  if (z === 'JAWA_BALI') return 'Jawa Barat';
  if (z === 'SUMATERA' || z.indexOf('MEDAN') > -1 || z.indexOf('PALEMBANG') > -1) return 'Sumatera Utara';
  if (z === 'KALIMANTAN' || z === 'KALIMANTAN_SULAWESI' || z.indexOf('BALIKPAPAN') > -1) return 'Kalimantan Timur';
  if (z === 'SULAWESI_MALUKU_PAPUA' || z === 'MALUKU_PAPUA' || z.indexOf('MAKASSAR') > -1) return 'Sulawesi Selatan';
  if (z === 'SINGAPORE' || z === 'MALAYSIA' || z === 'SOUTHEAST_ASIA' || z === 'EAST_ASIA' || z === 'AUSTRALIA_NZ' || z === 'EUROPE' || z === 'NORTH_AMERICA' || z === 'REST_OF_WORLD' || z.indexOf('INTERNATIONAL') > -1) {
    return 'Internasional';
  }
  return 'Lainnya';
}

/**
 * Maps any Indonesian province name to its standard shipping matrix zone key.
 */
function mapProvinceToZone_(province) {
  var p = String(province || '').trim().toLowerCase();
  if (!p) return '';
  if (p.indexOf('jakarta') > -1 || p === 'dki jakarta') return 'JABODETABEK';
  if (p.indexOf('jawa barat') > -1 || p.indexOf('banten') > -1) return 'JAWA_BARAT';
  if (p.indexOf('jawa tengah') > -1 || p.indexOf('yogyakarta') > -1 || p.indexOf('diy') > -1) return 'JAWA_TENGAH_DIY';
  if (p.indexOf('jawa timur') > -1) return 'JAWA_TIMUR';
  if (p.indexOf('bali') > -1) return 'BALI';
  if (p.indexOf('nusa tenggara') > -1) return 'NTB_NTT';
  if (p.indexOf('aceh') > -1 || p.indexOf('sumatera') > -1 || p.indexOf('riau') > -1 || p.indexOf('jambi') > -1 || p.indexOf('bengkulu') > -1 || p.indexOf('lampung') > -1 || p.indexOf('bangka') > -1) return 'SUMATERA';
  if (p.indexOf('kalimantan') > -1 || p.indexOf('sulawesi') > -1 || p.indexOf('gorontalo') > -1) return 'KALIMANTAN_SULAWESI';
  if (p.indexOf('maluku') > -1 || p.indexOf('papua') > -1) return 'MALUKU_PAPUA';
  return '';
}

/**
 * Computes Jastip (Personal Shopper) service + weight fee from JASTIP_CONFIG_JSON.
 */
function calculateJastipFee_(subtotalIDR, weightGram, isInternational, jastipCfg) {
  jastipCfg = jastipCfg || {};
  var baseFee = parseFloat(isInternational ? jastipCfg.intl_base_fee : jastipCfg.base_fee);
  var feePct = parseFloat(jastipCfg.fee_pct);
  var minFee = parseFloat(jastipCfg.min_fee);
  var maxFee = parseFloat(jastipCfg.max_fee);
  var perKg = parseFloat(isInternational ? jastipCfg.intl_per_kg : jastipCfg.per_kg);
  var parsedWeight = parseFloat(weightGram);
  if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || ![baseFee, feePct, minFee, maxFee, perKg].every(function(value) {
    return Number.isFinite(value) && value >= 0;
  })) {
    return { success: false, message: 'Tarif Jastip belum lengkap atau belum terverifikasi.' };
  }
  var weightKg = Math.max(1, Math.ceil(parsedWeight / 1000));
  var pctFee = Math.round((parseFloat(subtotalIDR) || 0) * (feePct / 100));
  var serviceFee = baseFee + pctFee;
  if (minFee > 0 && serviceFee < minFee) serviceFee = minFee;
  if (maxFee > 0 && serviceFee > maxFee) serviceFee = maxFee;
  var weightFee = weightKg * perKg;
  return {
    success: true,
    totalCost: serviceFee + weightFee,
    serviceFee: serviceFee,
    weightFee: weightFee,
    weightKg: weightKg
  };
}

/**
 * Parses STAFF_ACCOUNTS_JSON safely, discarding malformed or Super Admin entries.
 */
function parseStaffAccounts_(rawJson) {
  var list = [];
  try {
    var parsed = typeof rawJson === 'string' ? JSON.parse(rawJson || '[]') : rawJson;
    if (Array.isArray(parsed)) {
      for (var i = 0; i < parsed.length; i++) {
        var acc = parsed[i];
        if (!acc || typeof acc !== 'object') continue;
        var rName = String(acc.role || '').trim();
        if (rName === 'Super Admin') continue;
        if (rName !== 'Store Manager' && rName !== 'Customer Service') continue;
        list.push({
          id: String(acc.id || ('STF-' + (i + 1))),
          role: rName,
          name: String(acc.name || '').trim(),
          pin: String(acc.pin || '').trim(),
          whatsapp_no: normalizePhoneNumber_(acc.whatsapp_no || ''),
          is_active: acc.is_active !== false && String(acc.is_active).toUpperCase() !== 'FALSE'
        });
      }
    }
  } catch (e) {
    list = [];
  }
  return list;
}

/**
 * Builds sanitized public CS WhatsApp contact list (zero PIN or staff login identity exposure).
 */
function buildPublicCsContacts_(dict) {
  var primaryWa = '';
  try {
    var staff = parseStaffAccounts_(dict['STAFF_ACCOUNTS_JSON'] || '[]');
    for (var i = 0; i < staff.length; i++) {
      if (staff[i].is_active && staff[i].role === 'Customer Service' && staff[i].whatsapp_no) {
        primaryWa = normalizePhoneNumber_(staff[i].whatsapp_no);
        if (primaryWa) break;
      }
    }
  } catch (e) {}

  if (!primaryWa) {
    primaryWa = normalizePhoneNumber_(dict['WA_NUMBER'] || '');
  }
  if (!primaryWa) return [];

  return [{
    id: 'CS-DEFAULT',
    name: 'Layanan pelanggan ' + (dict['BRAND_NAME'] || 'Croosfaith Devotion'),
    whatsapp_no: primaryWa
  }];
}

// ================================================================================
// 4. PUBLIC STOREFRONT API ENDPOINTS
// ================================================================================

/**
 * Returns safe public storefront configuration parameters.
 * STRICTLY redacts and filters out administrative PINs, staff PIN rosters, private API keys, and internal folder names.
 */
var STORE_FEATURES = {
  checkout: { label: 'Checkout', public: true },
  tracking: { label: 'Pelacakan pesanan', public: true },
  paymentProof: { label: 'Unggah bukti pembayaran', public: true },
  returns: { label: 'Pengajuan retur pelanggan', public: true },
  coupons: { label: 'Kupon di etalase', public: true },
  bundles: { label: 'Bundle di etalase', public: true },
  collaborations: { label: 'Acara kolaborasi', public: true },
  whatsapp: { label: 'Tanya CS via WhatsApp', public: true },
  wishlist: { label: 'Wishlist', public: true },
  quickBuy: { label: 'Pilihan varian cepat', public: true },
  search: { label: 'Pencarian produk', public: true },
  sizeGuide: { label: 'Panduan ukuran', public: true },
  hero: { label: 'Carousel hero', public: true },
  announcement: { label: 'Pengumuman', public: true },
  trustBar: { label: 'Keunggulan toko', public: true },
  bioProducts: { label: 'Best Seller di Bio', public: true },
  bioVideo: { label: 'Video di Bio', public: true },
  bioPlatforms: { label: 'Ikon platform di Bio', public: true },
  telemetry: { label: 'Pencatatan statistik kunjungan', public: true },
  recentlyViewed: { label: 'Produk yang baru dilihat', public: true },
  productSharing: { label: 'Bagikan tautan produk', public: true },
  localePicker: { label: 'Pilihan bahasa dan mata uang', public: true },
  websiteQr: { label: 'QR situs di footer', public: true },
  productWrite: { label: 'Tambah dan ubah produk', public: false },
  productDelete: { label: 'Hapus produk', public: false },
  variantWrite: { label: 'Tambah dan ubah varian', public: false },
  variantDelete: { label: 'Hapus varian', public: false },
  stockWrite: { label: 'Ubah stok cepat SKU', public: false },
  productImages: { label: 'Unggah foto produk dan varian', public: false },
  bundleImages: { label: 'Unggah foto bundle', public: false },
  contentImages: { label: 'Unggah foto konten dan pengaturan', public: false },
  barcode: { label: 'Cetak barcode produk', public: false },
  orderStatus: { label: 'Ubah status dan ongkir pesanan', public: false },
  shippingWrite: { label: 'Kelola resi dan status pengiriman', public: false },
  returnReview: { label: 'Tinjau pengajuan retur', public: false },
  couponWrite: { label: 'Tambah dan ubah kupon', public: false },
  couponDelete: { label: 'Hapus kupon', public: false },
  bundleWrite: { label: 'Tambah dan ubah bundle', public: false },
  bundleDelete: { label: 'Hapus bundle', public: false },
  contentWrite: { label: 'Ubah konten toko', public: false },
  shippingAreas: { label: 'Ubah area dan tarif manual', public: false },
  exports: { label: 'Ekspor pesanan dan ringkasan', public: false },
  customerDirectory: { label: 'Direktori pelanggan', public: false },
  auditViewer: { label: 'Tampilan log aktivitas staf', public: false },
  mediaAudit: { label: 'Pemeriksaan referensi media Drive', public: false }
};

function getDisabledStoreFeatures_(settings) {
  try {
    var disabled = JSON.parse((settings || loadSettingsDictionary_()).DISABLED_STORE_FEATURES_JSON || '[]');
    return Array.isArray(disabled) ? Object.keys(STORE_FEATURES).filter(function (key) {
      return disabled.indexOf(key) !== -1;
    }) : [];
  } catch (err) {
    return [];
  }
}

function storeFeatureDisabled_(feature, settings) {
  return getDisabledStoreFeatures_(settings).indexOf(feature) !== -1;
}

function featurePaused_() {
  return { success: false, message: 'Fitur ini sedang dijeda di Pengaturan Toko.' };
}

function publicDisabledStoreFeatures_(settings) {
  return getDisabledStoreFeatures_(settings).filter(function (key) {
    return STORE_FEATURES[key].public;
  });
}

function saveStoreFeatures(disabled, expected, role, sessionToken) {
  if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
    return { success: false, message: 'Pengaturan fitur hanya tersedia untuk Super Admin.' };
  }
  if (!Array.isArray(disabled) || !Array.isArray(expected) || disabled.length > Object.keys(STORE_FEATURES).length ||
      disabled.some(function (key) {
        return typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(STORE_FEATURES, key);
      })) {
    return { success: false, message: 'Daftar fitur tidak valid.' };
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Sesi berakhir. Silakan masuk kembali.' };
    }
    if (JSON.stringify(getDisabledStoreFeatures_()) !== JSON.stringify(expected)) {
      return { success: false, message: 'Pengaturan fitur sudah berubah. Muat ulang pengaturan sebelum menyimpan.' };
    }
    var next = Object.keys(STORE_FEATURES).filter(function (key) { return disabled.indexOf(key) !== -1; });
    var sheet = getSpreadsheet_().getSheetByName(SHEET_NAMES.SETTINGS);
    var rows = sheet.getDataRange().getDisplayValues();
    var rowIndex = rows.findIndex(function (row) { return row[COL_SETTINGS.KEY] === 'DISABLED_STORE_FEATURES_JSON'; });
    if (rowIndex < 0) sheet.appendRow(['DISABLED_STORE_FEATURES_JSON', JSON.stringify(next), 'Fitur toko yang dijeda']);
    else sheet.getRange(rowIndex + 1, COL_SETTINGS.VALUE + 1).setValue(JSON.stringify(next));
    logAudit_(role, 'Settings', 'Fitur yang dijeda: ' + (next.join(', ') || 'tidak ada'));
    SpreadsheetApp.flush();
    return { success: true, disabled: next };
  } catch (err) {
    console.error('Gagal menyimpan pengaturan fitur.', err);
    return { success: false, message: 'Pengaturan fitur gagal disimpan.' };
  } finally {
    lock.releaseLock();
  }
}

function reserveCatalogId_(prefix, minSequence, digits) {
  var props = PropertiesService.getScriptProperties();
  var key = 'LAST_ID_' + prefix;
  var sequence = Math.max(minSequence, (Number(props.getProperty(key)) || 0) + 1);
  props.setProperty(key, String(sequence));
  return prefix + '-' + String(sequence).padStart(digits, '0');
}

function keepCatalogId_(prefix, id) {
  var match = String(id || '').match(/^[a-z]+-(\d+)$/i);
  if (!match) return;
  var props = PropertiesService.getScriptProperties();
  var key = 'LAST_ID_' + prefix;
  var sequence = Number(match[1]);
  if (sequence > (Number(props.getProperty(key)) || 0)) props.setProperty(key, String(sequence));
}

function plainSheetText_(value) {
  return typeof value === 'string' && /^\s*=/.test(value) ? "'" + value : value;
}

function getPublicConfig() {
  try {
    var dict = loadSettingsDictionary_();

    var publicKeys = [
      'BRAND_NAME',
      'PREPRODUCTION_MODE',
      'WA_NUMBER',
      'CURRENCY_PREFIX',
      'DEFAULT_LANGUAGE',
      'DEFAULT_CURRENCY',
      'CURRENCY_AUTO_SYNC',
      'CURRENCY_RATES_JSON',
      'FREE_SHIPPING_THRESHOLD_IDR',
      'SHIPPING_ORIGIN_PROVINCE',
      'SHIPPING_RATES_JSON',
      'MARKETPLACE_LINKS_JSON',
      'SOCIAL_LINKS_JSON',
      'STORE_BASE_URL',
      'SEO_TITLE',
      'SEO_DESCRIPTION',
      'SEO_KEYWORDS',
      'HERO_BADGE_EN',
      'HERO_TITLE_EN',
      'HERO_DESC_EN',
      'HERO_SLIDES_JSON',
      'HERO_AUTOPLAY_SECONDS',
      'HERO_CAPTION_TITLE_EN',
      'HERO_CAPTION_DESC_EN',
      'HERO_CTA_EXPLORE_EN',
      'HERO_CTA_GUIDE_EN',
      'ANNOUNCEMENT_TAG',
      'ANNOUNCEMENT_TAG_EN',
      'ANNOUNCEMENT_TITLE',
      'ANNOUNCEMENT_TITLE_EN',
      'ATELIER_ADDRESS',
      'CUSTOMER_CARE_HOURS',
      'CUSTOMER_CARE_HOURS_EN',
      'CUSTOMER_CARE_EMAIL',
      'FOOTER_ABOUT_TEXT',
      'FOOTER_ABOUT_TEXT_EN',
      'VALUE_PROPOSITIONS_JSON',
      'ORDER_NOTICE_TEXT',
      'ORDER_NOTICE_TEXT_EN',
      'LINKS_PAGE_CONFIG_JSON',
      'WA_CS_HOME_TEMPLATE',
      'WA_CS_HOME_TEMPLATE_EN',
      'WA_CS_PRODUCT_TEMPLATE',
      'WA_CS_PRODUCT_TEMPLATE_EN',
      'COLLAB_EVENTS_JSON',
      'JASTIP_CONFIG_JSON',
      'OG_TITLE',
      'OG_DESCRIPTION',
      'OG_IMAGE_URL',
      'PRODUCT_OG_OVERRIDES_JSON'
    ];

    var publicConfig = {};
    for (var i = 0; i < publicKeys.length; i++) {
      var k = publicKeys[i];
      if (dict[k] !== undefined) {
        publicConfig[k] = dict[k];
      }
    }

    if (!String(publicConfig['SHIPPING_ORIGIN_PROVINCE'] || '').trim()) {
      publicConfig['SHIPPING_ORIGIN_PROVINCE'] = 'Bali';
    }
    var rawHeroAutoplay = String(publicConfig['HERO_AUTOPLAY_SECONDS'] !== undefined ? publicConfig['HERO_AUTOPLAY_SECONDS'] : '').trim();
    if (!/^\d+$/.test(rawHeroAutoplay)) {
      publicConfig['HERO_AUTOPLAY_SECONDS'] = '5';
    } else {
      var parsedHeroAutoplay = parseInt(rawHeroAutoplay, 10);
      publicConfig['HERO_AUTOPLAY_SECONDS'] = (parsedHeroAutoplay === 0 || (parsedHeroAutoplay >= 2 && parsedHeroAutoplay <= 60))
        ? String(parsedHeroAutoplay)
        : '5';
    }
    publicConfig.disabledFeatures = publicDisabledStoreFeatures_(dict);
    publicConfig['PREPRODUCTION_MODE'] = CROOSFAITH_CLIENT_TEST_MODE ? 'TRUE' : 'FALSE';
    publicConfig['CS_WHATSAPP_CONTACTS'] = buildPublicCsContacts_(dict);

    // Explicit security purge to prevent any secret or PIN leak
    delete publicConfig['PIN_SUPER_ADMIN'];
    delete publicConfig['SUPER_ADMIN_NAME'];
    delete publicConfig['PIN_STORE_MANAGER'];
    delete publicConfig['PIN_CUSTOMER_SERVICE'];
    delete publicConfig['STAFF_ACCOUNTS_JSON'];
    delete publicConfig['DRIVE_FOLDER_NAME'];
    delete publicConfig['DRIVE_PRODUCTS_FOLDER_NAME'];
    delete publicConfig['DRIVE_REPORTS_FOLDER_NAME'];
    delete publicConfig['DRIVE_REPORTS_SHARE_EMAIL'];

    return {
      success: true,
      config: publicConfig
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memuat konfigurasi publik: ' + err.toString(),
      config: {}
    };
  }
}

/**
 * One-way cleanup for settings explicitly removed from the active product.
 * Safe to call on each config request until the legacy rows no longer contain values.
 */
/**
 * Returns filtered, searched, sorted, and paginated product catalog items.
 * Joins ProductVariants to calculate aggregate inventory and available sizes.
 * Supports bilingual attributes (name_en, description_en), weight, marketplace links,
 * and multi-color image gallery mappings.
 */
function getProducts(filters) {
  try {
    filters = filters || {};
    var search = (filters.search || '').trim().toLowerCase();
    var category = filters.category || 'All';
    var minPrice = filters.minPrice ? parseFloat(filters.minPrice) : 0;
    var maxPrice = filters.maxPrice ? parseFloat(filters.maxPrice) : 0;
    var onlyDiscount = filters.onlyDiscount === true || filters.onlyDiscount === 'true';
    var inStockOnly = filters.inStockOnly === true || filters.inStockOnly === 'true';
    var size = filters.size || 'All';
    var badge = filters.badge || 'All';
    var sortBy = filters.sortBy || 'newest';
    var page = parseInt(filters.page, 10) || 1;
    var hasExplicitLimit = filters.limit !== undefined && filters.limit !== null && filters.limit !== '';
    var parsedLimit = hasExplicitLimit ? parseInt(filters.limit, 10) : 500;
    var limit = Math.min(500, Math.max(1, Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 500));

    var productRows = getSheetDisplayRows_(SHEET_NAMES.PRODUCTS);
    var variantRows = getSheetDisplayRows_(SHEET_NAMES.VARIANTS);
    var productBaseUrl = loadSettingsDictionary_()['STORE_BASE_URL'] || 'https://croosfaithdevotion.com';

    var variantsByProduct = {};
    for (var v = 0; v < variantRows.length; v++) {
      var vRow = variantRows[v];
      var pId = vRow[COL_VARIANTS.PRODUCT_ID];
      if (!variantsByProduct[pId]) {
        variantsByProduct[pId] = [];
      }
      var stockNum = parseInt(vRow[COL_VARIANTS.STOCK], 10) || 0;
      var vImg = vRow.length > COL_VARIANTS.IMAGE_URL ? (vRow[COL_VARIANTS.IMAGE_URL] || '') : '';
      variantsByProduct[pId].push({
        variant_id: vRow[COL_VARIANTS.VARIANT_ID],
        product_id: pId,
        sku: vRow[COL_VARIANTS.SKU],
        color: vRow[COL_VARIANTS.COLOR],
        size: vRow[COL_VARIANTS.SIZE],
        stock: stockNum,
        image_url: vImg
      });
    }

    var filtered = [];

    for (var i = 0; i < productRows.length; i++) {
      var row = productRows[i];
      var prodId = row[COL_PRODUCTS.ID];
      var prodName = row[COL_PRODUCTS.NAME];
      var prodCat = row[COL_PRODUCTS.CATEGORY];
      var basePrice = parseFloat(row[COL_PRODUCTS.BASE_PRICE]) || 0;
      var compareAtPrice = row.length > COL_PRODUCTS.COMPARE_AT_PRICE ? (parseFloat(row[COL_PRODUCTS.COMPARE_AT_PRICE]) || 0) : 0;
      var discountPercent = (compareAtPrice > basePrice) ? Math.round(((compareAtPrice - basePrice) / compareAtPrice) * 100) : 0;
      var prodBadge = row[COL_PRODUCTS.BADGE];
      var prodDesc = row[COL_PRODUCTS.DESCRIPTION];
      var prodImage = row[COL_PRODUCTS.IMAGE_URL];
      var prodCreatedAt = row[COL_PRODUCTS.CREATED_AT];
      var prodNameEn = row[COL_PRODUCTS.NAME_EN] || prodName;
      var prodDescEn = row[COL_PRODUCTS.DESCRIPTION_EN] || prodDesc;
      var weightGram = parseInt(row[COL_PRODUCTS.WEIGHT_GRAM], 10) || 0;

      var marketplaceLinks = {};
      try {
        var mpRaw = row[COL_PRODUCTS.MARKETPLACE_LINKS_JSON];
        if (mpRaw) marketplaceLinks = JSON.parse(mpRaw);
      } catch (e) {
        marketplaceLinks = {};
      }

      var colorImages = {};
      try {
        var ciRaw = row.length > COL_PRODUCTS.COLOR_IMAGES_JSON ? row[COL_PRODUCTS.COLOR_IMAGES_JSON] : '';
        if (ciRaw) colorImages = JSON.parse(ciRaw);
      } catch (e) {
        colorImages = {};
      }

      var materialSpecs = {};
      try {
        var msRaw = row.length > COL_PRODUCTS.MATERIAL_SPECS_JSON ? row[COL_PRODUCTS.MATERIAL_SPECS_JSON] : '';
        if (msRaw) materialSpecs = JSON.parse(msRaw);
      } catch (e) {
        materialSpecs = {};
      }

      var hoverImageUrl = row.length > COL_PRODUCTS.HOVER_IMAGE_URL ? String(row[COL_PRODUCTS.HOVER_IMAGE_URL] || '') : '';

      var prodVariants = variantsByProduct[prodId] || [];

      var totalStock = 0;
      var availableSizes = [];
      var colorsList = [];

      for (var j = 0; j < prodVariants.length; j++) {
        var vr = prodVariants[j];
        totalStock += vr.stock;
        if (vr.stock > 0 && availableSizes.indexOf(vr.size) === -1) {
          availableSizes.push(vr.size);
        }
        if (colorsList.indexOf(vr.color) === -1) {
          colorsList.push(vr.color);
        }
      }

      if (category !== 'All' && category !== 'Semua' && prodCat.toLowerCase() !== category.toLowerCase()) {
        continue;
      }

      if (minPrice > 0 && basePrice < minPrice) {
        continue;
      }

      if (maxPrice > 0 && basePrice > maxPrice) {
        continue;
      }

      if (onlyDiscount && !(compareAtPrice > basePrice)) {
        continue;
      }

      if (inStockOnly && totalStock <= 0) {
        continue;
      }

      if (badge !== 'All' && badge !== 'Semua' && prodBadge.toLowerCase() !== badge.toLowerCase()) {
        continue;
      }

      if (size !== 'All' && size !== 'Semua') {
        var sizeMatch = false;
        for (var k = 0; k < prodVariants.length; k++) {
          if (prodVariants[k].size.toUpperCase() === size.toUpperCase() && prodVariants[k].stock > 0) {
            sizeMatch = true;
            break;
          }
        }
        if (!sizeMatch) continue;
      }

      if (search) {
        var searchHaystack = (prodName + ' ' + prodDesc + ' ' + prodCat + ' ' + prodBadge + ' ' + prodNameEn + ' ' + prodDescEn).toLowerCase();
        if (searchHaystack.indexOf(search) === -1) {
          continue;
        }
      }

      filtered.push({
        id: prodId,
        product_url: getProductPublicUrl_(prodId, productBaseUrl),
        name: prodName,
        name_en: prodNameEn,
        category: prodCat,
        base_price: basePrice,
        compare_at_price: compareAtPrice,
        discount_percent: discountPercent,
        badge: prodBadge,
        description: prodDesc,
        description_en: prodDescEn,
        weight_gram: weightGram,
        marketplace_links: marketplaceLinks,
        marketplace_links_json: row[COL_PRODUCTS.MARKETPLACE_LINKS_JSON] || '{}',
        color_images: colorImages,
        color_images_json: (row.length > COL_PRODUCTS.COLOR_IMAGES_JSON ? row[COL_PRODUCTS.COLOR_IMAGES_JSON] : '') || '{}',
        material_specs: materialSpecs,
        material_specs_json: (row.length > COL_PRODUCTS.MATERIAL_SPECS_JSON ? row[COL_PRODUCTS.MATERIAL_SPECS_JSON] : '') || '{}',
        hover_image_url: hoverImageUrl,
        image_url: prodImage,
        created_at: prodCreatedAt,
        total_stock: totalStock,
        available_sizes: availableSizes,
        colors: colorsList,
        variants: prodVariants,
        variants_count: prodVariants.length
      });
    }

    var salesByProduct = {};
    if (sortBy === 'popular') {
      var orderRows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
      for (var o = 0; o < orderRows.length; o++) {
        if (orderRows[o][COL_ORDERS.STATUS] === 'Dibatalkan') continue;
        try {
          var orderItems = JSON.parse(orderRows[o][COL_ORDERS.ITEMS_JSON] || '[]');
          for (var oi = 0; oi < orderItems.length; oi++) {
            var itemPid = orderItems[oi].product_id;
            var itemQty = parseInt(orderItems[oi].quantity, 10) || 1;
            if (itemPid) {
              salesByProduct[itemPid] = (salesByProduct[itemPid] || 0) + itemQty;
            }
          }
        } catch (e) {}
      }
    }

    if (sortBy === 'price_asc') {
      filtered.sort(function(a, b) { return a.base_price - b.base_price; });
    } else if (sortBy === 'price_desc') {
      filtered.sort(function(a, b) { return b.base_price - a.base_price; });
    } else if (sortBy === 'name_asc') {
      filtered.sort(function(a, b) { return String(a.name || '').localeCompare(String(b.name || '')); });
    } else if (sortBy === 'name_desc') {
      filtered.sort(function(a, b) { return String(b.name || '').localeCompare(String(a.name || '')); });
    } else if (sortBy === 'oldest') {
      filtered.sort(function(a, b) {
        if (a.created_at && b.created_at) {
          return a.created_at.localeCompare(b.created_at);
        }
        return a.id.localeCompare(b.id);
      });
    } else if (sortBy === 'popular') {
      filtered.sort(function(a, b) {
        var diff = (salesByProduct[b.id] || 0) - (salesByProduct[a.id] || 0);
        if (diff !== 0) return diff;
        var badgeScore = function(badgeVal) {
          return badgeVal === 'Best Seller' ? 3 : (badgeVal === 'Limited Edition' ? 2 : (badgeVal === 'New Arrival' ? 1 : 0));
        };
        var bDiff = badgeScore(b.badge) - badgeScore(a.badge);
        if (bDiff !== 0) return bDiff;
        if (b.created_at && a.created_at) return b.created_at.localeCompare(a.created_at);
        return b.id.localeCompare(a.id);
      });
    } else if (sortBy === 'featured') {
      var featuredScore = function(item) {
        var badgeScore = item.badge === 'Best Seller' ? 3 : (item.badge === 'Limited Edition' ? 2 : (item.badge === 'New Arrival' ? 1 : 0));
        var discountBonus = item.discount_percent > 0 ? 1 : 0;
        return badgeScore * 2 + discountBonus;
      };
      filtered.sort(function(a, b) {
        var scoreDiff = featuredScore(b) - featuredScore(a);
        if (scoreDiff !== 0) return scoreDiff;
        if (b.created_at && a.created_at) return b.created_at.localeCompare(a.created_at);
        return b.id.localeCompare(a.id);
      });
    } else {
      filtered.sort(function(a, b) {
        if (b.created_at && a.created_at) {
          return b.created_at.localeCompare(a.created_at);
        }
        return b.id.localeCompare(a.id);
      });
    }

    var totalCount = filtered.length;
    var totalPages = Math.ceil(totalCount / limit) || 1;
    if (page < 1) page = 1;
    if (page > totalPages && totalPages > 0) page = totalPages;

    var startIndex = (page - 1) * limit;
    var pagedProducts = filtered.slice(startIndex, startIndex + limit);

    return {
      success: true,
      products: pagedProducts,
      totalCount: totalCount,
      page: page,
      totalPages: totalPages,
      limit: limit
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengambil katalog produk: ' + err.toString(),
      products: [],
      totalCount: 0
    };
  }
}

/**
 * Lightweight public product cards for the bio page. Product detail and inventory
 * are revalidated from the live catalog when a shopper opens an item.
 */
function getFeaturedProducts() {
  var result = getProducts({ badge: 'Best Seller', sortBy: 'featured', page: 1, limit: 6 });
  if (!result || !result.success) return result || { success: false, products: [] };
  return {
    success: true,
    products: (result.products || []).map(function(product) {
      return {
        id: product.id,
        name: product.name,
        name_en: product.name_en,
        category: product.category,
        base_price: product.base_price,
        compare_at_price: product.compare_at_price,
        discount_percent: product.discount_percent,
        image_url: product.image_url,
        color_images: product.color_images,
        total_stock: product.total_stock,
        badge: product.badge
      };
    })
  };
}

/**
 * Returns full details of a specific product and all its variant stock units including color images.
 */
function getProductDetail(productId) {
  try {
    if (!productId) {
      return { success: false, message: 'ID Produk diperlukan' };
    }

    var productRows = getSheetDisplayRows_(SHEET_NAMES.PRODUCTS);
    var product = null;

    for (var i = 0; i < productRows.length; i++) {
      var row = productRows[i];
      if (row[COL_PRODUCTS.ID] === productId) {
        var mp = {};
        try {
          if (row[COL_PRODUCTS.MARKETPLACE_LINKS_JSON]) mp = JSON.parse(row[COL_PRODUCTS.MARKETPLACE_LINKS_JSON]);
        } catch (e) { mp = {}; }

        var ci = {};
        try {
          var rawCi = row.length > COL_PRODUCTS.COLOR_IMAGES_JSON ? row[COL_PRODUCTS.COLOR_IMAGES_JSON] : '';
          if (rawCi) ci = JSON.parse(rawCi);
        } catch (e) { ci = {}; }

        var ms = {};
        try {
          var rawMs = row.length > COL_PRODUCTS.MATERIAL_SPECS_JSON ? row[COL_PRODUCTS.MATERIAL_SPECS_JSON] : '';
          if (rawMs) ms = JSON.parse(rawMs);
        } catch (e) { ms = {}; }

        var hoverUrlDetail = row.length > COL_PRODUCTS.HOVER_IMAGE_URL ? String(row[COL_PRODUCTS.HOVER_IMAGE_URL] || '') : '';

        var basePriceDetail = parseFloat(row[COL_PRODUCTS.BASE_PRICE]) || 0;
        var compareAtPriceDetail = row.length > COL_PRODUCTS.COMPARE_AT_PRICE ? (parseFloat(row[COL_PRODUCTS.COMPARE_AT_PRICE]) || 0) : 0;
        var discountPercentDetail = (compareAtPriceDetail > basePriceDetail) ? Math.round(((compareAtPriceDetail - basePriceDetail) / compareAtPriceDetail) * 100) : 0;

        product = {
          id: row[COL_PRODUCTS.ID],
          product_url: getProductPublicUrl_(row[COL_PRODUCTS.ID]),
          name: row[COL_PRODUCTS.NAME],
          name_en: row[COL_PRODUCTS.NAME_EN] || row[COL_PRODUCTS.NAME],
          category: row[COL_PRODUCTS.CATEGORY],
          base_price: basePriceDetail,
          compare_at_price: compareAtPriceDetail,
          discount_percent: discountPercentDetail,
          badge: row[COL_PRODUCTS.BADGE],
          description: row[COL_PRODUCTS.DESCRIPTION],
          description_en: row[COL_PRODUCTS.DESCRIPTION_EN] || row[COL_PRODUCTS.DESCRIPTION],
          weight_gram: parseInt(row[COL_PRODUCTS.WEIGHT_GRAM], 10) || 0,
          marketplace_links: mp,
          marketplace_links_json: row[COL_PRODUCTS.MARKETPLACE_LINKS_JSON] || '{}',
          color_images: ci,
          color_images_json: (row.length > COL_PRODUCTS.COLOR_IMAGES_JSON ? row[COL_PRODUCTS.COLOR_IMAGES_JSON] : '') || '{}',
          material_specs: ms,
          material_specs_json: (row.length > COL_PRODUCTS.MATERIAL_SPECS_JSON ? row[COL_PRODUCTS.MATERIAL_SPECS_JSON] : '') || '{}',
          hover_image_url: hoverUrlDetail,
          image_url: row[COL_PRODUCTS.IMAGE_URL],
          created_at: row[COL_PRODUCTS.CREATED_AT]
        };
        break;
      }
    }

    if (!product) {
      return { success: false, message: 'Produk dengan ID ' + productId + ' tidak ditemukan' };
    }

    var variantRows = getSheetDisplayRows_(SHEET_NAMES.VARIANTS);
    var variants = [];
    var totalStock = 0;

    for (var j = 0; j < variantRows.length; j++) {
      var vRow = variantRows[j];
      if (vRow[COL_VARIANTS.PRODUCT_ID] === productId) {
        var stock = parseInt(vRow[COL_VARIANTS.STOCK], 10) || 0;
        totalStock += stock;
        var vImg = vRow.length > COL_VARIANTS.IMAGE_URL ? (vRow[COL_VARIANTS.IMAGE_URL] || '') : '';
        variants.push({
          variant_id: vRow[COL_VARIANTS.VARIANT_ID],
          product_id: productId,
          sku: vRow[COL_VARIANTS.SKU],
          color: vRow[COL_VARIANTS.COLOR],
          size: vRow[COL_VARIANTS.SIZE],
          stock: stock,
          image_url: vImg
        });
      }
    }

    product.total_stock = totalStock;

    return {
      success: true,
      product: product,
      variants: variants
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengambil detail produk: ' + err.toString()
    };
  }
}

/**
 * Returns all currently active promotional banners and outfit bundling sets.
 */
function campaignItems_(value) {
  var items = value;
  if (typeof value === 'string') {
    try { items = JSON.parse(value); }
    catch (err) { items = value.split(','); }
  }
  if (!Array.isArray(items)) return [];
  return items.map(function (item) {
    if (item && typeof item === 'object') return item;
    var parts = String(item || '').trim().split('*');
    var code = parts[0].trim();
    return { product_id: /^PRD-\d+$/i.test(code) ? code.toUpperCase() : '', sku: /^PRD-\d+$/i.test(code) ? '' : code,
      quantity: parts.length === 1 ? 1 : Number(parts[1]) };
  });
}

function campaignEndTime_(value) {
  var text = String(value || '').trim();
  var local = text.match(/^(\d{2})[:/](\d{2})[:/](\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (local) {
    var time = local[4] ? local[4] + ':' + local[5] + ':' + (local[6] || '00') : '23:59:59';
    text = local[3] + '-' + local[2] + '-' + local[1] + 'T' + time + '+07:00';
  }
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?$/.test(text)) text = text.replace(' ', 'T') + '+07:00';
  return Date.parse(text);
}

function campaignIsLive_(row, now) {
  if (String(row[COL_CAMPAIGNS.IS_ACTIVE]).toUpperCase() !== 'TRUE') return false;
  var end = row[COL_CAMPAIGNS.ENDS_AT];
  return !end || campaignEndTime_(end) > now;
}

function campaignCatalog_() {
  return {
    products: getSheetDisplayRows_(SHEET_NAMES.PRODUCTS),
    variants: getSheetDisplayRows_(SHEET_NAMES.VARIANTS)
  };
}

function resolveCampaignItems_(source, catalog) {
  return campaignItems_(source).map(function (entry) {
    var sku = String(entry.sku || '').trim().toUpperCase();
    var variantId = String(entry.variant_id || '').trim();
    var productId = String(entry.product_id || '').trim();
    var candidates = catalog.variants.filter(function (row) {
      return sku || variantId ? (!sku || String(row[COL_VARIANTS.SKU]).toUpperCase() === sku) &&
        (!variantId || row[COL_VARIANTS.VARIANT_ID] === variantId) && (!productId || row[COL_VARIANTS.PRODUCT_ID] === productId) :
        productId && row[COL_VARIANTS.PRODUCT_ID] === productId;
    });
    if (candidates.length === 1) productId = candidates[0][COL_VARIANTS.PRODUCT_ID];
    var product = catalog.products.find(function (row) { return productId && row[COL_PRODUCTS.ID] === productId; });
    var variant = candidates.length === 1 ? candidates[0] : null;
    var qty = Number(entry.quantity === undefined ? 1 : entry.quantity);
    return {
      product_id: productId, variant_id: variant ? variant[COL_VARIANTS.VARIANT_ID] : '',
      sku: variant ? variant[COL_VARIANTS.SKU] : '', name: product ? product[COL_PRODUCTS.NAME] : productId || sku,
      name_en: product ? product[COL_PRODUCTS.NAME_EN] : '',
      color: variant ? variant[COL_VARIANTS.COLOR] : '', size: variant ? variant[COL_VARIANTS.SIZE] : '',
      quantity: Number.isSafeInteger(qty) && qty > 0 ? qty : 0,
      stock: variant ? Number(variant[COL_VARIANTS.STOCK]) || 0 : 0,
      base_price: product ? Number(product[COL_PRODUCTS.BASE_PRICE]) || 0 : 0,
      weight_gram: product ? Number(product[COL_PRODUCTS.WEIGHT_GRAM]) || 0 : 0,
      image_url: (variant && variant[COL_VARIANTS.IMAGE_URL]) || (product && product[COL_PRODUCTS.IMAGE_URL]) || '',
      bundle_image_url: String(entry.bundle_image_url || ''),
      valid: !!product && (!(sku || variantId) || !!variant)
    };
  });
}

function saveCampaignItems_(source, cover, previousCover) {
  var items = resolveCampaignItems_(source, campaignCatalog_());
  if (!items.length || items.some(function (item) { return !item.valid || !item.quantity; })) {
    throw new Error('Masukkan ID produk atau SKU yang terdaftar. Gunakan SKU*2 untuk dua unit.');
  }
  var keys = Object.create(null);
  var normalized = items.map(function (item) {
    var key = item.variant_id || item.product_id;
    if (keys[key]) throw new Error('Setiap produk atau SKU hanya boleh dicantumkan satu kali.');
    keys[key] = true;
    return { product_id: item.product_id, variant_id: item.variant_id, sku: item.sku, quantity: item.quantity };
  });
  var url = cover === undefined ? previousCover || items[0].bundle_image_url : String(cover).trim();
  if (url && !/^https?:\/\/[^\s<>"']+$/i.test(url)) throw new Error('Gunakan URL HTTP atau HTTPS untuk foto sampul.');
  if (url) normalized[0].bundle_image_url = url;
  return JSON.stringify(normalized);
}

function getActiveCampaigns() {
  if (storeFeatureDisabled_('bundles')) return { success: true, campaigns: [], bundles: [], flashSale: null };
  try {
    var rows = getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS);
    var activeCampaigns = [];
    var catalog = campaignCatalog_();
    var now = Date.now();

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!campaignIsLive_(row, now)) continue;
      var bundleItems = resolveCampaignItems_(row[COL_CAMPAIGNS.BUNDLE_ITEMS_JSON], catalog);
      if (!bundleItems.length || bundleItems.some(function (item) { return !item.valid || !item.quantity; })) continue;

      var imageUrl = '';
      if (bundleItems.length > 0 && bundleItems[0].bundle_image_url) {
        imageUrl = bundleItems[0].bundle_image_url;
      }

      var normPrice = parseFloat(row[COL_CAMPAIGNS.NORMAL_PRICE]) || 0;
      var bndPrice = parseFloat(row[COL_CAMPAIGNS.BUNDLE_PRICE]) || 0;

      activeCampaigns.push({
        campaign_id: row[COL_CAMPAIGNS.CAMPAIGN_ID],
        banner_title: row[COL_CAMPAIGNS.BANNER_TITLE],
        banner_desc: row[COL_CAMPAIGNS.BANNER_DESC],
        ends_at: row[COL_CAMPAIGNS.ENDS_AT],
        is_active: true,
        bundle_items: bundleItems,
        items: bundleItems,
        image_url: imageUrl,
        normal_price: normPrice,
        bundle_price: bndPrice,
        savings: normPrice - bndPrice
      });
    }

    var flashSaleObj = activeCampaigns.length > 0
      ? {
          title: activeCampaigns[0].banner_title,
          ends_at: activeCampaigns[0].ends_at
        }
      : null;

    return {
      success: true,
      campaigns: activeCampaigns,
      bundles: activeCampaigns,
      flashSale: flashSaleObj
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengambil kampanye aktif: ' + err.toString(),
      campaigns: [],
      bundles: []
    };
  }
}

/**
 * Validates a coupon code against minimum spend and promo rules engine:
 * PERCENT, FIXED, BOGO, CHANNEL_EXCLUSIVE, SOCIAL_FOLLOW, FREE_SHIPPING.
 */
function validateCoupon(code, subtotal, context) {
  if (storeFeatureDisabled_('coupons')) return { valid: false, message: 'Kupon sedang dijeda.' };
  try {
    if (!code) {
      return { success: false, valid: false, discount: 0, message: 'Kode kupon wajib diisi' };
    }

    context = context || {};
    var cleanCode = String(code).trim().toUpperCase();
    subtotal = parseFloat(subtotal) || 0;

    var rows = getSheetDisplayRows_(SHEET_NAMES.COUPONS);
    var matchedCoupon = null;

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var cCode = String(row[COL_COUPONS.CODE]).trim().toUpperCase();
      if (cCode === cleanCode) {
        var rawRules = row.length > COL_COUPONS.RULES_JSON ? (row[COL_COUPONS.RULES_JSON] || '{}') : '{}';
        var parsedRules = {};
        try {
          parsedRules = rawRules ? JSON.parse(rawRules) : {};
        } catch (e) {
          parsedRules = {};
        }
        matchedCoupon = {
          code: cCode,
          discount_type: String(row[COL_COUPONS.DISCOUNT_TYPE] || 'PERCENT').trim().toUpperCase(),
          discount_value: parseFloat(row[COL_COUPONS.DISCOUNT_VALUE]) || 0,
          min_spend: parseFloat(row[COL_COUPONS.MIN_SPEND]) || 0,
          description: row[COL_COUPONS.DESCRIPTION],
          is_active: String(row[COL_COUPONS.IS_ACTIVE]).toUpperCase() === 'TRUE',
          rules: parsedRules,
          rules_json: rawRules
        };
        break;
      }
    }

    if (!matchedCoupon) {
      return { success: false, valid: false, discount: 0, message: 'Kode kupon ' + cleanCode + ' tidak ditemukan' };
    }

    if (!matchedCoupon.is_active) {
      return { success: false, valid: false, discount: 0, message: 'Kupon promo sudah tidak aktif' };
    }

    if (subtotal < matchedCoupon.min_spend) {
      var deficit = matchedCoupon.min_spend - subtotal;
      return {
        success: false,
        valid: false,
        discount: 0,
        message: 'Minimal pembelanjaan untuk kupon ini adalah Rp ' + matchedCoupon.min_spend.toLocaleString('id-ID') + ' (kurang Rp ' + deficit.toLocaleString('id-ID') + ')'
      };
    }

    var dType = matchedCoupon.discount_type;
    var rules = matchedCoupon.rules || {};
    var discountAmount = 0;
    var shippingDiscount = 0;
    var isFreeShippingPromo = false;

    if (dType === 'PERCENT' || dType === 'PERCENTAGE') {
      discountAmount = Math.round((subtotal * matchedCoupon.discount_value) / 100);
      if (rules.max_discount && parseFloat(rules.max_discount) > 0) {
        discountAmount = Math.min(discountAmount, parseFloat(rules.max_discount));
      }
    } else if (dType === 'FIXED') {
      discountAmount = matchedCoupon.discount_value;
    } else if (dType === 'BOGO') {
      var cartItems = Array.isArray(context.items) ? context.items : [];
      if (cartItems.length === 0) {
        return {
          success: false,
          valid: false,
          discount: 0,
          message: 'Rincian item keranjang diperlukan untuk menghitung promo Beli X Gratis Y.'
        };
      }

      var buyQty = Math.max(1, parseInt(rules.buy_qty, 10) || 1);
      var getQty = Math.max(1, parseInt(rules.get_qty, 10) || 1);
      var rewardPct = Math.min(100, Math.max(0, parseFloat(rules.reward_discount_pct !== undefined ? rules.reward_discount_pct : (matchedCoupon.discount_value || 100)) || 100));
      var eligibleCats = Array.isArray(rules.eligible_categories) ? rules.eligible_categories.map(function(x) { return String(x).toLowerCase(); }) : [];
      var eligibleProds = Array.isArray(rules.eligible_products) ? rules.eligible_products.map(function(x) { return String(x).toUpperCase(); }) : [];

      var prodCatMap = {};
      var needCatLookup = false;
      for (var ci = 0; ci < cartItems.length; ci++) {
        if (!cartItems[ci].category && eligibleCats.length > 0) {
          needCatLookup = true;
          break;
        }
      }
      if (needCatLookup) {
        var prodRows = getSheetDisplayRows_(SHEET_NAMES.PRODUCTS);
        for (var pr = 0; pr < prodRows.length; pr++) {
          prodCatMap[prodRows[pr][COL_PRODUCTS.ID]] = String(prodRows[pr][COL_PRODUCTS.CATEGORY] || '').toLowerCase();
        }
      }

      var eligibleUnitPrices = [];
      for (var it = 0; it < cartItems.length; it++) {
        var item = cartItems[it];
        var pid = String(item.product_id || '').toUpperCase();
        var cat = String(item.category || prodCatMap[item.product_id] || '').toLowerCase();
        var qty = Math.max(1, parseInt(item.quantity !== undefined ? item.quantity : item.qty, 10) || 1);
        var unitPrice = parseFloat(item.price !== undefined ? item.price : item.base_price) || 0;

        var catOk = eligibleCats.length === 0 || eligibleCats.indexOf(cat) > -1;
        var prodOk = eligibleProds.length === 0 || eligibleProds.indexOf(pid) > -1;
        if (catOk && prodOk && unitPrice > 0) {
          for (var q = 0; q < qty; q++) {
            eligibleUnitPrices.push(unitPrice);
          }
        }
      }

      var groupSize = buyQty + getQty;
      if (eligibleUnitPrices.length < groupSize) {
        var needed = groupSize - eligibleUnitPrices.length;
        return {
          success: false,
          valid: false,
          discount: 0,
          message: 'Promo BOGO (' + buyQty + ' + ' + getQty + ') membutuhkan ' + needed + ' item memenuhi syarat lagi di keranjang.'
        };
      }

      eligibleUnitPrices.sort(function(a, b) { return a - b; });
      var freeUnitsCount = Math.floor(eligibleUnitPrices.length / groupSize) * getQty;
      var rewardSum = 0;
      for (var f = 0; f < freeUnitsCount; f++) {
        rewardSum += eligibleUnitPrices[f] * (rewardPct / 100);
      }
      discountAmount = Math.round(rewardSum);
    } else if (dType === 'CHANNEL_EXCLUSIVE') {
      var allowedChannels = Array.isArray(rules.allowed_channels) && rules.allowed_channels.length > 0
        ? rules.allowed_channels.map(function(ch) { return String(ch).trim().toLowerCase(); })
        : ['linktree', 'website'];
      var currentChannel = String(context.channel || 'website').trim().toLowerCase();
      if (currentChannel === 'direct' || currentChannel === 'web' || currentChannel === 'organic') {
        currentChannel = 'website';
      }
      if (allowedChannels.indexOf(currentChannel) === -1) {
        return {
          success: false,
          valid: false,
          discount: 0,
          message: 'Kupon ' + cleanCode + ' hanya berlaku untuk pemesanan via: ' + allowedChannels.join(', ')
        };
      }

      var subType = String(rules.discount_type || 'PERCENT').toUpperCase();
      var subVal = parseFloat(rules.discount_value !== undefined ? rules.discount_value : matchedCoupon.discount_value) || 0;
      if (subType === 'FIXED') {
        discountAmount = subVal;
      } else {
        discountAmount = Math.round((subtotal * subVal) / 100);
      }
    } else if (dType === 'SOCIAL_FOLLOW') {
      var platform = String(rules.platform || 'Instagram');
      var handleTarget = String(rules.account_handle || 'akun Instagram resmi brand');
      var followerHandle = String(context.social_handle || context.follower_handle || '').trim();
      var socialVerified = context.social_verified === true || followerHandle.length >= 2;
      if (!socialVerified) {
        return {
          success: false,
          valid: false,
          discount: 0,
          requires_social_handle: true,
          platform: platform,
          account_handle: rules.account_handle || '',
          message: 'Masukkan username akun ' + platform + ' Anda yang telah mengikuti ' + handleTarget + ' untuk mengklaim promo.'
        };
      }

      var sType = String(rules.discount_type || 'FIXED').toUpperCase();
      var sVal = parseFloat(rules.discount_value !== undefined ? rules.discount_value : matchedCoupon.discount_value) || 0;
      if (sType === 'PERCENT' || sType === 'PERCENTAGE') {
        discountAmount = Math.round((subtotal * sVal) / 100);
      } else {
        discountAmount = sVal;
      }
    } else if (dType === 'FREE_SHIPPING') {
      isFreeShippingPromo = true;
      var maxShipCap = parseFloat(rules.max_shipping_discount !== undefined ? rules.max_shipping_discount : matchedCoupon.discount_value) || 0;
      var ctxShipping = parseFloat(context.shipping_cost) || 0;
      if (ctxShipping > 0) {
        shippingDiscount = maxShipCap > 0 ? Math.min(ctxShipping, maxShipCap) : ctxShipping;
      } else {
        shippingDiscount = maxShipCap;
      }
      discountAmount = 0;
    } else {
      discountAmount = matchedCoupon.discount_value;
    }

    if (discountAmount > subtotal) {
      discountAmount = subtotal;
    }
    if (discountAmount < 0) {
      discountAmount = 0;
    }

    return {
      success: true,
      valid: true,
      discount: discountAmount,
      shipping_discount: shippingDiscount,
      free_shipping: isFreeShippingPromo,
      coupon: {
        code: matchedCoupon.code,
        discount_type: matchedCoupon.discount_type,
        discount_value: matchedCoupon.discount_value,
        min_spend: matchedCoupon.min_spend,
        description: matchedCoupon.description,
        rules: rules,
        rules_json: matchedCoupon.rules_json,
        discount_amount: discountAmount,
        shipping_discount: shippingDiscount,
        free_shipping: isFreeShippingPromo
      }
    };
  } catch (err) {
    return {
      success: false,
      valid: false,
      discount: 0,
      message: 'Gagal memvalidasi kupon: ' + err.toString()
    };
  }
}

/**
 * Creates an order, recomputes authoritative prices, coupons, and shipping server-side,
 * deducts variant stock atomically, records customer history + 24-column province/address data,
 * and generates a sequential invoice ID protected by LockService mutex.
 */
function createOrder(payload) {
  var lock = LockService.getScriptLock();
  var transactionRollback = null;
  try {
    lock.waitLock(10000);

    if (!payload) {
      return { success: false, message: 'Data pesanan kosong' };
    }

    var customerName = (payload.customer_name || '').trim();
    var rawPhone = (payload.whatsapp_no || '').trim();
    var cleanPhone = normalizePhoneNumber_(rawPhone);

    if (!customerName || !cleanPhone) {
      return { success: false, message: 'Nama pelanggan dan nomor WhatsApp wajib diisi' };
    }
    if (!isValidWhatsAppPhone_(rawPhone)) {
      return { success: false, message: 'Nomor WhatsApp tidak valid. Masukkan 9-15 digit nomor aktif (contoh: 08123456789).' };
    }

    var items = payload.items || [];
    if (!Array.isArray(items) || items.length === 0) {
      return { success: false, message: 'Keranjang belanja Anda masih kosong' };
    }

    var ss = getSpreadsheet_();
    if (!ss) {
      return { success: false, message: 'Spreadsheet database tidak dapat diakses' };
    }

    var ordersSheet = ss.getSheetByName(SHEET_NAMES.ORDERS);
    var variantsSheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    var customersSheet = ss.getSheetByName(SHEET_NAMES.CUSTOMERS);
    var productsSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    var campaignsSheet = ss.getSheetByName(SHEET_NAMES.CAMPAIGNS);

    if (!ordersSheet || !variantsSheet || !customersSheet || !productsSheet) {
      return { success: false, message: 'Struktur sheet transaksi belum lengkap' };
    }

    var settings = loadSettingsDictionary_();
    if (storeFeatureDisabled_('checkout', settings)) return featurePaused_();
    if (CROOSFAITH_CLIENT_TEST_MODE) {
      return { success: false, message: 'Checkout dijeda selama mode pengembang.' };
    }

    // Load authoritative product prices, categories, and weights
    var productRows = getSheetDisplayRows_(SHEET_NAMES.PRODUCTS);
    var productMap = {};
    for (var p = 0; p < productRows.length; p++) {
      var pRow = productRows[p];
      productMap[pRow[COL_PRODUCTS.ID]] = {
        id: pRow[COL_PRODUCTS.ID],
        name: pRow[COL_PRODUCTS.NAME],
        name_en: pRow[COL_PRODUCTS.NAME_EN] || pRow[COL_PRODUCTS.NAME],
        category: pRow[COL_PRODUCTS.CATEGORY] || '',
        base_price: parseFloat(pRow[COL_PRODUCTS.BASE_PRICE]) || 0,
        weight_gram: parseInt(pRow[COL_PRODUCTS.WEIGHT_GRAM], 10) || 0
      };
    }

    // 1. Validate variant SKUs, stock sufficiency, and authoritative unit prices BEFORE mutating stock
    var variantDataRange = variantsSheet.getDataRange();
    var variantValues = variantDataRange.getDisplayValues();
    var stockDeductions = [];
    var stockOriginals = {};
    var verifiedItems = [];
    var totalWeightGram = 0;

    // Track reserved stock per row in case the same SKU appears twice in payload.items
    var rowStockTracker = {};

    for (var it = 0; it < items.length; it++) {
      var item = items[it];
      if (!item || typeof item !== 'object') return { success: false, message: 'Baris pesanan tidak valid.' };
      var requestedQty = Number(item.quantity !== undefined ? item.quantity : item.qty);
      if (!Number.isSafeInteger(requestedQty) || requestedQty < 1) {
        return { success: false, message: 'Jumlah barang harus bilangan bulat positif.' };
      }
      var skuToFind = String(item.sku || '').trim();
      var varIdToFind = String(item.variant_id || '').trim();
      var foundRowIndex = -1;
      var currentStock = 0;
      var matchedPid = String(item.product_id || '').trim();

      for (var vr = 1; vr < variantValues.length; vr++) {
        var rowSku = String(variantValues[vr][COL_VARIANTS.SKU] || '').trim();
        var rowVarId = String(variantValues[vr][COL_VARIANTS.VARIANT_ID] || '').trim();
        if ((skuToFind || varIdToFind) && (!skuToFind || rowSku === skuToFind) &&
            (!varIdToFind || rowVarId === varIdToFind) &&
            (!matchedPid || variantValues[vr][COL_VARIANTS.PRODUCT_ID] === matchedPid)) {
          foundRowIndex = vr + 1;
          currentStock = rowStockTracker[foundRowIndex] !== undefined
            ? rowStockTracker[foundRowIndex]
            : (parseInt(variantValues[vr][COL_VARIANTS.STOCK], 10) || 0);
          matchedPid = variantValues[vr][COL_VARIANTS.PRODUCT_ID] || matchedPid;
          if (!skuToFind) skuToFind = rowSku;
          if (!varIdToFind) varIdToFind = rowVarId;
          break;
        }
      }

      if (foundRowIndex === -1) {
        return {
          success: false,
          message: 'Varian barang dengan SKU ' + (skuToFind || varIdToFind) + ' tidak ditemukan di sistem'
        };
      }

      if (stockOriginals[foundRowIndex] === undefined) stockOriginals[foundRowIndex] = currentStock;

      if (currentStock < requestedQty) {
        return {
          success: false,
          message: 'Stok tidak mencukupi untuk item ' + (item.name || skuToFind) + ' (' + skuToFind + '). Tersisa: ' + currentStock + ' unit.'
        };
      }

      var prodInfo = productMap[matchedPid];
      if (!prodInfo) {
        return {
          success: false,
          message: 'Data produk induk (' + matchedPid + ') untuk SKU ' + skuToFind + ' tidak ditemukan.'
        };
      }

      if (!Number.isFinite(prodInfo.weight_gram) || prodInfo.weight_gram <= 0) {
        return { success: false, message: 'Berat resmi produk ' + matchedPid + ' belum dikonfigurasi.' };
      }

      rowStockTracker[foundRowIndex] = currentStock - requestedQty;
      stockDeductions.push({
        rowIndex: foundRowIndex,
        newStock: currentStock - requestedQty
      });

      var itemWeight = prodInfo.weight_gram;
      totalWeightGram += itemWeight * requestedQty;

      verifiedItems.push({
        product_id: matchedPid,
        variant_id: varIdToFind,
        sku: skuToFind,
        name: prodInfo.name || item.name,
        name_en: prodInfo.name_en || item.name_en || prodInfo.name,
        category: prodInfo.category,
        color: item.color || '',
        size: item.size || '',
        quantity: requestedQty,
        price: prodInfo.base_price,
        base_price: prodInfo.base_price,
        weight_gram: itemWeight,
        subtotal: prodInfo.base_price * requestedQty
      });
    }

    // Apply verified active bundle pricing if full bundle SKU sets are present in verifiedItems
    var verifiedSubtotal = 0;
    for (var vi = 0; vi < verifiedItems.length; vi++) {
      verifiedSubtotal += verifiedItems[vi].subtotal;
    }
    var itemsSubtotal = verifiedSubtotal;
    var bundleDiscount = 0;
    var appliedBundles = [];

    if (campaignsSheet && !storeFeatureDisabled_('bundles', settings)) {
      var campRows = getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS);
      var bundleCatalog = { products: productRows, variants: variantValues.slice(1) };
      var left = verifiedItems.map(function (item) { return item.quantity; });
      var campaignTime = Date.now();
      for (var cb = 0; cb < campRows.length; cb++) {
        var campaign = campRows[cb];
        if (!campaignIsLive_(campaign, campaignTime)) continue;
        var price = Number(campaign[COL_CAMPAIGNS.BUNDLE_PRICE]);
        if (!Number.isFinite(price) || price <= 0) continue;
        var bundleItems = resolveCampaignItems_(campaign[COL_CAMPAIGNS.BUNDLE_ITEMS_JSON], bundleCatalog);
        if (!bundleItems.length || bundleItems.some(function (item) { return !item.valid || !item.quantity; })) continue;
        bundleItems.sort(function (a, b) { return Number(!!b.variant_id) - Number(!!a.variant_id); });
        var normalPrice = bundleItems.reduce(function (total, item) { return total + item.quantity * item.base_price; }, 0);
        if (normalPrice <= price) continue;
        var minSets = 0;
        var unitsPerSet = bundleItems.reduce(function (sum, item) { return sum + item.quantity; }, 0);
        var maxSets = Math.floor(left.reduce(function (sum, qty) { return sum + qty; }, 0) / unitsPerSet);
        var best = left;
        while (minSets < maxSets) {
          var count = Math.ceil((minSets + maxSets) / 2);
          var proposed = left.slice();
          var whole = bundleItems.every(function (required) {
            var needed = required.quantity * count;
            for (var line = 0; line < verifiedItems.length && needed > 0; line++) {
              var current = verifiedItems[line];
              if (current.product_id !== required.product_id || (required.variant_id && current.variant_id !== required.variant_id)) continue;
              var take = Math.min(proposed[line], needed);
              proposed[line] -= take;
              needed -= take;
            }
            return needed === 0;
          });
          if (whole) {
            minSets = count;
            best = proposed;
          } else {
            maxSets = count - 1;
          }
        }
        left = best;
        if (minSets > 0) {
          var saved = minSets * (normalPrice - price);
          bundleDiscount += saved;
          verifiedSubtotal -= saved;
          appliedBundles.push({
            campaign_id: campaign[COL_CAMPAIGNS.CAMPAIGN_ID],
            title: campaign[COL_CAMPAIGNS.BANNER_TITLE] || '',
            sets: minSets,
            discount: saved
          });
        }
      }
    }
    verifiedSubtotal = Math.max(0, verifiedSubtotal);

    // 2. Parse structured address & province, and validate shipping_cost server-side
    var addressObj = {};
    if (payload.customer_address && typeof payload.customer_address === 'object') {
      addressObj = payload.customer_address;
    } else if (payload.customer_address_json) {
      try {
        addressObj = typeof payload.customer_address_json === 'string'
          ? JSON.parse(payload.customer_address_json)
          : payload.customer_address_json;
      } catch (e) {
        addressObj = {};
      }
    }

    var customerProvince = String(payload.customer_province || (addressObj && addressObj.province) || '').trim();
    var shippingMethod = String(payload.shipping_method || 'Ongkir manual area').trim();
    var shippingZone = String(payload.shipping_zone || '').trim();
    var countryStr = String((addressObj && addressObj.country) || payload.country_code || 'Indonesia').trim();
    var zoneMatrix = {};
    try { zoneMatrix = JSON.parse(settings['SHIPPING_RATES_JSON'] || '{}'); } catch (e) { zoneMatrix = {}; }
    var countryCode = String((addressObj && addressObj.country_code) || payload.country_code || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(countryCode)) countryCode = '';
    if (!countryCode && /^(indonesia|id)$/i.test(countryStr)) countryCode = 'ID';
    if (!countryCode && zoneMatrix.mode === 'areas') {
      var normalizedCountryName = countryStr.toLowerCase().replace(/\s+/g, ' ').trim();
      Object.keys(zoneMatrix.zones || {}).some(function(zoneId) {
        var names = zoneMatrix.zones[zoneId] && zoneMatrix.zones[zoneId].country_names || {};
        return Object.keys(names).some(function(code) {
          if (String(names[code] || '').toLowerCase().replace(/\s+/g, ' ').trim() !== normalizedCountryName) return false;
          countryCode = String(code).toUpperCase();
          return true;
        });
      });
    }
    if (zoneMatrix.mode === 'areas' && countryCode) {
      var normalizedAddressCountry = countryStr.toLowerCase().replace(/\s+/g, ' ').trim();
      if (countryCode === 'ID') {
        if (normalizedAddressCountry !== 'indonesia' && normalizedAddressCountry !== 'id') {
          return {success:false, message:'Negara pada alamat tidak sesuai dengan kode negara.'};
        }
        if (normalizedAddressCountry === 'id') countryStr = 'Indonesia';
      } else {
        var configuredCountryName = '';
        Object.keys(zoneMatrix.zones || {}).some(function(zoneId) {
          var area = zoneMatrix.zones[zoneId] || {};
          if (Array.isArray(area.country_codes) && area.country_codes.indexOf(countryCode) !== -1) {
            configuredCountryName = String((area.country_names || {})[countryCode] || '');
            return true;
          }
          return false;
        });
        if (configuredCountryName && normalizedAddressCountry === countryCode.toLowerCase()) {
          countryStr = configuredCountryName;
          normalizedAddressCountry = configuredCountryName.toLowerCase().replace(/\s+/g, ' ').trim();
        }
        if (configuredCountryName && configuredCountryName.toLowerCase().replace(/\s+/g, ' ').trim() !== normalizedAddressCountry) {
          return {success:false, message:'Negara pada alamat tidak sesuai dengan kode negara.'};
        }
      }
    }
    var requestedZoneKey = String(payload.shipping_zone_key || shippingZone || '').trim();
    var requestedZoneCfg = zoneMatrix.zones && zoneMatrix.zones[requestedZoneKey];
    var destinationIsIntl = String(payload.destination_type || '').toLowerCase() === 'international';
    var isIntl = countryCode ? countryCode !== 'ID' : countryStr.toLowerCase() !== 'indonesia' && countryStr.toLowerCase() !== 'id';
    if (payload.destination_type && destinationIsIntl !== isIntl) {
      return { success: false, message: 'Jenis tujuan tidak sesuai dengan negara pada alamat.' };
    }

    if (!shippingZone) {
      shippingZone = isIntl ? 'INTERNATIONAL_GLOBAL' : mapProvinceToZone_(customerProvince);
    }
    if (!customerProvince) {
      customerProvince = isIntl ? ('Internasional (' + countryStr + ')') : inferProvinceFromZone_(shippingZone);
    }

    if (requestedZoneCfg && zoneMatrix.mode !== 'country') {
      var configuredGroup = String(requestedZoneCfg.group || 'DOMESTIC').toUpperCase();
      if ((configuredGroup === 'INTERNATIONAL') !== isIntl) {
        return { success: false, message: 'Area pengiriman tidak sesuai dengan negara tujuan.' };
      }
      var areaProvinces = Array.isArray(requestedZoneCfg.provinces) ? requestedZoneCfg.provinces : [];
      if (!isIntl && areaProvinces.length && areaProvinces.map(function(p) { return String(p).trim().toLowerCase(); }).indexOf(customerProvince.toLowerCase()) === -1) {
        return { success: false, message: 'Provinsi tidak termasuk dalam area pengiriman yang dipilih.' };
      }
    }

    var shippingCost = 0;
    var isJastip = payload.is_jastip === true || shippingMethod.toLowerCase().indexOf('jastip') > -1;

    if (isJastip) {
      var jastipCfg = {};
      try {
        jastipCfg = JSON.parse(settings['JASTIP_CONFIG_JSON'] || '{}');
      } catch (e) {
        jastipCfg = {};
      }
      var jastipEnabled = isIntl ? jastipCfg.intl_enabled === true : jastipCfg.domestic_enabled === true;
      if (!jastipEnabled) return { success: false, message: 'Layanan Jastip belum dikonfigurasi untuk tujuan ini.' };
      var jastipCalc = calculateJastipFee_(verifiedSubtotal, totalWeightGram, isIntl, jastipCfg);
      if (!jastipCalc.success) return { success: false, message: jastipCalc.message };
      shippingCost = jastipCalc.totalCost;
    } else {
      var groupedRates = zoneMatrix.mode === 'country';
      var areaRates = zoneMatrix.mode === 'areas';
      var zoneKey = '';
      if (areaRates) {
        var matchingAreas = Object.keys(zoneMatrix.zones || {}).filter(function(id) {
          var area = zoneMatrix.zones[id] || {};
          if ((String(area.group || '').toUpperCase() === 'INTERNATIONAL') !== isIntl) return false;
          if (isIntl) {
            return Array.isArray(area.country_codes) && area.country_codes.indexOf(countryCode) !== -1;
          }
          return Array.isArray(area.provinces) && area.provinces.some(function(name) {
            return String(name).trim().toLowerCase() === customerProvince.toLowerCase();
          });
        });
        if (matchingAreas.length !== 1) {
          return {success:false, code:'SHIPPING_AREA_UNAVAILABLE', message:'Area pengiriman untuk alamat ini belum tersedia atau perlu diperbaiki.'};
        }
        zoneKey = matchingAreas[0];
        if (requestedZoneKey !== zoneKey) {
          return {success:false, code:'SHIPPING_CHANGED', matrix:zoneMatrix, threshold:settings.FREE_SHIPPING_THRESHOLD_IDR || '', message:'Area pengiriman berubah. Periksa kembali total pesanan.'};
        }
      } else {
        zoneKey = groupedRates ? (isIntl ? 'INTERNATIONAL' : 'DOMESTIC')
          : String(payload.shipping_zone_key || (isIntl ? shippingZone : mapProvinceToZone_(customerProvince)) || '').trim();
      }
      if (groupedRates) shippingZone = zoneKey;
      if (areaRates) shippingZone = zoneKey;
      var zoneCfg = zoneMatrix.zones && zoneMatrix.zones[zoneKey];
      var flatRate = zoneCfg ? parseFloat(zoneCfg.flat) : NaN;
      var perKgRate = zoneCfg ? parseFloat(zoneCfg.perKg) : NaN;
      if (!zoneKey || !Number.isFinite(flatRate) || flatRate < 0 || !Number.isFinite(perKgRate) || perKgRate < 0) {
        return { success: false, message: 'Tarif untuk zona tujuan belum dikonfigurasi.' };
      }
      var weightKg = Math.max(1, Math.ceil(Math.max(200, totalWeightGram) / 1000));
      var matrixCost = flatRate + Math.max(0, weightKg - 1) * perKgRate;
      var freeThreshold = parseFloat(settings['FREE_SHIPPING_THRESHOLD_IDR']);
      var isConfiguredFreeShipping = !isIntl && Number.isFinite(freeThreshold) && freeThreshold > 0 && verifiedSubtotal >= freeThreshold;
      shippingCost = isConfiguredFreeShipping ? 0 : matrixCost;
      if (Number(payload.shipping_cost) !== shippingCost || (groupedRates && requestedZoneKey !== zoneKey)) {
        return {success:false, code:'SHIPPING_CHANGED', matrix:zoneMatrix, threshold:settings.FREE_SHIPPING_THRESHOLD_IDR || '', message:'Ongkir berubah. Periksa kembali total pesanan.'};
      }
      if (payload.shipping_rate_id) return { success: false, message: 'Tarif ekspedisi otomatis tidak digunakan. Pilih area pengiriman yang tersedia.' };
    }

    // 3. Server-side coupon validation (prevent discount tampering)
    var couponCode = String(payload.coupon_code || '').trim().toUpperCase();
    var couponDiscount = 0;
    if (couponCode) {
      var couponRes = validateCoupon(couponCode, verifiedSubtotal, {
        items: verifiedItems,
        channel: payload.channel || payload.utm_source || 'website',
        shipping_cost: shippingCost,
        social_handle: payload.social_handle || ''
      });
      if (!couponRes || !couponRes.valid) {
        return {
          success: false,
          message: couponRes && couponRes.message ? couponRes.message : 'Kode kupon tidak valid untuk pesanan ini.'
        };
      }
      if (couponRes.free_shipping) {
        couponDiscount = Math.min(shippingCost, parseFloat(couponRes.shipping_discount) || shippingCost);
      } else {
        couponDiscount = parseFloat(couponRes.discount) || 0;
      }
    }

    var grandTotal = Math.max(0, verifiedSubtotal - couponDiscount + shippingCost);

    // Record compensation data before the first write so partial failures cannot desynchronize inventory and orders.
    transactionRollback = {
      stockOriginals: stockOriginals,
      customerRowIndex: 0,
      customerRowValues: null,
      newCustomerId: '',
      orderInvoice: ''
    };

    // 4. Commit inventory deductions now that all price, coupon, and shipping validations passed
    for (var sd = 0; sd < stockDeductions.length; sd++) {
      variantsSheet.getRange(stockDeductions[sd].rowIndex, COL_VARIANTS.STOCK + 1).setValue(stockDeductions[sd].newStock);
    }

    // 5. Sequential Mutex ID Generation for Invoice (INV-YYYYMM-XXX)
    var nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMM');
    var targetPrefix = 'INV-' + nowStr + '-';
    var maxSeq = 0;

    var orderLastRow = ordersSheet.getLastRow();
    if (orderLastRow > 1) {
      var invoiceValues = ordersSheet.getRange(2, COL_ORDERS.INVOICE_NO + 1, orderLastRow - 1, 1).getDisplayValues();
      for (var rowIdx = 0; rowIdx < invoiceValues.length; rowIdx++) {
        var existingInv = String(invoiceValues[rowIdx][0]).trim();
        if (existingInv.indexOf(targetPrefix) === 0) {
          var seqNum = parseInt(existingInv.substring(targetPrefix.length), 10);
          if (!isNaN(seqNum) && seqNum > maxSeq) {
            maxSeq = seqNum;
          }
        }
      }
    }

    var nextInvoiceSeq = maxSeq + 1;
    var invoiceNo = targetPrefix + String(nextInvoiceSeq).padStart(3, '0');

    // 6. Customer Directory lookup or insertion
    var customerLastRow = customersSheet.getLastRow();
    var customerId = '';
    var existingCustomerRowIdx = -1;

    if (customerLastRow > 1) {
      var custValues = customersSheet.getRange(2, 1, customerLastRow - 1, customersSheet.getLastColumn()).getDisplayValues();
      for (var c = 0; c < custValues.length; c++) {
        var storedPhone = normalizePhoneNumber_(custValues[c][COL_CUSTOMERS.WHATSAPP_NO]);
        if (storedPhone === cleanPhone) {
          customerId = custValues[c][COL_CUSTOMERS.CUSTOMER_ID];
          existingCustomerRowIdx = c + 2;
          transactionRollback.customerRowIndex = existingCustomerRowIdx;
          transactionRollback.customerRowValues = customersSheet.getRange(existingCustomerRowIdx, 1, 1, Math.min(customersSheet.getLastColumn(), COL_CUSTOMERS.NOTES + 1)).getValues()[0];
          break;
        }
      }
    }

    var timestamp = getTimestamp_();

    if (existingCustomerRowIdx <= 0) {
      var newCustSeq = 1;
      if (customerLastRow > 1) {
        var existingCustomerIds = customersSheet.getRange(2, COL_CUSTOMERS.CUSTOMER_ID + 1, customerLastRow - 1, 1).getDisplayValues();
        for (var custIdIdx = 0; custIdIdx < existingCustomerIds.length; custIdIdx++) {
          var custIdMatch = String(existingCustomerIds[custIdIdx][0] || '').match(/^CST-(\d+)$/i);
          if (custIdMatch) newCustSeq = Math.max(newCustSeq, parseInt(custIdMatch[1], 10) + 1);
        }
      }
      customerId = 'CST-' + ('000' + newCustSeq).slice(-3);
      transactionRollback.newCustomerId = customerId;
      customersSheet.appendRow([
        customerId,
        plainSheetText_(customerName),
        cleanPhone,
        1,
        0,
        timestamp,
        payload.notes || ''
      ]);
    }

    // 7. Append Order record (full 24-column schema including province & structured address JSON)
    var currencyCode = payload.currency_code || 'IDR';
    var exchangeRate = parseFloat(payload.exchange_rate) || 1;
    var utmSource = payload.utm_source || 'direct';

    var rawShipNotes = String(payload.shipping_notes || '').trim();
    var rawJastipNote = String(payload.jastip_note || '').trim();
    if (addressObj && typeof addressObj === 'object') {
      if (!addressObj.province) addressObj.province = customerProvince;
      if (isJastip && payload.jastip_payment_mode) {
        addressObj.jastip_payment_mode = payload.jastip_payment_mode;
      }
      if (isJastip && rawJastipNote) {
        addressObj.jastip_note = rawJastipNote;
      }
    }
    var addressJsonStr = JSON.stringify(addressObj || {});
    var initialShipNotes = rawShipNotes;
    if (isJastip && rawJastipNote) {
      var jastipTag = '[Jastip ' + (payload.jastip_payment_mode || 'FULL_PREPAID') + '] ' + rawJastipNote;
      if (!initialShipNotes) {
        initialShipNotes = jastipTag;
      } else if (initialShipNotes.indexOf(rawJastipNote) === -1) {
        initialShipNotes = initialShipNotes + ' | ' + jastipTag;
      }
    }
    initialShipNotes = plainSheetText_(initialShipNotes.slice(0, 500));

    var newOrderRow = [
      invoiceNo,
      timestamp,
      customerId,
      plainSheetText_(customerName),
      cleanPhone,
      JSON.stringify(verifiedItems),
      verifiedSubtotal,
      couponCode,
      couponDiscount,
      shippingMethod,
      shippingCost,
      grandTotal,
      '', // payment_proof_url initially empty
      'Menunggu Pembayaran',
      shippingZone,
      currencyCode,
      exchangeRate,
      utmSource,
      '',
      'Belum Dikirim',
      '',
      initialShipNotes,
      customerProvince,
      addressJsonStr
    ];

    transactionRollback.orderInvoice = invoiceNo;
    ordersSheet.appendRow(newOrderRow);
    SpreadsheetApp.flush();
    syncCustomerOrderSummary_(customerId);
    SpreadsheetApp.flush();

    logAudit_('Customer', 'Orders', 'Pesanan baru berhasil dibuat: ' + invoiceNo + ' (' + currencyCode + ' ' + grandTotal + ', ' + customerProvince + ') oleh ' + customerName);
    recordStoreEvent_('wa_checkout', {
      invoice_no: invoiceNo,
      grand_total: grandTotal,
      currency: currencyCode,
      utm_source: utmSource,
      province: customerProvince
    });

    return {
      success: true,
      invoice_no: invoiceNo,
      customer_id: customerId,
      items_subtotal: itemsSubtotal,
      bundle_discount: bundleDiscount,
      applied_bundles: appliedBundles,
      subtotal: verifiedSubtotal,
      coupon_discount: couponDiscount,
      shipping_cost: shippingCost,
      grand_total: grandTotal,
      customer_province: customerProvince,
      status: 'Menunggu Pembayaran',
      message: 'Pesanan berhasil dibuat dengan nomor invoice ' + invoiceNo
    };
  } catch (err) {
    if (transactionRollback) {
      try {
        var rollbackSs = getSpreadsheet_();
        if (rollbackSs) {
          var rollbackVariants = rollbackSs.getSheetByName(SHEET_NAMES.VARIANTS);
          var rollbackOrders = rollbackSs.getSheetByName(SHEET_NAMES.ORDERS);
          var rollbackCustomers = rollbackSs.getSheetByName(SHEET_NAMES.CUSTOMERS);
          Object.keys(transactionRollback.stockOriginals || {}).forEach(function(rowIndex) {
            if (rollbackVariants) rollbackVariants.getRange(Number(rowIndex), COL_VARIANTS.STOCK + 1).setValue(transactionRollback.stockOriginals[rowIndex]);
          });
          if (rollbackOrders && transactionRollback.orderInvoice) {
            var rollbackLastOrder = rollbackOrders.getLastRow();
            if (rollbackLastOrder > 1) {
              var rollbackInvoices = rollbackOrders.getRange(2, COL_ORDERS.INVOICE_NO + 1, rollbackLastOrder - 1, 1).getDisplayValues();
              for (var ri = rollbackInvoices.length - 1; ri >= 0; ri--) {
                if (String(rollbackInvoices[ri][0]) === transactionRollback.orderInvoice) rollbackOrders.deleteRow(ri + 2);
              }
            }
          }
          if (rollbackCustomers && transactionRollback.customerRowIndex && transactionRollback.customerRowValues) {
            rollbackCustomers.getRange(transactionRollback.customerRowIndex, 1, 1, transactionRollback.customerRowValues.length).setValues([transactionRollback.customerRowValues]);
          } else if (rollbackCustomers && transactionRollback.newCustomerId) {
            var rollbackLastCustomer = rollbackCustomers.getLastRow();
            if (rollbackLastCustomer > 1) {
              var rollbackCustomerIds = rollbackCustomers.getRange(2, COL_CUSTOMERS.CUSTOMER_ID + 1, rollbackLastCustomer - 1, 1).getDisplayValues();
              for (var rci = rollbackCustomerIds.length - 1; rci >= 0; rci--) {
                if (String(rollbackCustomerIds[rci][0]) === transactionRollback.newCustomerId) rollbackCustomers.deleteRow(rci + 2);
              }
            }
          }
          SpreadsheetApp.flush();
        }
      } catch (rollbackErr) {
        console.error('Order rollback failed: ' + rollbackErr);
      }
    }
    return {
      success: false,
      message: 'Gagal memproses pesanan: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Searches and returns order status and line items for self-service customer tracking.
 */
function lookupOrder(invoiceNo, whatsappNo) {
  if (storeFeatureDisabled_('tracking')) return featurePaused_();
  try {
    if (!invoiceNo || !whatsappNo) {
      return { success: false, message: 'Nomor invoice dan nomor WhatsApp wajib diisi' };
    }

    var cleanInv = String(invoiceNo).trim().toUpperCase();
    var cleanPhone = normalizePhoneNumber_(whatsappNo);

    var orderRows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
    var foundOrder = null;

    for (var i = 0; i < orderRows.length; i++) {
      var row = orderRows[i];
      var rInv = String(row[COL_ORDERS.INVOICE_NO]).trim().toUpperCase();
      var rPhone = normalizePhoneNumber_(row[COL_ORDERS.WHATSAPP_NO]);

      if (rInv === cleanInv) {
        if (rPhone !== cleanPhone) {
          return {
            success: false,
            message: 'Nomor WhatsApp tidak cocok dengan nomor yang terdaftar pada invoice ' + cleanInv
          };
        }

        var parsedItems = [];
        try {
          parsedItems = JSON.parse(row[COL_ORDERS.ITEMS_JSON]);
        } catch (e) {
          parsedItems = [];
        }

        var rawAddr = row.length > COL_ORDERS.ADDRESS_JSON ? (row[COL_ORDERS.ADDRESS_JSON] || '{}') : '{}';
        var parsedAddr = {};
        try {
          parsedAddr = rawAddr ? JSON.parse(rawAddr) : {};
        } catch (e) {
          parsedAddr = {};
        }
        var custProv = row.length > COL_ORDERS.PROVINCE && row[COL_ORDERS.PROVINCE]
          ? row[COL_ORDERS.PROVINCE]
          : (parsedAddr.province || inferProvinceFromZone_(row[COL_ORDERS.SHIPPING_ZONE]));

        var rawProofUrl = String(row[COL_ORDERS.PAYMENT_PROOF_URL] || '').trim();
        foundOrder = {
          invoice_no: row[COL_ORDERS.INVOICE_NO],
          created_at: row[COL_ORDERS.CREATED_AT],
          customer_id: row[COL_ORDERS.CUSTOMER_ID],
          customer_name: row[COL_ORDERS.CUSTOMER_NAME],
          whatsapp_no: row[COL_ORDERS.WHATSAPP_NO],
          items: parsedItems,
          subtotal: parseFloat(row[COL_ORDERS.SUBTOTAL]) || 0,
          coupon_code: row[COL_ORDERS.COUPON_CODE],
          coupon_discount: parseFloat(row[COL_ORDERS.COUPON_DISCOUNT]) || 0,
          shipping_method: row[COL_ORDERS.SHIPPING_METHOD],
          shipping_cost: parseFloat(row[COL_ORDERS.SHIPPING_COST]) || 0,
          grand_total: parseFloat(row[COL_ORDERS.GRAND_TOTAL]) || 0,
          has_payment_proof: Boolean(rawProofUrl),
          payment_proof_url: /^drive-private:\/\//i.test(rawProofUrl) ? '' : rawProofUrl,
          status: row[COL_ORDERS.STATUS],
          shipping_zone: row[COL_ORDERS.SHIPPING_ZONE] || 'DOMESTIK',
          currency_code: row[COL_ORDERS.CURRENCY_CODE] || 'IDR',
          exchange_rate: parseFloat(row[COL_ORDERS.EXCHANGE_RATE]) || 1,
          utm_source: row[COL_ORDERS.UTM_SOURCE] || 'direct',
          tracking_number: row[COL_ORDERS.TRACKING_NUMBER] || '',
          shipping_status: row[COL_ORDERS.SHIPPING_STATUS] || (row[COL_ORDERS.STATUS] === 'Selesai' ? 'Terkirim' : (row[COL_ORDERS.STATUS] === 'Dikirim' ? 'Dalam Pengiriman' : 'Belum Dikirim')),
          shipped_at: row[COL_ORDERS.SHIPPED_AT] || '',
          shipping_notes: row[COL_ORDERS.SHIPPING_NOTES] || '',
          customer_province: custProv,
          customer_address: parsedAddr,
          customer_address_json: rawAddr
        };
        break;
      }
    }

    if (!foundOrder) {
      return { success: false, message: 'Pesanan dengan nomor invoice ' + cleanInv + ' tidak ditemukan' };
    }

    var returnRows = getSheetDisplayRows_(SHEET_NAMES.RETURNS);
    var returnList = [];

    for (var r = 0; r < returnRows.length; r++) {
      var retRow = returnRows[r];
      if (String(retRow[COL_RETURNS.INVOICE_NO]).trim().toUpperCase() === cleanInv) {
        returnList.push({
          return_id: retRow[COL_RETURNS.RETURN_ID],
          reason: retRow[COL_RETURNS.REASON],
          requested_size: retRow[COL_RETURNS.REQUESTED_SIZE],
          status: retRow[COL_RETURNS.STATUS],
          admin_notes: retRow[COL_RETURNS.ADMIN_NOTES]
        });
      }
    }

    return {
      success: true,
      order: foundOrder,
      returns: returnList
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mencari pesanan: ' + err.toString()
    };
  }
}

/**
 * Uploads a base64-encoded payment proof receipt to Google Drive after verifying WhatsApp ownership.
 * Sets public view permissions, and saves direct embed lh3 URL to the Orders sheet.
 */
function findStoreDriveFolders_(folderName) {
  var legacyNames = {
    CROOSFAITHDEVOTION_PAYMENTS: ['ARYASTORE_PAYMENTS'],
    CROOSFAITHDEVOTION_PRODUCTS: ['ARYASTORE_PRODUCTS']
  };
  var searchNames = [folderName].concat(legacyNames[folderName] || []);
  var matches = [];
  searchNames.forEach(function (name) {
    var iterator = DriveApp.getFoldersByName(name);
    while (iterator.hasNext()) matches.push(iterator.next());
  });
  return matches;
}

function getOrCreateStoreDriveFolder_(folderName) {
  var matches = findStoreDriveFolders_(folderName);
  if (matches.length > 1) {
    throw new Error('Ditemukan lebih dari satu folder Drive untuk ' + folderName + '. Selesaikan duplikasi sebelum upload.');
  }
  if (matches.length === 1) {
    var folder = matches[0];
    if (folder.getName() !== folderName) folder.setName(folderName);
    return folder;
  }
  return DriveApp.createFolder(folderName);
}

function auditStoreMedia(role, sessionToken) {
  if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
    return { success: false, message: 'Audit media hanya tersedia untuk Super Admin.' };
  }
  try {
    if (storeFeatureDisabled_('mediaAudit')) return featurePaused_();
    var settings = loadSettingsDictionary_();
    var references = Object.create(null);
    function collect(value, source) {
      if (typeof value !== 'string' || !value) return;
      var re = /https?:\/\/(?:lh3\.googleusercontent\.com\/d\/|drive\.google\.com\/file\/d\/|drive\.google\.com\/(?:thumbnail|uc|open)\?(?:[^"\s\\]*?&)?id=)([a-z0-9_-]+)/gi;
      var hit;
      while ((hit = re.exec(value))) {
        if (!references[hit[1]]) references[hit[1]] = [];
        if (references[hit[1]].indexOf(source) === -1) references[hit[1]].push(source);
      }
    }
    getSheetDisplayRows_(SHEET_NAMES.PRODUCTS).forEach(function (row) {
      [COL_PRODUCTS.IMAGE_URL, COL_PRODUCTS.HOVER_IMAGE_URL, COL_PRODUCTS.COLOR_IMAGES_JSON,
        COL_PRODUCTS.MATERIAL_SPECS_JSON].forEach(function (column) {
        collect(row[column], 'Produk ' + row[COL_PRODUCTS.ID]);
      });
    });
    getSheetDisplayRows_(SHEET_NAMES.VARIANTS).forEach(function (row) {
      collect(row[COL_VARIANTS.IMAGE_URL], 'SKU ' + row[COL_VARIANTS.SKU]);
    });
    getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS).forEach(function (row) {
      collect(row[COL_CAMPAIGNS.BUNDLE_ITEMS_JSON], 'Bundle ' + row[COL_CAMPAIGNS.CAMPAIGN_ID]);
    });
    ['HERO_IMAGE_URL', 'HERO_SLIDES_JSON', 'LINKS_PAGE_CONFIG_JSON', 'COLLAB_EVENTS_JSON',
      'OG_IMAGE_URL', 'PRODUCT_OG_OVERRIDES_JSON'].forEach(function (key) { collect(settings[key], key); });

    var folderName = settings.DRIVE_PRODUCTS_FOLDER_NAME || 'CROOSFAITHDEVOTION_PRODUCTS';
    var folders = findStoreDriveFolders_(folderName);
    if (folders.length !== 1) {
      return { success: false, message: folders.length ? 'Ada beberapa folder media dengan nama yang sama.' : 'Folder media Drive belum ditemukan.' };
    }
    var files = folders[0].getFiles();
    var checked = Object.create(null);
    var unreferenced = [];
    var scanned = 0;
    while (files.hasNext() && scanned < 2000) {
      var file = files.next();
      scanned++;
      var id = file.getId();
      checked[id] = true;
      if (/^image\//.test(file.getMimeType()) && !references[id]) {
        unreferenced.push({ id: id, name: file.getName() });
      }
    }
    var incomplete = files.hasNext();
    var outside = incomplete ? [] : Object.keys(references).filter(function (id) { return !checked[id]; })
      .map(function (id) { return { id: id, sources: references[id] }; });
    return {
      success: true, scanned: scanned, incomplete: incomplete,
      unreferencedCount: unreferenced.length, unreferenced: unreferenced.slice(0, 40),
      outsideCount: outside.length, outside: outside.slice(0, 40)
    };
  } catch (err) {
    console.error('Audit media gagal.', err);
    return { success: false, message: 'Audit media gagal. Periksa izin folder Drive.' };
  }
}

function extractDriveFileId_(ref) {
  var s = String(ref || '').trim();
  if (!s) return '';
  var m = s.match(/^drive-private:\/\/([a-zA-Z0-9_-]+)/i) ||
    s.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i) ||
    s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/i) ||
    s.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  return m && m[1] ? m[1] : '';
}

function createSharedStoreImage_(data, mime, name, folder, maxBytes, options) {
  var isPublic = !options || options.isPublic !== false;
  var formats = {
    'image/jpeg': { ext: 'jpg', bytes: [255, 216, 255] },
    'image/png': { ext: 'png', bytes: [137, 80, 78, 71, 13, 10, 26, 10] },
    'image/webp': { ext: 'webp', bytes: [82, 73, 70, 70] }
  };
  if (!Object.prototype.hasOwnProperty.call(formats, mime) || typeof data !== 'string') {
    throw new Error('Pilih gambar JPG, PNG, atau WebP.');
  }
  var encoded = data.replace(/^data:image\/(?:jpeg|png|webp);base64,/, '');
  if (encoded.length > Math.ceil(maxBytes / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw new Error('Ukuran atau format data gambar tidak valid.');
  }
  var bytes = Utilities.base64Decode(encoded);
  var format = formats[mime];
  function matches(signature, offset) {
    return signature.every(function (value, index) {
      return offset + index < bytes.length && (bytes[offset + index] & 255) === value;
    });
  }
  if (bytes.length > maxBytes || !matches(format.bytes, 0) ||
      (mime === 'image/webp' && !matches([87, 69, 66, 80], 8))) {
    throw new Error('Isi gambar tidak sesuai dengan format atau ukuran yang diizinkan.');
  }
  var safeName = String(name || 'gambar').replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-z0-9_-]+/gi, '_').slice(0, 80);
  var blob = Utilities.newBlob(bytes, mime, safeName + '_' + Utilities.getUuid().slice(0, 8) + '.' + format.ext);
  var file = getOrCreateStoreDriveFolder_(folder).createFile(blob);
  try {
    var id = file.getId();
    if (isPublic) {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      var url = 'https://lh3.googleusercontent.com/d/' + id + '=w1000';
      return { file: file, result: {
        success: true, fileId: id, imageUrl: url, url: url, driveViewUrl: file.getUrl(),
        thumbnailUrl: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1000'
      } };
    }
    if (DriveApp.Access && DriveApp.Access.PRIVATE !== undefined && DriveApp.Permission && DriveApp.Permission.NONE !== undefined && typeof file.setSharing === 'function') {
      file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    }
    var privateRef = 'drive-private://' + id;
    return { file: file, result: {
      success: true, fileId: id, imageUrl: privateRef, url: privateRef, private: true
    } };
  } catch (err) {
    trashUncommittedStoreImage_(file);
    throw err;
  }
}

function trashUncommittedStoreImage_(file) {
  try {
    file.setTrashed(true);
  } catch (err) {
    console.error('Gagal memindahkan unggahan yang belum tersimpan ke sampah.', err);
  }
}

function uploadStoreMedia_(feature, module, data, mime, name, role, token) {
  if (!verifyRoleAuthorization_(role, ['Super Admin'], token)) {
    return { success: false, message: 'Unggah foto hanya tersedia untuk Super Admin.' };
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var settings = loadSettingsDictionary_();
    if (storeFeatureDisabled_(feature, settings)) {
      return { success: false, message: 'Unggah foto untuk fitur ini sedang dijeda.' };
    }
    var upload = createSharedStoreImage_(data, mime, name,
      settings.DRIVE_PRODUCTS_FOLDER_NAME || 'CROOSFAITHDEVOTION_PRODUCTS', 6 * 1024 * 1024);
    logAudit_(role, module, 'Gambar diunggah ke Drive (ID: ' + upload.result.fileId + ')');
    return upload.result;
  } catch (err) {
    console.error('Unggah gambar toko gagal.', err);
    return { success: false, message: 'Foto gagal diunggah. Gunakan JPG, PNG, atau WebP hingga 6 MB.' };
  } finally {
    lock.releaseLock();
  }
}

function uploadPaymentProof(invoiceNo, base64Data, mimeType, fileName, whatsappNo) {
  var lock = LockService.getScriptLock();
  var upload;
  var range;
  var original;
  try {
    lock.waitLock(10000);
    var invoice = String(invoiceNo || '').trim().toUpperCase();
    var phone = normalizePhoneNumber_(whatsappNo);
    if (!invoice || !phone) return { success: false, message: 'Isi invoice dan WhatsApp pemesan.' };
    var settings = loadSettingsDictionary_();
    if (storeFeatureDisabled_('paymentProof', settings) || storeFeatureDisabled_('tracking', settings)) {
      return { success: false, message: 'Unggah bukti pembayaran sedang dijeda.' };
    }
    var ss = getSpreadsheet_();
    var sheet = ss && ss.getSheetByName(SHEET_NAMES.ORDERS);
    if (!sheet) return { success: false, message: 'Data pesanan tidak tersedia.' };
    var rows = sheet.getDataRange().getDisplayValues();
    var index = rows.findIndex(function (row, i) {
      return i > 0 && String(row[COL_ORDERS.INVOICE_NO]).trim().toUpperCase() === invoice &&
        normalizePhoneNumber_(row[COL_ORDERS.WHATSAPP_NO]) === phone;
    });
    if (index < 1) return { success: false, message: 'Invoice dan WhatsApp pemesan tidak cocok.' };
    var status = rows[index][COL_ORDERS.STATUS];
    if (['Menunggu Pembayaran', 'Bukti Diupload', 'Verifikasi Pembayaran'].indexOf(status) === -1) {
      return { success: false, message: 'Pesanan sudah melewati tahap unggah bukti pembayaran.' };
    }
    upload = createSharedStoreImage_(base64Data, mimeType, 'bukti_bayar_' + invoice,
      settings.DRIVE_FOLDER_NAME || 'CROOSFAITHDEVOTION_PAYMENTS', 6 * 1024 * 1024, { isPublic: false });
    range = sheet.getRange(index + 1, COL_ORDERS.PAYMENT_PROOF_URL + 1, 1, 2);
    original = [[rows[index][COL_ORDERS.PAYMENT_PROOF_URL], status]];
    range.setValues([[upload.result.url, 'Bukti Diupload']]);
    SpreadsheetApp.flush();
    var result = upload.result;
    upload = null;
    logAudit_('Customer', 'Orders', 'Bukti pembayaran diunggah untuk ' + invoice + ' (Drive: ' + result.fileId + ')');
    return {
      success: true,
      proof_url: '',
      has_payment_proof: true,
      private: true,
      status: 'Bukti Diupload',
      message: 'Bukti pembayaran terkirim secara privat untuk diverifikasi.'
    };
  } catch (err) {
    if (upload) {
      try {
        if (original) {
          range.setValues(original);
          SpreadsheetApp.flush();
        }
        trashUncommittedStoreImage_(upload.file);
      } catch (rollbackError) {
        console.error('Gagal memulihkan referensi bukti pembayaran.', rollbackError);
      }
    }
    console.error('Unggah bukti pembayaran gagal.', err);
    return { success: false, message: 'Bukti pembayaran gagal disimpan. Periksa gambar lalu coba lagi.' };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Uploads a product or variant color photograph directly to Google Drive (folder CROOSFAITHDEVOTION_PRODUCTS).
 * Returns direct embeddable lh3.googleusercontent.com URLs for reliable cross-origin rendering.
 * Protected by RBAC (Super Admin only).
 * 
 * @param {string} base64Data
 * @param {string} mimeType
 * @param {string} fileName
 * @param {string} productId
 * @param {string} colorLabel
 * @param {string} role
 */
function uploadProductImage(base64Data, mimeType, fileName, productId, colorLabel, role, sessionToken) {
  return uploadStoreMedia_('productImages', 'Products', base64Data, mimeType, fileName || String(productId || 'produk') + '_' + String(colorLabel || 'utama'), role, sessionToken);
}

/**
 * Submits a size exchange or return request, generating sequential RTR-YYYYMM-XXX ID via mutex.
 */
function submitReturn(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    if (!payload || !payload.invoice_no || !payload.reason) {
      return { success: false, message: 'Nomor invoice dan alasan pengajuan retur wajib diisi' };
    }

    var cleanInv = String(payload.invoice_no).trim().toUpperCase();

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var returnsSheet = ss.getSheetByName(SHEET_NAMES.RETURNS);
    if (!returnsSheet) return { success: false, message: 'Sheet Returns tidak ditemukan' };

    if (storeFeatureDisabled_('returns')) {
      return { success: false, message: 'Pengajuan retur sedang dijeda.' };
    }
    var phone = normalizePhoneNumber_(payload.whatsapp_no);
    var order = getSheetDisplayRows_(SHEET_NAMES.ORDERS).find(function (row) {
      return phone && String(row[COL_ORDERS.INVOICE_NO]).trim().toUpperCase() === cleanInv &&
        normalizePhoneNumber_(row[COL_ORDERS.WHATSAPP_NO]) === phone;
    });
    if (!order) return { success: false, message: 'Invoice dan WhatsApp pemesan tidak cocok.' };
    if (['Dikirim', 'Selesai'].indexOf(order[COL_ORDERS.STATUS]) === -1) {
      return { success: false, message: 'Retur dapat diajukan setelah pesanan dikirim.' };
    }
    if (['Tukar Ukuran', 'Cacat Jahitan atau Bahan', 'Barang Tidak Sesuai'].indexOf(payload.reason) === -1) {
      return { success: false, message: 'Pilih alasan retur yang tersedia.' };
    }
    if (getSheetDisplayRows_(SHEET_NAMES.RETURNS).some(function (row) {
      return row[COL_RETURNS.INVOICE_NO] === cleanInv && row[COL_RETURNS.STATUS] === 'Diajukan';
    })) return { success: false, message: 'Pengajuan retur untuk invoice ini masih ditinjau.' };

    var nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMM');
    var targetPrefix = 'RTR-' + nowStr + '-';
    var maxSeq = 0;

    var lastRow = returnsSheet.getLastRow();
    if (lastRow > 1) {
      var returnValues = returnsSheet.getRange(2, COL_RETURNS.RETURN_ID + 1, lastRow - 1, 1).getDisplayValues();
      for (var i = 0; i < returnValues.length; i++) {
        var existingRtr = String(returnValues[i][0]).trim();
        if (existingRtr.indexOf(targetPrefix) === 0) {
          var seqNum = parseInt(existingRtr.substring(targetPrefix.length), 10);
          if (!isNaN(seqNum) && seqNum > maxSeq) {
            maxSeq = seqNum;
          }
        }
      }
    }

    var nextSeq = maxSeq + 1;
    var returnId = targetPrefix + String(nextSeq).padStart(3, '0');

    returnsSheet.appendRow([
      returnId,
      cleanInv,
      plainSheetText_(order[COL_ORDERS.CUSTOMER_NAME] || 'Pelanggan'),
      payload.reason,
      plainSheetText_(String(payload.requested_size || '-').trim().slice(0, 80)),
      'Diajukan',
      'Menunggu peninjauan admin'
    ]);

    SpreadsheetApp.flush();
    logAudit_('Customer', 'Returns', 'Pengajuan retur baru: ' + returnId + ' untuk invoice ' + cleanInv);

    return {
      success: true,
      return_id: returnId,
      status: 'Diajukan',
      message: 'Pengajuan retur ' + returnId + ' berhasil dicatat. Tim kami akan segera menghubungi Anda.'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengajukan retur: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Logs a storefront telemetry event for the 4-stage conversion funnel and ad attribution.
 */
function logEvent(eventName, eventData) {
  var allowed = ['PageView', 'Search', 'ViewContent', 'ClickMarketplace', 'AddToCart',
    'AddToWishlist', 'InitiateCheckout', 'Purchase'];
  if (allowed.indexOf(eventName) === -1 || !eventData || typeof eventData !== 'object' || Array.isArray(eventData)) {
    return { success: false, recorded: false };
  }
  var summary = {};
  ['page', 'category', 'product_id', 'sku', 'bundle_id', 'platform', 'price',
    'items_count', 'value', 'currency'].forEach(function (key) {
    var value = eventData[key];
    if (typeof value === 'string') summary[key] = (key === 'page' ? value.split(/[?#]/)[0] : value).slice(0, 200);
    else if (typeof value === 'number' && Number.isFinite(value)) summary[key] = value;
  });
  return recordStoreEvent_(eventName, summary);
}

function recordStoreEvent_(eventName, eventData) {
  if (storeFeatureDisabled_('telemetry')) return { success: true, recorded: false };
  if (CROOSFAITH_CLIENT_TEST_MODE) return { success: true, recorded: false };
  try {
    var ss = getSpreadsheet_();
    if (!ss) return { success: false };
    var sheet = ss.getSheetByName(SHEET_NAMES.EVENT_LOGS);
    if (!sheet) return { success: false };

    var payloadStr = JSON.stringify(eventData || {});

    sheet.appendRow([
      getTimestamp_(),
      eventName || 'unknown',
      payloadStr
    ]);

    SpreadsheetApp.flush();
    return { success: true };
  } catch (err) {
    console.error('Pencatatan event gagal.', err);
    return { success: false, recorded: false };
  }
}

// 6. RBAC & ADMIN DASHBOARD ENDPOINTS
// ================================================================================

/** Resolves every admin role from one registered, normalized name-and-PIN pair. */
function normalizeStaffName_(name) {
  var value = String(name || '').trim().replace(/\s+/g, ' ');
  try { value = value.normalize('NFKC'); } catch (e) {}
  return value.toLowerCase();
}

function verifyAdminPin_(pin, operatorName) {
  if (!pin) return null;
  var cleanPin = String(pin).trim();
  if (!cleanPin) return null;

  var settings = loadSettingsDictionary_();
  var pinSuperAdmin = String(settings['PIN_SUPER_ADMIN'] || '').trim();
  var superAdminName = normalizeStaffName_(settings['SUPER_ADMIN_NAME'] || '');
  var staffAccounts = parseStaffAccounts_(settings['STAFF_ACCOUNTS_JSON'] || '[]');
  var normalizedOperatorName = normalizeStaffName_(operatorName);
  var operatorNameMatches = normalizedOperatorName ? staffAccounts.filter(function(acc) {
    return normalizeStaffName_(acc.name) === normalizedOperatorName;
  }) : [];
  var superAdminNameCollision = !!superAdminName && staffAccounts.some(function(acc) {
    return normalizeStaffName_(acc.name) === superAdminName;
  });
  var configuredPinMatches = staffAccounts.filter(function(acc) {
    return acc && acc.role !== 'Super Admin' && String(acc.pin || '').trim() === cleanPin;
  });

  if (superAdminNameCollision) return null;

  if (pinSuperAdmin && cleanPin === pinSuperAdmin) {
    // Super Admin uses the same name-and-PIN pairing rule as every staff account.
    if (!superAdminName || normalizedOperatorName !== superAdminName || configuredPinMatches.length || operatorNameMatches.length) return null;
    return {
      role: 'Super Admin',
      staff_id: 'SUPER-ADMIN',
      staff_name: String(settings['SUPER_ADMIN_NAME']).trim().replace(/\s+/g, ' '),
      permissions: ['ALL'],
      source: 'PIN_SUPER_ADMIN'
    };
  }

  if (configuredPinMatches.length !== 1) return null;
  var account = configuredPinMatches[0];
  if (!account.is_active) return null;
  if (operatorNameMatches.length !== 1 || operatorNameMatches[0].id !== account.id || operatorNameMatches[0].role !== account.role) return null;
  var activeIdMatches = staffAccounts.filter(function(staff) {
    return staff.is_active && staff.id === account.id && staff.role === account.role;
  });
  if (activeIdMatches.length !== 1) return null;
  if (!['Store Manager', 'Customer Service'].includes(account.role)) return null;
  if (!normalizedOperatorName || normalizedOperatorName !== normalizeStaffName_(account.name)) return null;
  if (!account.id || !String(account.name || '').trim()) return null;

  return {
    role: account.role,
    staff_id: account.id,
    staff_name: String(account.name).trim().replace(/\s+/g, ' '),
    whatsapp_no: account.whatsapp_no || '',
    permissions: account.role === 'Store Manager'
      ? ['PRODUCT_STOCK', 'ORDERS_FULFILLMENT', 'RETURNS']
      : ['ORDERS', 'RETURNS', 'CUSTOMERS'],
    source: 'STAFF_ACCOUNTS_JSON'
  };

}

/** Authenticates every admin role with its registered operator name and PIN pair. */
function adminLogin(pin, operatorName) {
  try {
    if (!pin) {
      return { success: false, message: 'PIN otentikasi wajib diisi' };
    }

    var cleanOperator = String(operatorName || '').trim().slice(0, 80);
    var throttle = LockService.getScriptLock();
    throttle.waitLock(10000);
    try {
      var cache = CacheService.getScriptCache();
      var failures = Number(cache.get('admin_failed_attempts')) || 0;
      if (failures >= 20) return {success:false, message:'Terlalu banyak percobaan. Coba lagi dalam 5 menit.'};
      var resolved = verifyAdminPin_(pin, cleanOperator);
      if (resolved) cache.remove('admin_failed_attempts');
      else cache.put('admin_failed_attempts', String(failures + 1), 300);
    } finally { throttle.releaseLock(); }
    if (!resolved) {
      logAudit_('System', 'Security', 'Login staf ditolak');
      return {success:false, message:'Nama atau PIN tidak sesuai.'};
    }

    var role = resolved.role;
    var finalName = resolved.staff_name || cleanOperator;
    var actorDisplay = finalName ? (role + ' (' + finalName + ')') : role;
    var sessionToken = createAdminSession_(resolved, String(pin).trim());
    logAudit_(actorDisplay, 'Auth', 'Login admin berhasil sebagai ' + actorDisplay);

    return {
      success: true,
      role: role,
      sessionToken: sessionToken,
      staff_id: resolved.staff_id || '',
      operator: finalName,
      actorDisplay: actorDisplay,
      permissions: resolved.permissions,
      disabledFeatures: getDisabledStoreFeatures_(),
      message: 'Login berhasil sebagai ' + actorDisplay
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal melakukan otentikasi: ' + err.toString()
    };
  }
}

var ADMIN_SESSION_TTL_SECONDS = 1800;
var ADMIN_SESSION_PROPERTY_PREFIX = 'ADMIN_SESSION_';
var ADMIN_SESSION_MAX_ACTIVE = 100;

function currentSessionPin_(session, settings) {
  var staffAccounts = parseStaffAccounts_(settings.STAFF_ACCOUNTS_JSON);
  if (session.role === 'Super Admin') {
    var superPin = String(settings.PIN_SUPER_ADMIN || '').trim();
    var superName = normalizeStaffName_(settings.SUPER_ADMIN_NAME || '');
    var sessionName = normalizeStaffName_(session.staff_name || '');
    var conflictingStaffName = staffAccounts.some(function(staff) {
      return normalizeStaffName_(staff.name) === superName;
    });
    var conflictingStaffPin = staffAccounts.some(function(staff) {
      return String(staff.pin || '').trim() === superPin;
    });
    if (!superPin || !superName || sessionName !== superName || conflictingStaffName || conflictingStaffPin) return '';
    return superPin;
  }
  var matches = staffAccounts.filter(function(staff) {
    return staff && staff.is_active && staff.id === session.staff_id && staff.role === session.role;
  });
  if (matches.length !== 1) return '';
  var account = matches[0];
  var normalizedSessionName = normalizeStaffName_(session.staff_name);
  var normalizedAccountName = normalizeStaffName_(account.name);
  var normalizedSuperAdminName = normalizeStaffName_(settings.SUPER_ADMIN_NAME || '');
  var sessionPin = String(account.pin || '').trim();
  if (!normalizedSessionName || normalizedSessionName !== normalizedAccountName) return '';
  if (normalizedAccountName === normalizedSuperAdminName) return '';
  if (staffAccounts.filter(function(staff) { return String(staff.pin || '').trim() === sessionPin; }).length !== 1) return '';
  if (staffAccounts.filter(function(staff) { return normalizeStaffName_(staff.name) === normalizedAccountName; }).length !== 1) return '';
  if (sessionPin === String(settings.PIN_SUPER_ADMIN || '').trim()) return '';
  return sessionPin;
}

function sessionPinTag_(token, pin) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(pin, token));
}

function createAdminSession_(resolved, pin) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var now = Date.now();
  var session = {
    role: resolved.role,
    staff_id: resolved.staff_id || '',
    staff_name: resolved.staff_name || '',
    credentialTag: sessionPinTag_(token, pin),
    created_at: now,
    last_activity: now
  };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var properties = PropertiesService.getScriptProperties();
    var allSessions = properties.getProperties();
    var activeCount = 0;
    Object.keys(allSessions).forEach(function (key) {
      if (key.indexOf(ADMIN_SESSION_PROPERTY_PREFIX) !== 0) return;
      try {
        var existing = JSON.parse(allSessions[key]);
        if (!existing || !existing.last_activity || now - Number(existing.last_activity) >= ADMIN_SESSION_TTL_SECONDS * 1000) {
          properties.deleteProperty(key);
        } else {
          activeCount++;
        }
      } catch (err) {
        properties.deleteProperty(key);
      }
    });
    if (activeCount >= ADMIN_SESSION_MAX_ACTIVE) {
      throw new Error('Batas sesi admin aktif tercapai. Keluar dari sesi yang tidak digunakan lalu coba lagi.');
    }
    properties.setProperty(
      ADMIN_SESSION_PROPERTY_PREFIX + token,
      JSON.stringify(session)
    );
  } finally {
    lock.releaseLock();
  }
  return token;
}

function getAdminSession_(token) {
  var cleanToken = String(token || '').trim();
  if (!/^[a-f0-9]{64}$/i.test(cleanToken)) return null;

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
  var properties = PropertiesService.getScriptProperties();
  var propertyKey = ADMIN_SESSION_PROPERTY_PREFIX + cleanToken;
  var raw = properties.getProperty(propertyKey);
  if (!raw) return null;

  try {
    var session = JSON.parse(raw);
    if (!session || !['Super Admin', 'Store Manager', 'Customer Service'].includes(session.role)) return null;
    var now = Date.now();
    var currentPin = currentSessionPin_(session, loadSettingsDictionary_());
    if (!currentPin || session.credentialTag !== sessionPinTag_(cleanToken, currentPin) ||
        !session.last_activity || now - Number(session.last_activity) >= ADMIN_SESSION_TTL_SECONDS * 1000) {
      properties.deleteProperty(propertyKey);
      return null;
    }
    session.last_activity = now;
    properties.setProperty(propertyKey, JSON.stringify(session));
    return session;
  } catch (err) {
    properties.deleteProperty(propertyKey);
    return null;
  }
  } finally {
    lock.releaseLock();
  }
}

function adminLogout(sessionToken) {
  var token = String(sessionToken || '').trim();
  if (/^[a-f0-9]{64}$/i.test(token)) {
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      PropertiesService.getScriptProperties().deleteProperty(ADMIN_SESSION_PROPERTY_PREFIX + token);
    } finally {
      lock.releaseLock();
    }
  }
  return { success: true };
}

function resumeAdminSession(sessionToken) {
  try {
    var session = getAdminSession_(sessionToken);
    if (!session) return { success: false, message: 'Sesi admin berakhir. Silakan masuk kembali.' };
    var actorDisplay = session.staff_name
      ? session.role + ' (' + session.staff_name + ')'
      : session.role;
    return {
      success: true,
      role: session.role,
      staff_id: session.staff_id || '',
      operator: session.staff_name || '',
      actorDisplay: actorDisplay,
      disabledFeatures: getDisabledStoreFeatures_()
    };
  } catch (err) {
    return { success: false, message: 'Sesi admin tidak dapat dipulihkan. Silakan masuk kembali.' };
  }
}

function verifyRoleAuthorization_(role, allowedRoles, sessionToken) {
  if (!role || !Array.isArray(allowedRoles)) return false;

  var session = getAdminSession_(sessionToken);
  if (!session) return false;

  // The role is still supplied by the browser, so bind it to the server-side session.
  var baseRole = String(role).split('(')[0].trim();
  if (baseRole !== session.role) return false;
  if (session.role === 'Super Admin') return true;
  return allowedRoles.indexOf(session.role) !== -1;
}

function touchAdminSession(role, sessionToken) {
  if (!verifyRoleAuthorization_(role, ['Super Admin', 'Store Manager', 'Customer Service'], sessionToken)) {
    return { success: false, message: 'Sesi staf berakhir. Silakan masuk kembali.' };
  }
  return { success: true };
}

/**
 * Retrieves executive KPI summary metrics, recent orders, and status tallies.
 */
function getAdminDashboard(role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Store Manager', 'Customer Service'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Akses ringkasan KPI memerlukan peran Admin/Staff.' };
    }

    var baseRole = String(role || '').split('(')[0].trim();
    var isCS = baseRole === 'Customer Service';
    var isManager = baseRole === 'Store Manager';

    var orderRows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
    var customerRows = isManager ? [] : getSheetDisplayRows_(SHEET_NAMES.CUSTOMERS);
    var variantRows = getSheetDisplayRows_(SHEET_NAMES.VARIANTS);
    var returnRows = getSheetDisplayRows_(SHEET_NAMES.RETURNS);
    var productRows = getSheetDisplayRows_(SHEET_NAMES.PRODUCTS);

    var productCategoryMap = {};
    for (var p = 0; p < productRows.length; p++) {
      productCategoryMap[productRows[p][COL_PRODUCTS.ID]] = productRows[p][COL_PRODUCTS.CATEGORY] || 'Lainnya';
    }

    var totalRevenue = 0;
    var validRevenueOrders = 0;
    var totalOrders = orderRows.length;
    var unitsSold = 0;
    var totalCustomers = customerRows.length;
    var lowStockCount = 0;
    var activeShipments = 0;
    var pendingVerification = 0;

    var statusCounts = {
      'Menunggu Pembayaran': 0,
      'Verifikasi Pembayaran': 0,
      'Diproses': 0,
      'Dikirim': 0,
      'Selesai': 0,
      'Dibatalkan': 0
    };

    var shippingBreakdown = {
      'Belum Dikirim': 0,
      'Menunggu Pick-up': 0,
      'Dalam Pengiriman': 0,
      'Transit Hub': 0,
      'Kurir Menuju Alamat': 0,
      'Terkirim': 0,
      'Kendala Pengiriman': 0
    };

    var categorySales = {
      'Outerwear': { revenue: 0, units: 0 },
      'Tops': { revenue: 0, units: 0 },
      'Bottoms': { revenue: 0, units: 0 },
      'Footwear': { revenue: 0, units: 0 },
      'Accessories': { revenue: 0, units: 0 }
    };

    var provinceMap = {};
    var dailyMap = {};
    var recentOrders = [];
    var utmSources = Object.create(null);
    var funnel = { visits: 0, views: 0, cart_adds: 0, checkouts: 0 };
    var eventRows = isManager ? [] : getSheetDisplayRows_(SHEET_NAMES.EVENT_LOGS);

    eventRows.forEach(function(eventRow) {
      var name = String(eventRow[COL_EVENT_LOGS.EVENT_NAME] || '').toLowerCase();
      if (name === 'pageview' || name === 'page_view') funnel.visits++;
      if (name === 'viewcontent' || name === 'product_view') funnel.views++;
      if (name === 'addtocart' || name === 'add_to_cart') funnel.cart_adds++;
    });

    for (var i = 0; i < orderRows.length; i++) {
      var row = orderRows[i];
      var status = row[COL_ORDERS.STATUS];
      if (status === 'Bukti Diupload') status = 'Verifikasi Pembayaran';
      var grandTotal = parseFloat(row[COL_ORDERS.GRAND_TOTAL]) || 0;
      var shipStatus = row[COL_ORDERS.SHIPPING_STATUS] || (status === 'Selesai' ? 'Terkirim' : (status === 'Dikirim' ? 'Dalam Pengiriman' : 'Belum Dikirim'));

      if (statusCounts[status] !== undefined) {
        statusCounts[status]++;
      }
      if (shippingBreakdown[shipStatus] !== undefined && (!isManager || status === 'Diproses' || status === 'Dikirim')) {
        shippingBreakdown[shipStatus]++;
      }

      if (status === 'Verifikasi Pembayaran' || status === 'Menunggu Pembayaran') {
        pendingVerification++;
      }
      if (status === 'Dikirim') {
        activeShipments++;
      }

      var isRevOrder = (status === 'Selesai' || status === 'Diproses' || status === 'Dikirim');
      if (isRevOrder) {
        totalRevenue += grandTotal;
        validRevenueOrders++;
      }

      var utmSource = String(row[COL_ORDERS.UTM_SOURCE] || '').trim() || 'direct';
      if (!utmSources[utmSource]) utmSources[utmSource] = { order_count: 0, revenue: 0 };
      utmSources[utmSource].order_count++;
      if (isRevOrder) utmSources[utmSource].revenue += grandTotal;
      if (status !== 'Dibatalkan') funnel.checkouts++;

      // Resolve province from col 22, address JSON col 23, or shipping zone fallback
      var rowProvince = row.length > COL_ORDERS.PROVINCE ? String(row[COL_ORDERS.PROVINCE] || '').trim() : '';
      if (!rowProvince && row.length > COL_ORDERS.ADDRESS_JSON && row[COL_ORDERS.ADDRESS_JSON]) {
        try {
          var addrTmp = JSON.parse(row[COL_ORDERS.ADDRESS_JSON]);
          if (addrTmp && addrTmp.province) rowProvince = String(addrTmp.province).trim();
        } catch (eAddr) {}
      }
      if (!rowProvince) {
        rowProvince = inferProvinceFromZone_(row[COL_ORDERS.SHIPPING_ZONE]);
      }

      if (!provinceMap[rowProvince]) {
        provinceMap[rowProvince] = {
          province: rowProvince,
          orders_count: 0,
          confirmed_orders: 0,
          units_sold: 0,
          revenue: 0
        };
      }
      provinceMap[rowProvince].orders_count += 1;
      if (isRevOrder) {
        provinceMap[rowProvince].confirmed_orders += 1;
        provinceMap[rowProvince].revenue += grandTotal;
      }

      // Parse daily date key YYYY-MM-DD for chronological sorting
      var rawDate = String(row[COL_ORDERS.CREATED_AT] || '').trim();
      var isoDay = '2026-11-24';
      var dispDay = '24:11:2026';
      var mIso = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
      var mDmy = rawDate.match(/^(\d{2})[:\/-](\d{2})[:\/-](\d{4})/);
      if (mIso) {
        isoDay = mIso[1] + '-' + mIso[2] + '-' + mIso[3];
        dispDay = mIso[3] + ':' + mIso[2] + ':' + mIso[1];
      } else if (mDmy) {
        isoDay = mDmy[3] + '-' + mDmy[2] + '-' + mDmy[1];
        dispDay = mDmy[1] + ':' + mDmy[2] + ':' + mDmy[3];
      }

      if (!dailyMap[isoDay]) {
        dailyMap[isoDay] = { date_iso: isoDay, date_display: dispDay, revenue: 0, orders: 0, customers_set: {} };
      }
      dailyMap[isoDay].orders += 1;
      if (isRevOrder) dailyMap[isoDay].revenue += grandTotal;
      var custKey = row[COL_ORDERS.CUSTOMER_ID] || row[COL_ORDERS.WHATSAPP_NO] || row[COL_ORDERS.CUSTOMER_NAME];
      if (custKey) dailyMap[isoDay].customers_set[custKey] = true;

      try {
        var items = JSON.parse(row[COL_ORDERS.ITEMS_JSON]);
        for (var it = 0; it < items.length; it++) {
          var qty = parseInt(items[it].quantity, 10) || 1;
          var itemPrice = parseFloat(items[it].price || items[it].base_price) || 0;
          if (status === 'Selesai') unitsSold += qty;
          if (isRevOrder) {
            provinceMap[rowProvince].units_sold += qty;
            var cat = productCategoryMap[items[it].product_id] || 'Outerwear';
            if (!categorySales[cat]) categorySales[cat] = { revenue: 0, units: 0 };
            categorySales[cat].units += qty;
            categorySales[cat].revenue += (itemPrice * qty);
          }
        }
      } catch (e) {}

      if (recentOrders.length < 10) {
        var rawRecentProof = row[COL_ORDERS.PAYMENT_PROOF_URL] || '';
        var hasRecentProof = Boolean(String(rawRecentProof).trim());
        recentOrders.push({
          invoice_no: row[COL_ORDERS.INVOICE_NO],
          created_at: row[COL_ORDERS.CREATED_AT],
          customer_name: row[COL_ORDERS.CUSTOMER_NAME],
          whatsapp_no: row[COL_ORDERS.WHATSAPP_NO],
          grand_total: isCS ? null : grandTotal,
          status: status,
          payment_proof_url: isManager ? '' : (hasRecentProof ? 'private' : ''),
          has_payment_proof: isManager ? false : hasRecentProof,
          shipping_zone: row[COL_ORDERS.SHIPPING_ZONE] || 'DOMESTIK',
          customer_province: rowProvince,
          currency_code: row[COL_ORDERS.CURRENCY_CODE] || 'IDR',
          tracking_number: row[COL_ORDERS.TRACKING_NUMBER] || '',
          shipping_status: shipStatus,
          shipped_at: row[COL_ORDERS.SHIPPED_AT] || ''
        });
      }
    }

    for (var v = 0; v < variantRows.length; v++) {
      var stock = parseInt(variantRows[v][COL_VARIANTS.STOCK], 10) || 0;
      if (stock < 5) {
        lowStockCount++;
      }
    }

    var returnsBreakdown = { 'Diajukan': 0, 'Disetujui': 0, 'Selesai': 0, 'Ditolak': 0 };
    var activeReturnsCount = 0;
    for (var r = 0; r < returnRows.length; r++) {
      var rSt = returnRows[r][COL_RETURNS.STATUS] || 'Diajukan';
      if (returnsBreakdown[rSt] !== undefined) returnsBreakdown[rSt]++;
      if (rSt === 'Diajukan') activeReturnsCount++;
    }

    var newCust = 0;
    var repeatCust = 0;
    var vipCust = 0;
    for (var c = 0; c < customerRows.length; c++) {
      var cOrd = parseInt(customerRows[c][COL_CUSTOMERS.TOTAL_ORDERS], 10) || 1;
      var cSpent = parseFloat(customerRows[c][COL_CUSTOMERS.TOTAL_SPENT]) || 0;
      if (cSpent >= 2000000 || cOrd >= 3) {
        vipCust++;
      } else if (cOrd >= 2) {
        repeatCust++;
      } else {
        newCust++;
      }
    }

    var seriesDaily = Object.keys(dailyMap).sort().map(function(k) {
      var d = dailyMap[k];
      return {
        date_iso: d.date_iso,
        date_display: d.date_display,
        revenue: isCS ? null : d.revenue,
        orders: d.orders,
        customers: Object.keys(d.customers_set).length
      };
    });

    // Build province analytics sorted by revenue then orders_count
    var provinceAnalytics = Object.keys(provinceMap).map(function(pk) {
      var pm = provinceMap[pk];
      var avgOrderVal = pm.confirmed_orders > 0 ? Math.round(pm.revenue / pm.confirmed_orders) : 0;
      var sharePct = 0;
      if (totalRevenue > 0) {
        sharePct = Math.round((pm.revenue / totalRevenue) * 1000) / 10;
      } else if (totalOrders > 0) {
        sharePct = Math.round((pm.orders_count / totalOrders) * 1000) / 10;
      }
      return {
        province: pm.province,
        orders_count: pm.orders_count,
        confirmed_orders: pm.confirmed_orders,
        units_sold: pm.units_sold,
        revenue: isCS ? null : pm.revenue,
        avg_order_value: isCS ? null : avgOrderVal,
        share_pct: sharePct
      };
    });

    provinceAnalytics.sort(function(a, b) {
      var revA = a.revenue === null ? 0 : a.revenue;
      var revB = b.revenue === null ? 0 : b.revenue;
      if (revB !== revA) return revB - revA;
      return b.orders_count - a.orders_count;
    });

    var topProvince = provinceAnalytics.length > 0 ? provinceAnalytics[0].province : '-';
    var activeProvincesCount = provinceAnalytics.length;

    var aov = validRevenueOrders > 0 ? Math.round(totalRevenue / validRevenueOrders) : 0;

    // Sanitize category revenue for Customer Service
    if (isCS) {
      Object.keys(categorySales).forEach(function(catKey) {
        categorySales[catKey].revenue = null;
      });
    }

    if (isManager) {
      var managerStatusCounts = {
        'Diproses': statusCounts['Diproses'],
        'Dikirim': statusCounts['Dikirim']
      };
      var managerShippingBreakdown = {
        'Belum Dikirim': shippingBreakdown['Belum Dikirim'],
        'Menunggu Pick-up': shippingBreakdown['Menunggu Pick-up'],
        'Dalam Pengiriman': shippingBreakdown['Dalam Pengiriman'],
        'Transit Hub': shippingBreakdown['Transit Hub'],
        'Kurir Menuju Alamat': shippingBreakdown['Kurir Menuju Alamat'],
        'Kendala Pengiriman': shippingBreakdown['Kendala Pengiriman']
      };
      return {
        success: true,
        role_scope: baseRole,
        kpis: {
          orders_count: statusCounts['Diproses'] + statusCounts['Dikirim'],
          returns_count: activeReturnsCount,
          active_shipments: activeShipments,
          low_stock_count: lowStockCount
        },
        status_breakdown: managerStatusCounts,
        statusCounts: managerStatusCounts,
        shipping_breakdown: managerShippingBreakdown,
        returns_breakdown: returnsBreakdown,
        series_daily: [],
        utm_attribution: [],
        province_analytics: [],
        category_sales: null,
        customer_segments: null,
        recentOrders: [],
        recent_orders: []
      };
    }

    return {
      success: true,
      role_scope: baseRole,
      kpis: {
        revenue: isCS ? null : totalRevenue,
        aov: isCS ? null : aov,
        orders_count: totalOrders,
        customers_count: isManager ? null : totalCustomers,
        returns_count: activeReturnsCount,
        active_shipments: activeShipments,
        pending_verification: pendingVerification,
        low_stock_count: lowStockCount,
        units_sold: unitsSold,
        top_province: topProvince,
        active_provinces_count: activeProvincesCount,
        totalRevenue: isCS ? null : totalRevenue,
        totalOrders: totalOrders,
        totalCustomers: isManager ? null : totalCustomers,
        lowStockCount: lowStockCount
      },
      funnel: funnel,
      utm_attribution: Object.keys(utmSources).sort(function(a, b) {
        return utmSources[b].order_count - utmSources[a].order_count || a.localeCompare(b);
      }).map(function(source) {
        return {
          source: source,
          order_count: utmSources[source].order_count,
          revenue: isCS ? null : utmSources[source].revenue
        };
      }),
      province_analytics: provinceAnalytics,
      series_daily: seriesDaily,
      status_breakdown: statusCounts,
      statusCounts: statusCounts,
      shipping_breakdown: shippingBreakdown,
      category_sales: isCS ? null : categorySales,
      customer_segments: isManager ? null : {
        new_customers: newCust,
        repeat_customers: repeatCust,
        vip_customers: vipCust,
        total_customers: totalCustomers
      },
      returns_breakdown: returnsBreakdown,
      recentOrders: recentOrders
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memuat ringkasan KPI: ' + err.toString()
    };
  }
}

/**
 * Returns filtered and searched orders for Order Manager module.
 * Enforces RBAC role authorization.
 */
function getOrders(filters, role, sessionToken) {
  try {
    var effectiveRole = role;
    if (typeof filters === 'string') {
      effectiveRole = filters;
      filters = {};
    }
    filters = filters || {};
    if (!effectiveRole && filters.role) {
      effectiveRole = filters.role;
    }

    if (!verifyRoleAuthorization_(effectiveRole, ['Super Admin', 'Store Manager', 'Customer Service'], sessionToken)) {
      return {
        success: false,
        message: 'Otorisasi ditolak. Akses daftar pesanan memerlukan peran Admin/Staff.',
        orders: [],
        totalCount: 0
      };
    }

    var baseRole = String(effectiveRole || '').split('(')[0].trim();
    var isManager = baseRole === 'Store Manager';

    var status = filters.status || 'All';
    var search = (filters.search || '').trim().toLowerCase();
    var page = parseInt(filters.page, 10) || 1;
    var limit = parseInt(filters.limit, 10) || 20;

    var rows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
    var filtered = [];

    for (var i = rows.length - 1; i >= 0; i--) {
      var row = rows[i];
      var rStatus = row[COL_ORDERS.STATUS];
      if (rStatus === 'Bukti Diupload') rStatus = 'Verifikasi Pembayaran';
      if (isManager && rStatus !== 'Diproses' && rStatus !== 'Dikirim') continue;
      var rInv = row[COL_ORDERS.INVOICE_NO];
      var rCust = row[COL_ORDERS.CUSTOMER_NAME];
      var rPhone = row[COL_ORDERS.WHATSAPP_NO];

      var rawAddr = row.length > COL_ORDERS.ADDRESS_JSON ? (row[COL_ORDERS.ADDRESS_JSON] || '{}') : '{}';
      var parsedAddr = {};
      try {
        parsedAddr = rawAddr ? JSON.parse(rawAddr) : {};
      } catch (eAddr) {
        parsedAddr = {};
      }
      var rProv = row.length > COL_ORDERS.PROVINCE && row[COL_ORDERS.PROVINCE]
        ? row[COL_ORDERS.PROVINCE]
        : (parsedAddr.province || inferProvinceFromZone_(row[COL_ORDERS.SHIPPING_ZONE]));

      if (status !== 'All' && status !== 'Semua' && rStatus.toLowerCase() !== status.toLowerCase()) {
        continue;
      }

      if (search) {
        var rTrack = row[COL_ORDERS.TRACKING_NUMBER] || '';
        var haystack = (rInv + ' ' + rCust + ' ' + rPhone + ' ' + rTrack + ' ' + rProv).toLowerCase();
        if (haystack.indexOf(search) === -1) {
          continue;
        }
      }

      var items = [];
      try {
        items = JSON.parse(row[COL_ORDERS.ITEMS_JSON]);
      } catch (e) {}
      if (isManager && Array.isArray(items)) {
        items = items.map(function(item) {
          var fulfillmentItem = {};
          ['product_id', 'variant_id', 'sku', 'name', 'name_en', 'category', 'color', 'size', 'quantity', 'weight_gram'].forEach(function(key) {
            if (item[key] !== undefined) fulfillmentItem[key] = item[key];
          });
          return fulfillmentItem;
        });
      }

      var rawProof = String(row[COL_ORDERS.PAYMENT_PROOF_URL] || '').trim();
      var hasProof = Boolean(rawProof);
      filtered.push({
        invoice_no: rInv,
        created_at: row[COL_ORDERS.CREATED_AT],
        customer_id: isManager ? '' : row[COL_ORDERS.CUSTOMER_ID],
        customer_name: rCust,
        whatsapp_no: rPhone,
        items: items,
        subtotal: isManager ? null : (parseFloat(row[COL_ORDERS.SUBTOTAL]) || 0),
        coupon_code: isManager ? '' : row[COL_ORDERS.COUPON_CODE],
        coupon_discount: isManager ? null : (parseFloat(row[COL_ORDERS.COUPON_DISCOUNT]) || 0),
        shipping_method: row[COL_ORDERS.SHIPPING_METHOD],
        shipping_cost: isManager ? null : (parseFloat(row[COL_ORDERS.SHIPPING_COST]) || 0),
        grand_total: isManager ? null : (parseFloat(row[COL_ORDERS.GRAND_TOTAL]) || 0),
        has_payment_proof: isManager ? false : hasProof,
        payment_proof_url: isManager ? '' : (hasProof ? 'private' : ''),
        status: rStatus,
        shipping_zone: row[COL_ORDERS.SHIPPING_ZONE] || 'DOMESTIK',
        currency_code: isManager ? '' : (row[COL_ORDERS.CURRENCY_CODE] || 'IDR'),
        exchange_rate: isManager ? null : (parseFloat(row[COL_ORDERS.EXCHANGE_RATE]) || 1),
        utm_source: isManager ? '' : (row[COL_ORDERS.UTM_SOURCE] || 'direct'),
        tracking_number: row[COL_ORDERS.TRACKING_NUMBER] || '',
        shipping_status: row[COL_ORDERS.SHIPPING_STATUS] || (rStatus === 'Selesai' ? 'Terkirim' : (rStatus === 'Dikirim' ? 'Dalam Pengiriman' : 'Belum Dikirim')),
        shipped_at: row[COL_ORDERS.SHIPPED_AT] || '',
        shipping_notes: row[COL_ORDERS.SHIPPING_NOTES] || '',
        customer_province: rProv,
        customer_address: parsedAddr,
        customer_address_json: rawAddr
      });
    }

    var totalCount = filtered.length;
    var totalPages = Math.ceil(totalCount / limit) || 1;
    if (page < 1) page = 1;
    if (page > totalPages && totalPages > 0) page = totalPages;

    var startIndex = (page - 1) * limit;
    var paged = filtered.slice(startIndex, startIndex + limit);

    return {
      success: true,
      orders: paged,
      totalCount: totalCount,
      page: page,
      totalPages: totalPages
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengambil data pesanan: ' + err.toString(),
      orders: [],
      totalCount: 0
    };
  }
}

/**
 * Updates order workflow status and/or manual shipping cost (ongkir).
 */
function updateOrderStatus(invoiceNo, newStatus, manualOngkir, notes, role, sessionToken) {
  var lock = LockService.getScriptLock();
  var rollback = [];
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('orderStatus')) return featurePaused_();

    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Customer Service'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran Anda tidak diizinkan mengubah status pesanan.' };
    }

    var baseRole = String(role || '').split('(')[0].trim();
    if (baseRole === 'Customer Service') {
      if (manualOngkir !== null && manualOngkir !== undefined && manualOngkir !== '') {
        return { success: false, message: 'Otorisasi ditolak. Customer Service tidak berwenang mengubah ongkos kirim manual atau nilai transaksi.' };
      }
      if (newStatus === 'Dibatalkan') {
        return { success: false, message: 'Otorisasi ditolak. Pembatalan pesanan hanya dapat dilakukan oleh Super Admin.' };
      }
    }

    if (!invoiceNo) {
      return { success: false, message: 'Nomor invoice wajib diisi' };
    }

    var cleanInv = String(invoiceNo).trim().toUpperCase();

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var ordersSheet = ss.getSheetByName(SHEET_NAMES.ORDERS);
    var variantsSheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    if (!ordersSheet) return { success: false, message: 'Sheet Orders tidak ditemukan.' };
    var lastRow = ordersSheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Data pesanan kosong' };

    var rows = ordersSheet.getRange(2, 1, lastRow - 1, ordersSheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;
    var orderData = null;

    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][COL_ORDERS.INVOICE_NO]).trim().toUpperCase() === cleanInv) {
        targetRowIdx = i + 2;
        orderData = rows[i];
        break;
      }
    }

    if (targetRowIdx === -1 || !orderData) {
      return { success: false, message: 'Pesanan ' + cleanInv + ' tidak ditemukan' };
    }

    var oldStatus = orderData[COL_ORDERS.STATUS];
    var transitions = {
      'Menunggu Pembayaran': ['Verifikasi Pembayaran', 'Diproses', 'Dibatalkan'],
      'Bukti Diupload': ['Verifikasi Pembayaran', 'Diproses', 'Dibatalkan'],
      'Verifikasi Pembayaran': ['Diproses', 'Dibatalkan'],
      'Diproses': ['Dikirim', 'Dibatalkan'],
      'Dikirim': ['Selesai']
    };
    var statusChanged = !!newStatus && newStatus !== oldStatus;
    if (statusChanged && (transitions[oldStatus] || []).indexOf(newStatus) === -1) {
      return { success: false, message: 'Perubahan status tidak sesuai dengan tahap pesanan.' };
    }
    if (statusChanged && newStatus === 'Dikirim' && !orderData[COL_ORDERS.TRACKING_NUMBER]) {
      return { success: false, message: 'Simpan nomor resi sebelum menandai pesanan sebagai Dikirim.' };
    }

    var subtotal = Number(orderData[COL_ORDERS.SUBTOTAL]) || 0;
    var couponDiscount = Number(orderData[COL_ORDERS.COUPON_DISCOUNT]) || 0;
    var currentOngkir = Number(orderData[COL_ORDERS.SHIPPING_COST]) || 0;
    var grandTotal = Number(orderData[COL_ORDERS.GRAND_TOTAL]) || 0;
    var hasOngkirUpdate = manualOngkir != null && String(manualOngkir).trim() !== '';
    if (hasOngkirUpdate) {
      var newOngkir = Number(manualOngkir);
      if (!Number.isSafeInteger(newOngkir) || newOngkir < 0 ||
          (transitions[oldStatus] || []).indexOf('Dibatalkan') === -1) {
        return { success: false, message: 'Ongkir hanya dapat diubah sebelum pengiriman, dalam rupiah bulat.' };
      }
      currentOngkir = newOngkir;
      grandTotal = Math.max(0, subtotal - couponDiscount + currentOngkir);
    }

    function writeCell(range, oldValue, value) {
      rollback.push(function () { range.setValue(oldValue); });
      range.setValue(value);
    }

    if (statusChanged && newStatus === 'Dibatalkan') {
      var items = storedItemList_(orderData[COL_ORDERS.ITEMS_JSON]);
      if (!variantsSheet || !items.length) {
        return { success: false, message: 'Data barang tidak lengkap. Stok tidak dapat dipulihkan.' };
      }
      var variantRows = variantsSheet.getDataRange().getDisplayValues();
      var additions = Object.create(null);
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var index = variantRows.findIndex(function (row, rowIndex) {
          return rowIndex > 0 && (item.variant_id ? row[COL_VARIANTS.VARIANT_ID] === item.variant_id :
            item.sku && row[COL_VARIANTS.SKU] === item.sku);
        });
        var quantity = Number(item.quantity ?? item.qty);
        if (index < 1 || !Number.isSafeInteger(quantity) || quantity < 1) {
          return { success: false, message: 'Varian atau jumlah pada invoice belum dapat dipulihkan.' };
        }
        additions[index] = (additions[index] || 0) + quantity;
      }
      Object.keys(additions).forEach(function (index) {
        var oldStock = variantRows[index][COL_VARIANTS.STOCK];
        writeCell(variantsSheet.getRange(Number(index) + 1, COL_VARIANTS.STOCK + 1),
          oldStock, (Number(oldStock) || 0) + additions[index]);
      });
    }
    if (hasOngkirUpdate) {
      writeCell(ordersSheet.getRange(targetRowIdx, COL_ORDERS.SHIPPING_COST + 1), orderData[COL_ORDERS.SHIPPING_COST], currentOngkir);
      writeCell(ordersSheet.getRange(targetRowIdx, COL_ORDERS.GRAND_TOTAL + 1), orderData[COL_ORDERS.GRAND_TOTAL], grandTotal);
    }
    if (statusChanged) writeCell(ordersSheet.getRange(targetRowIdx, COL_ORDERS.STATUS + 1), oldStatus, newStatus);

    SpreadsheetApp.flush();
    rollback = [];
    syncCustomerOrderSummary_(orderData[COL_ORDERS.CUSTOMER_ID]);
    SpreadsheetApp.flush();
    if (statusChanged && newStatus === 'Selesai') recordStoreEvent_('order_completed', { invoice_no: cleanInv, grand_total: grandTotal });

    var actionSummary = 'Pesanan ' + cleanInv + ' diperbarui: ';
    if (statusChanged) actionSummary += 'Status ' + oldStatus + ' -> ' + newStatus + '. ';
    if (hasOngkirUpdate) actionSummary += 'Ongkir diatur Rp ' + currentOngkir.toLocaleString('id-ID') + ' (Grand Total Rp ' + grandTotal.toLocaleString('id-ID') + '). ';

    logAudit_(role || 'Admin', 'Orders', actionSummary);

    return {
      success: true,
      invoice_no: cleanInv,
      status: newStatus || oldStatus,
      shipping_cost: currentOngkir,
      grand_total: grandTotal,
      message: 'Pesanan ' + cleanInv + ' berhasil diperbarui'
    };
  } catch (err) {
    if (rollback.length) {
      try {
        rollback.reverse().forEach(function (restore) { restore(); });
        SpreadsheetApp.flush();
      } catch (rollbackError) {
        console.error('Gagal memulihkan perubahan status dan stok.', rollbackError);
      }
    }
    return {
      success: false,
      message: 'Gagal memperbarui status pesanan: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}


/**
 * Updates courier, tracking number (resi), shipping status, ship date (dd:mm:yyyy), and shipping notes for an order.
 * Protected by ScriptLock mutex and RBAC authorization.
 */
function updateOrderShipping(invoiceNo, shippingPayload, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('shippingWrite')) return featurePaused_();

    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Store Manager', 'Customer Service'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran Anda tidak berwenang memperbarui resi pengiriman.' };
    }

    var baseRole = String(role || '').split('(')[0].trim();

    if (!invoiceNo) {
      return { success: false, message: 'Nomor invoice wajib diisi' };
    }

    shippingPayload = shippingPayload || {};
    var cleanInv = String(invoiceNo).trim().toUpperCase();
    var trackingNo = String(shippingPayload.tracking_number || '').trim().toUpperCase();
    var shipStatus = String(shippingPayload.shipping_status || 'Dalam Pengiriman').trim();
    var shippedAt = String(shippingPayload.shipped_at || '').trim();
    var shipDateDmy = shippedAt.match(/^(\d{1,2})[:\/-](\d{1,2})[:\/-](\d{4})$/);
    if (shipDateDmy) {
      shippedAt = shipDateDmy[3] + '-' + ('0' + shipDateDmy[2]).slice(-2) + '-' + ('0' + shipDateDmy[1]).slice(-2);
    } else {
      var shipDateYmd = shippedAt.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (shipDateYmd) {
        shippedAt = shipDateYmd[1] + '-' + ('0' + shipDateYmd[2]).slice(-2) + '-' + ('0' + shipDateYmd[3]).slice(-2);
      }
    }
    var shipNotes = String(shippingPayload.shipping_notes || '').trim();
    var courierMethod = String(shippingPayload.shipping_method || '').trim();
    var autoUpdateOrderStatus = shippingPayload.auto_update_status !== false;
    var allowedShippingStatuses = ['Belum Dikirim', 'Menunggu Pick-up', 'Dalam Pengiriman', 'Transit Hub', 'Kurir Menuju Alamat', 'Terkirim', 'Kendala Pengiriman'];
    if (allowedShippingStatuses.indexOf(shipStatus) === -1) {
      return { success: false, message: 'Status pengiriman tidak valid.' };
    }

    if (baseRole === 'Customer Service') {
      autoUpdateOrderStatus = false;
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var ordersSheet = ss.getSheetByName(SHEET_NAMES.ORDERS);
    if (!ordersSheet) return { success: false, message: 'Sheet Orders tidak ditemukan' };

    // Ensure rightmost tracking headers exist (Safe Migration)
    if (ordersSheet.getLastColumn() < 22) {
      ordersSheet.getRange(1, COL_ORDERS.TRACKING_NUMBER + 1).setValue('tracking_number');
      ordersSheet.getRange(1, COL_ORDERS.SHIPPING_STATUS + 1).setValue('shipping_status');
      ordersSheet.getRange(1, COL_ORDERS.SHIPPED_AT + 1).setValue('shipped_at');
      ordersSheet.getRange(1, COL_ORDERS.SHIPPING_NOTES + 1).setValue('shipping_notes');
    }

    var lastRow = ordersSheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Data pesanan kosong' };

    var rows = ordersSheet.getRange(2, 1, lastRow - 1, Math.max(ordersSheet.getLastColumn(), 22)).getDisplayValues();
    var targetRowIdx = -1;
    var currentStatus = '';
    var existingMethod = '';
    var orderCustomerId = '';

    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][COL_ORDERS.INVOICE_NO]).trim().toUpperCase() === cleanInv) {
        targetRowIdx = i + 2;
        currentStatus = rows[i][COL_ORDERS.STATUS];
        existingMethod = String(rows[i][COL_ORDERS.SHIPPING_METHOD] || '').trim();
        orderCustomerId = String(rows[i][COL_ORDERS.CUSTOMER_ID] || '');
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Pesanan ' + cleanInv + ' tidak ditemukan' };
    }

    if (['Diproses', 'Dikirim'].indexOf(currentStatus) === -1) {
      return { success: false, message: 'Pengiriman hanya dapat diatur setelah pembayaran diverifikasi dan sebelum pesanan selesai.' };
    }
    if (baseRole === 'Store Manager') {
      if (courierMethod && courierMethod.toLowerCase() !== existingMethod.toLowerCase()) {
        return { success: false, message: 'Store Manager dapat mengubah resi dan status pengiriman. Metode kirim mengikuti pesanan.' };
      }
      if (shipStatus === 'Terkirim' && currentStatus === 'Diproses') {
        return { success: false, message: 'Pesanan harus memiliki status Dikirim sebelum dapat ditandai Terkirim.' };
      }
      if (currentStatus === 'Dikirim' && !trackingNo) {
        return { success: false, message: 'Nomor resi wajib dipertahankan untuk pesanan yang sudah dikirim.' };
      }
    }

    if (baseRole === 'Customer Service') {
      if (courierMethod && courierMethod.toLowerCase() !== existingMethod.toLowerCase()) {
        return { success: false, message: 'Otorisasi ditolak. Customer Service hanya dapat memverifikasi resi, bukan mengubah metode pengiriman.' };
      }
      courierMethod = '';
    }

    if (courierMethod) {
      ordersSheet.getRange(targetRowIdx, COL_ORDERS.SHIPPING_METHOD + 1).setValue(plainSheetText_(courierMethod));
    }
    ordersSheet.getRange(targetRowIdx, COL_ORDERS.TRACKING_NUMBER + 1).setValue(plainSheetText_(trackingNo));
    ordersSheet.getRange(targetRowIdx, COL_ORDERS.SHIPPING_STATUS + 1).setValue(shipStatus);
    var shippedAtCell = ordersSheet.getRange(targetRowIdx, COL_ORDERS.SHIPPED_AT + 1);
    if (typeof shippedAtCell.setNumberFormat === 'function') shippedAtCell.setNumberFormat('@');
    shippedAtCell.setValue(plainSheetText_(shippedAt));
    ordersSheet.getRange(targetRowIdx, COL_ORDERS.SHIPPING_NOTES + 1).setValue(plainSheetText_(shipNotes));

    var nextOrderStatus = currentStatus;
    if (autoUpdateOrderStatus) {
      if (shipStatus === 'Terkirim') {
        nextOrderStatus = 'Selesai';
      } else if (trackingNo && (currentStatus === 'Diproses')) {
        nextOrderStatus = 'Dikirim';
      }
      if (nextOrderStatus !== currentStatus) {
        ordersSheet.getRange(targetRowIdx, COL_ORDERS.STATUS + 1).setValue(nextOrderStatus);
      }
    }

    SpreadsheetApp.flush();
    syncCustomerOrderSummary_(orderCustomerId);
    SpreadsheetApp.flush();

    logAudit_(role, 'Orders', 'Resi pengiriman ' + cleanInv + ' diperbarui: ' + (courierMethod || 'Kurir') + ' | Resi: ' + (trackingNo || '-') + ' | Status Kirim: ' + shipStatus + ' | Tgl Kirim: ' + (shippedAt || '-'));

    return {
      success: true,
      invoice_no: cleanInv,
      status: nextOrderStatus,
      tracking_number: trackingNo,
      shipping_status: shipStatus,
      shipped_at: shippedAt,
      shipping_notes: shipNotes,
      shipping_method: courierMethod,
      message: 'Resi dan status pengiriman ' + cleanInv + ' berhasil disimpan.'
    };
  } catch (err) {
    return { success: false, message: 'Gagal memperbarui resi pengiriman: ' + err.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Creates a new fashion catalog product (full 14 columns including color_images_json and compare_at_price).
 */
function addProduct(productData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('productWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menambah produk.' };
    }

    if (!productData || !productData.name || !productData.category) {
      return { success: false, message: 'Nama dan kategori produk wajib diisi' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    if (!sheet) return { success: false, message: 'Sheet Products tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    var nextSeq = 1;
    if (lastRow > 1) {
      var existingIds = sheet.getRange(2, COL_PRODUCTS.ID + 1, lastRow - 1, 1).getDisplayValues();
      for (var idIdx = 0; idIdx < existingIds.length; idIdx++) {
        var idMatch = String(existingIds[idIdx][0] || '').match(/^PRD-(\d+)$/i);
        if (idMatch) nextSeq = Math.max(nextSeq, parseInt(idMatch[1], 10) + 1);
      }
    }
    var newId = reserveCatalogId_('PRD', nextSeq, 3);

    var timestamp = getTimestamp_();
    var mpJson = typeof productData.marketplace_links === 'object'
      ? JSON.stringify(productData.marketplace_links)
      : (productData.marketplace_links_json || '{}');

    var colorImagesJson = typeof productData.color_images === 'object'
      ? JSON.stringify(productData.color_images)
      : (productData.color_images_json || '{}');

    var materialSpecsJson = typeof productData.material_specs === 'object'
      ? JSON.stringify(productData.material_specs)
      : (productData.material_specs_json || '{}');

    sheet.appendRow([
      newId,
      plainSheetText_(productData.name),
      plainSheetText_(productData.category),
      parseFloat(productData.base_price) || 0,
      plainSheetText_(productData.badge || 'None'),
      plainSheetText_(productData.description || ''),
      plainSheetText_(productData.image_url || ''),
      timestamp,
      plainSheetText_(productData.name_en || productData.name),
      plainSheetText_(productData.description_en || productData.description || ''),
      parseInt(productData.weight_gram, 10) || 0,
      mpJson,
      colorImagesJson,
      parseFloat(productData.compare_at_price) || 0,
      materialSpecsJson,
      productData.hover_image_url || ''
    ]);

    SpreadsheetApp.flush();
    logAudit_(role, 'Products', 'Produk baru ditambahkan: ' + newId + ' (' + productData.name + ')');

    return {
      success: true,
      product_id: newId,
      product_url: getProductPublicUrl_(newId),
      message: 'Produk berhasil ditambahkan'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menambah produk: ' + err.toString()
    };
  } finally {
    try { lock.releaseLock(); } catch (lockErr) {}
  }
}

/**
 * Modifies an existing fashion catalog product (supports v2.0 fields including color_images_json).
 */
function updateProduct(productData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('productWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang mengedit produk.' };
    }

    if (!productData || !productData.id) {
      return { success: false, message: 'ID produk wajib disertakan' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    if (!sheet) return { success: false, message: 'Sheet Products tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Katalog kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;

    for (var i = 0; i < rows.length; i++) {
      if (rows[i][COL_PRODUCTS.ID] === productData.id) {
        targetRowIdx = i + 2;
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Produk ' + productData.id + ' tidak ditemukan' };
    }

    if (productData.name !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.NAME + 1).setValue(plainSheetText_(productData.name));
    if (productData.category !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.CATEGORY + 1).setValue(plainSheetText_(productData.category));
    if (productData.base_price !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.BASE_PRICE + 1).setValue(parseFloat(productData.base_price) || 0);
    if (productData.badge !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.BADGE + 1).setValue(plainSheetText_(productData.badge));
    if (productData.description !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.DESCRIPTION + 1).setValue(plainSheetText_(productData.description));
    if (productData.image_url !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.IMAGE_URL + 1).setValue(productData.image_url);
    if (productData.name_en !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.NAME_EN + 1).setValue(plainSheetText_(productData.name_en));
    if (productData.description_en !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.DESCRIPTION_EN + 1).setValue(plainSheetText_(productData.description_en));
    if (productData.weight_gram !== undefined) sheet.getRange(targetRowIdx, COL_PRODUCTS.WEIGHT_GRAM + 1).setValue(parseInt(productData.weight_gram, 10) || 0);
    if (productData.marketplace_links !== undefined || productData.marketplace_links_json !== undefined) {
      var mpJson = typeof productData.marketplace_links === 'object'
        ? JSON.stringify(productData.marketplace_links)
        : (productData.marketplace_links_json || '{}');
      sheet.getRange(targetRowIdx, COL_PRODUCTS.MARKETPLACE_LINKS_JSON + 1).setValue(mpJson);
    }
    if (productData.color_images !== undefined || productData.color_images_json !== undefined) {
      var ciJson = typeof productData.color_images === 'object'
        ? JSON.stringify(productData.color_images)
        : (productData.color_images_json || '{}');
      sheet.getRange(targetRowIdx, COL_PRODUCTS.COLOR_IMAGES_JSON + 1).setValue(ciJson);
    }
    if (productData.compare_at_price !== undefined) {
      sheet.getRange(targetRowIdx, COL_PRODUCTS.COMPARE_AT_PRICE + 1).setValue(parseFloat(productData.compare_at_price) || 0);
    }
    if (productData.material_specs !== undefined || productData.material_specs_json !== undefined) {
      var msJson = typeof productData.material_specs === 'object'
        ? JSON.stringify(productData.material_specs)
        : (productData.material_specs_json || '{}');
      sheet.getRange(targetRowIdx, COL_PRODUCTS.MATERIAL_SPECS_JSON + 1).setValue(msJson);
    }
    if (productData.hover_image_url !== undefined) {
      sheet.getRange(targetRowIdx, COL_PRODUCTS.HOVER_IMAGE_URL + 1).setValue(productData.hover_image_url || '');
    }

    var clearedVariantImages = 0;
    if (productData.clear_variant_images === true) {
      var varSheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
      if (varSheet && varSheet.getLastRow() > 1) {
        var varRows = varSheet.getRange(2, 1, varSheet.getLastRow() - 1, varSheet.getLastColumn()).getDisplayValues();
        for (var vi = 0; vi < varRows.length; vi++) {
          if (varRows[vi][COL_VARIANTS.PRODUCT_ID] === productData.id &&
              varRows[vi].length > COL_VARIANTS.IMAGE_URL &&
              String(varRows[vi][COL_VARIANTS.IMAGE_URL] || '').trim() !== '') {
            varSheet.getRange(vi + 2, COL_VARIANTS.IMAGE_URL + 1).setValue('');
            clearedVariantImages++;
          }
        }
      }
    }

    SpreadsheetApp.flush();
    logAudit_(role, 'Products', 'Produk diperbarui: ' + productData.id + (clearedVariantImages > 0 ? ' (reset ' + clearedVariantImages + ' foto varian)' : ''));

    return {
      success: true,
      message: 'Produk ' + productData.id + ' berhasil diperbarui'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengedit produk: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Creates a new variant SKU record for a product (full 7 columns including image_url).
 */
function addVariant(variantData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('variantWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menambah varian.' };
    }

    if (!variantData || !variantData.product_id || !variantData.sku) {
      return { success: false, message: 'Product ID dan SKU varian wajib diisi' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    if (!sheet) return { success: false, message: 'Sheet ProductVariants tidak ditemukan' };

    var sku = String(variantData.sku).trim();
    if (!/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(sku)) {
      return { success: false, message: 'SKU hanya boleh berisi huruf, angka, titik, garis bawah, dan tanda hubung.' };
    }
    if (!getSheetDisplayRows_(SHEET_NAMES.PRODUCTS).some(function (row) { return row[COL_PRODUCTS.ID] === variantData.product_id; })) {
      return { success: false, message: 'Produk untuk varian ini tidak ditemukan.' };
    }
    var rows = getSheetDisplayRows_(SHEET_NAMES.VARIANTS);
    if (rows.some(function (row) { return String(row[COL_VARIANTS.SKU]).toUpperCase() === sku.toUpperCase(); })) {
      return { success: false, message: 'SKU sudah digunakan oleh varian lain.' };
    }
    var nextSeq = rows.reduce(function (max, row) {
      var match = String(row[COL_VARIANTS.VARIANT_ID]).match(/^VAR-(\d+)$/i);
      return match ? Math.max(max, Number(match[1]) + 1) : max;
    }, 1);
    var stock = Number(variantData.stock ?? 0);
    if (!Number.isSafeInteger(stock) || stock < 0) return { success: false, message: 'Stok harus bilangan bulat nonnegatif.' };
    var newVariantId = reserveCatalogId_('VAR', nextSeq, 4);

    sheet.appendRow([
      newVariantId,
      variantData.product_id,
      sku,
      plainSheetText_(variantData.color || 'Standar'),
      plainSheetText_(variantData.size || 'M'),
      stock,
      variantData.image_url || ''
    ]);

    SpreadsheetApp.flush();
    logAudit_(role, 'ProductVariants', 'Varian baru ditambahkan: ' + newVariantId + ' (SKU: ' + variantData.sku + ')');

    return {
      success: true,
      variant_id: newVariantId,
      message: 'Varian berhasil ditambahkan'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menambah varian: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Updates stock quantity, color, size, or image_url of an existing variant.
 */
function updateVariant(variantData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('variantWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang mengedit varian.' };
    }

    if (!variantData || (!variantData.variant_id && !variantData.sku)) {
      return { success: false, message: 'ID Varian atau SKU wajib disertakan' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    if (!sheet) return { success: false, message: 'Sheet ProductVariants tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar varian kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;

    for (var i = 0; i < rows.length; i++) {
      if (
        (variantData.variant_id && rows[i][COL_VARIANTS.VARIANT_ID] === variantData.variant_id) ||
        (variantData.sku && rows[i][COL_VARIANTS.SKU] === variantData.sku)
      ) {
        targetRowIdx = i + 2;
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Varian SKU tidak ditemukan' };
    }

    var stock = Number(variantData.stock);
    if (variantData.stock !== undefined && (!Number.isSafeInteger(stock) || stock < 0)) {
      return { success: false, message: 'Stok harus bilangan bulat nonnegatif.' };
    }
    if (variantData.stock !== undefined && variantData.expected_stock !== undefined &&
        Number(rows[targetRowIdx - 2][COL_VARIANTS.STOCK]) !== Number(variantData.expected_stock)) {
      return { success: false, code: 'STOCK_CHANGED', message: 'Stok berubah. Muat ulang produk sebelum menyesuaikan stok.' };
    }
    if (variantData.color !== undefined) sheet.getRange(targetRowIdx, COL_VARIANTS.COLOR + 1).setValue(plainSheetText_(variantData.color));
    if (variantData.size !== undefined) sheet.getRange(targetRowIdx, COL_VARIANTS.SIZE + 1).setValue(plainSheetText_(variantData.size));
    if (variantData.stock !== undefined) sheet.getRange(targetRowIdx, COL_VARIANTS.STOCK + 1).setValue(stock);
    if (variantData.image_url !== undefined) sheet.getRange(targetRowIdx, COL_VARIANTS.IMAGE_URL + 1).setValue(variantData.image_url);

    SpreadsheetApp.flush();
    logAudit_(role, 'ProductVariants', 'Varian SKU ' + (variantData.sku || variantData.variant_id) + ' diperbarui');

    return {
      success: true,
      message: 'Varian berhasil diperbarui'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengedit varian: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Deletes a product and its associated variants from the database.
 */
function storedItemList_(value) {
  try {
    var parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed.filter(function (item) { return item && typeof item === 'object'; }) : [];
  } catch (err) {
    return [];
  }
}

function openOrderUsesCatalogItem_(productId, variantId, sku) {
  return getSheetDisplayRows_(SHEET_NAMES.ORDERS).some(function (row) {
    if (['Selesai', 'Dibatalkan'].indexOf(row[COL_ORDERS.STATUS]) !== -1) return false;
    return storedItemList_(row[COL_ORDERS.ITEMS_JSON]).some(function (item) {
      return (productId && item.product_id === productId) || (variantId && item.variant_id === variantId) ||
        (sku && item.sku === sku);
    });
  });
}

function deleteProduct(productId, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('productDelete')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menghapus produk.' };
    }

    if (!productId) {
      return { success: false, message: 'ID produk wajib disertakan' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var prodSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    var varSheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    if (!prodSheet || !varSheet) return { success: false, message: 'Sheet Products atau ProductVariants tidak ditemukan' };

    var prodLastRow = prodSheet.getLastRow();
    if (prodLastRow <= 1) return { success: false, message: 'Katalog kosong' };

    var prodRows = prodSheet.getRange(2, 1, prodLastRow - 1, prodSheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;
    var targetName = '';

    for (var p = 0; p < prodRows.length; p++) {
      if (prodRows[p][COL_PRODUCTS.ID] === productId) {
        targetRowIdx = p + 2;
        targetName = prodRows[p][COL_PRODUCTS.NAME];
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Produk ' + productId + ' tidak ditemukan' };
    }

    if (openOrderUsesCatalogItem_(productId, '', '')) {
      return { success: false, message: 'Produk masih digunakan dalam pesanan yang belum selesai.' };
    }
    if (getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS).some(function (row) {
      return campaignItems_(row[COL_CAMPAIGNS.BUNDLE_ITEMS_JSON]).some(function (item) {
        return item.product_id === productId;
      });
    })) return { success: false, message: 'Keluarkan produk dari bundle sebelum menghapusnya.' };

    // 1. Delete associated variants from bottom up
    var varLastRow = varSheet.getLastRow();
    if (varLastRow > 1) {
      var varRows = varSheet.getRange(2, 1, varLastRow - 1, varSheet.getLastColumn()).getDisplayValues();
      for (var v = varRows.length - 1; v >= 0; v--) {
        if (varRows[v][COL_VARIANTS.PRODUCT_ID] === productId) {
          keepCatalogId_('VAR', varRows[v][COL_VARIANTS.VARIANT_ID]);
          varSheet.deleteRow(v + 2);
        }
      }
    }

    keepCatalogId_('PRD', productId);
    prodSheet.deleteRow(targetRowIdx);
    SpreadsheetApp.flush();
    logAudit_(role, 'Products', 'Produk dihapus: ' + productId + ' (' + targetName + ') beserta variannya');

    return {
      success: true,
      message: 'Produk ' + productId + ' (' + targetName + ') berhasil dihapus dari sistem'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menghapus produk: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Deletes a single SKU variant record from the database.
 */
function deleteVariant(variantId, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('variantDelete')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menghapus varian.' };
    }

    if (!variantId) {
      return { success: false, message: 'ID Varian wajib disertakan' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    if (!sheet) return { success: false, message: 'Sheet ProductVariants tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar varian kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;
    var targetSku = '';

    for (var i = 0; i < rows.length; i++) {
      if (rows[i][COL_VARIANTS.VARIANT_ID] === variantId || rows[i][COL_VARIANTS.SKU] === variantId) {
        targetRowIdx = i + 2;
        targetSku = rows[i][COL_VARIANTS.SKU];
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Varian SKU ' + variantId + ' tidak ditemukan' };
    }

    var targetId = rows[targetRowIdx - 2][COL_VARIANTS.VARIANT_ID];
    if (openOrderUsesCatalogItem_('', targetId, targetSku)) {
      return { success: false, message: 'Varian masih digunakan dalam pesanan yang belum selesai.' };
    }
    keepCatalogId_('VAR', targetId);
    sheet.deleteRow(targetRowIdx);
    SpreadsheetApp.flush();
    logAudit_(role, 'ProductVariants', 'Varian SKU ' + (targetSku || variantId) + ' dihapus');

    return {
      success: true,
      message: 'Varian SKU ' + (targetSku || variantId) + ' berhasil dihapus'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menghapus varian: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Quick inline stock updater for SKU variant.
 */
function updateVariantStock(variantId, newStock, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('stockWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Store Manager'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang memperbarui stok.' };
    }

    if (!variantId) {
      return { success: false, message: 'ID Varian wajib disertakan' };
    }

    var request = newStock && typeof newStock === 'object' ? newStock : { value: newStock };
    var stockNum = Number(request.value);
    if (request.value == null || String(request.value).trim() === '' || !Number.isSafeInteger(stockNum) || stockNum < 0) {
      return { success: false, message: 'Jumlah stok harus berupa angka non-negatif (>= 0)' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.VARIANTS);
    if (!sheet) return { success: false, message: 'Sheet ProductVariants tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar varian kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;
    var targetSku = '';

    for (var i = 0; i < rows.length; i++) {
      if (rows[i][COL_VARIANTS.VARIANT_ID] === variantId || rows[i][COL_VARIANTS.SKU] === variantId) {
        targetRowIdx = i + 2;
        targetSku = rows[i][COL_VARIANTS.SKU];
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Varian SKU tidak ditemukan' };
    }

    var current = Number(rows[targetRowIdx - 2][COL_VARIANTS.STOCK]) || 0;
    if (request.expected !== undefined && Number(request.expected) !== current) {
      return { success: false, code: 'STOCK_CHANGED', new_stock: current, message: 'Stok berubah. Periksa jumlah terbaru sebelum menyimpan.' };
    }
    sheet.getRange(targetRowIdx, COL_VARIANTS.STOCK + 1).setValue(stockNum);
    SpreadsheetApp.flush();
    logAudit_(role, 'ProductVariants', 'Stok varian ' + (targetSku || variantId) + ' diubah menjadi: ' + stockNum);

    return {
      success: true,
      variant_id: variantId,
      sku: targetSku,
      new_stock: stockNum,
      message: 'Stok SKU ' + (targetSku || variantId) + ' berhasil diubah menjadi ' + stockNum
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memperbarui stok varian: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Returns all promo coupons including parsed promo rules_json.
 */
function getCoupons(role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang melihat daftar kupon admin.', coupons: [] };
    }
    var rows = getSheetDisplayRows_(SHEET_NAMES.COUPONS);
    var list = [];

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var rawRules = row.length > COL_COUPONS.RULES_JSON ? (row[COL_COUPONS.RULES_JSON] || '{}') : '{}';
      var parsedRules = {};
      try {
        parsedRules = rawRules ? JSON.parse(rawRules) : {};
      } catch (e) {
        parsedRules = {};
      }
      list.push({
        code: row[COL_COUPONS.CODE],
        discount_type: row[COL_COUPONS.DISCOUNT_TYPE],
        discount_value: parseFloat(row[COL_COUPONS.DISCOUNT_VALUE]) || 0,
        min_spend: parseFloat(row[COL_COUPONS.MIN_SPEND]) || 0,
        description: row[COL_COUPONS.DESCRIPTION],
        is_active: String(row[COL_COUPONS.IS_ACTIVE]).toUpperCase() === 'TRUE',
        rules: parsedRules,
        rules_json: rawRules
      });
    }

    return { success: true, coupons: list };
  } catch (err) {
    return { success: false, message: 'Gagal mengambil kupon: ' + err.toString(), coupons: [] };
  }
}

/**
 * Returns only active promo coupons safe for public storefront quick-apply chips.
 */
function getPublicCoupons() {
  if (storeFeatureDisabled_('coupons')) return { success: true, coupons: [] };
  try {
    var rows = getSheetDisplayRows_(SHEET_NAMES.COUPONS);
    var active = [];

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (String(row[COL_COUPONS.IS_ACTIVE]).toUpperCase() === 'TRUE') {
        var rawRules = row.length > COL_COUPONS.RULES_JSON ? (row[COL_COUPONS.RULES_JSON] || '{}') : '{}';
        var parsedRules = {};
        try {
          parsedRules = rawRules ? JSON.parse(rawRules) : {};
        } catch (e) {
          parsedRules = {};
        }
        active.push({
          code: row[COL_COUPONS.CODE],
          discount_type: row[COL_COUPONS.DISCOUNT_TYPE],
          discount_value: parseFloat(row[COL_COUPONS.DISCOUNT_VALUE]) || 0,
          min_spend: parseFloat(row[COL_COUPONS.MIN_SPEND]) || 0,
          description: row[COL_COUPONS.DESCRIPTION],
          rules: parsedRules,
          rules_json: rawRules
        });
      }
    }

    return { success: true, coupons: active };
  } catch (err) {
    return { success: false, message: 'Gagal mengambil kupon publik: ' + err.toString(), coupons: [] };
  }
}

/**
 * Creates a new promotional coupon code with optional rules_json (7-column schema).
 */
function addCoupon(couponData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menambah kupon.' };
    }

    if (!couponData || !couponData.code) {
      return { success: false, message: 'Kode kupon wajib diisi' };
    }

    var cleanCode = String(couponData.code).trim().toUpperCase();

    if (!/^[A-Z0-9_-]{1,32}$/.test(cleanCode)) {
      return { success: false, message: 'Gunakan 1 sampai 32 huruf, angka, tanda hubung, atau garis bawah untuk kode kupon.' };
    }
    lock.waitLock(10000);
    if (storeFeatureDisabled_('couponWrite')) return featurePaused_();
    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.COUPONS);
    if (!sheet) return { success: false, message: 'Sheet Coupons tidak ditemukan' };

    var existingCodes = [];
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      existingCodes = sheet.getRange(2, COL_COUPONS.CODE + 1, lastRow - 1, 1).getDisplayValues().map(function(r) { return r[0].toUpperCase(); });
    }

    if (existingCodes.indexOf(cleanCode) > -1) {
      return { success: false, message: 'Kode kupon ' + cleanCode + ' sudah pernah dibuat' };
    }

    var rulesJson = typeof couponData.rules === 'object' && couponData.rules !== null
      ? JSON.stringify(couponData.rules)
      : (couponData.rules_json || '{}');

    sheet.appendRow([
      cleanCode,
      String(couponData.discount_type || 'PERCENT').toUpperCase(),
      parseFloat(couponData.discount_value) || 0,
      parseFloat(couponData.min_spend) || 0,
      plainSheetText_(couponData.description || ''),
      couponData.is_active === false ? 'FALSE' : 'TRUE',
      rulesJson
    ]);

    SpreadsheetApp.flush();
    logAudit_(role, 'Coupons', 'Kupon promo baru ditambahkan: ' + cleanCode + ' (' + (couponData.discount_type || 'PERCENT') + ')');

    return { success: true, message: 'Kupon ' + cleanCode + ' berhasil ditambahkan' };
  } catch (err) {
    return { success: false, message: 'Gagal menambah kupon: ' + err.toString() };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

/**
 * Modifies an existing promotional coupon code including rules_json.
 */
function updateCoupon(couponData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang mengedit kupon.' };
    }

    if (!couponData || !couponData.code) {
      return { success: false, message: 'Kode kupon wajib disertakan' };
    }

    var cleanCode = String(couponData.code).trim().toUpperCase();

    lock.waitLock(10000);
    if (storeFeatureDisabled_('couponWrite')) return featurePaused_();
    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.COUPONS);
    if (!sheet) return { success: false, message: 'Sheet Coupons tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar kupon kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;

    for (var i = 0; i < rows.length; i++) {
      if (rows[i][COL_COUPONS.CODE].toUpperCase() === cleanCode) {
        targetRowIdx = i + 2;
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Kupon ' + cleanCode + ' tidak ditemukan' };
    }

    if (couponData.discount_type !== undefined) sheet.getRange(targetRowIdx, COL_COUPONS.DISCOUNT_TYPE + 1).setValue(String(couponData.discount_type).toUpperCase());
    if (couponData.discount_value !== undefined) sheet.getRange(targetRowIdx, COL_COUPONS.DISCOUNT_VALUE + 1).setValue(parseFloat(couponData.discount_value) || 0);
    if (couponData.min_spend !== undefined) sheet.getRange(targetRowIdx, COL_COUPONS.MIN_SPEND + 1).setValue(parseFloat(couponData.min_spend) || 0);
    if (couponData.description !== undefined) sheet.getRange(targetRowIdx, COL_COUPONS.DESCRIPTION + 1).setValue(plainSheetText_(couponData.description));
    if (couponData.is_active !== undefined) sheet.getRange(targetRowIdx, COL_COUPONS.IS_ACTIVE + 1).setValue(couponData.is_active ? 'TRUE' : 'FALSE');
    if (couponData.rules !== undefined || couponData.rules_json !== undefined) {
      var updRulesJson = typeof couponData.rules === 'object' && couponData.rules !== null
        ? JSON.stringify(couponData.rules)
        : (couponData.rules_json || '{}');
      sheet.getRange(targetRowIdx, COL_COUPONS.RULES_JSON + 1).setValue(updRulesJson);
    }

    SpreadsheetApp.flush();
    logAudit_(role, 'Coupons', 'Kupon ' + cleanCode + ' diperbarui');

    return { success: true, message: 'Kupon ' + cleanCode + ' berhasil diperbarui' };
  } catch (err) {
    return { success: false, message: 'Gagal memperbarui kupon: ' + err.toString() };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function deleteCoupon(code, role, sessionToken) {
  if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
    return { success: false, message: 'Peran ini tidak dapat menghapus kupon.' };
  }
  var cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return { success: false, message: 'Kode kupon wajib disertakan.' };

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('couponDelete')) return featurePaused_();
    var ss = getSpreadsheet_();
    var sheet = ss && ss.getSheetByName(SHEET_NAMES.COUPONS);
    if (!sheet) return { success: false, message: 'Daftar kupon tidak tersedia.' };

    var codes = getExistingColumnValues_(sheet, COL_COUPONS.CODE);
    var index = codes.findIndex(function(current) { return current.trim().toUpperCase() === cleanCode; });
    if (index === -1) return { success: false, message: 'Kupon tidak ditemukan.' };

    sheet.deleteRow(index + 2);
    SpreadsheetApp.flush();
    logAudit_(role, 'Coupons', 'Kupon dihapus: ' + cleanCode);
    return { success: true };
  } catch (err) {
    return { success: false, message: 'Kupon gagal dihapus: ' + err.message };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

/**
 * Returns all registered customers in the Customer Directory.
 * Restricted strictly to Super Admin and Customer Service.
 */
function getCustomers(role, sessionToken) {
  try {
    if (storeFeatureDisabled_('customerDirectory')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Customer Service'], sessionToken)) {
      return {
        success: false,
        message: 'Otorisasi ditolak. Direktori pelanggan hanya untuk Super Admin dan Customer Service.',
        customers: []
      };
    }

    var rows = getSheetDisplayRows_(SHEET_NAMES.CUSTOMERS);
    var list = [];

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      list.push({
        customer_id: row[COL_CUSTOMERS.CUSTOMER_ID],
        name: row[COL_CUSTOMERS.NAME],
        whatsapp_no: row[COL_CUSTOMERS.WHATSAPP_NO],
        total_orders: parseInt(row[COL_CUSTOMERS.TOTAL_ORDERS], 10) || 0,
        total_spent: parseFloat(row[COL_CUSTOMERS.TOTAL_SPENT]) || 0,
        created_at: row[COL_CUSTOMERS.CREATED_AT],
        notes: row[COL_CUSTOMERS.NOTES]
      });
    }

    return { success: true, customers: list };
  } catch (err) {
    return { success: false, message: 'Gagal mengambil direktori pelanggan: ' + err.toString(), customers: [] };
  }
}

/**
 * Returns all campaigns and bundle sets (including inactive ones) for Admin management.
 */
function getCampaigns(role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Daftar kampanye admin hanya untuk Super Admin.', campaigns: [] };
    }
    var rows = getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS);
    var list = [];

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var items = campaignItems_(row[COL_CAMPAIGNS.BUNDLE_ITEMS_JSON]);

      list.push({
        campaign_id: row[COL_CAMPAIGNS.CAMPAIGN_ID],
        banner_title: row[COL_CAMPAIGNS.BANNER_TITLE],
        banner_desc: row[COL_CAMPAIGNS.BANNER_DESC],
        ends_at: row[COL_CAMPAIGNS.ENDS_AT],
        is_active: String(row[COL_CAMPAIGNS.IS_ACTIVE]).toUpperCase() === 'TRUE',
        bundle_items: items,
        image_url: items[0] ? items[0].bundle_image_url || '' : '',
        normal_price: parseFloat(row[COL_CAMPAIGNS.NORMAL_PRICE]) || 0,
        bundle_price: parseFloat(row[COL_CAMPAIGNS.BUNDLE_PRICE]) || 0
      });
    }

    return { success: true, campaigns: list };
  } catch (err) {
    return { success: false, message: 'Gagal mengambil kampanye: ' + err.toString(), campaigns: [] };
  }
}

/**
 * Creates a new flash sale banner or outfit bundle set.
 */
function addCampaign(campaignData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('bundleWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menambah kampanye.' };
    }

    if (!campaignData || !campaignData.banner_title) {
      return { success: false, message: 'Judul kampanye wajib diisi' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.CAMPAIGNS);
    if (!sheet) return { success: false, message: 'Sheet CampaignsAndBundles tidak ditemukan' };

    var nextSeq = getSheetDisplayRows_(SHEET_NAMES.CAMPAIGNS).reduce(function (max, row) {
      var match = String(row[COL_CAMPAIGNS.CAMPAIGN_ID]).match(/^CMP-(\d+)$/i);
      return match ? Math.max(max, Number(match[1]) + 1) : max;
    }, 1);
    var newId = reserveCatalogId_('CMP', nextSeq, 3);
    var itemsJson = saveCampaignItems_(campaignData.bundle_items, campaignData.image_url, '');

    sheet.appendRow([
      newId,
      plainSheetText_(campaignData.banner_title),
      plainSheetText_(campaignData.banner_desc || ''),
      campaignData.ends_at || '2026-12-31 23:59:59',
      campaignData.is_active === false ? 'FALSE' : 'TRUE',
      itemsJson,
      parseFloat(campaignData.normal_price) || 0,
      parseFloat(campaignData.bundle_price) || 0
    ]);

    SpreadsheetApp.flush();
    logAudit_(role, 'Campaigns', 'Kampanye bundling baru ditambahkan: ' + newId);

    return { success: true, campaign_id: newId, message: 'Kampanye berhasil dibuat' };
  } catch (err) {
    return { success: false, message: 'Gagal membuat kampanye: ' + err.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Modifies an existing flash sale banner or outfit bundle set.
 */
function updateCampaign(campaignData, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('bundleWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang mengedit kampanye.' };
    }

    if (!campaignData || !campaignData.campaign_id) {
      return { success: false, message: 'ID kampanye wajib disertakan' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.CAMPAIGNS);
    if (!sheet) return { success: false, message: 'Sheet CampaignsAndBundles tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar kampanye kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;

    for (var i = 0; i < rows.length; i++) {
      if (rows[i][COL_CAMPAIGNS.CAMPAIGN_ID] === campaignData.campaign_id) {
        targetRowIdx = i + 2;
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Kampanye ' + campaignData.campaign_id + ' tidak ditemukan' };
    }

    var itemsStr;
    if (campaignData.bundle_items !== undefined || campaignData.image_url !== undefined) {
      var previous = campaignItems_(rows[targetRowIdx - 2][COL_CAMPAIGNS.BUNDLE_ITEMS_JSON]);
      itemsStr = saveCampaignItems_(campaignData.bundle_items === undefined ? previous : campaignData.bundle_items,
        campaignData.image_url, previous[0] && previous[0].bundle_image_url);
    }
    if (campaignData.banner_title !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.BANNER_TITLE + 1).setValue(plainSheetText_(campaignData.banner_title));
    if (campaignData.banner_desc !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.BANNER_DESC + 1).setValue(plainSheetText_(campaignData.banner_desc));
    if (campaignData.ends_at !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.ENDS_AT + 1).setValue(campaignData.ends_at);
    if (campaignData.is_active !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.IS_ACTIVE + 1).setValue(campaignData.is_active ? 'TRUE' : 'FALSE');
    if (itemsStr !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.BUNDLE_ITEMS_JSON + 1).setValue(itemsStr);
    if (campaignData.normal_price !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.NORMAL_PRICE + 1).setValue(parseFloat(campaignData.normal_price) || 0);
    if (campaignData.bundle_price !== undefined) sheet.getRange(targetRowIdx, COL_CAMPAIGNS.BUNDLE_PRICE + 1).setValue(parseFloat(campaignData.bundle_price) || 0);

    SpreadsheetApp.flush();
    logAudit_(role, 'Campaigns', 'Kampanye ' + campaignData.campaign_id + ' diperbarui');

    return { success: true, message: 'Kampanye berhasil diperbarui' };
  } catch (err) {
    return { success: false, message: 'Gagal memperbarui kampanye: ' + err.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Deletes a flash sale banner or outfit bundle campaign from the database.
 */
function deleteCampaign(campaignId, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('bundleDelete')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang menghapus kampanye.' };
    }

    if (!campaignId) {
      return { success: false, message: 'ID kampanye wajib disertakan' };
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.CAMPAIGNS);
    if (!sheet) return { success: false, message: 'Sheet CampaignsAndBundles tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar kampanye kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;
    var targetTitle = '';

    for (var i = 0; i < rows.length; i++) {
      if (rows[i][COL_CAMPAIGNS.CAMPAIGN_ID] === campaignId) {
        targetRowIdx = i + 2;
        targetTitle = rows[i][COL_CAMPAIGNS.BANNER_TITLE];
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Kampanye ' + campaignId + ' tidak ditemukan' };
    }

    keepCatalogId_('CMP', campaignId);
    sheet.deleteRow(targetRowIdx);
    SpreadsheetApp.flush();
    logAudit_(role, 'Campaigns', 'Kampanye ' + campaignId + ' (' + targetTitle + ') dihapus');

    return {
      success: true,
      message: 'Kampanye ' + campaignId + ' (' + targetTitle + ') berhasil dihapus'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menghapus kampanye: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Returns all submitted size exchange and return requests.
 */

/**
 * Uploads bundle cover image to Google Drive and returns direct link
 * @param {string} base64Data
 * @param {string} mimeType
 * @param {string} fileName
 * @param {string} campaignId
 * @param {string} role
 * @return {Object}
 */
function uploadBundleImage(base64Data, mimeType, fileName, campaignId, role, sessionToken) {
  return uploadStoreMedia_('bundleImages', 'Bundles', base64Data, mimeType, fileName || 'bundle_' + String(campaignId || 'baru'), role, sessionToken);
}

function getReturns(role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Store Manager', 'Customer Service'], sessionToken)) {
      return {
        success: false,
        message: 'Otorisasi ditolak. Akses daftar retur memerlukan peran Admin/Staff.',
        returns: []
      };
    }

    var rows = getSheetDisplayRows_(SHEET_NAMES.RETURNS);
    var list = [];

    for (var i = rows.length - 1; i >= 0; i--) {
      var row = rows[i];
      list.push({
        return_id: row[COL_RETURNS.RETURN_ID],
        invoice_no: row[COL_RETURNS.INVOICE_NO],
        customer_name: row[COL_RETURNS.CUSTOMER_NAME],
        reason: row[COL_RETURNS.REASON],
        requested_size: row[COL_RETURNS.REQUESTED_SIZE],
        status: row[COL_RETURNS.STATUS],
        admin_notes: row[COL_RETURNS.ADMIN_NOTES]
      });
    }

    return { success: true, returns: list };
  } catch (err) {
    return { success: false, message: 'Gagal mengambil daftar retur: ' + err.toString(), returns: [] };
  }
}

/**
 * Updates status and administrative decision notes for a return request.
 */
function updateReturn(returnId, newStatus, adminNotes, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('returnReview')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin', 'Store Manager', 'Customer Service'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Peran tidak berwenang memperbarui retur.' };
    }

    if (!returnId) {
      return { success: false, message: 'ID Retur wajib disertakan' };
    }
    var allowedStatuses = ['Diajukan', 'Disetujui', 'Ditolak', 'Selesai'];
    if (newStatus && allowedStatuses.indexOf(String(newStatus).trim()) === -1) {
      return { success: false, message: 'Status retur tidak valid.' };
    }

    var cleanId = String(returnId).trim().toUpperCase();

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.RETURNS);
    if (!sheet) return { success: false, message: 'Sheet Returns tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Daftar retur kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var targetRowIdx = -1;

    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][COL_RETURNS.RETURN_ID]).trim().toUpperCase() === cleanId) {
        targetRowIdx = i + 2;
        break;
      }
    }

    if (targetRowIdx === -1) {
      return { success: false, message: 'Pengajuan retur ' + cleanId + ' tidak ditemukan' };
    }

    var currentStatus = rows[targetRowIdx - 2][COL_RETURNS.STATUS];
    if (newStatus && newStatus !== currentStatus &&
        !((currentStatus === 'Diajukan' && ['Disetujui', 'Ditolak'].indexOf(newStatus) !== -1) ||
          (currentStatus === 'Disetujui' && newStatus === 'Selesai'))) {
      return { success: false, message: 'Keputusan retur telah berubah. Muat ulang daftar sebelum memperbarui.' };
    }
    if (newStatus) sheet.getRange(targetRowIdx, COL_RETURNS.STATUS + 1).setValue(newStatus);
    if (adminNotes !== undefined) sheet.getRange(targetRowIdx, COL_RETURNS.ADMIN_NOTES + 1).setValue(plainSheetText_(adminNotes));

    SpreadsheetApp.flush();
    logAudit_(role, 'Returns', 'Retur ' + cleanId + ' diubah ke status ' + newStatus + ' (' + (adminNotes || '') + ')');

    return { success: true, message: 'Status retur ' + cleanId + ' berhasil diperbarui' };
  } catch (err) {
    return { success: false, message: 'Gagal memperbarui retur: ' + err.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Returns latest 100 chronological audit log activities.
 * Strictly restricted to Super Admin.
 */
function getAuditLogs(role, sessionToken) {
  try {
    if (storeFeatureDisabled_('auditViewer')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return {
        success: false,
        message: 'Otorisasi ditolak. Log audit hanya dapat diakses oleh Super Admin.',
        logs: []
      };
    }

    var rows = getSheetDisplayRows_(SHEET_NAMES.AUDIT_LOGS);
    var list = [];

    var startIdx = Math.max(0, rows.length - 100);
    for (var i = rows.length - 1; i >= startIdx; i--) {
      var row = rows[i];
      list.push({
        timestamp: row[COL_AUDIT_LOGS.TIMESTAMP],
        actor_role: row[COL_AUDIT_LOGS.ACTOR_ROLE],
        module: row[COL_AUDIT_LOGS.MODULE],
        action_detail: row[COL_AUDIT_LOGS.ACTION_DETAIL]
      });
    }

    return { success: true, logs: list };
  } catch (err) {
    return { success: false, message: 'Gagal mengambil audit log: ' + err.toString(), logs: [] };
  }
}

/**
 * Computes the 4-Stage Conversion Funnel and conversion ratios from EventLogs telemetry.
 */
function getConversionFunnel(role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Akses funnel konversi hanya untuk Super Admin.' };
    }
    var rows = getSheetDisplayRows_(SHEET_NAMES.EVENT_LOGS);

    var countViews = 0;
    var countCart = 0;
    var countCheckout = 0;
    var countPaid = 0;

    for (var i = 0; i < rows.length; i++) {
      var eventName = rows[i][COL_EVENT_LOGS.EVENT_NAME];
      if (eventName === 'product_view' || eventName === 'page_view') {
        countViews++;
      } else if (eventName === 'add_to_cart') {
        countCart++;
      } else if (eventName === 'wa_checkout') {
        countCheckout++;
      } else if (eventName === 'order_completed') {
        countPaid++;
      }
    }

    var orderRows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
    if (countCheckout === 0 && orderRows.length > 0) {
      countCheckout = orderRows.length;
    }
    if (countPaid === 0) {
      for (var o = 0; o < orderRows.length; o++) {
        if (orderRows[o][COL_ORDERS.STATUS] === 'Selesai') {
          countPaid++;
        }
      }
    }

    var baseViews = Math.max(countViews, 1);
    var rateCart = Math.round((countCart / baseViews) * 100);
    var rateCheckout = countCart > 0 ? Math.round((countCheckout / countCart) * 100) : 0;
    var ratePaid = countCheckout > 0 ? Math.round((countPaid / countCheckout) * 100) : 0;
    var rateOverall = Math.round((countPaid / baseViews) * 100);

    return {
      success: true,
      stages: [
        { key: 'views', label: '1. Lihat Katalog / Produk', count: countViews, rate: 100 },
        { key: 'cart', label: '2. Tambah ke Keranjang', count: countCart, rate: rateCart },
        { key: 'checkout', label: '3. Checkout WhatsApp', count: countCheckout, rate: rateCheckout },
        { key: 'paid', label: '4. Pembayaran Selesai', count: countPaid, rate: ratePaid }
      ],
      conversionRates: {
        cartFromViews: rateCart,
        checkoutFromCart: rateCheckout,
        paidFromCheckout: ratePaid,
        overallConversion: rateOverall
      }
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal menghitung funnel konversi: ' + err.toString()
    };
  }
}

/**
 * Generates an RFC 4180-compliant CSV string of all order records including 24-column Province & Address data.
 * Strictly restricted to Super Admin.
 */
function exportOrdersCSV(role, sessionToken) {
  try {
    if (storeFeatureDisabled_('exports')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return {
        success: false,
        message: 'Otorisasi ditolak. Ekspor data pesanan CSV hanya untuk Super Admin.'
      };
    }

    var rows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
    var headers = [
      'No Invoice',
      'Tanggal',
      'ID Pelanggan',
      'Nama Pelanggan',
      'WhatsApp',
      'Subtotal',
      'Kode Kupon',
      'Diskon Kupon',
      'Metode Pengiriman',
      'Ongkos Kirim',
      'Grand Total',
      'Status Pesanan',
      'URL Bukti Bayar',
      'Zona Pengiriman',
      'Provinsi',
      'Alamat Lengkap',
      'Mata Uang',
      'Nilai Tukar',
      'UTM Source',
      'Nomor Resi',
      'Status Pengiriman',
      'Tanggal Kirim',
      'Catatan Pengiriman'
    ];

    var csvLines = [headers.join(',')];

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var rawAddr = r.length > COL_ORDERS.ADDRESS_JSON ? (r[COL_ORDERS.ADDRESS_JSON] || '') : '';
      var addrObj = {};
      try {
        addrObj = rawAddr ? JSON.parse(rawAddr) : {};
      } catch (e) {
        addrObj = {};
      }
      var prov = r.length > COL_ORDERS.PROVINCE && r[COL_ORDERS.PROVINCE]
        ? r[COL_ORDERS.PROVINCE]
        : (addrObj.province || inferProvinceFromZone_(r[COL_ORDERS.SHIPPING_ZONE]));
      var addrParts = [];
      var streetAddr = addrObj.street || addrObj.street_address || '';
      if (streetAddr) addrParts.push(streetAddr);
      if (addrObj.district) addrParts.push(addrObj.district);
      if (addrObj.city) addrParts.push(addrObj.city);
      if (prov) addrParts.push(prov);
      if (addrObj.postal_code) addrParts.push(addrObj.postal_code);
      if (addrObj.country) addrParts.push(addrObj.country);
      var formattedAddr = addrParts.join(', ');

      var fields = [
        r[COL_ORDERS.INVOICE_NO],
        r[COL_ORDERS.CREATED_AT],
        r[COL_ORDERS.CUSTOMER_ID],
        r[COL_ORDERS.CUSTOMER_NAME],
        r[COL_ORDERS.WHATSAPP_NO],
        r[COL_ORDERS.SUBTOTAL],
        r[COL_ORDERS.COUPON_CODE],
        r[COL_ORDERS.COUPON_DISCOUNT],
        r[COL_ORDERS.SHIPPING_METHOD],
        r[COL_ORDERS.SHIPPING_COST],
        r[COL_ORDERS.GRAND_TOTAL],
        r[COL_ORDERS.STATUS],
        r[COL_ORDERS.PAYMENT_PROOF_URL],
        r[COL_ORDERS.SHIPPING_ZONE] || 'DOMESTIK',
        prov,
        formattedAddr,
        r[COL_ORDERS.CURRENCY_CODE] || 'IDR',
        r[COL_ORDERS.EXCHANGE_RATE] || '1',
        r[COL_ORDERS.UTM_SOURCE] || 'direct',
        r[COL_ORDERS.TRACKING_NUMBER] || '',
        r[COL_ORDERS.SHIPPING_STATUS] || '',
        r[COL_ORDERS.SHIPPED_AT] || '',
        r[COL_ORDERS.SHIPPING_NOTES] || ''
      ];

      var escapedFields = fields.map(function(val) {
        var str = String(val == null ? '' : val);
        if (/^[\s\uFEFF]*[=+@-]/.test(str)) str = "'" + str;
        if (str.indexOf(',') > -1 || str.indexOf('"') > -1 || /[\r\n]/.test(str)) {
          str = '"' + str.replace(/"/g, '""') + '"';
        }
        return str;
      });

      csvLines.push(escapedFields.join(','));
    }

    var csvContent = csvLines.join('\r\n');
    var filename = 'rekap_pesanan_croosfaithdevotion_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd_HHmmss') + '.csv';
    logAudit_(role, 'Orders', 'Ekspor CSV pesanan (' + rows.length + ' baris) diunduh');

    return {
      success: true,
      csv: csvContent,
      filename: filename
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal membuat file ekspor CSV: ' + err.toString()
    };
  }
}

/**
 * Generates a multi-tab Google Spreadsheet KPI Report in Google Drive.
 * Strictly restricted to Super Admin.
 */
function exportDashboardToGoogleSheet(exportPayload, role, sessionToken) {
  try {
    if (storeFeatureDisabled_('exports')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return {
        success: false,
        message: 'Otorisasi ditolak. Ekspor laporan KPI ke Google Sheets hanya untuk Super Admin.'
      };
    }

    if (typeof SpreadsheetApp === 'undefined') {
      return {
        success: false,
        message: 'SpreadsheetApp tidak tersedia di lingkungan lokal.'
      };
    }

    exportPayload = exportPayload || {};
    var rawTabInput = Array.isArray(exportPayload.tabs) && exportPayload.tabs.length > 0
      ? exportPayload.tabs
      : (Array.isArray(exportPayload.sections) && exportPayload.sections.length > 0
        ? exportPayload.sections
        : (Array.isArray(exportPayload.sheets) && exportPayload.sheets.length > 0
          ? exportPayload.sheets.map(function(s) { return typeof s === 'string' ? s : (s && s.name ? s.name : ''); }).filter(Boolean)
          : ['kpis', 'provinces', 'categories', 'orders', 'products', 'customers']));

    var normalizedTabs = rawTabInput.map(function(t) { return String(t || '').trim().toLowerCase(); });
    var includeAll = normalizedTabs.indexOf('all') > -1;
    var hasTab = function(keys) {
      if (includeAll) return true;
      for (var i = 0; i < keys.length; i++) {
        if (normalizedTabs.indexOf(keys[i]) > -1) return true;
      }
      return false;
    };

    var dash = getAdminDashboard(role, sessionToken);
    if (!dash || !dash.success) {
      return { success: false, message: 'Gagal mengumpulkan data dashboard untuk ekspor.' };
    }

    var stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm');
    var reportTitle = exportPayload.title || ('Croosfaith Devotion Laporan KPI Eksekutif (' + stamp + ' WIB)');
    var newSs = SpreadsheetApp.create(reportTitle);
    var defaultSheet = newSs.getSheets()[0];
    var createdTabNames = [];

    var writeStyledSheet = function(tabName, headers, rowsData, numericCols) {
      var sh = newSs.insertSheet(tabName);
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#1C1C1C')
        .setFontColor('#FFFFFF')
        .setHorizontalAlignment('left');
      sh.setFrozenRows(1);

      if (rowsData && rowsData.length > 0) {
        sh.getRange(2, 1, rowsData.length, headers.length).setValues(rowsData);
        if (Array.isArray(numericCols)) {
          for (var nc = 0; nc < numericCols.length; nc++) {
            var colIdx = numericCols[nc].col;
            var fmt = numericCols[nc].format || '#,##0';
            sh.getRange(2, colIdx, rowsData.length, 1).setNumberFormat(fmt);
          }
        }
      }
      try {
        sh.autoResizeColumns(1, headers.length);
      } catch (eResize) {}
      createdTabNames.push(tabName);
      return sh;
    };

    if (hasTab(['kpis', 'kpi', 'overview', 'ringkasan', 'kpi_ringkasan'])) {
      var k = dash.kpis || {};
      var kpiRows = [
        ['Total Pendapatan Terkonfirmasi (IDR)', k.revenue || 0],
        ['Rata-Rata Nilai Pesanan / AOV (IDR)', k.aov || 0],
        ['Total Pesanan Masuk', k.orders_count || 0],
        ['Total Unit Terjual (Selesai)', k.units_sold || 0],
        ['Total Pelanggan Terdaftar', k.customers_count || 0],
        ['Provinsi Teratas', k.top_province || '-'],
        ['Jumlah Provinsi Aktif', k.active_provinces_count || 0],
        ['Pengiriman Aktif (Dikirim)', k.active_shipments || 0],
        ['Menunggu Verifikasi Bayar', k.pending_verification || 0],
        ['Varian Stok Menipis (<5)', k.low_stock_count || 0],
        ['Pengajuan Retur Aktif', k.returns_count || 0]
      ];
      writeStyledSheet('Ringkasan KPI', ['Metrik Kinerja', 'Nilai'], kpiRows, [{ col: 2, format: '#,##0' }]);
    }

    if (hasTab(['daily', 'tren_harian'])) {
      var dailyRows = (dash.series_daily || []).map(function(d) {
        return [d.date_display || d.date_iso || '-', d.revenue || 0, d.orders || 0, d.customers || 0];
      });
      writeStyledSheet(
        'Tren Harian',
        ['Tanggal', 'Omzet (IDR)', 'Pesanan', 'Pelanggan Unik'],
        dailyRows,
        [{ col: 2, format: '#,##0' }, { col: 3, format: '#,##0' }, { col: 4, format: '#,##0' }]
      );
    }

    if (hasTab(['provinces', 'province', 'provinsi', 'analisa_provinsi'])) {
      var provList = dash.province_analytics || [];
      var provRows = provList.map(function(p) {
        return [
          p.province,
          p.orders_count || 0,
          p.confirmed_orders || 0,
          p.units_sold || 0,
          p.revenue || 0,
          p.avg_order_value || 0,
          (p.share_pct || 0) / 100
        ];
      });
      writeStyledSheet(
        'Analisa Provinsi',
        ['Provinsi', 'Total Pesanan', 'Pesanan Terkonfirmasi', 'Unit Terjual', 'Pendapatan (IDR)', 'Rata-rata Order (IDR)', 'Kontribusi (%)'],
        provRows,
        [
          { col: 2, format: '#,##0' },
          { col: 3, format: '#,##0' },
          { col: 4, format: '#,##0' },
          { col: 5, format: '#,##0' },
          { col: 6, format: '#,##0' },
          { col: 7, format: '0.0%' }
        ]
      );
    }

    if (hasTab(['categories', 'category', 'kategori', 'kategori_busana'])) {
      var catSales = dash.category_sales || {};
      var catRows = Object.keys(catSales).map(function(cat) {
        return [cat, catSales[cat].units || 0, catSales[cat].revenue || 0];
      });
      writeStyledSheet(
        'Penjualan Kategori',
        ['Kategori', 'Unit Terjual', 'Pendapatan (IDR)'],
        catRows,
        [{ col: 2, format: '#,##0' }, { col: 3, format: '#,##0' }]
      );
    }

    if (hasTab(['orders', 'pesanan'])) {
      var ordRes = getOrders({ limit: 1000 }, role, sessionToken);
      var ordList = (ordRes && ordRes.orders) ? ordRes.orders : [];
      var ordRows = ordList.map(function(o) {
        return [
          o.invoice_no,
          o.created_at,
          o.customer_name,
          o.whatsapp_no,
          o.customer_province || '-',
          o.status,
          o.subtotal || 0,
          o.coupon_code || '-',
          o.coupon_discount || 0,
          o.shipping_method || '-',
          o.shipping_cost || 0,
          o.grand_total || 0,
          o.tracking_number || '-',
          o.utm_source || 'direct'
        ];
      });
      writeStyledSheet(
        'Daftar Pesanan',
        ['No Invoice', 'Tanggal', 'Pelanggan', 'WhatsApp', 'Provinsi', 'Status', 'Subtotal (IDR)', 'Kupon', 'Diskon (IDR)', 'Kurir', 'Ongkir (IDR)', 'Grand Total (IDR)', 'No Resi', 'Sumber UTM'],
        ordRows,
        [
          { col: 7, format: '#,##0' },
          { col: 9, format: '#,##0' },
          { col: 11, format: '#,##0' },
          { col: 12, format: '#,##0' }
        ]
      );
    }

    if (hasTab(['products', 'produk', 'stok'])) {
      var prodRes = getProducts({ limit: 500 });
      var prodList = (prodRes && prodRes.products) ? prodRes.products : [];
      var prodRows = prodList.map(function(pr) {
        return [
          pr.id,
          pr.name,
          pr.category,
          pr.base_price || 0,
          pr.compare_at_price || 0,
          pr.discount_percent || 0,
          pr.total_stock || 0,
          pr.variants_count || 0
        ];
      });
      writeStyledSheet(
        'Katalog & Stok',
        ['ID Produk', 'Nama Produk', 'Kategori', 'Harga Jual (IDR)', 'Harga Coret (IDR)', 'Diskon (%)', 'Total Stok', 'Jumlah Varian'],
        prodRows,
        [
          { col: 4, format: '#,##0' },
          { col: 5, format: '#,##0' },
          { col: 6, format: '#,##0' },
          { col: 7, format: '#,##0' },
          { col: 8, format: '#,##0' }
        ]
      );
    }

    if (hasTab(['statuses', 'status', 'status_pesanan'])) {
      var statusRows = [];
      Object.keys(dash.status_breakdown || {}).forEach(function(st) {
        statusRows.push(['Pesanan', st, dash.status_breakdown[st] || 0]);
      });
      Object.keys(dash.shipping_breakdown || {}).forEach(function(st) {
        statusRows.push(['Pengiriman', st, dash.shipping_breakdown[st] || 0]);
      });
      writeStyledSheet(
        'Status Pesanan',
        ['Jenis', 'Status', 'Jumlah'],
        statusRows,
        [{ col: 3, format: '#,##0' }]
      );
    }

    if (hasTab(['segments', 'segmen', 'segmen_pelanggan'])) {
      var seg = dash.customer_segments || {};
      var segRows = [
        ['Pelanggan Baru (1x)', seg.new_customers || 0],
        ['Pelanggan Repeat (2x)', seg.repeat_customers || 0],
        ['Pelanggan VIP (>=3x / >=2jt)', seg.vip_customers || 0],
        ['Total Pelanggan', seg.total_customers || 0]
      ];
      writeStyledSheet(
        'Segmen Pelanggan',
        ['Segmen', 'Jumlah'],
        segRows,
        [{ col: 2, format: '#,##0' }]
      );
    }

    if (hasTab(['customers', 'pelanggan'])) {
      var custRes = getCustomers(role, sessionToken);
      var custList = (custRes && custRes.customers) ? custRes.customers : [];
      var custRows = custList.map(function(cu) {
        return [
          cu.customer_id,
          cu.name,
          cu.whatsapp_no,
          cu.total_orders || 0,
          cu.total_spent || 0,
          cu.created_at,
          cu.notes || ''
        ];
      });
      writeStyledSheet(
        'Direktori Pelanggan',
        ['ID Pelanggan', 'Nama', 'WhatsApp', 'Total Pesanan', 'Total Belanja (IDR)', 'Terdaftar', 'Catatan'],
        custRows,
        [{ col: 4, format: '#,##0' }, { col: 5, format: '#,##0' }]
      );
    }

    if (createdTabNames.length === 0) {
      writeStyledSheet('Analisa Provinsi', ['Provinsi', 'Total Pesanan', 'Pendapatan (IDR)'], []);
    }

    try {
      if (defaultSheet && newSs.getSheets().length > 1) {
        newSs.deleteSheet(defaultSheet);
      }
    } catch (eDel) {}

    SpreadsheetApp.flush();

    // Tempatkan laporan di folder Drive khusus laporan dan bagikan ke email
    // pemilik toko, agar file tidak tertinggal di root Drive pemilik deployment
    // dan klien selalu bisa membuka link hasilnya.
    var reportFolderName = '';
    var reportSharedTo = '';
    try {
      var reportSettings = loadSettingsDictionary_();
      reportFolderName = reportSettings.DRIVE_REPORTS_FOLDER_NAME || 'CROOSFAITHDEVOTION_REPORTS';
      reportSharedTo = String(reportSettings.DRIVE_REPORTS_SHARE_EMAIL || 'croosfaithdevotion666@gmail.com').trim();
      var reportFolder = getOrCreateStoreDriveFolder_(reportFolderName);
      var reportFile = DriveApp.getFileById(newSs.getId());
      if (reportSharedTo) {
        try { reportFolder.addEditor(reportSharedTo); } catch (eFolderShare) {}
        try { reportFile.addEditor(reportSharedTo); } catch (eFileShare) {}
      }
      reportFile.moveTo(reportFolder);
    } catch (eReportPlacement) {
      reportFolderName = '';
    }

    logAudit_(role, 'KPI_EXPORT', 'Laporan KPI diekspor ke Google Sheets: ' + reportTitle + ' (' + createdTabNames.join(', ') + ')' + (reportFolderName ? ' -> folder ' + reportFolderName : ''));

    return {
      success: true,
      url: newSs.getUrl(),
      spreadsheetId: newSs.getId(),
      title: reportTitle,
      tabs: createdTabNames,
      folderName: reportFolderName,
      sharedTo: reportFolderName ? reportSharedTo : '',
      message: reportFolderName
        ? 'Laporan KPI berhasil dibuat di Google Sheets, tersimpan di folder Drive ' + reportFolderName + (reportSharedTo ? ' dan dibagikan ke ' + reportSharedTo : '') + '.'
        : 'Laporan KPI berhasil dibuat di Google Sheets.'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal mengekspor laporan ke Google Sheets: ' + err.toString()
    };
  }
}

/**
 * Reads global system settings.
 * PIN credentials, staff PIN roster, and private carrier API keys are exclusively returned to Super Admin.
 */
function getSettings(role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Pengaturan sistem hanya untuk Super Admin.', settings: {} };
    }
    var dict = loadSettingsDictionary_();
    var settingsForAdmin = Object.assign({}, dict);
    delete settingsForAdmin.PIN_SUPER_ADMIN;
    settingsForAdmin.STAFF_ACCOUNTS_JSON = JSON.stringify(parseStaffAccounts_(dict.STAFF_ACCOUNTS_JSON).map(function(staff) {
      delete staff.pin;
      return staff;
    }));
    [
      'GA4_MEASUREMENT_ID', 'GOOGLE_ADS_ID', 'GOOGLE_ADS_CONVERSION_LABEL', 'GTM_ID',
      'META_PIXEL_ID', 'TIKTOK_PIXEL_ID', 'SHIPPING_PROVIDER', 'RAJAONGKIR_API_KEY',
      'RAJAONGKIR_ORIGIN_ID', 'RAJAONGKIR_COURIERS_DOMESTIC', 'RAJAONGKIR_COURIERS_INTL',
      'BITESHIP_API_KEY', 'BITESHIP_ORIGIN_POSTAL_CODE', 'BITESHIP_COURIERS'
    ].forEach(function(key) { delete settingsForAdmin[key]; });

    return {
      success: true,
      settings: settingsForAdmin,
      features: STORE_FEATURES,
      disabledFeatures: getDisabledStoreFeatures_(dict)
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memuat pengaturan: ' + err.toString(),
      settings: {}
    };
  }
}

/** Validates unique names and PINs across the Super Admin and staff credentials. */
function validateStaffAccountsAndPins_(staffRaw, superAdminPin, superAdminName) {
  var parsed;
  try {
    parsed = typeof staffRaw === 'string' ? JSON.parse(staffRaw || '[]') : staffRaw;
  } catch (e) {
    return { valid: false, message: 'Format STAFF_ACCOUNTS_JSON tidak valid.' };
  }

  if (!Array.isArray(parsed)) {
    return { valid: false, message: 'STAFF_ACCOUNTS_JSON harus berupa array JSON.' };
  }

  var pinRegistry = Object.create(null);
  var nameRegistry = Object.create(null);
  var cleanSuperPin = String(superAdminPin || '').trim();
  var cleanSuperName = normalizeStaffName_(superAdminName || '');
  if (!cleanSuperPin) {
    return { valid: false, message: 'PIN_SUPER_ADMIN tidak boleh kosong.' };
  }
  if (!cleanSuperName || String(superAdminName || '').trim().length > 80) {
    return { valid: false, message: 'Nama login Super Admin wajib diisi (maksimal 80 karakter).' };
  }
  pinRegistry[cleanSuperPin] = 'Super Admin';
  nameRegistry[cleanSuperName] = 'Super Admin';

  for (var i = 0; i < parsed.length; i++) {
    var acc = parsed[i];
    if (!acc || typeof acc !== 'object') {
      return { valid: false, message: 'Entri akun staf indeks ' + i + ' tidak valid.' };
    }
    var rName = String(acc.role || '').trim();
    if (rName === 'Super Admin' || rName.toLowerCase() === 'super admin') {
      return {
        valid: false,
        message: 'STAFF_ACCOUNTS_JSON dilarang memuat akun Super Admin. Hanya boleh ada satu Super Admin utama.'
      };
    }
    if (rName !== 'Store Manager' && rName !== 'Customer Service') {
      return {
        valid: false,
        message: 'Peran staf harus Store Manager atau Customer Service (ditemukan: ' + rName + ').'
      };
    }
    var staffName = String(acc.name || '').trim();
    var staffPin = String(acc.pin || '').trim();
    if (!staffName || staffName.length > 80 || staffPin.length < 4 || staffPin.length > 32) {
      return {
        valid: false,
        message: 'Setiap akun staf wajib memiliki nama dan PIN yang valid.'
      };
    }
    var normalizedStaffName = normalizeStaffName_(staffName);
    if (nameRegistry[normalizedStaffName]) {
      return {
        valid: false,
        message: 'Nama akun Super Admin dan staf harus unik.'
      };
    }
    if (pinRegistry[staffPin]) {
      return {
        valid: false,
        message: 'Setiap akun staf dan Super Admin harus memakai PIN berbeda.'
      };
    }
    pinRegistry[staffPin] = staffName + ' (' + rName + ')';
    nameRegistry[normalizedStaffName] = staffName + ' (' + rName + ')';
  }

  return { valid: true };
}

/**
 * Updates global system configuration parameters. Strictly restricted to Super Admin.
 * Validates STAFF_ACCOUNTS_JSON has zero Super Admin entries and zero duplicate PINs.
 */
function updateSettings(newSettings, role, sessionToken) {
  try {
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Hanya Super Admin yang berhak mengubah konfigurasi sistem.' };
    }

    if (!newSettings || typeof newSettings !== 'object') {
      return { success: false, message: 'Data konfigurasi baru kosong' };
    }

    var settingsLock = LockService.getScriptLock();
    settingsLock.waitLock(10000);
    var currentDict = loadSettingsDictionary_();
    delete newSettings.SHIPPING_RATES_JSON;
    delete newSettings.DISABLED_STORE_FEATURES_JSON;
    var syncedShippingRatesJson = '';
    if (newSettings.SHIPPING_ORIGIN_PROVINCE !== undefined) {
      var validOriginMap = {};
      SHIPPING_VALID_PROVINCES_.forEach(function(name) { validOriginMap[name.toLowerCase()] = name; });
      var resolvedOriginProv = validOriginMap[String(newSettings.SHIPPING_ORIGIN_PROVINCE || '').trim().toLowerCase()];
      if (!resolvedOriginProv) {
        return { success: false, message: 'Provinsi asal pengiriman tidak valid.' };
      }
      newSettings.SHIPPING_ORIGIN_PROVINCE = resolvedOriginProv;
      try {
        var existingMatrix = currentDict.SHIPPING_RATES_JSON ? JSON.parse(currentDict.SHIPPING_RATES_JSON) : null;
        if (existingMatrix && typeof existingMatrix === 'object' && existingMatrix.zones && typeof existingMatrix.zones === 'object') {
          existingMatrix.origin = resolvedOriginProv;
          syncedShippingRatesJson = JSON.stringify(existingMatrix);
        }
      } catch (eShipOrigin) {}
    }
    if (newSettings.PIN_SUPER_ADMIN !== undefined && !/^.{4,32}$/.test(String(newSettings.PIN_SUPER_ADMIN).trim())) {
      return {success:false, message:'Gunakan PIN 4 sampai 32 karakter.'};
    }
    if (newSettings.SUPER_ADMIN_NAME !== undefined) {
      newSettings.SUPER_ADMIN_NAME = String(newSettings.SUPER_ADMIN_NAME || '').trim().replace(/\s+/g, ' ');
      if (!newSettings.SUPER_ADMIN_NAME || newSettings.SUPER_ADMIN_NAME.length > 80) {
        return {success:false, message:'Nama login Super Admin wajib diisi (maksimal 80 karakter).'};
      }
    }
    if (newSettings.STAFF_ACCOUNTS_JSON !== undefined) {
      var priorStaff = parseStaffAccounts_(currentDict.STAFF_ACCOUNTS_JSON);
      var edited = JSON.parse(newSettings.STAFF_ACCOUNTS_JSON);
      var ids = new Set();
      edited.forEach(function(staff) {
        if (!staff.id || ids.has(staff.id)) throw new Error('ID staf wajib unik.');
        ids.add(staff.id);
        if (!staff.pin) {
          var previous = priorStaff.find(function(account) { return account.id === staff.id; });
          if (previous) staff.pin = previous.pin;
        }
      });
      newSettings.STAFF_ACCOUNTS_JSON = JSON.stringify(edited);
    }
    var effectiveSuperPin = newSettings['PIN_SUPER_ADMIN'] !== undefined
      ? String(newSettings['PIN_SUPER_ADMIN']).trim()
      : String(currentDict['PIN_SUPER_ADMIN'] || '').trim();
    var effectiveSuperName = newSettings['SUPER_ADMIN_NAME'] !== undefined
      ? String(newSettings['SUPER_ADMIN_NAME']).trim()
      : String(currentDict['SUPER_ADMIN_NAME'] || '').trim();
    var effectiveStaffRaw = newSettings['STAFF_ACCOUNTS_JSON'] !== undefined
      ? newSettings['STAFF_ACCOUNTS_JSON']
      : (currentDict['STAFF_ACCOUNTS_JSON'] || '[]');

    if (
      newSettings['STAFF_ACCOUNTS_JSON'] !== undefined ||
      newSettings['PIN_SUPER_ADMIN'] !== undefined ||
      newSettings['SUPER_ADMIN_NAME'] !== undefined
    ) {
      var staffCheck = validateStaffAccountsAndPins_(effectiveStaffRaw, effectiveSuperPin, effectiveSuperName);
      if (!staffCheck.valid) {
        return { success: false, message: staffCheck.message };
      }
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
    if (!sheet) return { success: false, message: 'Sheet Settings tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { success: false, message: 'Sheet Settings kosong' };

    var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues();
    var retiredPinKeys = ['PIN_STORE_MANAGER', 'PIN_CUSTOMER_SERVICE'];
    var keysToUpdate = Object.keys(newSettings).filter(function (key) { return retiredPinKeys.indexOf(key) === -1; });
    var updatedCount = 0;
    var retiredKeys = [
      'GA4_MEASUREMENT_ID', 'GOOGLE_ADS_ID', 'GOOGLE_ADS_CONVERSION_LABEL', 'GTM_ID',
      'META_PIXEL_ID', 'TIKTOK_PIXEL_ID', 'SHIPPING_PROVIDER', 'RAJAONGKIR_API_KEY',
      'RAJAONGKIR_ORIGIN_ID', 'RAJAONGKIR_COURIERS_DOMESTIC', 'RAJAONGKIR_COURIERS_INTL',
      'BITESHIP_API_KEY', 'BITESHIP_ORIGIN_POSTAL_CODE', 'BITESHIP_COURIERS',
      'PIN_STORE_MANAGER', 'PIN_CUSTOMER_SERVICE'
    ];
    for (var retiredIdx = 0; retiredIdx < rows.length; retiredIdx++) {
      if (retiredKeys.indexOf(rows[retiredIdx][COL_SETTINGS.KEY]) > -1) {
        sheet.getRange(retiredIdx + 2, COL_SETTINGS.VALUE + 1).clearContent();
        updatedCount++;
      }
    }

    for (var k = 0; k < keysToUpdate.length; k++) {
      var key = keysToUpdate[k];
      var newVal = typeof newSettings[key] === 'object' && newSettings[key] !== null
        ? JSON.stringify(newSettings[key])
        : String(newSettings[key]);

      var foundIdx = -1;
      for (var r = 0; r < rows.length; r++) {
        if (rows[r][COL_SETTINGS.KEY] === key) {
          foundIdx = r + 2;
          break;
        }
      }

      var isPlainTextSetting = (
        key === 'PIN_SUPER_ADMIN' ||
        key === 'SUPER_ADMIN_NAME' ||
        key === 'WA_NUMBER'
      );

      if (foundIdx > 0) {
        var cell = sheet.getRange(foundIdx, COL_SETTINGS.VALUE + 1);
        if (isPlainTextSetting) cell.setNumberFormat('@');
        cell.setValue(plainSheetText_(newVal));
        updatedCount++;
      } else {
        sheet.appendRow([key, plainSheetText_(newVal), 'Parameter konfigurasi kustom']);
        if (isPlainTextSetting) {
          sheet.getRange(sheet.getLastRow(), COL_SETTINGS.VALUE + 1).setNumberFormat('@').setValue(plainSheetText_(newVal));
        }
        updatedCount++;
      }
    }

    if (syncedShippingRatesJson) {
      var shipRowIdx = -1;
      for (var sr = 0; sr < rows.length; sr++) {
        if (rows[sr][COL_SETTINGS.KEY] === 'SHIPPING_RATES_JSON') {
          shipRowIdx = sr + 2;
          break;
        }
      }
      if (shipRowIdx > 0) {
        sheet.getRange(shipRowIdx, COL_SETTINGS.VALUE + 1).setValue(syncedShippingRatesJson);
      } else {
        sheet.appendRow(['SHIPPING_RATES_JSON', syncedShippingRatesJson, 'Tarif ongkir zona & berat']);
      }
      updatedCount++;
    }

    SpreadsheetApp.flush();
    var authSettingsChanged = newSettings.STAFF_ACCOUNTS_JSON !== undefined ||
      newSettings.PIN_SUPER_ADMIN !== undefined || newSettings.SUPER_ADMIN_NAME !== undefined;
    if (authSettingsChanged) {
      var effective = Object.assign({}, currentDict, newSettings);
      var properties = PropertiesService.getScriptProperties();
      var sessions = properties.getProperties();
      Object.keys(sessions).filter(function(key) { return key.startsWith(ADMIN_SESSION_PROPERTY_PREFIX); }).forEach(function(key) {
        var session = JSON.parse(sessions[key]);
        var pin = currentSessionPin_(session, effective);
        if (!pin || session.credentialTag !== sessionPinTag_(key.slice(ADMIN_SESSION_PROPERTY_PREFIX.length), pin)) properties.deleteProperty(key);
      });
    }
    logAudit_(role || 'Super Admin', 'Settings', 'Konfigurasi sistem diperbarui (' + updatedCount + ' parameter)');

    return {
      success: true,
      updatedCount: updatedCount,
      message: 'Konfigurasi sistem berhasil disimpan'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memperbarui pengaturan. Periksa data lalu coba lagi.'
    };
  } finally { if (settingsLock && settingsLock.hasLock()) settingsLock.releaseLock(); }
}

/**
 * Updates storefront CMS content parameters (Hero, Announcement, Values, Atelier Info, WA CS Templates, Collab Events).
 * Accessible only to Super Admin.
 */
function getAdminCollabEvents(role, sessionToken) {
  if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
    return { success: false, message: 'Akses kolaborasi hanya tersedia untuk Super Admin.' };
  }
  return { success: true, snapshot: loadSettingsDictionary_().COLLAB_EVENTS_JSON || '[]' };
}

function saveAdminCollabEvents(events, expected, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Akses kolaborasi hanya tersedia untuk Super Admin.' };
    }
    if (storeFeatureDisabled_('contentWrite')) return featurePaused_();
    if (!Array.isArray(events)) return { success: false, message: 'Daftar acara kolaborasi tidak valid.' };
    var ids = Object.create(null);
    for (var i = 0; i < events.length; i++) {
      var id = events[i] && (events[i].event_id || events[i].id);
      if (typeof id !== 'string' || !id || ids[id]) return { success: false, message: 'ID acara harus unik.' };
      ids[id] = true;
    }
    var next = JSON.stringify(events);
    if (next.length > 49000) return { success: false, message: 'Data acara terlalu panjang untuk disimpan.' };
    var sheet = getSpreadsheet_().getSheetByName(SHEET_NAMES.SETTINGS);
    var rows = sheet.getDataRange().getDisplayValues();
    var index = rows.findIndex(function (row) { return row[COL_SETTINGS.KEY] === 'COLLAB_EVENTS_JSON'; });
    var current = index < 0 ? '[]' : rows[index][COL_SETTINGS.VALUE] || '[]';
    if (current !== expected) return { success: false, message: 'Daftar acara sudah berubah. Muat ulang sebelum menyimpan.' };
    if (index < 0) sheet.appendRow(['COLLAB_EVENTS_JSON', next, 'Acara kolaborasi toko']);
    else sheet.getRange(index + 1, COL_SETTINGS.VALUE + 1).setValue(next);
    logAudit_(role, 'CMS', 'Daftar acara kolaborasi disimpan');
    SpreadsheetApp.flush();
    return { success: true, snapshot: next };
  } catch (err) {
    console.error('Gagal menyimpan kolaborasi.', err);
    return { success: false, message: 'Daftar acara gagal disimpan.' };
  } finally {
    lock.releaseLock();
  }
}

function updateStorefrontContent(contentSettings, role, sessionToken) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (storeFeatureDisabled_('contentWrite')) return featurePaused_();
    if (!verifyRoleAuthorization_(role, ['Super Admin'], sessionToken)) {
      return { success: false, message: 'Otorisasi ditolak. Pengaturan konten etalase hanya untuk Super Admin.' };
    }

    if (!contentSettings || typeof contentSettings !== 'object') {
      return { success: false, message: 'Data konten tidak valid' };
    }

    var baseRole = String(role || '').split('(')[0].trim();

    if (baseRole !== 'Super Admin') {
      if (
        contentSettings['LINKS_PAGE_CONFIG_JSON'] !== undefined ||
        contentSettings['STAFF_ACCOUNTS_JSON'] !== undefined ||
        contentSettings['SUPER_ADMIN_NAME'] !== undefined ||
        contentSettings['PIN_SUPER_ADMIN'] !== undefined ||
        contentSettings['PIN_STORE_MANAGER'] !== undefined ||
        contentSettings['PIN_CUSTOMER_SERVICE'] !== undefined
      ) {
        return {
          success: false,
          message: 'Otorisasi ditolak. Pengaturan Linktree Bio-Links, Akun Staf, dan PIN hanya dapat diubah oleh Super Admin.'
        };
      }
    }

    var allowedCmsKeys = [
      'HERO_SLIDES_JSON',
      'HERO_AUTOPLAY_SECONDS',
      'ANNOUNCEMENT_TAG', 'ANNOUNCEMENT_TAG_EN',
      'ANNOUNCEMENT_TITLE', 'ANNOUNCEMENT_TITLE_EN',
      'ATELIER_ADDRESS',
      'CUSTOMER_CARE_HOURS', 'CUSTOMER_CARE_HOURS_EN',
      'CUSTOMER_CARE_EMAIL',
      'FOOTER_ABOUT_TEXT', 'FOOTER_ABOUT_TEXT_EN',
      'VALUE_PROPOSITIONS_JSON',
      'ORDER_NOTICE_TEXT', 'ORDER_NOTICE_TEXT_EN',
      'WA_CS_HOME_TEMPLATE', 'WA_CS_HOME_TEMPLATE_EN',
      'WA_CS_PRODUCT_TEMPLATE', 'WA_CS_PRODUCT_TEMPLATE_EN',
      'COLLAB_EVENTS_JSON',
      'PRODUCT_OG_OVERRIDES_JSON'
    ];

    if (baseRole === 'Super Admin') {
      allowedCmsKeys.push('LINKS_PAGE_CONFIG_JSON');
      allowedCmsKeys.push('OG_TITLE');
      allowedCmsKeys.push('OG_DESCRIPTION');
      allowedCmsKeys.push('OG_IMAGE_URL');
    }

    if (contentSettings['HERO_AUTOPLAY_SECONDS'] !== undefined) {
      var rawAutoSec = String(contentSettings['HERO_AUTOPLAY_SECONDS']).trim();
      if (rawAutoSec === '') {
        contentSettings['HERO_AUTOPLAY_SECONDS'] = '5';
      } else {
        if (!/^\d+$/.test(rawAutoSec)) {
          return { success: false, message: 'Durasi geser otomatis slide harus berupa angka bulat (0 untuk nonaktif, atau 2 sampai 60 detik).' };
        }
        var autoSecNum = parseInt(rawAutoSec, 10);
        if (autoSecNum !== 0 && (autoSecNum < 2 || autoSecNum > 60)) {
          return { success: false, message: 'Durasi geser otomatis slide harus 0 (nonaktif) atau antara 2 sampai 60 detik.' };
        }
        contentSettings['HERO_AUTOPLAY_SECONDS'] = String(autoSecNum);
      }
    }

    var ss = getSpreadsheet_();
    if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
    var sheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
    if (!sheet) return { success: false, message: 'Sheet Settings tidak ditemukan' };

    var lastRow = sheet.getLastRow();
    var rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getDisplayValues() : [];
    var updatedCount = 0;

    for (var i = 0; i < allowedCmsKeys.length; i++) {
      var key = allowedCmsKeys[i];
      if (contentSettings[key] !== undefined) {
        var newVal = typeof contentSettings[key] === 'object' && contentSettings[key] !== null
          ? JSON.stringify(contentSettings[key])
          : String(contentSettings[key]);
        var foundIdx = -1;
        for (var r = 0; r < rows.length; r++) {
          if (rows[r][COL_SETTINGS.KEY] === key) {
            foundIdx = r + 2;
            break;
          }
        }

        if (foundIdx > 0) {
          sheet.getRange(foundIdx, COL_SETTINGS.VALUE + 1).setValue(plainSheetText_(newVal));
          updatedCount++;
        } else {
          sheet.appendRow([key, plainSheetText_(newVal), 'Parameter konten etalase']);
          updatedCount++;
        }
      }
    }

    SpreadsheetApp.flush();
    logAudit_(role, 'CMS', 'Konten etalase storefront diperbarui (' + updatedCount + ' parameter)');

    return {
      success: true,
      updatedCount: updatedCount,
      message: 'Konten etalase storefront berhasil diperbarui'
    };
  } catch (err) {
    return {
      success: false,
      message: 'Gagal memperbarui konten storefront: ' + err.toString()
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Uploads a storefront content image to Google Drive for the Super Admin.
 * The content form publishes its reference after upload.
 */
function uploadHeroImage(base64Data, mimeType, fileName, role, skipOverwriteMain, sessionToken) {
  return uploadStoreMedia_('contentImages', 'CMS', base64Data, mimeType, fileName || 'konten_toko', role, sessionToken);
}

// ================================================================================
// 7. EMBEDDED DATABASE SETUP & SAFE MIGRATION ENGINE (v2.0 Idempotent)
// ================================================================================

/**
 * Initializes all 10 required database sheets, verifies/appends headers,
 * synchronizes missing columns at the rightmost position without data loss,
 * and adds neutral, missing pre-production settings without altering existing rows.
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

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();

    if (lastRow === 0 || lastCol === 0) {
      sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
      sheet.getRange(1, 1, 1, schema.headers.length)
        .setFontWeight('bold')
        .setBackground('#F5F5F4')
        .setFontColor('#1C1917')
        .setHorizontalAlignment('left');
      sheet.setFrozenRows(1);
      migrationReport.push(sheetName + ': Lembar kerja dibuat dan header diinisialisasi.');
    } else {
      var existingHeaders = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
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
        migrationReport.push(sheetName + ': Skema sudah sinkron.');
      }
    }
  }

  var seedResult = seedDatabase_();
  SpreadsheetApp.flush();
  logAudit_('Super Admin', 'SYSTEM_MIGRATION', 'setupDatabase executed successfully. ' + migrationReport.join(' | '));

  return {
    success: true,
    timestamp: getTimestamp_(),
    migrationReport: migrationReport,
    seedResult: seedResult
  };
}

/**
 * Adds only neutral missing pre-production settings; never creates sample business records.
 */
function seedDatabase_() {
  var ss = getSpreadsheet_();
  if (!ss) return { success: false, message: 'Spreadsheet tidak dapat diakses' };
  var settingsSheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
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
    ['DRIVE_REPORTS_FOLDER_NAME', 'CROOSFAITHDEVOTION_REPORTS', 'Folder Drive laporan KPI'],
    ['DRIVE_REPORTS_SHARE_EMAIL', 'croosfaithdevotion666@gmail.com', 'Email pemilik toko penerima akses laporan KPI'],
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
    success: true, settingsAdded: added, productsAdded: 0, productsUpdated: 0,
    variantsAdded: 0, campaignsAdded: 0, couponsAdded: 0, customersAdded: 0,
    ordersAdded: 0, returnsAdded: 0, auditLogsAdded: 0, eventLogsAdded: 0,
    message: 'Inisialisasi konfigurasi netral selesai; tidak ada data transaksi contoh dibuat.'
  };
}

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

var SHIPPING_VALID_PROVINCES_ = [
  'Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan',
  'Kepulauan Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Banten','Jawa Barat','Jawa Tengah',
  'D.I. Yogyakarta','Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat',
  'Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara',
  'Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku',
  'Maluku Utara','Papua','Papua Barat','Papua Selatan','Papua Tengah','Papua Pegunungan','Papua Barat Daya'
];
var SHIPPING_VALID_COUNTRY_CODES_ = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');

// Only published operations are callable from the storefront transport.
function saveShippingAreas(input, role, token) {
  if (!verifyRoleAuthorization_(role, ['Super Admin'], token)) return {success:false, message:'Akses ditolak.'};
  var sourceZones = input && input.zones && typeof input.zones === 'object' ? input.zones : {};
  var sourceIds = Object.keys(sourceZones);
  if (!sourceIds.length || sourceIds.length > 30) return {success:false, message:'Buat 1 sampai 30 area pengiriman.'};
  var validProvinceMap = {};
  SHIPPING_VALID_PROVINCES_.forEach(function(name) { validProvinceMap[name.toLowerCase()] = name; });
  var originRaw = String((input && input.origin) || 'Bali').trim();
  var resolvedOrigin = validProvinceMap[originRaw.toLowerCase()];
  if (!resolvedOrigin) return {success:false, message:'Provinsi asal pengiriman tidak valid.'};
  var matrix = {version:2, mode:'areas', origin:resolvedOrigin, zones:Object.create(null)};
  var seenProvince = {};
  var seenCountry = {};
  var seenName = {};
  for (var i = 0; i < sourceIds.length; i++) {
    var id = String(sourceIds[i] || '').trim();
    var source = sourceZones[id] || {};
    var name = String(source.label_id || source.name || '').trim().replace(/\s+/g, ' ');
    var group = String(source.group || '').toUpperCase();
    var flatBlank = source.flat === undefined || source.flat === null || String(source.flat).trim() === '';
    var perKgBlank = source.perKg === undefined || source.perKg === null || String(source.perKg).trim() === '';
    var flat = Number(source.flat);
    var perKg = Number(source.perKg);
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || ['__proto__','prototype','constructor'].indexOf(id.toLowerCase()) !== -1 || !name || name.length > 60 || seenName[name.toLowerCase()]) {
      return {success:false, message:'Nama area harus diisi dan tidak boleh sama.'};
    }
    seenName[name.toLowerCase()] = true;
    if (group !== 'DOMESTIC' && group !== 'INTERNATIONAL') return {success:false, message:'Pilih jenis area Dalam negeri atau Internasional.'};
    if (flatBlank || perKgBlank || ![flat, perKg].every(function(rate) { return Number.isSafeInteger(rate) && rate >= 0 && rate <= 1000000000; })) {
      return {success:false, message:'Tarif setiap area harus berupa rupiah bulat antara 0 sampai 1 miliar.'};
    }
    var provinces = Array.isArray(source.provinces) ? source.provinces : [];
    var countryCodes = Array.isArray(source.country_codes) ? source.country_codes : [];
    var countryNames = source.country_names && typeof source.country_names === 'object' ? source.country_names : {};
    if (group === 'DOMESTIC') {
      if (!provinces.length || provinces.length > SHIPPING_VALID_PROVINCES_.length || countryCodes.length) return {success:false, message:'Area Dalam negeri harus berisi provinsi Indonesia saja.'};
      var normalizedProvinces = [];
      for (var p = 0; p < provinces.length; p++) {
        var province = validProvinceMap[String(provinces[p] || '').trim().toLowerCase()];
        if (!province || seenProvince[province.toLowerCase()]) return {success:false, message:'Provinsi tidak valid atau sudah masuk ke area lain.'};
        seenProvince[province.toLowerCase()] = true;
        normalizedProvinces.push(province);
      }
      provinces = normalizedProvinces;
    } else {
      if (!countryCodes.length || countryCodes.length > SHIPPING_VALID_COUNTRY_CODES_.length || provinces.length) return {success:false, message:'Area Internasional harus berisi negara atau wilayah saja.'};
      var normalizedCountryCodes = [];
      for (var c = 0; c < countryCodes.length; c++) {
        var value = countryCodes[c];
        var code = String(value || '').trim().toUpperCase();
        if (!/^[A-Z]{2}$/.test(code) || SHIPPING_VALID_COUNTRY_CODES_.indexOf(code) === -1 || seenCountry[code]) return {success:false, message:'Negara atau wilayah tidak valid atau sudah masuk ke area lain.'};
        var countryName = String(countryNames[code] || '').trim().replace(/\s+/g, ' ');
        if (!countryName || countryName.length > 100) return {success:false, message:'Nama negara/wilayah tidak valid.'};
        seenCountry[code] = true;
        countryNames[code] = countryName;
        normalizedCountryCodes.push(code);
      }
      countryCodes = normalizedCountryCodes;
    }
    matrix.zones[id] = {
      id:id,
      group:group,
      label_id:name,
      label_en:String(source.label_en || name).trim().replace(/\s+/g, ' ').slice(0, 60),
      provinces:group === 'DOMESTIC' ? provinces : [],
      country_codes:group === 'INTERNATIONAL' ? countryCodes : [],
      country_names:group === 'INTERNATIONAL' ? countryNames : {},
      flat:flat,
      perKg:perKg
    };
  }
  if (!Object.keys(seenProvince).length && !Object.keys(seenCountry).length) return {success:false, message:'Pilih setidaknya satu tujuan pengiriman.'};
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (storeFeatureDisabled_('shippingAreas')) return featurePaused_();
    var sheet = getSpreadsheet_().getSheetByName(SHEET_NAMES.SETTINGS);
    var rows = sheet.getDataRange().getDisplayValues();
    var index = rows.findIndex(function(row) { return row[COL_SETTINGS.KEY] === 'SHIPPING_RATES_JSON'; });
    if (index < 1) throw new Error('Konfigurasi ongkir belum tersedia.');
    sheet.getRange(index + 1, COL_SETTINGS.VALUE + 1).setValue(JSON.stringify(matrix));
    SpreadsheetApp.flush();
    logAudit_(role, 'Shipping', 'Area dan tarif pengiriman disimpan');
    return {success:true, matrix:matrix};
  } finally { lock.releaseLock(); }
}

function getOrderPaymentProof(invoiceNo, role, sessionToken) {
  if (!verifyRoleAuthorization_(role, ['Super Admin', 'Customer Service'], sessionToken)) {
    return { success: false, message: 'Otorisasi ditolak. Akses bukti pembayaran hanya untuk Super Admin atau Customer Service.' };
  }
  try {
    var cleanInv = String(invoiceNo || '').trim().toUpperCase();
    if (!cleanInv) return { success: false, message: 'Nomor invoice wajib diisi.' };
    var rows = getSheetDisplayRows_(SHEET_NAMES.ORDERS);
    var orderRow = null;
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][COL_ORDERS.INVOICE_NO] || '').trim().toUpperCase() === cleanInv) {
        orderRow = rows[i];
        break;
      }
    }
    if (!orderRow) return { success: false, message: 'Pesanan tidak ditemukan.' };
    var fileId = extractDriveFileId_(orderRow[COL_ORDERS.PAYMENT_PROOF_URL]);
    if (!fileId) return { success: false, message: 'Bukti pembayaran belum tersedia untuk pesanan ini.' };

    var file = DriveApp.getFileById(fileId);
    if (!file || (typeof file.isTrashed === 'function' && file.isTrashed())) {
      return { success: false, message: 'File bukti pembayaran tidak ditemukan di Google Drive.' };
    }
    var settings = loadSettingsDictionary_();
    if (typeof file.getParents !== 'function' || typeof DriveApp.getFoldersByName !== 'function') {
      return { success: false, message: 'Verifikasi folder pembayaran tidak tersedia.' };
    }
    var folders = findStoreDriveFolders_(settings.DRIVE_FOLDER_NAME || 'CROOSFAITHDEVOTION_PAYMENTS');
    if (!folders || folders.length === 0) {
      return { success: false, message: 'Folder bukti pembayaran resmi tidak ditemukan di Google Drive.' };
    }
    var allowedIds = folders.map(function (f) { return f.getId(); });
    var parents = file.getParents();
    var inPaymentsFolder = false;
    while (parents && parents.hasNext()) {
      if (allowedIds.indexOf(parents.next().getId()) !== -1) {
        inPaymentsFolder = true;
        break;
      }
    }
    if (!inPaymentsFolder) {
      return { success: false, message: 'File bukti pembayaran berada di luar folder pembayaran resmi.' };
    }

    var blob = file.getBlob();
    var mime = (blob && typeof blob.getContentType === 'function' ? blob.getContentType() : '') || 'image/jpeg';
    var b64 = Utilities.base64Encode(blob.getBytes());
    var fname = (typeof file.getName === 'function' ? file.getName() : '') || ('bukti-' + cleanInv + '.jpg');
    return {
      success: true,
      invoice_no: cleanInv,
      file_id: fileId,
      mime_type: mime,
      file_name: fname,
      data_url: 'data:' + mime + ';base64,' + b64
    };
  } catch (err) {
    console.error('Gagal memuat bukti pembayaran.', err);
    return { success: false, message: 'Gagal memuat bukti pembayaran dari Google Drive.' };
  }
}

function storefrontRpc(method, args) {
  var methods = {
    getPublicConfig: getPublicConfig,
    getProducts: getProducts,
    getFeaturedProducts: getFeaturedProducts,
    getProductDetail: getProductDetail,
    getActiveCampaigns: getActiveCampaigns,
    getPublicCoupons: getPublicCoupons,
    validateCoupon: validateCoupon,
    createOrder: createOrder,
    lookupOrder: lookupOrder,
    uploadPaymentProof: uploadPaymentProof,
    getOrderPaymentProof: getOrderPaymentProof,
    submitReturn: submitReturn,
    logEvent: logEvent,
    adminLogin: adminLogin,
    adminLogout: adminLogout,
    resumeAdminSession: resumeAdminSession,
    touchAdminSession: touchAdminSession,
    uploadProductImage: uploadProductImage,
    getAdminDashboard: getAdminDashboard,
    getOrders: getOrders,
    updateOrderStatus: updateOrderStatus,
    updateOrderShipping: updateOrderShipping,
    addProduct: addProduct,
    updateProduct: updateProduct,
    addVariant: addVariant,
    updateVariant: updateVariant,
    deleteProduct: deleteProduct,
    deleteVariant: deleteVariant,
    updateVariantStock: updateVariantStock,
    getCoupons: getCoupons,
    addCoupon: addCoupon,
    updateCoupon: updateCoupon,
    deleteCoupon: deleteCoupon,
    getCustomers: getCustomers,
    getCampaigns: getCampaigns,
    addCampaign: addCampaign,
    updateCampaign: updateCampaign,
    deleteCampaign: deleteCampaign,
    uploadBundleImage: uploadBundleImage,
    getReturns: getReturns,
    updateReturn: updateReturn,
    getAuditLogs: getAuditLogs,
    exportOrdersCSV: exportOrdersCSV,
    exportDashboardToGoogleSheet: exportDashboardToGoogleSheet,
    getSettings: getSettings,
    saveShippingAreas: saveShippingAreas,
    saveStoreFeatures: saveStoreFeatures,
    auditStoreMedia: auditStoreMedia,
    getAdminCollabEvents: getAdminCollabEvents,
    saveAdminCollabEvents: saveAdminCollabEvents,
    updateSettings: updateSettings,
    updateStorefrontContent: updateStorefrontContent,
    uploadHeroImage: uploadHeroImage,
    getConversionFunnel: getConversionFunnel
  };
  if (!Object.prototype.hasOwnProperty.call(methods, method) || !Array.isArray(args) || args.length > 12) {
    throw new Error("Operasi API tidak diizinkan.");
  }
  return methods[method].apply(null, args);
}

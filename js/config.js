// ============================================================
// config.js - 環境設定與 Google Sheets 連結
// ============================================================

// 自動偵測目前是否為本地開發環境（file:// 或 localhost）
const IS_LOCAL_ENV =
  location.protocol === 'file:' ||
  location.hostname === 'localhost' ||
  location.hostname === '127.0.0.1';

// Google Sheets CSV 匯出連結
const SHEET_BASE = 'https://docs.google.com/spreadsheets/d/1DNNnnqJhlDD2jhF3TLNUZt3Syfi7kzCIgGXH342FlWw/gviz/tq?tqx=out:csv';

const SHEET_URL         = `${SHEET_BASE}&sheet=log`;
const MAPPING_SHEET_URL = `${SHEET_BASE}&sheet=${encodeURIComponent('暱稱id')}`;
const POINTS_SHEET_URL  = `${SHEET_BASE}&sheet=${encodeURIComponent('積分紀錄總表(第二季)')}`;

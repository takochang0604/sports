// ============================================================
// data.js - 資料擷取邏輯
// 本地環境（IS_LOCAL_ENV=true）：使用模擬資料
// 正式環境（IS_LOCAL_ENV=false）：從 Google Sheets 抓取
// ============================================================

/**
 * 解析 CSV 取得欄位 idMap（暱稱對應 ID）
 */
function buildIdMap(csvData) {
    const idMap = {};
    if (csvData.length > 1) {
        const headers = csvData[0];
        let idColIdx = headers.findIndex(h => /id/i.test(h));
        let nameColIdx = headers.findIndex(h => /姓名|名稱|暱稱|name/i.test(h));
        if (idColIdx === -1) idColIdx = 0;
        if (nameColIdx === -1) nameColIdx = 1;
        for (let i = 1; i < csvData.length; i++) {
            const row = csvData[i];
            if (row && row.length > idColIdx && row[idColIdx]) {
                idMap[String(row[idColIdx]).trim()] = String(row[nameColIdx] || '').trim();
            }
        }
    }
    return idMap;
}

/**
 * 解析 CSV 取得運動紀錄陣列
 */
function parseLogData(csvData, idMap) {
    if (csvData.length < 2) return [];
    const headers = csvData[0];

    let dateIdx = headers.findIndex(h => /日期|時間戳記/i.test(h));
    let nIdx = headers.findIndex(h => /id|名|user|member/i.test(h));
    let sIdx = headers.findIndex(h => /項目|運動|sport/i.test(h));
    let dIdx = headers.findIndex(h => /距離|km/i.test(h));
    let upIdx = headers.findIndex(h => /上傳/i.test(h));
    let tIdx = headers.findIndex(h => /運動時間|耗時/i.test(h));
    if (tIdx === -1) {
        tIdx = headers.findIndex(h => /時間|分/i.test(h) && !/上傳/i.test(h));
    }

    if (dateIdx === -1) dateIdx = 0;
    if (nIdx === -1) nIdx = 1;
    if (sIdx === -1) sIdx = 2;
    if (dIdx === -1) dIdx = 3;
    if (upIdx === -1) upIdx = 4;
    if (tIdx === -1) tIdx = 5;

    return csvData.slice(1).map((row, index) => {
        if (row.length < 4 || (!row[nIdx] && !row[sIdx])) return null;

        const updateDate = row[dateIdx] || '';
        const name = row[nIdx] ? String(row[nIdx]).trim() : '未知';
        const realName = idMap[name] || '-';
        const sport = row[sIdx] || '';
        const distanceRaw = row[dIdx] || '';
        const uploadTime = row[upIdx] || '';
        const timeRaw = row[tIdx] || '';
        const distance = extractNumber(distanceRaw);
        const time = extractNumber(timeRaw);
        const { isTooFast, reason } = checkAbnormal(sport, distance, time);

        return { id: index, updateDate, name, realName, sport, distanceRaw, distance, uploadTime, timeRaw, time, isTooFast, reason };
    }).filter(Boolean);
}

/**
 * 解析 CSV 取得積分總表（headers + data）
 */
function parsePointsData(csvData) {
    if (csvData.length === 0) return { headers: [], data: [] };

    let maxColIndex = 0;
    csvData.forEach(row => {
        for (let i = row.length - 1; i >= 0; i--) {
            if (row[i] && String(row[i]).trim() !== '') {
                maxColIndex = Math.max(maxColIndex, i);
                break;
            }
        }
    });

    const headers = csvData[0].slice(0, maxColIndex + 1);
    const data = csvData.slice(1)
        .filter(row => row.some(cell => cell && String(cell).trim() !== ''))
        .map(row => {
            const newRow = row.slice(0, maxColIndex + 1);
            while (newRow.length < maxColIndex + 1) newRow.push('');
            return newRow;
        });

    return { headers, data };
}

// ─────────────────────────────────────────────
// 核心：資料載入函式
// ─────────────────────────────────────────────

/**
 * 載入所有資料（本地 mock 或 Google Sheets）
 * @param {Function} onSuccess  (records, pointsHeaders, pointsData) => void
 * @param {Function} onError    (errorMessage) => void
 * @param {Function} onFinally  () => void
 */
async function loadAllData(onSuccess, onError, onFinally) {
    try {
        let logCsv, mappingCsv, pointsCsv;

        if (IS_LOCAL_ENV) {
            // ── 本地開發模式：使用模擬資料 ──
            console.log('[data.js] 本地環境，使用模擬資料 (mock data)');
            await new Promise(r => setTimeout(r, 600)); // 模擬網路延遲
            logCsv = MOCK_LOG_CSV;
            mappingCsv = MOCK_MAPPING_CSV;
            pointsCsv = MOCK_POINTS_CSV;
        } else {
            // ── 正式環境：從 Google Sheets 抓取 ──
            console.log('[data.js] 正式環境，從 Google Sheets 載入');
            const [logRes, mapRes, pointsRes] = await Promise.all([
                fetch(SHEET_URL),
                fetch(MAPPING_SHEET_URL),
                fetch(POINTS_SHEET_URL),
            ]);

            if (!logRes.ok || !mapRes.ok || !pointsRes.ok) {
                throw new Error('無法讀取資料。請確認 Google 表單的權限是否已設為「知道連結的使用者皆可查看」。');
            }

            logCsv = await logRes.text();
            mappingCsv = await mapRes.text();
            pointsCsv = await pointsRes.text();

            if ([logCsv, mappingCsv, pointsCsv].some(t => t.includes('<!DOCTYPE html>'))) {
                throw new Error('存取被拒絕！請確保 Google 表單已設定為「知道連結的使用者皆可查看」。');
            }
        }

        // 解析三份 CSV
        const logData = Papa.parse(logCsv, { skipEmptyLines: true }).data;
        const mappingData = Papa.parse(mappingCsv, { skipEmptyLines: true }).data;
        const pointsRaw = Papa.parse(pointsCsv, { skipEmptyLines: false }).data;

        const idMap = buildIdMap(mappingData);
        const records = parseLogData(logData, idMap);
        const { headers: pointsHeaders, data: pointsData } = parsePointsData(pointsRaw);

        onSuccess(records, pointsHeaders, pointsData);
    } catch (err) {
        onError(err.message);
    } finally {
        onFinally();
    }
}

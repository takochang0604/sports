// ============================================================
// utils.js - 共用工具函式
// ============================================================

/**
 * 判斷運動紀錄是否異常（速度過快）
 * @param {string} sport  運動項目
 * @param {number} distance 距離（公里）
 * @param {number} time 時間（分鐘）
 */
function checkAbnormal(sport, distance, time) {
    if (!sport) return { isTooFast: false, reason: '' };
    let isTooFast = false;
    let reason = '';
    const s = sport.trim();

    if (s.includes('跑')) {
        const suggestedTime = distance * 5;
        if ((distance > 10 && time < 20) || time < suggestedTime) {
            isTooFast = true;
            reason = `過快：耗時低於合理建議（${suggestedTime.toFixed(1)} 分）`;
        }
    } else if (s.includes('腳踏車') || s.includes('自行車') || s.includes('單車')) {
        const suggestedTime = distance * 2;
        if ((distance > 20 && time < 10) || time < suggestedTime) {
            isTooFast = true;
            reason = `過快：耗時低於合理建議（${suggestedTime.toFixed(1)} 分）`;
        }
    } else if (s.includes('游') || s.includes('水')) {
        const suggestedTime = distance * (5 / 0.15);
        if ((distance > 1 && time < 20) || time < suggestedTime) {
            isTooFast = true;
            reason = `過快：耗時低於合理建議（${suggestedTime.toFixed(1)} 分）`;
        }
    } else if (s.includes('健走') || s.includes('走') || s.includes('步')) {
        const suggestedTime = distance * 10;
        if ((distance > 5 && time < 30) || time < suggestedTime) {
            isTooFast = true;
            reason = `過快：耗時低於合理建議（${suggestedTime.toFixed(1)} 分）`;
        }
    }

    return { isTooFast, reason };
}

/**
 * 從字串中萃取數字，防呆處理
 */
function extractNumber(str) {
    if (!str) return 0;
    const num = parseFloat(String(str).replace(/[^\d.]/g, ''));
    return isNaN(num) ? 0 : num;
}

/**
 * 根據運動項目取得對應 Tailwind 顏色 class
 */
function getSportColorClass(sport) {
    if (!sport) return 'bg-gray-100 text-gray-800';
    const s = sport.trim();
    if (s.includes('跑')) return 'bg-green-100 text-green-800';
    if (s.includes('腳踏車') || s.includes('自行車') || s.includes('單車')) return 'bg-purple-100 text-purple-800';
    if (s.includes('游') || s.includes('水')) return 'bg-blue-100 text-blue-800';
    if (s.includes('健走') || s.includes('走') || s.includes('步')) return 'bg-orange-100 text-orange-800';
    return 'bg-gray-100 text-gray-800';
}

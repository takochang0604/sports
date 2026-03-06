// ============================================================
// app.js - React 主元件（使用 JSX via Babel standalone）
// 依賴：config.js, mock-data.js, utils.js, data.js
// ============================================================

const { useState, useEffect, useMemo } = React;

function App() {
    // ── 分頁狀態 ──
    const [activeTab, setActiveTab] = useState('analysis');

    // ── 運動紀錄分析狀態 ──
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sportFilter, setSportFilter] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

    // ── 積分紀錄狀態 ──
    const [pointsHeaders, setPointsHeaders] = useState([]);
    const [pointsData, setPointsData] = useState([]);

    // ── 本地模式提示 ──
    const [isLocalMode] = useState(IS_LOCAL_ENV);

    // ── 提取運動項目清單 ──
    const sportOptions = useMemo(() => {
        const sports = new Set(records.map(r => r.sport).filter(Boolean));
        return Array.from(sports);
    }, [records]);

    // ── 排序 ──
    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') direction = 'descending';
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key === key) return sortConfig.direction === 'ascending' ? ' ↑' : ' ↓';
        return '';
    };

    // ── 載入資料 ──
    const fetchData = () => {
        setLoading(true);
        setError(null);
        loadAllData(
            (recs, pHeaders, pData) => {
                setRecords(recs);
                setPointsHeaders(pHeaders);
                setPointsData(pData);
            },
            (errMsg) => setError(errMsg),
            () => setLoading(false)
        );
    };

    useEffect(() => { fetchData(); }, []);

    // ── 過濾 + 排序 ──
    const filteredRecords = useMemo(() => {
        let result = [...records];
        if (filter === 'abnormal') result = result.filter(r => r.isTooFast);
        if (filter === 'normal') result = result.filter(r => !r.isTooFast);
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(r =>
                r.name.toLowerCase().includes(term) ||
                r.realName.toLowerCase().includes(term)
            );
        }
        if (sportFilter !== 'all') result = result.filter(r => r.sport === sportFilter);

        if (sortConfig.key) {
            result.sort((a, b) => {
                let aV = a[sortConfig.key], bV = b[sortConfig.key];
                if (sortConfig.key === 'distance' || sortConfig.key === 'time') {
                    aV = Number(aV) || 0; bV = Number(bV) || 0;
                } else if (sortConfig.key === 'updateDate' || sortConfig.key === 'uploadTime') {
                    aV = new Date(aV).getTime() || 0; bV = new Date(bV).getTime() || 0;
                } else {
                    aV = String(aV || ''); bV = String(bV || '');
                }
                if (aV < bV) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aV > bV) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return result;
    }, [records, filter, searchTerm, sportFilter, sortConfig]);

    useEffect(() => {
        if (window.lucide) setTimeout(() => window.lucide.createIcons(), 0);
    }, [filteredRecords, activeTab]);

    const abnormalCount = records.filter(r => r.isTooFast).length;

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* ── Header ── */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <i data-lucide="activity" className="text-blue-500"></i>
                            運動紀錄資料面板
                        </h1>
                        <p className="text-gray-500 mt-1 text-sm">從 Google 試算表即時載入並呈現數據</p>
                    </div>
                    <div className="flex items-center gap-3 mt-4 md:mt-0">
                        {isLocalMode && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                                <i data-lucide="flask-conical" className="w-3 h-3"></i>
                                本地預覽模式（模擬資料）
                            </span>
                        )}
                        <button
                            onClick={fetchData}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50"
                        >
                            <i data-lucide="refresh-cw" className={loading ? 'animate-spin' : ''}></i>
                            {loading ? '載入中...' : '重新整理'}
                        </button>
                    </div>
                </div>

                {/* ── Error ── */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                <i data-lucide="alert-circle" className="text-red-500 mt-0.5"></i>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-red-800">資料讀取發生錯誤</h3>
                                <div className="mt-2 text-sm text-red-700">
                                    <p>{error}</p>
                                    <ul className="list-disc pl-5 mt-2 space-y-1 text-xs">
                                        <li>請開啟 Google 表單，點擊右上角「共用」。</li>
                                        <li>將一般存取權限改為「知道連結的使用者皆可查看」。</li>
                                        <li>或者前往「檔案」＞「共用」＞「發布到網路」。</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Tabs ── */}
                {!error && !loading && (
                    <div className="flex space-x-1 border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('analysis')}
                            className={`px-5 py-3 text-sm font-medium flex items-center gap-2 transition-colors duration-200 rounded-t-lg ${activeTab === 'analysis' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                        >
                            <i data-lucide="shield-alert" className="w-4 h-4"></i>
                            運動紀錄與異常分析
                        </button>
                        <button
                            onClick={() => setActiveTab('points')}
                            className={`px-5 py-3 text-sm font-medium flex items-center gap-2 transition-colors duration-200 rounded-t-lg ${activeTab === 'points' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                        >
                            <i data-lucide="award" className="w-4 h-4"></i>
                            積分紀錄總表（第二季）
                        </button>
                    </div>
                )}

                {/* ══════════════════════════════════════
            分頁 1：運動紀錄分析
        ══════════════════════════════════════ */}
                {!error && activeTab === 'analysis' && (
                    <div className="space-y-6">

                        {/* 統計卡 */}
                        {!loading && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">總紀錄筆數</p>
                                        <p className="text-3xl font-bold text-gray-800 mt-1">{records.length}</p>
                                    </div>
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                                        <i data-lucide="database"></i>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">正常紀錄</p>
                                        <p className="text-3xl font-bold text-green-600 mt-1">{records.length - abnormalCount}</p>
                                    </div>
                                    <div className="p-3 bg-green-50 text-green-600 rounded-full">
                                        <i data-lucide="check-circle"></i>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">異常 / 過快紀錄</p>
                                        <p className="text-3xl font-bold text-red-600 mt-1">{abnormalCount}</p>
                                    </div>
                                    <div className="p-3 bg-red-50 text-red-600 rounded-full">
                                        <i data-lucide="alert-triangle"></i>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 過濾 + 表格 */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="border-b border-gray-200 px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                <h2 className="text-lg font-semibold text-gray-800">運動數據明細</h2>
                                <div className="flex flex-wrap items-center gap-2">
                                    <input
                                        type="text"
                                        placeholder="搜尋 ID/姓名..."
                                        className="border border-gray-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-32 md:w-auto"
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                    />
                                    <select
                                        className="border border-gray-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        value={sportFilter}
                                        onChange={e => setSportFilter(e.target.value)}
                                    >
                                        <option value="all">所有項目</option>
                                        {sportOptions.map(sport => <option key={sport} value={sport}>{sport}</option>)}
                                    </select>

                                    <select
                                        className="border border-gray-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        value={sortConfig.key ? `${sortConfig.key}-${sortConfig.direction}` : ''}
                                        onChange={e => {
                                            if (!e.target.value) { setSortConfig({ key: null, direction: 'ascending' }); return; }
                                            const [key, direction] = e.target.value.split('-');
                                            setSortConfig({ key, direction });
                                        }}
                                    >
                                        <option value="">預設排序</option>
                                        <option value="updateDate-descending">更新日期（新至舊）</option>
                                        <option value="updateDate-ascending">更新日期（舊至新）</option>
                                        <option value="distance-descending">距離（遠至近）</option>
                                        <option value="distance-ascending">距離（近至遠）</option>
                                        <option value="time-descending">運動時間（長至短）</option>
                                        <option value="time-ascending">運動時間（短至長）</option>
                                    </select>

                                    <div className="w-px h-6 bg-gray-300 mx-1 hidden sm:block"></div>
                                    <button onClick={() => setFilter('all')} className={`px-3 py-1 text-sm rounded-full transition-colors ${filter === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>全部</button>
                                    <button onClick={() => setFilter('abnormal')} className={`px-3 py-1 text-sm rounded-full transition-colors ${filter === 'abnormal' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}>異常紀錄</button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                                            {[
                                                ['updateDate', '更新日期'],
                                                ['name', 'ID'],
                                                ['realName', '姓名'],
                                                ['sport', '項目'],
                                                ['distance', '距離'],
                                                ['uploadTime', '手動上傳時間'],
                                                ['time', '運動時間（分）'],
                                                ['isTooFast', '系統判定'],
                                            ].map(([key, label]) => (
                                                <th
                                                    key={key}
                                                    onClick={() => requestSort(key)}
                                                    className="px-4 py-3 font-medium whitespace-nowrap cursor-pointer hover:bg-gray-100 transition-colors select-none"
                                                >
                                                    {label}{getSortIndicator(key)}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {loading ? (
                                            <tr>
                                                <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                                    <div className="flex flex-col items-center justify-center space-y-3">
                                                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                                                        <p>資料分析中...</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : filteredRecords.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                                    <i data-lucide="inbox" className="mx-auto h-12 w-12 text-gray-300 mb-3"></i>
                                                    <p>無符合條件的紀錄</p>
                                                </td>
                                            </tr>
                                        ) : filteredRecords.map(record => (
                                            <tr key={record.id} className={`hover:bg-gray-50 transition-colors ${record.isTooFast ? 'bg-red-50/50' : ''}`}>
                                                <td className="px-4 py-3 text-gray-500 text-sm whitespace-nowrap">{record.updateDate}</td>
                                                <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{record.name}</td>
                                                <td className="px-4 py-3 font-medium text-blue-700 whitespace-nowrap">{record.realName}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSportColorClass(record.sport)}`}>
                                                        {record.sport}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right text-gray-600 font-mono whitespace-nowrap">{record.distanceRaw}</td>
                                                <td className="px-4 py-3 text-gray-500 text-sm whitespace-nowrap">{record.uploadTime}</td>
                                                <td className="px-4 py-3 text-right text-gray-600 font-mono whitespace-nowrap">{record.timeRaw}</td>
                                                <td className="px-4 py-3 min-w-[160px]">
                                                    {record.isTooFast ? (
                                                        <div className="flex flex-col">
                                                            <span className="inline-flex items-center gap-1 text-red-600 font-medium text-sm">
                                                                <i data-lucide="x-circle" className="w-4 h-4"></i>
                                                                標記異常
                                                            </span>
                                                            <span className="text-xs text-red-500 mt-1">{record.reason}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-green-600 font-medium text-sm">
                                                            <i data-lucide="check-circle" className="w-4 h-4"></i>
                                                            正常
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ══════════════════════════════════════
            分頁 2：積分紀錄總表
        ══════════════════════════════════════ */}
                {!error && activeTab === 'points' && (
                    <div>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h2 className="text-lg font-semibold text-gray-800">第二季積分總表</h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    自動從「積分紀錄總表(第二季)」分頁擷取。支援上下、左右滑動，首列與首欄已凍結。
                                </p>
                            </div>

                            <div className="overflow-auto" style={{ maxHeight: '72vh' }}>
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-gray-500 space-y-3">
                                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                                        <p>資料載入中...</p>
                                    </div>
                                ) : pointsData.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-gray-500 space-y-2">
                                        <i data-lucide="inbox" className="h-12 w-12 text-gray-300"></i>
                                        <p>查無積分資料</p>
                                    </div>
                                ) : (
                                    <table className="text-left border-collapse" style={{ minWidth: 'max-content', width: '100%' }}>
                                        <thead className="sticky top-0 z-20">
                                            <tr className="bg-indigo-600 text-white text-sm">
                                                {pointsHeaders.map((header, idx) => (
                                                    <th
                                                        key={idx}
                                                        className={`px-4 py-3 font-semibold border-b border-r border-indigo-500 whitespace-nowrap tracking-wide
                              ${idx === 0 ? 'sticky left-0 bg-indigo-700 z-30 min-w-[100px]' : 'text-center min-w-[70px]'}`}
                                                    >
                                                        {header || ''}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pointsData.map((row, rowIdx) => (
                                                <tr
                                                    key={rowIdx}
                                                    className={`group transition-colors ${rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-indigo-50`}
                                                >
                                                    {row.map((cell, cellIdx) => (
                                                        <td
                                                            key={cellIdx}
                                                            className={`px-4 py-2.5 text-sm border-b border-r border-gray-100 whitespace-nowrap
                                ${cellIdx === 0
                                                                    ? `sticky left-0 z-10 font-semibold text-gray-800 border-r-2 border-r-gray-200
                                     shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]
                                     ${rowIdx % 2 === 0 ? 'bg-white group-hover:bg-indigo-50' : 'bg-gray-50 group-hover:bg-indigo-50'}`
                                                                    : 'text-center text-gray-700'
                                                                }`}
                                                        >
                                                            {cell !== '' && cell !== null && cell !== undefined ? cell : <span className="text-gray-300">—</span>}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

setTimeout(() => {
    if (window.lucide) window.lucide.createIcons();
}, 100);

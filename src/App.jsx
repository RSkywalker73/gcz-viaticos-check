import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
    Search,
    BarChart3,
    FileSpreadsheet,
    UploadCloud,
    User,
    Filter,
    DollarSign,
    Calendar,
    CheckCircle,
    AlertCircle,
    Lock,
    LogOut,
    X
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LabelList
} from 'recharts';

// Custom label that renders an emoji on top of each bar
const EmojiBarLabel = ({ x, y, width, value, emoji }) => {
    if (!value || value <= 0) return null;
    return (
        <text x={x + width / 2} y={y - 4} textAnchor="middle" fontSize={11}>
            {emoji}
        </text>
    );
};

// Helper: fill gaps between first and last month with zero-value entries
const fillMonthGaps = (records) => {
    if (records.length === 0) return records;

    // Parse "DD/MM/YYYY" to a { year, month } object, also try "YYYY-MM"
    const parseMonth = (mesStr) => {
        if (!mesStr) return null;
        // DD/MM/YYYY
        const parts = mesStr.split('/');
        if (parts.length === 3) {
            return { month: parseInt(parts[1], 10), year: parseInt(parts[2], 10) };
        }
        // YYYY-MM
        const parts2 = mesStr.split('-');
        if (parts2.length >= 2) {
            return { month: parseInt(parts2[1], 10), year: parseInt(parts2[0], 10) };
        }
        return null;
    };

    const toKey = (y, m) => `${y}-${String(m).padStart(2, '0')}`;

    // Build a map of existing month keys
    const existingMap = new Map();
    records.forEach(r => {
        const p = parseMonth(r.mes);
        if (p) existingMap.set(toKey(p.year, p.month), r);
    });

    const first = parseMonth(records[0].mes);
    const last = parseMonth(records[records.length - 1].mes);
    if (!first || !last) return records;

    const result = [];
    let y = first.year, m = first.month;
    while (y < last.year || (y === last.year && m <= last.month)) {
        const key = toKey(y, m);
        if (existingMap.has(key)) {
            result.push(existingMap.get(key));
        } else {
            // Build a placeholder using info from the first record
            const template = records[0];
            const formattedMes = `01/${String(m).padStart(2, '0')}/${y}`;
            result.push({
                mes: formattedMes,
                dni: template.dni,
                nombre: template.nombre,
                staff: template.staff,
                sitio: template.sitio || '',
                estado: template.estado || '',
                movilidad: 0,
                viaticos: 0,
            });
        }
        m++;
        if (m > 12) { m = 1; y++; }
    }
    return result;
};

// --- COMPONENTES AUXILIARES ---

// Tarjeta más compacta
const CompactCard = ({ title, value, subtext, icon: Icon, colorClass }) => (
    <div className="bg-white px-4 py-3 rounded-lg shadow-sm border border-slate-200 flex items-center space-x-3">
        <div className={`p-2 rounded-md ${colorClass} bg-opacity-10 shrink-0`}>
            <Icon className={`w-5 h-5 ${colorClass.replace('bg-', 'text-')}`} />
        </div>
        <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide truncate">{title}</p>
            <h3 className="text-lg font-bold text-slate-800 leading-tight">{value}</h3>
            {subtext && <p className="text-[10px] text-slate-400 truncate">{subtext}</p>}
        </div>
    </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }) => {
    const baseStyle = "px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-200 flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";
    const variants = {
        primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm focus:ring-blue-500",
        secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 focus:ring-slate-200",
        ghost: "text-slate-600 hover:bg-slate-100 focus:ring-slate-200",
    };
    return (
        <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
            {children}
        </button>
    );
};

// --- PANTALLAS ---

const AdminModal = ({ onClose, onUploadSuccess }) => {
    const [password, setPassword] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('idle');
    const [uploadMessage, setUploadMessage] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === 'admin123') setIsAuthenticated(true);
        else alert('Clave incorrecta');
    };

    const handleFile = async (files) => {
        if (files && files[0]) {
            const file = files[0];
            setUploadStatus('uploading');

            const formData = new FormData();
            formData.append('file', file);
            formData.append('password', 'admin123'); // Send auth token/password again for backend verification

            try {
                const res = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });

                let result;
                const contentType = res.headers.get("content-type");

                if (contentType && contentType.includes("application/json")) {
                    result = await res.json();
                } else {
                    const text = await res.text();
                    console.error("Non-JSON response:", text);
                    throw new Error(`Server Error (${res.status}): ${res.statusText}`);
                }

                if (!res.ok) {
                    throw new Error(result.error || `Upload failed with status ${res.status}`);
                }

                setUploadStatus('success');
                setUploadMessage(`Success! ${result.count || ''} records processed.`);

                setTimeout(() => {
                    onUploadSuccess();
                }, 1500);

            } catch (error) {
                console.error("Upload Error Details:", error);
                setUploadStatus('error');
                setUploadMessage(error.message || 'Error uploading file.');
                setTimeout(() => setUploadStatus('idle'), 6000);
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Administración
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                </div>

                <div className="p-6">
                    {!isAuthenticated ? (
                        <form onSubmit={handleLogin} className="space-y-4">
                            <p className="text-sm text-slate-600">Ingresa la clave para gestionar el dataset.</p>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Contraseña..."
                                autoFocus
                            />
                            <Button type="submit" className="w-full">Ingresar</Button>
                        </form>
                    ) : (
                        <div className="text-center">
                            {uploadStatus === 'idle' && (
                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 hover:bg-slate-50 transition-colors cursor-pointer relative">
                                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFile(e.target.files)} accept=".csv,.xlsx" />
                                    <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                                    <p className="text-sm font-medium text-slate-700">Click o arrastrar archivo</p>
                                    <p className="text-xs text-slate-400 mt-1">.xlsx o .csv</p>
                                </div>
                            )}
                            {uploadStatus === 'uploading' && <p className="text-blue-600 font-medium py-8">Procesando...</p>}
                            {uploadStatus === 'success' && (
                                <div className="py-4">
                                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                    <p className="font-bold text-slate-800">¡Actualizado!</p>
                                    <p className="text-xs text-slate-500">{uploadMessage}</p>
                                </div>
                            )}
                            {uploadStatus === 'error' && (
                                <div className="py-4">
                                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                                    <p className="font-bold text-slate-800">Error</p>
                                    <p className="text-xs text-red-500">{uploadMessage}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- COMPONENTE DASHBOARD COMPACTO ---
const CompactDashboard = ({ personDni, data }) => {
    const [filterMonths, setFilterMonths] = useState(12);
    const [showViaticos, setShowViaticos] = useState(true);
    const [showMovilidad, setShowMovilidad] = useState(true);

    const personRecords = useMemo(() => {
        const parseSortDate = (mesStr) => {
            if (!mesStr) return 0;
            const parts = mesStr.split('/');
            if (parts.length === 3) {
                // Return YYYYMMDD style number for comparison
                return parseInt(parts[2], 10) * 10000 + parseInt(parts[1], 10) * 100 + parseInt(parts[0], 10);
            }
            return 0;
        };
        return data.filter(r => r.dni === personDni).sort((a, b) => parseSortDate(a.mes) - parseSortDate(b.mes));
    }, [personDni, data]);

    const personInfo = personRecords[0] || { nombre: 'Desconocido', dni: personDni, staff: '-' };

    const chartData = useMemo(() => {
        let processed = fillMonthGaps([...personRecords]);
        if (filterMonths !== 'all') processed = processed.slice(-filterMonths);
        return processed;
    }, [personRecords, filterMonths]);

    const totals = useMemo(() => {
        return chartData.reduce((acc, curr) => ({
            viaticos: acc.viaticos + (curr.viaticos || 0),
            movilidad: acc.movilidad + (curr.movilidad || 0),
            mesesConViaticos: acc.mesesConViaticos + ((curr.viaticos > 0 || curr.movilidad > 0) ? 1 : 0)
        }), { viaticos: 0, movilidad: 0, mesesConViaticos: 0 });
    }, [chartData]);

    if (!personDni) return null;

    return (
        <div className="animate-in fade-in slide-in-from-top-4 duration-300 space-y-4">
            {/* 1. Header Persona + Filtros (Fila Única) */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="bg-blue-100 p-2 rounded-full text-blue-600 shrink-0">
                        <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-800 leading-none truncate">{personInfo.nombre}</h2>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{personInfo.dni}</span>
                            <span>•</span>
                            <span className="truncate">{personInfo.staff}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-md w-full sm:w-auto justify-between sm:justify-end">
                    <select
                        className="bg-transparent border-none text-xs font-medium text-slate-600 focus:ring-0 cursor-pointer py-1 pl-2 pr-6"
                        value={filterMonths}
                        onChange={(e) => setFilterMonths(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                    >
                        <option value={6}>6 meses</option>
                        <option value={12}>12 meses</option>
                        <option value={24}>24 meses</option>
                        <option value="all">Histórico</option>
                    </select>
                    <div className="h-4 w-px bg-slate-300"></div>
                    <label className="flex items-center space-x-1.5 px-2 py-1 cursor-pointer select-none">
                        <input type="checkbox" checked={showViaticos} onChange={e => setShowViaticos(e.target.checked)} className="rounded text-blue-600 w-3 h-3 focus:ring-0" />
                        <span className="text-xs text-slate-600">Viáticos</span>
                    </label>
                    <label className="flex items-center space-x-1.5 px-2 py-1 cursor-pointer select-none">
                        <input type="checkbox" checked={showMovilidad} onChange={e => setShowMovilidad(e.target.checked)} className="rounded text-emerald-600 w-3 h-3 focus:ring-0" />
                        <span className="text-xs text-slate-600">Movilidad</span>
                    </label>
                </div>
            </div>

            {/* 2. Tarjetas KPI */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <CompactCard
                    title="Total Viáticos"
                    value={`S/ ${totals.viaticos.toLocaleString()}`}
                    icon={DollarSign}
                    colorClass="bg-blue-600 text-blue-600"
                />
                <CompactCard
                    title="Total Movilidad"
                    value={`S/ ${totals.movilidad.toLocaleString()}`}
                    icon={DollarSign}
                    colorClass="bg-emerald-500 text-emerald-500"
                />
                <CompactCard
                    title="Meses c/ Viaje"
                    value={totals.mesesConViaticos}
                    subtext="Meses > 0"
                    icon={Calendar}
                    colorClass="bg-amber-500 text-amber-500"
                />
                <CompactCard
                    title="Último Registro"
                    value={chartData[chartData.length - 1]?.mes || '-'}
                    icon={CheckCircle}
                    colorClass="bg-purple-500 text-purple-500"
                />
            </div>

            {/* 3. Gráfico y Tabla (Grid Compacto) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Gráfico (Ocupa 2 columnas en pantallas grandes) */}
                <div className="lg:col-span-2 bg-white p-4 rounded-lg border border-slate-200 shadow-sm h-[300px]">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Evolución</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={chartData} margin={{ top: 20, right: 5, left: -10, bottom: 0 }} barGap={2} barCategoryGap="30%">
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="mes" tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} tickFormatter={(v) => `S/${v}`} />
                            <Tooltip
                                cursor={{ fill: '#f1f5f9' }}
                                contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #cbd5e1', padding: '10px', fontWeight: 500 }}
                            />
                            <Legend iconSize={10} wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '10px' }} />
                            {showViaticos && (
                                <Bar name="🍽️🏠 Viáticos" dataKey="viaticos" fill="#2563eb" radius={[3, 3, 0, 0]} maxBarSize={28}>
                                    <LabelList content={<EmojiBarLabel emoji="🍽️🏠" />} position="top" />
                                </Bar>
                            )}
                            {showMovilidad && (
                                <Bar name="🚕 Movilidad" dataKey="movilidad" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={28}>
                                    <LabelList content={<EmojiBarLabel emoji="🚕" />} position="top" />
                                </Bar>
                            )}
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Tabla (Ocupa 1 columna) */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm flex flex-col h-[300px]">
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Detalle</h3>
                    </div>
                    <div className="overflow-y-auto flex-1 p-0 scrollbar-thin">
                        <table className="w-full text-xs text-left text-slate-600">
                            <thead className="text-[10px] text-slate-400 uppercase bg-slate-50 sticky top-0">
                                <tr>
                                    <th className="px-3 py-2">Mes</th>
                                    <th className="px-3 py-2 hidden sm:table-cell">Sitio</th>
                                    <th className="px-3 py-2 hidden sm:table-cell">Estado</th>
                                    <th className="px-3 py-2 text-right">Viat.</th>
                                    <th className="px-3 py-2 text-right">Mov.</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {[...chartData].reverse().map((row, i) => (
                                    <tr key={i} className="hover:bg-slate-50">
                                        <td className="px-3 py-2 font-medium text-slate-700">{row.mes}</td>
                                        <td className="px-3 py-2 hidden sm:table-cell text-slate-500 truncate max-w-[100px]" title={row.sitio}>{row.sitio}</td>
                                        <td className="px-3 py-2 hidden sm:table-cell text-slate-500">
                                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${row.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                                {row.estado}
                                            </span>
                                        </td>
                                        <td className={`px-3 py-2 text-right font-mono ${row.viaticos > 0 ? 'text-blue-600 font-bold' : 'text-slate-300'}`}>
                                            {row.viaticos ? row.viaticos.toLocaleString() : '-'}
                                        </td>
                                        <td className={`px-3 py-2 text-right font-mono ${row.movilidad > 0 ? 'text-emerald-600 font-bold' : 'text-slate-300'}`}>
                                            {row.movilidad ? row.movilidad.toLocaleString() : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- APP PRINCIPAL ---

export default function App() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDni, setSelectedDni] = useState(null);
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const [showAdmin, setShowAdmin] = useState(false);
    const inputRef = useRef(null);
    const suggestionsRef = useRef(null);

    // Fetch initial data
    const loadData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/data');
            const json = await res.json();
            setData(Array.isArray(json) ? json : []);
        } catch (err) {
            console.error("Failed to load data", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Lógica de búsqueda
    useEffect(() => {
        if (query.length < 1) {
            setSuggestions([]);
            return;
        }
        const uniqueUsers = new Map();
        data.forEach(row => {
            if (!uniqueUsers.has(row.dni)) {
                const searchStr = `${row.nombre} ${row.dni}`.toLowerCase();
                if (searchStr.includes(query.toLowerCase())) {
                    uniqueUsers.set(row.dni, row);
                }
            }
        });
        setSuggestions(Array.from(uniqueUsers.values()).slice(0, 5));
    }, [query, data]);

    const handleSelect = (dni, name) => {
        setSelectedDni(dni);
        setQuery(name); // Ponemos el nombre en el input para feedback visual
        setSuggestions([]); // Ocultamos lista
        inputRef.current?.blur(); // Quitamos foco para ver resultados
    };

    // Reset highlighted index when suggestions change
    useEffect(() => {
        setHighlightedIndex(0);
    }, [suggestions]);

    const handleKeyDown = (e) => {
        if (suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex(prev => Math.min(prev + 1, suggestions.length - 1));
            // Scroll into view
            setTimeout(() => {
                suggestionsRef.current?.querySelectorAll('li')[Math.min(highlightedIndex + 1, suggestions.length - 1)]?.scrollIntoView({ block: 'nearest' });
            }, 0);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const selected = suggestions[highlightedIndex];
            if (selected) {
                handleSelect(selected.dni, selected.nombre);
            }
        } else if (e.key === 'Escape') {
            setSuggestions([]);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 pb-8">

            {/* 1. TOP BAR + SEARCH (Fijo arriba) */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
                <div className="max-w-5xl mx-auto px-4 py-3">
                    <div className="flex flex-col sm:flex-row items-center gap-4">

                        {/* Logo */}
                        <div className="flex items-center shrink-0 cursor-pointer" onClick={() => { setSelectedDni(null); setQuery(''); }}>
                            <div className="bg-blue-600 p-1.5 rounded-md mr-2">
                                <BarChart3 className="h-4 w-4 text-white" />
                            </div>
                            <span className="font-bold text-lg text-slate-800 tracking-tight">CGOII - <span className="text-blue-600">Consulta Viáticos</span></span>
                        </div>

                        {/* Buscador Central (Compacto) */}
                        <div className="flex-1 w-full relative">
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500" />
                                </div>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="Buscar colaborador (Enter para seleccionar)..."
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                />
                                {query && (
                                    <button onClick={() => { setQuery(''); setSelectedDni(null); }} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>

                            {/* Dropdown de Sugerencias */}
                            {suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-md shadow-xl border border-slate-100 overflow-hidden z-50">
                                    <ul ref={suggestionsRef} className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
                                        {suggestions.map((p, idx) => (
                                            <li key={p.dni}>
                                                <button
                                                    onClick={() => handleSelect(p.dni, p.nombre)}
                                                    onMouseEnter={() => setHighlightedIndex(idx)}
                                                    className={`w-full text-left px-4 py-2 flex items-center justify-between group transition-colors ${idx === highlightedIndex ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <div>
                                                        <p className={`font-medium text-sm ${idx === highlightedIndex ? 'text-blue-700' : 'text-slate-800 group-hover:text-blue-600'}`}>{p.nombre}</p>
                                                        <p className="text-xs text-slate-400">{p.dni}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {idx === highlightedIndex && <span className="text-[10px] text-blue-400 font-medium px-1.5 py-0.5 border border-blue-200 rounded bg-white">Enter ↵</span>}
                                                        <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded">{p.staff}</span>
                                                    </div>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Botón Admin */}
                        <div className="shrink-0">
                            <button onClick={() => setShowAdmin(true)} className="text-slate-400 hover:text-slate-600 text-sm font-medium flex items-center gap-1 transition-colors">
                                <Lock className="w-3 h-3" /> <span className="hidden sm:inline">Admin</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. CONTENIDO PRINCIPAL */}
            <main className="max-w-5xl mx-auto px-4 pt-6">
                {loading ? (
                    <div className="flex justify-center py-20 text-slate-400">Loading data...</div>
                ) : selectedDni ? (
                    <CompactDashboard personDni={selectedDni} data={data} />
                ) : (
                    /* Empty State (Instrucciones) */
                    <div className="flex flex-col items-center justify-center py-20 text-slate-300 select-none">
                        <Search className="w-16 h-16 mb-4 opacity-50" />
                        <p className="text-lg font-medium text-slate-400">Comienza buscando a una persona</p>
                        <p className="text-sm">Escribe arriba y presiona Enter</p>
                        <p className="text-xs mt-4 text-slate-200">{data.length} registros cargados</p>
                    </div>
                )}
            </main>

            {/* Modal Admin */}
            {showAdmin && <AdminModal onClose={() => setShowAdmin(false)} onUploadSuccess={() => { loadData(); setShowAdmin(false); }} />}

        </div>
    );
}

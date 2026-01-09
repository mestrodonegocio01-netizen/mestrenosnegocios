
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Activity, Server, Database, Globe, ShieldCheck, 
    AlertTriangle, CheckCircle, X as XIcon, RefreshCw, 
    Cpu, HardDrive, Wifi, Zap, Clock, Users, DollarSign,
    LockClosed, BarChart3, Terminal, Brain, Link as LinkIcon, Mail,
    Coins, UserCog, Table, Pencil, Robot, Film, FileText, Image, Search,
    Trophy, TrendingUp, PieChart, Mic, Layers, ArrowLeft, ShieldAlert,
    Instagram, Tiktok, Facebook, Youtube, ShoppingBag
} from '../components/Icons';
import Card from '../components/Card';
import Button from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { getUsageLimit, updateUsageLimit, toggleEmergencyStop, resetCurrentUsage, getAppProducts } from '../services/mockFirebase';
import { AppProduct, UsageLimit } from '../types';

// --- MOCK DATA TYPES ---
interface HealthMetric {
    id: string;
    label: string;
    value: string | number;
    unit?: string;
    status: 'good' | 'warning' | 'critical';
    trend?: 'up' | 'down' | 'stable';
    details?: any;
}

// --- SUB-COMPONENTS ---

const StatusBadge: React.FC<{ status: 'good' | 'warning' | 'critical' }> = ({ status }) => {
    const colors = {
        good: 'bg-green-500/20 text-green-400 border-green-500/30',
        warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        critical: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase flex items-center gap-1 ${colors[status]}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status === 'good' ? 'bg-green-500' : status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`}></span>
            {status === 'good' ? 'Normal' : status === 'warning' ? 'Atenção' : 'Crítico'}
        </span>
    );
};

const DetailedModal: React.FC<{ isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[200] p-4">
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-800 w-full max-w-5xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900/50 rounded-t-2xl">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className="w-6 h-6 text-brand-primary"/> {title}
                    </h3>
                    <button onClick={onClose}><XIcon className="w-6 h-6 text-gray-400 hover:text-white"/></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-gray-900/30">
                    {children}
                </div>
            </motion.div>
        </div>
    );
};

const MetricCard: React.FC<{ 
    title: string, 
    icon: React.ReactNode, 
    metrics: HealthMetric[], 
    onClick: () => void,
    color?: string
}> = ({ title, icon, metrics, onClick, color = "text-brand-primary" }) => {
    return (
        <div 
            onClick={onClick}
            className="bg-gray-800 border border-gray-700 rounded-xl p-5 hover:border-brand-primary/50 transition-all cursor-pointer group shadow-lg hover:shadow-brand-primary/5 relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg bg-gray-900 border border-gray-700 ${color}`}>
                        {icon}
                    </div>
                    <h3 className="font-bold text-white text-sm uppercase tracking-wide">{title}</h3>
                </div>
                {metrics.some(m => m.status === 'critical') ? (
                    <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse"/>
                ) : metrics.some(m => m.status === 'warning') ? (
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                ) : (
                    <CheckCircle className="w-5 h-5 text-green-500 opacity-50"/>
                )}
            </div>

            <div className="space-y-3 relative z-10">
                {metrics.map((m, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">{m.label}</span>
                        <div className="flex items-center gap-2">
                            <span className={`font-mono font-bold ${m.status === 'critical' ? 'text-red-400' : m.status === 'warning' ? 'text-yellow-400' : 'text-white'}`}>
                                {m.value}{m.unit}
                            </span>
                            {/* Simple Sparkline Mock */}
                            <div className="w-12 h-1 bg-gray-700 rounded-full overflow-hidden flex items-end">
                                <div className={`w-full ${m.status === 'good' ? 'bg-green-500' : m.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}`} style={{height: `${Math.random() * 60 + 40}%`}}></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="mt-4 pt-3 border-t border-gray-700/50 flex justify-between items-center text-[10px] text-gray-500 uppercase font-bold tracking-wider">
                <span>Tempo Real</span>
                <span className="group-hover:text-brand-primary transition-colors">Ver Detalhes →</span>
            </div>
        </div>
    );
};

// --- WIDGETS ---

const SocialGrowthWidget: React.FC = () => {
    const [selectedProduct, setSelectedProduct] = useState('');
    const [timeframe, setTimeframe] = useState<'1w' | '1m' | '3m' | '6m' | '1y'>('1m');
    const [products, setProducts] = useState<AppProduct[]>([]);
    
    useEffect(() => {
        getAppProducts().then(prods => {
            setProducts(prods);
            if (prods.length > 0 && !selectedProduct) {
                setSelectedProduct(prods[0].name);
            }
        });
    }, []);

    // Mock Data Generator based on Timeframe and Product
    const socialData = useMemo(() => {
        // Multiplier based on timeframe
        let mul = 1;
        switch(timeframe) {
            case '1w': mul = 0.25; break;
            case '1m': mul = 1; break;
            case '3m': mul = 3; break;
            case '6m': mul = 6; break;
            case '1y': mul = 12; break;
        }

        // Generate username based on product to simulate API fetching connected accounts
        const safeProductName = selectedProduct.toLowerCase().replace(/\s+/g, '.');
        const usernameBase = safeProductName ? `@${safeProductName}` : '@conta.exemplo';

        return [
            { 
                platform: 'TikTok', 
                icon: <Tiktok className="w-5 h-5 text-white"/>, 
                color: 'bg-black border-gray-600',
                username: usernameBase + '.oficial', 
                followers: `+${Math.floor(127 * mul)}k`, 
                metric: `+${(1.8 * mul).toFixed(1)}M views`,
                growth: 12
            },
            { 
                platform: 'Instagram', 
                icon: <Instagram className="w-5 h-5 text-pink-500"/>, 
                color: 'bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-500 border-pink-500/50',
                username: usernameBase, 
                followers: `+${Math.floor(89 * mul)}k`, 
                metric: `+${Math.floor(890 * mul)}k alcance`,
                growth: 8
            },
            { 
                platform: 'Facebook', 
                icon: <Facebook className="w-5 h-5 text-blue-500"/>, 
                color: 'bg-blue-900/30 border-blue-500',
                username: usernameBase + '.fb', 
                followers: `+${Math.floor(81 * mul)}k`, 
                metric: `+${Math.floor(810 * mul)}k alcance`,
                growth: 7
            },
            { 
                platform: 'YouTube', 
                icon: <Youtube className="w-5 h-5 text-red-500"/>, 
                color: 'bg-red-900/30 border-red-500',
                username: 'Canal ' + selectedProduct, 
                followers: `+${Math.floor(41 * mul)}k`, 
                metric: `+${(2.1 * mul).toFixed(1)}M horas`,
                growth: 15
            },
            { 
                platform: 'Kwai', 
                icon: <span className="w-5 h-5 flex items-center justify-center font-black text-orange-500 bg-white rounded-full text-xs">K</span>, 
                color: 'bg-orange-900/30 border-orange-500',
                username: usernameBase + '.kwai', 
                followers: `+${Math.floor(68 * mul)}k`, 
                metric: `+${(1.4 * mul).toFixed(1)}M views`,
                growth: 22
            }
        ];
    }, [timeframe, selectedProduct]);

    return (
        <Card className="p-6 border border-brand-primary/50 bg-gray-800 shadow-2xl relative overflow-hidden mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-brand-primary/20 rounded-xl border border-brand-primary/30">
                        <TrendingUp className="w-6 h-6 text-brand-primary"/>
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-white uppercase tracking-tight">Crescimento das Redes Sociais</h3>
                        <p className="text-gray-400 text-xs">API Conectada: Recuperando métricas em tempo real das plataformas.</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-end">
                    
                    {/* Explicit Product Selector */}
                    <div className="flex flex-col w-full sm:w-auto">
                        <label className="text-[10px] font-black text-brand-primary uppercase mb-1 ml-1 tracking-wider">
                            Selecionar Produto
                        </label>
                        <div className="relative min-w-[240px]">
                            <ShoppingBag className="w-4 h-4 text-brand-primary absolute left-3 top-3"/>
                            <select 
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg py-2.5 pl-10 pr-4 text-white text-sm font-bold uppercase focus:border-brand-primary outline-none appearance-none cursor-pointer hover:bg-gray-800 transition-colors shadow-lg"
                                value={selectedProduct}
                                onChange={e => setSelectedProduct(e.target.value)}
                            >
                                <option value="" disabled>Escolha um produto...</option>
                                {products.length === 0 && <option>Carregando produtos...</option>}
                                {products.map(p => (
                                    <option key={p.id} value={p.name}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Timeframe Selector */}
                    <div className="flex bg-gray-900 rounded-lg p-1 border border-gray-700 h-[42px] items-center">
                        {[
                            {id: '1w', label: 'Semana'},
                            {id: '1m', label: 'Mês'},
                            {id: '3m', label: '3 Meses'},
                            {id: '6m', label: '6 Meses'},
                            {id: '1y', label: '1 Ano'},
                        ].map(t => (
                            <button
                                key={t.id}
                                onClick={() => setTimeframe(t.id as any)}
                                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${timeframe === t.id ? 'bg-brand-primary text-black shadow' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="w-full h-px bg-gray-700 mb-6"></div>

            {/* Social Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 relative z-10">
                {socialData.map((social, idx) => (
                    <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-gray-900/50 rounded-xl p-4 border border-gray-700 hover:border-brand-primary/30 transition-all group relative overflow-hidden"
                    >
                        {/* Connection status indicator */}
                        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_5px_#22c55e]"></div>

                        <div className="flex justify-between items-start mb-3">
                            <div className={`p-2 rounded-lg border ${social.platform === 'Instagram' ? 'bg-gradient-to-tr from-yellow-900/20 via-pink-900/20 to-purple-900/20 border-pink-500/30' : social.color.includes('bg-') ? social.color.replace('bg-', 'bg-').replace('border-', 'border-').split(' ')[0]+'/20 '+social.color.split(' ')[1]+'/30' : 'bg-gray-800 border-gray-600'}`}>
                                {social.icon}
                            </div>
                            <span className="text-[10px] text-green-400 font-bold bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20 mr-2">
                                +{social.growth}%
                            </span>
                        </div>
                        
                        <div className="mb-2">
                            <p className="text-gray-500 text-[10px] uppercase font-bold">{social.platform}</p>
                            <p className="text-white font-bold text-sm truncate" title={social.username}>{social.username}</p>
                        </div>

                        <div className="space-y-1 pt-2 border-t border-gray-700/50">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400">Seguidores</span>
                                <span className="text-white font-bold">{social.followers}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400">Engajamento</span>
                                <span className="text-brand-primary font-bold">{social.metric}</span>
                            </div>
                        </div>
                        
                        {/* Mini Chart Mock */}
                        <div className="mt-3 flex items-end gap-1 h-6 opacity-30 group-hover:opacity-100 transition-opacity">
                            {[40, 60, 45, 80, 55, 90, 70].map((h, i) => (
                                <div key={i} className="flex-1 bg-brand-primary rounded-t-sm" style={{height: `${h}%`}}></div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>
        </Card>
    );
};

const AiRoiWidget: React.FC = () => {
    // Generate mock data for the last 14 days
    const data = useMemo(() => {
        return Array.from({ length: 14 }).map((_, i) => {
            const cost = Math.floor(Math.random() * 500) + 200; // Custo entre 200 e 700
            const revenue = cost * (Math.random() * 5 + 8); // Retorno entre 8x e 13x o custo
            return {
                day: `Dia ${i + 1}`,
                cost,
                revenue: Math.floor(revenue)
            };
        });
    }, []);

    const totalCost = data.reduce((acc, item) => acc + item.cost, 0);
    const totalRevenue = data.reduce((acc, item) => acc + item.revenue, 0);
    const multiplier = (totalRevenue / totalCost).toFixed(2);
    const maxVal = Math.max(...data.map(d => d.revenue));

    return (
        <Card className="p-6 border border-gray-700 bg-gray-800 relative overflow-hidden shadow-xl mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-green-500/10 rounded-xl border border-green-500/20">
                        <TrendingUp className="w-6 h-6 text-green-500"/>
                    </div>
                    <div>
                        <h3 className="text-lg font-black text-white uppercase tracking-tight">ROI da Inteligência Artificial</h3>
                        <p className="text-gray-400 text-xs">Faturamento Gerado vs. Custo Operacional (Últimos 14 dias)</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4 mt-4 md:mt-0">
                    <div className="text-right">
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Investimento (Custo IA)</p>
                        <p className="text-red-400 font-bold font-mono">R$ {totalCost.toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="h-8 w-px bg-gray-700"></div>
                    <div className="text-right">
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Faturamento (Atribuído)</p>
                        <p className="text-green-400 font-bold font-mono">R$ {totalRevenue.toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="h-8 w-px bg-gray-700"></div>
                    <div className="bg-green-500/20 px-3 py-1 rounded-lg border border-green-500/30 text-center">
                        <p className="text-[10px] text-green-300 uppercase font-bold">ROI</p>
                        <p className="text-xl font-black text-green-400">{multiplier}x</p>
                    </div>
                </div>
            </div>

            {/* CHART AREA */}
            <div className="relative h-64 w-full bg-gray-900/50 rounded-xl border border-gray-700 p-4 flex items-end justify-between gap-2">
                {/* Y-Axis Grid Lines (Visual only) */}
                <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-20">
                    <div className="w-full border-t border-gray-500 dashed"></div>
                    <div className="w-full border-t border-gray-500 dashed"></div>
                    <div className="w-full border-t border-gray-500 dashed"></div>
                    <div className="w-full border-t border-gray-500 dashed"></div>
                </div>

                {data.map((item, idx) => (
                    <div key={idx} className="flex-1 flex flex-col justify-end items-center group h-full relative z-10">
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-gray-600 p-2 rounded text-[10px] z-20 pointer-events-none whitespace-nowrap shadow-xl">
                            <p className="text-gray-400 mb-1">{item.day}</p>
                            <p className="text-green-400 font-bold">Fat: R$ {item.revenue}</p>
                            <p className="text-red-400 font-bold">Custo: R$ {item.cost}</p>
                            <p className="text-white mt-1 border-t border-gray-700 pt-1">Lucro: R$ {item.revenue - item.cost}</p>
                        </div>

                        {/* Revenue Bar */}
                        <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${(item.revenue / maxVal) * 100}%` }}
                            transition={{ duration: 0.8, delay: idx * 0.05 }}
                            className="w-full max-w-[30px] bg-gradient-to-t from-green-900 to-green-500 rounded-t-sm relative hover:from-green-800 hover:to-green-400 transition-colors cursor-pointer"
                        >
                            {/* Cost Bar (Overlay or Nested) - Showing cost as a portion of the bar but visually distinct */}
                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${(item.cost / item.revenue) * 100}%` }}
                                className="absolute bottom-0 w-full bg-red-500/80 rounded-b-sm border-t border-red-400/50"
                            ></motion.div>
                        </motion.div>

                        {/* Label */}
                        <span className="text-[9px] text-gray-500 mt-2 rotate-0 hidden md:block">{item.day}</span>
                    </div>
                ))}
            </div>
            
            <div className="mt-4 flex items-center justify-between text-xs">
                <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                        <span className="text-gray-400">Faturamento</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500/80 rounded-sm"></div>
                        <span className="text-gray-400">Custo API</span>
                    </div>
                </div>
                <div className="text-gray-500 italic">
                    Para cada R$ 1,00 investido em IA, o retorno médio é de <span className="text-white font-bold">R$ {multiplier}</span>.
                </div>
            </div>
        </Card>
    );
};

const AiCostWidget: React.FC = () => {
    const [usageLimit, setUsageLimit] = useState<UsageLimit | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [tempBudget, setTempBudget] = useState('');
    const [expandedDetail, setExpandedDetail] = useState<'students' | 'team' | 'auto' | null>(null);
    const [activeModal, setActiveModal] = useState<'top100' | 'toolsReport' | null>(null);

    // Chart State initialized with data
    const [selectedToolMetric, setSelectedToolMetric] = useState<'total' | 'video' | 'pages' | 'images' | 'copy' | 'email' | 'seo'>('total');
    const [chartData, setChartData] = useState<number[]>(Array.from({length: 24}, () => Math.floor(Math.random() * 40 + 30)));

    useEffect(() => {
        const fetchLimit = async () => {
            const limit = await getUsageLimit();
            setUsageLimit(limit);
            if (!isEditing) setTempBudget(limit.monthly_limit.toString());
        };
        fetchLimit();
        const interval = setInterval(fetchLimit, 3000); 
        return () => clearInterval(interval);
    }, [isEditing]);

    useEffect(() => {
        const generateData = () => Array.from({length: 24}, () => Math.floor(Math.random() * 50 + 20));
        setChartData(generateData());
    }, [selectedToolMetric]);

    useEffect(() => {
        const interval = setInterval(() => {
             setChartData(prev => {
                 if (prev.length === 0) return Array.from({length: 24}, () => 30);
                 return prev.map(val => {
                     const direction = Math.random() > 0.5 ? 1 : -1;
                     const amount = Math.floor(Math.random() * 8);
                     let newValue = val + (direction * amount);
                     return Math.min(95, Math.max(10, newValue));
                 });
             })
        }, 800); 
        return () => clearInterval(interval);
    }, []);

    if (!usageLimit) return <div className="p-6 bg-gray-800 rounded-xl animate-pulse h-64"></div>;

    const percentage = Math.min(100, (usageLimit.current_usage / usageLimit.monthly_limit) * 100);
    const isBlocked = usageLimit.current_usage >= usageLimit.monthly_limit || usageLimit.emergency_stop;
    const isWarning = percentage >= 95;

    const getStatusColor = () => {
        if (usageLimit.emergency_stop) return 'bg-red-600';
        if (percentage >= 100) return 'bg-red-600';
        if (percentage >= 95) return 'bg-yellow-500';
        return 'bg-brand-primary';
    };

    const handleSaveBudget = async () => {
        const val = parseFloat(tempBudget);
        if (isNaN(val) || val <= 0) return toast.error("Valor inválido");
        await updateUsageLimit(val);
        setIsEditing(false);
        toast.success("Teto de gastos atualizado!");
    };

    const handleEmergencyStop = async () => {
        if (usageLimit.emergency_stop) {
             if(confirm("Deseja reativar o sistema de IA? As cobranças voltarão a ocorrer.")) {
                await toggleEmergencyStop(false);
                toast.success("Sistema reativado.");
             }
        } else {
            if(confirm("PARAR TODAS AS IAs AGORA? Isso bloqueará imediatamente o uso para todos os alunos.")) {
                await toggleEmergencyStop(true);
                toast.error("SISTEMA BLOQUEADO MANUALMENTE.");
            }
        }
    };

    const handleReset = async () => {
        if(confirm("Zerar contador de uso do mês? Certifique-se que o ciclo de faturamento virou.")) {
            await resetCurrentUsage();
            toast.success("Ciclo resetado.");
        }
    };

    const topStudents = Array.from({length: 20}, (_, i) => ({
        id: i,
        name: `Aluno ${['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira'][i%5]} ${i+1}`,
        spent: (Math.random() * 400 + 100).toFixed(2),
        plan: ['Elite', 'Pro', 'Básico'][i%3],
        favoriteTool: ['Kwai Viral', 'Copy Ads', 'Logo Gen'][i%3]
    })).sort((a,b) => parseFloat(b.spent) - parseFloat(a.spent));

    const getChartColor = () => {
        switch(selectedToolMetric) {
            case 'video': return 'bg-red-500';
            case 'pages': return 'bg-purple-500';
            case 'images': return 'bg-pink-500';
            case 'copy': return 'bg-blue-500';
            case 'email': return 'bg-yellow-500';
            case 'seo': return 'bg-green-500';
            default: return 'bg-brand-primary';
        }
    };

    const getChartLabel = () => {
        switch(selectedToolMetric) {
            case 'video': return 'Geração de Vídeo';
            case 'pages': return 'Construtor de Páginas';
            case 'images': return 'Geração de Imagens';
            case 'copy': return 'Copywriting & Texto';
            case 'email': return 'E-mail Marketing';
            case 'seo': return 'Otimizador SEO';
            default: return 'Consumo Global';
        }
    };

    return (
        <>
            <Card className={`p-6 border ${isBlocked ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'border-gray-700'} bg-gray-800 relative overflow-hidden shadow-2xl transition-all duration-300`}>
                 <div className="absolute top-0 right-0 w-40 h-40 bg-brand-primary/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                 {isBlocked && <div className="absolute inset-0 bg-red-900/10 pointer-events-none z-0"></div>}

                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 relative z-10">
                     <div className="flex items-center gap-3">
                         <div className={`p-2.5 rounded-xl border transition-colors ${isBlocked ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'}`}>
                             <Coins className="w-6 h-6"/>
                         </div>
                         <div>
                             <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                                 Custo & Consumo IA Total
                                 {usageLimit.emergency_stop && <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded animate-pulse">PARADA DE EMERGÊNCIA</span>}
                             </h3>
                             <p className="text-gray-400 text-xs">Monitoramento Financeiro em Tempo Real</p>
                         </div>
                     </div>
                     
                     <div className="flex items-center gap-3 mt-4 md:mt-0">
                         <div className="flex items-center gap-2 bg-gray-900 p-2 rounded-lg border border-gray-700">
                            <span className="text-xs text-gray-400 uppercase font-bold">Teto Mensal:</span>
                            {isEditing ? (
                                <div className="flex items-center gap-1">
                                    <span className="text-gray-500 text-xs">R$</span>
                                    <input 
                                        className="w-20 bg-gray-800 border border-gray-600 rounded px-1 text-white text-xs font-bold outline-none"
                                        value={tempBudget}
                                        onChange={e => setTempBudget(e.target.value)}
                                        autoFocus
                                        onBlur={handleSaveBudget}
                                        onKeyDown={e => e.key === 'Enter' && handleSaveBudget()}
                                    />
                                </div>
                            ) : (
                                <div 
                                    className="flex items-center gap-2 cursor-pointer hover:bg-gray-800 px-2 rounded transition-colors group"
                                    onClick={() => { setTempBudget(usageLimit.monthly_limit.toString()); setIsEditing(true); }}
                                >
                                    <span className="text-white font-bold font-mono">R$ {usageLimit.monthly_limit.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                                    <Pencil className="w-3 h-3 text-gray-500 group-hover:text-white"/>
                                </div>
                            )}
                         </div>
                         
                         <button 
                            onClick={handleEmergencyStop}
                            className={`h-10 px-4 rounded-lg font-bold text-xs uppercase shadow-lg transition-all transform active:scale-95 border flex items-center gap-2 ${usageLimit.emergency_stop ? 'bg-green-600 border-green-500 hover:bg-green-500 text-white' : 'bg-red-600 border-red-500 hover:bg-red-500 text-white animate-pulse-slow'}`}
                            title="Botão de Segurança"
                         >
                             <ShieldAlert className="w-4 h-4"/>
                             {usageLimit.emergency_stop ? 'REATIVAR SISTEMA' : 'PARAR TUDO'}
                         </button>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
                     <div className="lg:col-span-1 flex flex-col justify-center">
                         <div className="flex justify-between items-end mb-2">
                             <span className="text-gray-400 text-xs font-bold uppercase">Consumo Atual</span>
                             <span className={`text-xs font-bold ${isBlocked ? 'text-red-500' : isWarning ? 'text-yellow-500 animate-pulse' : 'text-green-500'}`}>
                                 {percentage.toFixed(1)}% do Teto
                             </span>
                         </div>
                         <div className={`text-4xl font-black mb-4 tracking-tight transition-colors ${isBlocked ? 'text-red-500' : 'text-white'}`}>
                             R$ {usageLimit.current_usage.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                         </div>
                         <div className="w-full bg-gray-900 h-4 rounded-full overflow-hidden border border-gray-700 relative">
                             <motion.div 
                                className={`h-full ${getStatusColor()} relative`}
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1 }}
                             >
                                 <div className="absolute top-0 right-0 h-full w-1 bg-white/50 shadow-[0_0_10px_white]"></div>
                             </motion.div>
                         </div>
                         <div className="mt-3 flex justify-between text-[10px] text-gray-500 font-mono">
                             <button onClick={handleReset} className="hover:text-white underline">Resetar Ciclo</button>
                             <span>{isBlocked ? 'BLOQUEADO' : 'Operacional'}</span>
                         </div>
                         {isWarning && !isBlocked && <div className="mt-2 text-center text-xs text-yellow-500 font-bold bg-yellow-500/10 p-2 rounded border border-yellow-500/20">⚠️ Atenção: 95% do crédito consumido.</div>}
                         {isBlocked && !usageLimit.emergency_stop && <div className="mt-2 text-center text-xs text-red-500 font-bold bg-red-500/10 p-2 rounded border border-red-500/20">⛔ Limite atingido. IAs bloqueadas.</div>}
                     </div>

                     <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                         <div 
                            className={`bg-gray-900/50 p-3 rounded-xl border border-gray-700 hover:border-blue-500/50 cursor-pointer transition-all ${expandedDetail === 'students' ? 'ring-2 ring-blue-500' : ''}`}
                            onClick={() => setExpandedDetail(expandedDetail === 'students' ? null : 'students')}
                         >
                             <div className="flex justify-between items-start mb-2">
                                 <p className="text-xs text-blue-400 font-bold uppercase flex items-center gap-1"><Users className="w-3 h-3"/> Alunos</p>
                                 <span className="text-[10px] text-gray-500">~60%</span>
                             </div>
                             <p className="text-lg font-bold text-white">R$ {(usageLimit.current_usage * 0.6).toFixed(2)}</p>
                             <AnimatePresence>
                                 {expandedDetail === 'students' && (
                                     <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 pt-3 border-t border-gray-700 text-[10px] space-y-1">
                                         <div className="flex justify-between text-gray-300"><span>João Silva</span><span>R$ 12,00</span></div>
                                         <div className="flex justify-between text-gray-300"><span>Maria Oliveira</span><span>R$ 8,50</span></div>
                                         <div className="flex justify-between text-gray-300"><span>Carlos Tech</span><span>R$ 7,20</span></div>
                                         <button onClick={(e) => { e.stopPropagation(); setActiveModal('top100'); }} className="text-blue-400 hover:text-white hover:underline w-full text-left mt-2 font-bold flex items-center gap-1">Ver Top 100 →</button>
                                     </motion.div>
                                 )}
                             </AnimatePresence>
                         </div>

                         <div 
                            className={`bg-gray-900/50 p-3 rounded-xl border border-gray-700 hover:border-purple-500/50 cursor-pointer transition-all ${expandedDetail === 'team' ? 'ring-2 ring-purple-500' : ''}`}
                            onClick={() => setExpandedDetail(expandedDetail === 'team' ? null : 'team')}
                         >
                             <div className="flex justify-between items-start mb-2">
                                 <p className="text-xs text-purple-400 font-bold uppercase flex items-center gap-1"><UserCog className="w-3 h-3"/> Equipe</p>
                                 <span className="text-[10px] text-gray-500">~15%</span>
                             </div>
                             <p className="text-lg font-bold text-white">R$ {(usageLimit.current_usage * 0.15).toFixed(2)}</p>
                             <AnimatePresence>
                                 {expandedDetail === 'team' && (
                                     <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 pt-3 border-t border-gray-700 text-[10px] space-y-1">
                                         <div className="flex justify-between text-gray-300"><span>Suporte</span><span>R$ 4,20</span></div>
                                         <div className="flex justify-between text-gray-300"><span>Vendas</span><span>R$ 3,00</span></div>
                                         <div className="flex justify-between text-gray-300"><span>Admin</span><span>R$ 3,20</span></div>
                                     </motion.div>
                                 )}
                             </AnimatePresence>
                         </div>

                         <div 
                            className={`bg-gray-900/50 p-3 rounded-xl border border-gray-700 hover:border-green-500/50 cursor-pointer transition-all ${expandedDetail === 'auto' ? 'ring-2 ring-green-500' : ''}`}
                            onClick={() => setExpandedDetail(expandedDetail === 'auto' ? null : 'auto')}
                         >
                             <div className="flex justify-between items-start mb-2">
                                 <p className="text-xs text-green-400 font-bold uppercase flex items-center gap-1"><Robot className="w-3 h-3"/> Autônomo</p>
                                 <span className="text-[10px] text-gray-500">~25%</span>
                             </div>
                             <p className="text-lg font-bold text-white">R$ {(usageLimit.current_usage * 0.25).toFixed(2)}</p>
                             <AnimatePresence>
                                 {expandedDetail === 'auto' && (
                                     <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 pt-3 border-t border-gray-700 text-[10px] space-y-1.5">
                                         <div className="flex justify-between items-center text-gray-300"><span className="flex items-center gap-1.5 truncate"><Film className="w-3 h-3 text-red-500"/> Vídeos</span><span className="font-mono text-white">R$ 1.2k</span></div>
                                         <div className="flex justify-between items-center text-gray-300"><span className="flex items-center gap-1.5 truncate"><FileText className="w-3 h-3 text-blue-400"/> Copy</span><span className="font-mono text-white">R$ 450</span></div>
                                         <div className="flex justify-between items-center text-gray-300"><span className="flex items-center gap-1.5 truncate"><Image className="w-3 h-3 text-pink-500"/> Img</span><span className="font-mono text-white">R$ 680</span></div>
                                         <button onClick={(e) => { e.stopPropagation(); setActiveModal('toolsReport'); }} className="text-green-400 hover:text-white hover:underline w-full text-left mt-2 font-bold flex items-center gap-1">Relatório Completo →</button>
                                     </motion.div>
                                 )}
                             </AnimatePresence>
                         </div>
                     </div>
                 </div>
            </Card>

            <DetailedModal isOpen={activeModal === 'top100'} onClose={() => setActiveModal(null)} title="Top 100 Alunos - Maior Consumo IA">
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div>
                            <p className="text-gray-400 text-xs uppercase font-bold">Custo Total (Top 100)</p>
                            <p className="text-2xl font-black text-white">R$ 3.840,20</p>
                        </div>
                        <Button variant="secondary" className="!text-xs">Exportar CSV</Button>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-700 text-gray-300 uppercase text-xs font-bold">
                            <tr><th className="px-4 py-3">Pos</th><th className="px-4 py-3">Aluno</th><th className="px-4 py-3">Plano</th><th className="px-4 py-3">Gasto</th></tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {topStudents.map((s, idx) => (
                                <tr key={s.id} className="hover:bg-gray-700/30">
                                    <td className="px-4 py-3">{idx+1}º</td><td className="px-4 py-3 font-bold text-white">{s.name}</td><td className="px-4 py-3 text-xs">{s.plan}</td><td className="px-4 py-3 font-mono text-white">R$ {s.spent}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </DetailedModal>

            <DetailedModal isOpen={activeModal === 'toolsReport'} onClose={() => { setActiveModal(null); setSelectedToolMetric('total'); }} title="Consumo Detalhado por Ferramenta">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className={`bg-gray-900 p-5 rounded-xl border cursor-pointer transition-all ${selectedToolMetric === 'video' ? 'border-red-500 bg-red-900/10' : 'border-gray-700'}`} onClick={() => setSelectedToolMetric('video')}>
                        <h4 className="text-white font-bold mb-4 flex items-center gap-2"><Film className="w-5 h-5 text-red-500"/> Vídeo</h4>
                        <div className="flex justify-between text-sm border-t border-gray-700 pt-2"><span className="text-gray-300 font-bold">Custo</span><span className="text-red-400 font-black">R$ 1.2k</span></div>
                    </div>
                    {/* Add other tool cards similarly if needed */}
                </div>
                
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 relative">
                     {selectedToolMetric !== 'total' && (
                         <div className="absolute top-4 right-4 z-10">
                             <Button onClick={() => setSelectedToolMetric('total')} className="!py-1 !px-2 !text-[10px] !bg-gray-700 hover:!bg-gray-600">Ver Visão Geral</Button>
                         </div>
                     )}
                     <h4 className="text-white font-bold mb-4 flex items-center gap-2"><TrendingUp className={`w-5 h-5 ${selectedToolMetric === 'total' ? 'text-brand-primary' : 'text-white'}`}/> Tendência: {getChartLabel()}</h4>
                     <div key={selectedToolMetric} className="h-48 flex items-end gap-2 px-2 mt-6 bg-gray-900/50 rounded-lg border border-gray-700 p-4 relative">
                         {chartData.map((val, i) => (
                             <div key={i} className="flex-1 h-full bg-gray-800/30 rounded-t relative group overflow-hidden hover:bg-gray-800/50 transition-colors">
                                 <motion.div 
                                    className={`absolute bottom-0 w-full rounded-t ${getChartColor()} opacity-90`}
                                    initial={{ height: 0 }}
                                    animate={{ height: `${val}%` }}
                                    transition={{ type: "spring", bounce: 0, duration: 0.8, delay: i * 0.02 }}
                                 ></motion.div>
                             </div>
                         ))}
                     </div>
                </div>
            </DetailedModal>
        </>
    );
};

// --- MAIN COMPONENT ---

const SystemHealthPage: React.FC = () => {
    const [selectedSection, setSelectedSection] = useState<'infra' | 'db' | 'ai' | 'biz' | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    // Mock Metrics Data
    const serverMetrics: HealthMetric[] = [
        { id: 'cpu', label: 'CPU Load', value: 32, unit: '%', status: 'good' },
        { id: 'ram', label: 'Memory', value: 4.2, unit: 'GB', status: 'good' },
        { id: 'disk', label: 'Disk', value: 68, unit: '%', status: 'warning' },
    ];
    
    const dbMetrics: HealthMetric[] = [
        { id: 'reads', label: 'Reads/s', value: 450, unit: '', status: 'good' },
        { id: 'writes', label: 'Writes/s', value: 120, unit: '', status: 'good' },
        { id: 'latency', label: 'Latency', value: 45, unit: 'ms', status: 'good' },
    ];

    const aiMetrics: HealthMetric[] = [
        { id: 'reqs', label: 'Requests/min', value: 85, unit: '', status: 'good' },
        { id: 'errors', label: 'Error Rate', value: 0.2, unit: '%', status: 'good' },
        { id: 'cost', label: 'Cost/Hr', value: 4.50, unit: 'R$', status: 'warning' },
    ];

    const bizMetrics: HealthMetric[] = [
        { id: 'active', label: 'Active Users', value: 1240, unit: '', status: 'good' },
        { id: 'sales', label: 'Sales (1h)', value: 12, unit: '', status: 'good' },
        { id: 'tickets', label: 'Open Tickets', value: 5, unit: '', status: 'good' },
    ];

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
            toast.success("Métricas atualizadas.");
        }, 1000);
    };
    
    const lastUpdate = new Date();

    return (
        <div className="p-4 md:p-8 animate-fade-in space-y-8 min-h-screen bg-gray-900 text-gray-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-800 pb-6">
                <div>
                    <h1 className="text-3xl font-black text-white flex items-center gap-3">
                        <Activity className="w-8 h-8 text-brand-primary" />
                        Mission Control Center
                    </h1>
                    <p className="text-gray-400 mt-1 flex items-center gap-2 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Monitoramento em Tempo Real • {lastUpdate.toLocaleTimeString()}
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-gray-800 px-4 py-2 rounded-lg border border-gray-700 flex flex-col items-end">
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Status Global</span>
                        <span className="text-green-400 font-bold text-sm flex items-center gap-1"><CheckCircle className="w-3 h-3"/> OPERACIONAL</span>
                    </div>
                    <Button onClick={handleRefresh} variant="secondary" className="!p-3">
                        <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}/>
                    </Button>
                </div>
            </div>

            {/* Social Growth Widget */}
            <SocialGrowthWidget />

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <MetricCard 
                    title="Infraestrutura (Server)" 
                    icon={<Server className="w-5 h-5 text-blue-400"/>} 
                    metrics={serverMetrics}
                    color="text-blue-400"
                    onClick={() => setSelectedSection('infra')}
                />
                <MetricCard 
                    title="Banco de Dados" 
                    icon={<Database className="w-5 h-5 text-purple-400"/>} 
                    metrics={dbMetrics}
                    color="text-purple-400"
                    onClick={() => setSelectedSection('db')}
                />
                <MetricCard 
                    title="Inteligência Artificial" 
                    icon={<Brain className="w-5 h-5 text-yellow-400"/>} 
                    metrics={aiMetrics}
                    color="text-yellow-400"
                    onClick={() => setSelectedSection('ai')}
                />
                <MetricCard 
                    title="Operação & Negócio" 
                    icon={<Globe className="w-5 h-5 text-green-400"/>} 
                    metrics={bizMetrics}
                    color="text-green-400"
                    onClick={() => setSelectedSection('biz')}
                />
            </div>

            {/* AI ROI WIDGET */}
            <div className="animate-fade-in">
                <AiRoiWidget />
            </div>

            {/* AI COST WIDGET */}
            <div className="animate-fade-in">
                <AiCostWidget />
            </div>

            {/* Logs & Alerts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* System Logs */}
                <Card className="lg:col-span-2 p-6 bg-gray-800 border-gray-700 h-[400px] flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-white flex items-center gap-2">
                            <Terminal className="w-5 h-5 text-gray-400"/> Logs do Sistema
                        </h3>
                        <div className="flex gap-2">
                            <span className="text-xs bg-black/30 px-2 py-1 rounded text-gray-400">Filtrar: Todos</span>
                        </div>
                    </div>
                    <div className="flex-1 bg-black/50 rounded-xl p-4 overflow-y-auto custom-scrollbar font-mono text-xs space-y-1.5 border border-gray-700/50">
                        <div className="text-gray-500">[10:42:15] <span className="text-blue-400">INFO</span> Auto-scaling initiated for worker-pool-2</div>
                        <div className="text-gray-500">[10:42:12] <span className="text-green-400">SUCCESS</span> Webhook processed: Hotmart ID #9821</div>
                        <div className="text-gray-500">[10:41:55] <span className="text-blue-400">INFO</span> Gemini API Latency Spike detected (1200ms)</div>
                        <div className="text-gray-500">[10:41:30] <span className="text-yellow-400">WARN</span> Storage usage nearing 80% capacity on bucket-assets</div>
                        <div className="text-gray-500">[10:40:10] <span className="text-green-400">SUCCESS</span> Email batch sent (500 recipients)</div>
                        <div className="text-gray-500">[10:38:45] <span className="text-blue-400">INFO</span> User login: admin@mestre.com from IP 192.168.1.1</div>
                        <div className="text-gray-500">[10:35:22] <span className="text-red-400">ERROR</span> Failed to sync Kwai API (Timeout) - Retrying...</div>
                        {[...Array(10)].map((_,i) => (
                            <div key={i} className="text-gray-600 opacity-50">[10:{30-i}:00] <span className="text-gray-500">DEBUG</span> Heartbeat check OK</div>
                        ))}
                    </div>
                </Card>

                {/* Security Status */}
                <Card className="p-6 bg-gray-800 border-gray-700 h-[400px] flex flex-col">
                    <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-red-400"/> Segurança & Acesso
                    </h3>
                    
                    <div className="space-y-6 flex-1">
                        <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                            <div className="flex justify-between mb-2">
                                <span className="text-gray-400 text-xs uppercase font-bold">WAF Status</span>
                                <span className="text-green-400 text-xs font-bold">ATIVO</span>
                            </div>
                            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                                <div className="bg-green-500 h-full w-full animate-pulse"></div>
                            </div>
                            <p className="text-[10px] text-gray-500 mt-2">0 Ameaças detectadas hoje</p>
                        </div>

                        <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                            <div className="flex justify-between mb-2">
                                <span className="text-gray-400 text-xs uppercase font-bold">Auth Failures</span>
                                <span className="text-yellow-400 text-xs font-bold">12 (Última hora)</span>
                            </div>
                            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                                <div className="bg-yellow-500 h-full w-[15%]"></div>
                            </div>
                            <p className="text-[10px] text-gray-500 mt-2">Tentativas de força bruta bloqueadas</p>
                        </div>

                        <div className="mt-auto">
                            <Button variant="secondary" className="w-full !text-xs !bg-red-900/20 text-red-300 border border-red-900/50 hover:!bg-red-900/40">
                                <LockClosed className="w-3 h-3 mr-2"/> Ver Log de Auditoria Completo
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>

            {/* --- DETAILED MODALS --- */}
            
            {/* INFRASTRUCTURE DETAIL */}
            <DetailedModal isOpen={selectedSection === 'infra'} onClose={() => setSelectedSection(null)} title="Detalhes de Infraestrutura">
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                            <h4 className="text-gray-400 text-xs font-bold uppercase mb-2">CPU Utilization</h4>
                            <div className="h-32 flex items-end gap-1">
                                {[30, 45, 32, 60, 75, 40, 35, 50, 45, 30].map((h, i) => (
                                    <div key={i} className="flex-1 bg-blue-500/20 rounded-t overflow-hidden relative group">
                                        <div className="absolute bottom-0 w-full bg-blue-500 transition-all duration-500" style={{height: `${h}%`}}></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                            <h4 className="text-gray-400 text-xs font-bold uppercase mb-2">Memory Usage</h4>
                            <div className="h-32 flex items-center justify-center relative">
                                <div className="w-24 h-24 rounded-full border-4 border-gray-700 border-t-purple-500 flex items-center justify-center">
                                    <span className="text-xl font-bold text-white">42%</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                            <h4 className="text-gray-400 text-xs font-bold uppercase mb-2">Network I/O</h4>
                            <p className="text-2xl font-black text-white mb-1">1.2 GB/s</p>
                            <p className="text-xs text-green-400">Peak: 2.4 GB/s</p>
                        </div>
                    </div>
                    
                    <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                        <h4 className="text-white font-bold mb-4">Serviços Conectados</h4>
                        <table className="w-full text-left text-xs">
                            <thead className="text-gray-500 bg-gray-900/50">
                                <tr>
                                    <th className="p-3">Serviço</th>
                                    <th className="p-3">Região</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Latência</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                <tr>
                                    <td className="p-3">App Server (Node)</td>
                                    <td className="p-3">us-central1</td>
                                    <td className="p-3 text-green-400">Healthy</td>
                                    <td className="p-3">24ms</td>
                                </tr>
                                <tr>
                                    <td className="p-3">Worker Queue</td>
                                    <td className="p-3">us-central1</td>
                                    <td className="p-3 text-green-400">Processing</td>
                                    <td className="p-3">-</td>
                                </tr>
                                <tr>
                                    <td className="p-3">CDN (Assets)</td>
                                    <td className="p-3">Global</td>
                                    <td className="p-3 text-green-400">Cached</td>
                                    <td className="p-3">12ms</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </DetailedModal>

            {/* DATABASE DETAIL */}
            <DetailedModal isOpen={selectedSection === 'db'} onClose={() => setSelectedSection(null)} title="Saúde do Banco de Dados (Firestore)">
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                            <h4 className="text-white font-bold mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-purple-400"/> Operações (Reads vs Writes)</h4>
                             <div className="h-40 flex items-end gap-2 px-2">
                                {[50, 70, 40, 90, 60, 80, 50, 65, 85, 55].map((val, i) => (
                                    <div key={i} className="flex-1 flex flex-col justify-end gap-1 h-full">
                                        <div className="w-full bg-blue-500/80 rounded-t" style={{height: `${val/2}%`}} title="Reads"></div>
                                        <div className="w-full bg-purple-500/80 rounded-b" style={{height: `${val/3}%`}} title="Writes"></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </DetailedModal>
        </div>
    );
};

export default SystemHealthPage;




import React, { useState, useEffect, useMemo } from 'react';
import { Crown, TrendingUp, Users, Zap, Settings, DollarSign, Activity, Save, Download, Trash, PlusCircle, Search, CheckCircle, AlertTriangle, X as XIcon, LockClosed, PieChart, BarChart3, Filter, Clock, Link as LinkIcon, ClipboardCopy, Key, ShoppingBag, CreditCard, PlayCircle, FileText, Database, RefreshCw, ShieldAlert, Coins, UserCog, Table, Pencil, HeartPulse, Server, Globe, ShieldCheck, Brain, Mail as MailIcon, Robot } from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../components/Card';
import { getSystemSettings, saveSystemSettings, getCustomPrompts, saveCustomPrompt, getSalesTeam, getTeamUsers, getStudents, getAppProducts, getUsageLimit, updateUsageLimit, toggleEmergencyStop, resetCurrentUsage } from '../services/mockFirebase';
import { UsageLimit } from '../types';
import { MESTRE_IA_PROMPTS } from '../services/prompts';
import { LoadingSpinner } from '../components/LoadingSpinner';

interface MestreIAAdminPageProps {
    onTestMode?: () => void;
    onUseTool?: () => void;
}

// --- MOCK DATA ---
const initialCombos = [
    { id: 1, name: 'Básico', credits: 50, price: 47, sales: 120, paidUsage: 45, freeUsage: 55 },
    { id: 2, name: 'Pro', credits: 120, price: 97, sales: 85, paidUsage: 70, freeUsage: 30 },
    { id: 3, name: 'Elite', credits: 300, price: 197, sales: 45, paidUsage: 92, freeUsage: 8 },
];

const initialFlows = [
    { id: 'f1', name: 'Criação de Copy', active: true, label: 'Criar Copy' },
    { id: 'f2', name: 'Roteiros de Vídeo', active: true, label: 'Gerar Roteiro' },
    { id: 'f3', name: 'Ideias de Conteúdo', active: true, label: 'Ideias Infinitas' },
    { id: 'f4', name: 'Análise de Perfil', active: true, label: 'Analisar Bio' },
    { id: 'f5', name: 'SEO de Landing Page', active: false, label: 'Otimizar SEO' },
    { id: 'f6', name: 'Anúncios Google', active: true, label: 'Ads Google' },
    { id: 'f7', name: 'Lançamento', active: true, label: 'Estratégia Lançamento' },
    { id: 'f8', name: 'E-mail Marketing', active: true, label: 'Sequência de E-mail' },
    { id: 'f9', name: 'Thumbnails', active: true, label: 'Ideias Thumb' },
    { id: 'f10', name: 'Análise Concorrente', active: true, label: 'Espiar Concorrente' },
    { id: 'f11', name: 'Calendário', active: true, label: 'Planejar Mês' },
    { id: 'f12', name: 'TikTok Ads', active: true, label: 'Ads TikTok' },
    { id: 'f13', name: 'YouTube Zero', active: true, label: 'Canal YouTube' },
    { id: 'f14', name: 'Equipe Tráfego', active: true, label: 'Gestão Equipe' },
    { id: 'f15', name: 'Recuperar Carrinho', active: true, label: 'Recuperar Venda' },
    { id: 'f16', name: 'Vendas Hoje', active: true, label: 'Vender Agora' },
    { id: 'f17', name: 'Conteúdo Viral', active: true, label: 'Viralizar' },
];

const recentTasksMock = Array.from({ length: 50 }).map((_, i) => ({
    id: `t-${i}`,
    user: `Aluno ${i + 1}`,
    flow: initialFlows[Math.floor(Math.random() * initialFlows.length)].name,
    time: `${Math.floor(Math.random() * 24).toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
    status: 'completed'
}));

// --- GUARDIAN MONITOR COMPONENT ---
const GuardianMonitor: React.FC = () => {
    const [status, setStatus] = useState<'secure' | 'scanning' | 'alert'>('scanning');
    const [alertMessage, setAlertMessage] = useState('');

    useEffect(() => {
        const cycle = () => {
            setStatus('scanning');
            setTimeout(() => {
                const random = Math.random();
                if (random > 0.95) {
                    setStatus('alert');
                    setAlertMessage('Anomalia detectada: Pico de latência API');
                    toast.custom((t) => (
                        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} bg-red-900/90 border border-red-500 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3`}>
                            <ShieldAlert className="w-6 h-6 text-red-500 animate-pulse"/>
                            <div>
                                <p className="font-bold text-sm">ALERTA GUARDIÃO</p>
                                <p className="text-xs">Falha detectada. Verificando...</p>
                            </div>
                        </div>
                    ));
                } else {
                    setStatus('secure');
                }
            }, 2000);
        };
        cycle();
        const interval = setInterval(cycle, 30000); // Scan every 30s for demo (5min real)
        return () => clearInterval(interval);
    }, []);

    return (
        <div className={`w-full py-1.5 px-4 flex justify-between items-center text-xs font-bold uppercase tracking-widest border-b transition-colors duration-500 ${
            status === 'scanning' ? 'bg-blue-900/20 border-blue-500/30 text-blue-400' :
            status === 'alert' ? 'bg-red-900/30 border-red-500/50 text-red-400 animate-pulse' :
            'bg-green-900/10 border-green-500/20 text-green-500'
        }`}>
            <div className="flex items-center gap-2">
                <ShieldAlert className={`w-4 h-4 ${status === 'scanning' ? 'animate-spin-slow' : ''}`} />
                <span>GUARDIÃO IMPLACÁVEL: {status === 'scanning' ? 'ESCANEANDO SISTEMA...' : status === 'alert' ? alertMessage : 'SISTEMA SEGURO E BLINDADO'}</span>
            </div>
            <div className="hidden md:flex items-center gap-4">
                <span className="flex items-center gap-1"><Server className="w-3 h-3"/> API: OK</span>
                <span className="flex items-center gap-1"><Database className="w-3 h-3"/> DB: OK</span>
                <span className="flex items-center gap-1"><LockClosed className="w-3 h-3"/> SEC: OK</span>
                <span>{new Date().toLocaleTimeString()}</span>
            </div>
        </div>
    );
};

// --- AI COST WIDGET COMPONENT (UPDATED WITH SAFETY BUTTON) ---
const AiCostWidget: React.FC = () => {
    const [usageLimit, setUsageLimit] = useState<UsageLimit | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [tempBudget, setTempBudget] = useState('');
    const [expandedDetail, setExpandedDetail] = useState<'students' | 'team' | 'auto' | null>(null);

    // Live update simulation from backend
    useEffect(() => {
        const fetchLimit = async () => {
            const limit = await getUsageLimit();
            setUsageLimit(limit);
            if (!isEditing) setTempBudget(limit.monthly_limit.toString());
        };
        fetchLimit();
        const interval = setInterval(fetchLimit, 3000); // Polling every 3s
        return () => clearInterval(interval);
    }, [isEditing]);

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
            // Re-enable
             if(confirm("Deseja reativar o sistema de IA? As cobranças voltarão a ocorrer.")) {
                await toggleEmergencyStop(false);
                toast.success("Sistema reativado.");
             }
        } else {
            // Stop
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

    return (
        <Card className={`p-6 border ${isBlocked ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'border-gray-700'} bg-gray-800 relative overflow-hidden shadow-2xl transition-all duration-300`}>
             <div className="absolute top-0 right-0 w-40 h-40 bg-brand-primary/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
             
             {isBlocked && (
                 <div className="absolute inset-0 bg-red-900/10 pointer-events-none z-0"></div>
             )}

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
                 {/* Main Gauge */}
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
                     {isWarning && !isBlocked && (
                         <div className="mt-2 text-center text-xs text-yellow-500 font-bold bg-yellow-500/10 p-2 rounded border border-yellow-500/20">
                             ⚠️ Atenção: 95% do crédito consumido.
                         </div>
                     )}
                     {isBlocked && !usageLimit.emergency_stop && (
                         <div className="mt-2 text-center text-xs text-red-500 font-bold bg-red-500/10 p-2 rounded border border-red-500/20">
                             ⛔ Limite atingido. IAs bloqueadas até dia 1º.
                         </div>
                     )}
                 </div>

                 {/* Breakdown List */}
                 <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                     {/* Student Source */}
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
                                 </motion.div>
                             )}
                         </AnimatePresence>
                     </div>

                     {/* Team Source */}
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

                     {/* Auto Source */}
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
                                 <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 pt-3 border-t border-gray-700 text-[10px] space-y-1">
                                     <div className="flex justify-between text-gray-300"><span>Otimizador AI</span><span>R$ 5,50</span></div>
                                     <div className="flex justify-between text-gray-300"><span>Email AI</span><span>R$ 4,20</span></div>
                                     <div className="flex justify-between text-gray-300"><span>Mestre Cards</span><span>R$ 8,81</span></div>
                                 </motion.div>
                             )}
                         </AnimatePresence>
                     </div>
                 </div>
             </div>
        </Card>
    );
};

// --- MODAL COMPONENTS ---

const DetailModal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[80] p-4">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800 w-full max-w-4xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900/50 rounded-t-2xl flex-shrink-0">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className="w-6 h-6 text-brand-primary"/> {title}
                    </h2>
                    <button onClick={onClose}><XIcon className="w-6 h-6 text-gray-400 hover:text-white"/></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-gray-800 rounded-b-2xl">
                    {children}
                </div>
            </motion.div>
        </div>
    );
};

const RevenueDetail: React.FC = () => {
    const revenue = 122000;
    const costs = 15400; // API costs
    const profit = revenue - costs;
    const margin = (profit / revenue) * 100;

    // Dates for display
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    const dateRange = `${thirtyDaysAgo.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})} - ${today.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})}`;

    // Generate 30 days of data
    const revenueHistory = useMemo(() => {
        const data = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            data.push({
                day: date.getDate(),
                dateStr: date.toLocaleDateString(),
                value: Math.floor(Math.random() * 5000) + 1000
            });
        }
        return data;
    }, []);

    const maxValue = Math.max(...revenueHistory.map(d => d.value));

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Receita Total</p>
                    <p className="text-2xl font-black text-white">R$ {revenue.toLocaleString()}</p>
                </div>
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Custo APIs</p>
                    <p className="text-2xl font-black text-red-400">- R$ {costs.toLocaleString()}</p>
                    <p className="text-[10px] text-gray-500">Gemini + Flux + Veo</p>
                </div>
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 border-l-4 border-l-green-500">
                    <p className="text-gray-500 text-xs uppercase font-bold">Lucro Líquido</p>
                    <p className="text-2xl font-black text-green-400">R$ {profit.toLocaleString()}</p>
                </div>
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Margem</p>
                    <p className="text-2xl font-black text-blue-400">{margin.toFixed(1)}%</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-white font-bold flex items-center gap-2">
                            <PieChart className="w-5 h-5 text-purple-500"/> Distribuição de Receita vs Custo
                        </h3>
                        <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">
                            {dateRange}
                        </span>
                    </div>
                    <div className="flex items-center justify-center gap-8 h-48">
                        {/* CSS Pie Chart */}
                        <div className="w-32 h-32 rounded-full bg-green-500 relative overflow-hidden" style={{ background: `conic-gradient(#ef4444 0% 12%, #22c55e 12% 100%)` }}>
                            <div className="absolute inset-0 m-auto w-20 h-20 bg-gray-900 rounded-full"></div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full"></div><span className="text-sm text-gray-300">Lucro (88%)</span></div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full"></div><span className="text-sm text-gray-300">Custo API (12%)</span></div>
                        </div>
                    </div>
                </div>
                <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-blue-500"/> Histórico (30 dias)</h3>
                    <div className="flex items-end gap-1 h-48 pt-4">
                        {revenueHistory.map((item, i) => (
                            <div key={i} className="flex-1 flex flex-col justify-end group relative h-full">
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none border border-gray-600 shadow-lg">
                                    Dia {item.day}: R$ {item.value.toLocaleString()}
                                </div>
                                <div 
                                    className="w-full bg-green-500 hover:bg-green-400 transition-colors rounded-sm cursor-pointer" 
                                    style={{ height: `${(item.value / maxValue) * 100}%` }}
                                ></div>
                                {/* Label only every 5 days to avoid clutter */}
                                {(i + 1) % 5 === 0 && (
                                    <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 text-[9px] text-gray-500 text-center">
                                        {item.day}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const TasksDetail: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <h3 className="text-white font-bold mb-6">Volume de Tarefas (Últimos 7 dias)</h3>
                <div className="h-64 flex items-end gap-4 px-4">
                    {[1200, 1500, 1100, 1800, 2100, 3500, 4821].map((val, i) => (
                        <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-2 group">
                            <div className="w-8 md:w-12 bg-blue-900/20 h-full rounded-t-lg relative overflow-hidden flex flex-col justify-end">
                                <div 
                                    className="w-full bg-blue-500 transition-all duration-1000 group-hover:bg-blue-400"
                                    style={{ height: `${(val / 5000) * 100}%` }}
                                ></div>
                            </div>
                            <span className="text-xs text-gray-400 font-mono">{i === 6 ? 'Hoje' : `Dia ${i+1}`}</span>
                            <span className="text-xs font-bold text-white bg-gray-800 px-2 py-1 rounded absolute -mt-10 opacity-0 group-hover:opacity-100 transition-opacity z-10 border border-gray-600">{val}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden">
                <div className="p-4 bg-gray-800 border-b border-gray-700">
                    <h3 className="font-bold text-white text-sm">Últimas 50 Tarefas</h3>
                </div>
                <div className="max-h-64 overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-gray-800 text-gray-400 sticky top-0">
                            <tr>
                                <th className="px-4 py-3">Aluno</th>
                                <th className="px-4 py-3">Fluxo Usado</th>
                                <th className="px-4 py-3">Horário</th>
                                <th className="px-4 py-3 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {recentTasksMock.map(task => (
                                <tr key={task.id} className="hover:bg-gray-800/50">
                                    <td className="px-4 py-2 text-white">{task.user}</td>
                                    <td className="px-4 py-2 text-brand-primary">{task.flow}</td>
                                    <td className="px-4 py-2 text-gray-400 font-mono">{task.time}</td>
                                    <td className="px-4 py-2 text-right">
                                        <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Sucesso</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StudentsDetail: React.FC = () => {
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-gray-900 border-gray-700 text-center">
                    <p className="text-gray-500 text-xs uppercase font-bold mb-2">Total Alunos</p>
                    <p className="text-3xl font-black text-white">1.683</p>
                    <p className="text-green-400 text-xs mt-1">100% da base ativa</p>
                </Card>
                <Card className="p-6 bg-gray-900 border-gray-700 text-center">
                    <p className="text-gray-500 text-xs uppercase font-bold mb-2">Usando Grátis</p>
                    <p className="text-3xl font-black text-yellow-400">1.240</p>
                    <p className="text-gray-400 text-xs mt-1">73%</p>
                </Card>
                <Card className="p-6 bg-gray-900 border-gray-700 text-center">
                    <p className="text-gray-500 text-xs uppercase font-bold mb-2">Compradores (Créditos)</p>
                    <p className="text-3xl font-black text-purple-400">443</p>
                    <p className="text-gray-400 text-xs mt-1">27% (Conversão Alta)</p>
                </Card>
            </div>

            <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <h3 className="text-white font-bold mb-6">Distribuição por Combo Ativo (Créditos Comprados vs Grátis)</h3>
                <div className="space-y-6">
                    {initialCombos.map(combo => (
                        <div key={combo.id} className="relative">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-white font-bold">{combo.name} ({combo.credits} créd.)</span>
                                <span className="text-gray-400">{combo.sales} alunos ativos</span>
                            </div>
                            
                            {/* Dual Bar */}
                            <div className="w-full bg-gray-800 h-6 rounded-lg overflow-hidden flex relative">
                                <div 
                                    className="bg-green-500 h-full flex items-center justify-center" 
                                    style={{ width: `${combo.paidUsage}%` }}
                                >
                                    {combo.paidUsage > 15 && <span className="text-[10px] font-bold text-black">{combo.paidUsage}% Pagantes</span>}
                                </div>
                                <div 
                                    className="bg-yellow-500 h-full flex items-center justify-center" 
                                    style={{ width: `${combo.freeUsage}%` }}
                                >
                                    {combo.freeUsage > 15 && <span className="text-[10px] font-bold text-black">{combo.freeUsage}% Bônus</span>}
                                </div>
                            </div>
                            <div className="flex justify-between mt-1 text-[10px] text-gray-500">
                                <span>Alunos usando créditos comprados</span>
                                <span>Alunos usando créditos gratuitos/bônus</span>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg flex items-start gap-3">
                    <Activity className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-blue-300 font-bold text-sm">Insight de Vendas:</p>
                        <p className="text-gray-400 text-xs mt-1">
                            O grupo "Elite" tem 92% de uso de créditos pagos, indicando alta retenção e disposição para compra recorrente. 
                            Foque campanhas de upsell para os usuários "Básico" que estão consumindo muitos créditos gratuitos.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CreditsDetail: React.FC = () => {
    // Generate mock data for credits history
    const creditsHistory = Array.from({length: 14}, (_, i) => ({
        day: `Dia ${i+1}`,
        amount: Math.floor(Math.random() * 2000) + 500
    }));

    const maxCredits = Math.max(...creditsHistory.map(c => c.amount));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Total Vendido</p>
                    <p className="text-2xl font-black text-white">24.500</p>
                    <p className="text-[10px] text-green-400">créditos</p>
                </div>
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Ticket Médio</p>
                    <p className="text-2xl font-black text-white">R$ 82,00</p>
                </div>
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Taxa Recompra</p>
                    <p className="text-2xl font-black text-purple-400">18%</p>
                </div>
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                    <p className="text-gray-500 text-xs uppercase font-bold">Conversão (Free->Paid)</p>
                    <p className="text-2xl font-black text-blue-400">4.2%</p>
                </div>
            </div>

            {/* Daily Sales Chart */}
            <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-400"/> Vendas de Créditos (14 Dias)
                </h3>
                <div className="h-48 flex items-end gap-3 pt-4">
                    {creditsHistory.map((item, i) => (
                        <div key={i} className="flex-1 flex flex-col justify-end items-center group relative h-full">
                            <div className="absolute bottom-full mb-2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 border border-gray-600">
                                {item.amount} créditos
                            </div>
                            <div 
                                className="w-full bg-green-500/80 hover:bg-green-400 transition-all rounded-t"
                                style={{ height: `${(item.amount / maxCredits) * 100}%` }}
                            ></div>
                            <span className="text-[9px] text-gray-500 mt-2">{i % 2 === 0 ? item.day : ''}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-green-400"/> Top Compradores (LTV)
                    </h3>
                    <div className="space-y-3">
                        {[
                            { name: 'Ricardo Mendes', total: 'R$ 1.290', credits: '2.500' },
                            { name: 'Fernanda Lima', total: 'R$ 890', credits: '1.800' },
                            { name: 'Agência V7', total: 'R$ 650', credits: '1.200' },
                            { name: 'Lucas Tech', total: 'R$ 450', credits: '800' },
                        ].map((user, i) => (
                            <div key={i} className="flex justify-between items-center bg-gray-800 p-3 rounded-lg">
                                <div>
                                    <p className="text-white font-bold text-sm">{user.name}</p>
                                    <p className="text-xs text-gray-500">{user.credits} créditos</p>
                                </div>
                                <span className="text-green-400 font-bold">{user.total}</span>
                            </div>
                        ))}
                    </div>
                    <Button variant="secondary" className="w-full mt-4 !text-xs">
                        <Download className="w-3 h-3 mr-2"/> Exportar Lista Completa
                    </Button>
                </div>

                <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-yellow-400"/> Últimas Transações
                    </h3>
                    <div className="space-y-3">
                        {[
                            { item: 'Combo Elite', value: 'R$ 197', time: 'Há 12 min' },
                            { item: 'Combo Pro', value: 'R$ 97', time: 'Há 45 min' },
                            { item: 'Combo Básico', value: 'R$ 47', time: 'Há 1h' },
                            { item: 'Combo Elite', value: 'R$ 197', time: 'Há 2h' },
                        ].map((tx, i) => (
                            <div key={i} className="flex justify-between items-center border-b border-gray-700/50 pb-2 last:border-0">
                                <div>
                                    <p className="text-white text-sm">{tx.item}</p>
                                    <p className="text-[10px] text-gray-500">{tx.time}</p>
                                </div>
                                <span className="text-white font-mono text-sm">{tx.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- SETTINGS MODAL ---
const SettingsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [activeTab, setActiveTab] = useState(0);
    const tabs = ['Preços e Créditos', 'Planos por Curso', 'Gestão de Alunos', 'APIs e Links', 'Fluxos', 'Relatórios', 'Manutenção'];
    const [searchTerm, setSearchTerm] = useState('');

    // --- MOCK STATES FOR SETTINGS ---
    const [pricePerCredit, setPricePerCredit] = useState('1.00');
    
    // API Providers State
    const [aiProviders, setAiProviders] = useState([
        { id: '1', name: 'Google Gemini', key: 'AIza...', active: true, type: 'text' },
        { id: '2', name: 'Flux/Replicate', key: 'r8_...', active: true, type: 'image' }
    ]);

    // Sales Integrations State
    const [salesIntegrations, setSalesIntegrations] = useState([
        { id: '1', platform: 'Hotmart', active: true },
        { id: '2', platform: 'Kiwify', active: true }
    ]);

    // Flows State
    const [flows, setFlows] = useState(initialFlows);

    // Maintenance State
    const [isMaintenanceActive, setIsMaintenanceActive] = useState(false);
    
    // Prompts Editor State
    const [selectedFlowId, setSelectedFlowId] = useState<string>('');
    const [promptText, setPromptText] = useState<string>('');
    const [isSavingPrompt, setIsSavingPrompt] = useState(false);
    const [customPrompts, setCustomPrompts] = useState<Record<string, string>>({});

    // List of flow IDs available for editing (matching prompts.ts keys)
    const flowsForPromptEditing = [
        { id: 'mestre_dos_negocios', name: 'Mestre dos Negócios' },
        { id: 'vendas_hoje', name: 'Vendas Hoje' },
        { id: 'kwai_turbinado', name: 'Kwai Turbinado' },
        { id: 'infoproduto_apresentacao', name: 'InfoProduto e Apresentação' },
        { id: 'ugc_piloto_automatico', name: 'UGC Piloto Automático' },
        { id: 'gerador_logomarcas', name: 'Gerador de Logomarcas' },
        { id: 'landing_page', name: 'Landing Page' },
        { id: 'conteudo_viral', name: 'Conteúdo Viral' },
        { id: 'criativos_arts', name: 'Criativos e Arts' },
        { id: 'seo_melhorar', name: 'SEO Otimizador' },
        { id: 'google_ads_zero', name: 'Google Ads Zero' },
        { id: 'meta_ads_zero', name: 'Meta Ads Zero' },
        { id: 'lancamento_perfeito', name: 'Lançamento Perfeito' },
        { id: 'influencer_crescimento', name: 'Influencer Crescimento' },
        { id: 'emails_venda', name: 'E-mail Marketing' },
        { id: 'thumbnails_titulos', name: 'Thumbnails e Títulos' },
        { id: 'oferta_irresistivel', name: 'Oferta Irresistível' },
        { id: 'analise_concorrente', name: 'Análise Concorrente' },
        { id: 'calendario_conteudo', name: 'Calendário Conteúdo' },
        { id: 'tiktok_ads', name: 'TikTok Ads' },
        { id: 'youtube_zero', name: 'YouTube do Zero' },
        { id: 'equipe_trafego', name: 'Equipe de Tráfego' },
        { id: 'recuperar_carrinho', name: 'Recuperar Carrinho' },
        { id: 'whatsapp_1x1', name: 'WhatsApp 1x1' }
    ];

    useEffect(() => {
        getSystemSettings().then(s => setIsMaintenanceActive(!!s.mestreIAMaintenance));
        getCustomPrompts().then(setCustomPrompts);
    }, []);

    const handleSave = () => {
        toast.success("Configurações salvas e aplicadas em tempo real!");
    };

    // Handlers for API Providers
    const addProvider = () => {
        setAiProviders(prev => [...prev, { id: Date.now().toString(), name: 'Nova API', key: '', active: false, type: 'text' }]);
    };

    const removeProvider = (id: string) => {
        setAiProviders(prev => prev.filter(p => p.id !== id));
    };

    const updateProvider = (id: string, field: string, value: any) => {
        setAiProviders(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    // Handlers for Sales Integrations
    const addIntegration = () => {
        setSalesIntegrations(prev => [...prev, { id: Date.now().toString(), platform: 'Nova', active: true }]);
    };

    const removeIntegration = (id: string) => {
        setSalesIntegrations(prev => prev.filter(i => i.id !== id));
    };

    const updateIntegration = (id: string, field: string, value: any) => {
        setSalesIntegrations(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
    };

    // Handlers for Flows
    const handleAddFlow = () => {
        setFlows(prev => [...prev, { 
            id: `custom-${Date.now()}`, 
            name: 'Novo Fluxo', 
            active: true, 
            label: 'Botão Personalizado' 
        }]);
        toast.success("Novo fluxo adicionado!");
    };

    const updateFlow = (id: string, field: string, value: any) => {
        setFlows(prev => prev.map(f => f.id === id ? { ...f, [field]: value } : f));
    };

    const deleteFlow = (id: string) => {
        setFlows(prev => prev.filter(f => f.id !== id));
        toast.success("Fluxo removido.");
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Link copiado!");
    }

    const handleToggleMaintenance = async (active: boolean) => {
        setIsMaintenanceActive(active);
        const settings = await getSystemSettings();
        await saveSystemSettings({ ...settings, mestreIAMaintenance: active });
        toast.success(active ? "Modo manutenção ativado! Apenas Admins podem acessar." : "Modo manutenção desativado. Sistema liberado.");
    }

    // Prompt Editing Logic
    const handleFlowSelectionForEdit = (id: string) => {
        setSelectedFlowId(id);
        if (id) {
            // Check custom prompts first, then fallback to original
            const currentPrompt = customPrompts[id] || (MESTRE_IA_PROMPTS as any)[id] || "Prompt não encontrado ou vazio.";
            setPromptText(currentPrompt);
        } else {
            setPromptText('');
        }
    };

    const handleSavePrompt = async () => {
        if (!selectedFlowId) return;
        setIsSavingPrompt(true);
        try {
            await saveCustomPrompt(selectedFlowId, promptText);
            setCustomPrompts(prev => ({...prev, [selectedFlowId]: promptText}));
            toast.success(`Regra para "${selectedFlowId}" atualizada com sucesso!`);
        } catch (e) {
            toast.error("Erro ao salvar regra.");
        } finally {
            setIsSavingPrompt(false);
        }
    };

    const handleResetPrompt = async () => {
        if (!selectedFlowId) return;
        if(confirm("Deseja restaurar o prompt original do sistema?")) {
            setIsSavingPrompt(true);
            try {
                // Save empty string to clear custom override
                await saveCustomPrompt(selectedFlowId, ""); 
                const original = (MESTRE_IA_PROMPTS as any)[selectedFlowId] || "";
                setPromptText(original);
                
                // Remove locally
                const newCustom = {...customPrompts};
                delete newCustom[selectedFlowId];
                setCustomPrompts(newCustom);
                
                toast.success("Regra restaurada para o padrão.");
            } finally {
                setIsSavingPrompt(false);
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[70] p-4">
            <div className="bg-gray-800 w-full max-w-5xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900/50 flex-shrink-0">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Settings className="w-6 h-6 text-brand-primary"/> Configurações Gerais Mestre IA
                    </h2>
                    <button onClick={onClose}><XIcon className="w-6 h-6 text-gray-400 hover:text-white"/></button>
                </div>

                <div className="flex overflow-x-auto bg-gray-900 border-b border-gray-700 custom-scrollbar flex-shrink-0">
                    {tabs.map((tab, idx) => (
                        <button
                            key={idx}
                            onClick={() => setActiveTab(idx)}
                            className={`px-6 py-4 text-sm font-bold whitespace-nowrap transition-colors border-b-2 ${activeTab === idx ? 'border-brand-primary text-brand-primary bg-gray-800' : 'border-transparent text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-gray-800 custom-scrollbar">
                    {/* TAB 1: Preços */}
                    {activeTab === 0 && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                                <label className="block text-sm font-bold text-gray-300 mb-2">Preço Base por Crédito (Avulso)</label>
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-400">R$</span>
                                    <input 
                                        type="number" 
                                        value={pricePerCredit} 
                                        onChange={e => setPricePerCredit(e.target.value)}
                                        className="bg-gray-800 border border-gray-600 rounded-lg p-2 text-white w-32 focus:border-brand-primary outline-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white mb-4">Combos de Créditos (Upsell)</h3>
                                <div className="grid gap-4">
                                    {initialCombos.map((combo) => (
                                        <div key={combo.id} className="flex items-center gap-4 bg-gray-900/30 p-3 rounded-lg border border-gray-700">
                                            <div className="flex-1">
                                                <p className="text-white font-bold">{combo.name}</p>
                                                <p className="text-xs text-gray-500">{combo.sales} vendas este mês</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400">Créditos:</span>
                                                <input className="w-16 bg-gray-800 border border-gray-600 rounded p-1 text-white text-center text-xs" defaultValue={combo.credits}/>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400">Preço: R$</span>
                                                <input className="w-16 bg-gray-800 border border-gray-600 rounded p-1 text-green-400 font-bold text-center text-xs" defaultValue={combo.price}/>
                                            </div>
                                            <button className="text-red-400 hover:text-red-300 p-2"><Trash className="w-4 h-4"/></button>
                                        </div>
                                    ))}
                                    <button className="flex items-center justify-center gap-2 text-brand-primary text-sm font-bold p-3 border border-dashed border-brand-primary/30 rounded-lg hover:bg-brand-primary/10">
                                        <PlusCircle className="w-4 h-4"/> Adicionar Novo Combo
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: Planos por Curso */}
                    {activeTab === 1 && (
                        <div className="space-y-4 animate-fade-in">
                            {['Mestre dos Negócios 50X', 'Formação de Líderes', 'Tráfego Pago Avançado'].map((course, idx) => (
                                <div key={idx} className="bg-gray-900/50 p-4 rounded-xl border border-gray-700 flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-white">{course}</p>
                                        <label className="flex items-center gap-2 mt-2 cursor-pointer">
                                            <input type="checkbox" defaultChecked={idx !== 1} className="rounded bg-gray-700 border-gray-600 text-brand-primary"/>
                                            <span className="text-sm text-gray-300">Incluir Mestre IA</span>
                                        </label>
                                    </div>
                                    <div className="text-right">
                                        <label className="text-xs text-gray-500 uppercase font-bold block mb-1">Limite Diário (Grátis)</label>
                                        <select className="bg-gray-800 border border-gray-600 rounded p-2 text-white text-sm outline-none">
                                            <option>5 Créditos</option>
                                            <option>10 Créditos</option>
                                            <option>20 Créditos</option>
                                            <option>Ilimitado</option>
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* TAB 3: Gestão de Alunos */}
                    {activeTab === 2 && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500"/>
                                    <input 
                                        className="w-full bg-gray-900 border border-gray-600 rounded-lg pl-9 pr-4 py-2 text-white text-sm focus:border-brand-primary outline-none"
                                        placeholder="Buscar aluno por nome, e-mail ou ID..."
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-700 text-gray-300 uppercase text-xs">
                                    <tr>
                                        <th className="px-4 py-3">Aluno</th>
                                        <th className="px-4 py-3">Créditos</th>
                                        <th className="px-4 py-3 text-center">Status</th>
                                        <th className="px-4 py-3 text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    <tr className="hover:bg-gray-700/30">
                                        <td className="px-4 py-3"><p className="font-bold text-white">Carlos Silva</p><p className="text-xs text-gray-400">carlos@email.com</p></td>
                                        <td className="px-4 py-3 font-bold text-brand-primary">45</td>
                                        <td className="px-4 py-3 text-center"><span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">Ativo</span></td>
                                        <td className="px-4 py-3 text-right flex justify-end gap-2">
                                            <button className="p-1.5 bg-gray-700 rounded hover:bg-gray-600" title="Bloquear"><LockClosed className="w-4 h-4 text-gray-300"/></button>
                                            <button className="p-1.5 bg-gray-700 rounded hover:bg-gray-600" title="Editar"><Settings className="w-4 h-4 text-gray-300"/></button>
                                        </td>
                                    </tr>
                                    <tr className="hover:bg-gray-700/30">
                                        <td className="px-4 py-3"><p className="font-bold text-white">Ana Souza</p><p className="text-xs text-gray-400">ana@email.com</p></td>
                                        <td className="px-4 py-3 font-bold text-red-400">0</td>
                                        <td className="px-4 py-3 text-center"><span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">Bloqueado</span></td>
                                        <td className="px-4 py-3 text-right flex justify-end gap-2">
                                            <button className="p-1.5 bg-gray-700 rounded hover:bg-gray-600" title="Desbloquear"><CheckCircle className="w-4 h-4 text-green-400"/></button>
                                            <button className="p-1.5 bg-gray-700 rounded hover:bg-gray-600" title="Editar"><Settings className="w-4 h-4 text-gray-300"/></button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* TAB 4: APIs e Links */}
                    {activeTab === 3 && (
                        <div className="space-y-8 animate-fade-in">
                            
                            {/* AI Providers Section */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-bold text-white flex items-center gap-2 text-lg">
                                        <Zap className="w-5 h-5 text-yellow-400"/> Provedores de Inteligência Artificial
                                    </h4>
                                    <Button onClick={addProvider} className="!py-1.5 !px-3 !text-xs !bg-yellow-600 hover:!bg-yellow-500 text-black">
                                        <PlusCircle className="w-3 h-3 mr-1"/> Adicionar Provedor
                                    </Button>
                                </div>
                                <div className="bg-gray-900/50 rounded-xl border border-gray-700 overflow-hidden">
                                    {aiProviders.map((provider, index) => (
                                        <div key={provider.id} className={`p-4 flex flex-col md:flex-row gap-4 items-start md:items-center ${index !== aiProviders.length - 1 ? 'border-b border-gray-700' : ''}`}>
                                            <div className="flex-1 w-full md:w-auto">
                                                <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Provedor</label>
                                                <select 
                                                    className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2 text-white text-sm focus:border-brand-primary outline-none"
                                                    value={provider.name}
                                                    onChange={(e) => updateProvider(provider.id, 'name', e.target.value)}
                                                >
                                                    <option>Google Gemini</option>
                                                    <option>OpenAI (GPT-4)</option>
                                                    <option>Anthropic (Claude)</option>
                                                    <option>Flux/Replicate</option>
                                                    <option>Midjourney API</option>
                                                    <option>Stability AI</option>
                                                    <option>Nova API</option>
                                                </select>
                                            </div>
                                            <div className="flex-[2] w-full md:w-auto">
                                                <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1 flex items-center gap-1">
                                                    <Key className="w-3 h-3"/> API Key (Secret)
                                                </label>
                                                <input 
                                                    type="password" 
                                                    className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2 text-white text-sm font-mono focus:border-brand-primary outline-none"
                                                    placeholder="sk-..."
                                                    value={provider.key}
                                                    onChange={(e) => updateProvider(provider.id, 'key', e.target.value)}
                                                />
                                            </div>
                                            <div className="flex items-center gap-4 mt-2 md:mt-0 w-full md:w-auto justify-between md:justify-start">
                                                <div className="flex items-center gap-2">
                                                    <label className="relative inline-flex items-center cursor-pointer">
                                                        <input 
                                                            type="checkbox" 
                                                            className="sr-only peer" 
                                                            checked={provider.active}
                                                            onChange={(e) => updateProvider(provider.id, 'active', e.target.checked)}
                                                        />
                                                        <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary"></div>
                                                    </label>
                                                    <span className={`text-xs font-bold ${provider.active ? 'text-green-400' : 'text-gray-500'}`}>
                                                        {provider.active ? 'Ativo' : 'Inativo'}
                                                    </span>
                                                </div>
                                                <button onClick={() => removeProvider(provider.id)} className="text-red-400 hover:text-red-300 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
                                                    <Trash className="w-4 h-4"/>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {aiProviders.length === 0 && <div className="p-6 text-center text-gray-500 text-sm">Nenhum provedor configurado.</div>}
                                </div>
                            </div>

                            {/* Sales Integration Section */}
                            <div className="space-y-4 pt-6 border-t border-gray-700">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-bold text-white flex items-center gap-2 text-lg">
                                        <Settings className="w-5 h-5 text-green-400"/> Webhooks de Venda
                                    </h4>
                                    <Button onClick={addIntegration} className="!py-1.5 !px-3 !text-xs !bg-green-600 hover:!bg-green-500">
                                        <PlusCircle className="w-3 h-3 mr-1"/> Nova Integração
                                    </Button>
                                </div>
                                <div className="bg-gray-900/50 rounded-xl border border-gray-700 overflow-hidden">
                                    {salesIntegrations.map((integration, index) => {
                                        const webhookUrl = `https://api.mestre15x.com/webhook/${integration.platform.toLowerCase().replace(/\s+/g, '')}`;
                                        return (
                                            <div key={integration.id} className={`p-4 flex flex-col md:flex-row gap-4 items-start md:items-center ${index !== salesIntegrations.length - 1 ? 'border-b border-gray-700' : ''}`}>
                                                <div className="w-full md:w-48">
                                                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Plataforma</label>
                                                    <select 
                                                        className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2 text-white text-sm focus:border-green-500 outline-none"
                                                        value={integration.platform}
                                                        onChange={(e) => updateIntegration(integration.id, 'platform', e.target.value)}
                                                    >
                                                        <option>Hotmart</option>
                                                        <option>Kiwify</option>
                                                        <option>Eduzz</option>
                                                        <option>Braip</option>
                                                        <option>Kirvano</option>
                                                        <option>Tikto</option>
                                                        <option>Stripe</option>
                                                        <option>Outra</option>
                                                    </select>
                                                </div>
                                                <div className="flex-1 w-full">
                                                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1 flex items-center gap-1">
                                                        <LinkIcon className="w-3 h-3"/> Webhook URL (Copiar e Colar na Plataforma)
                                                    </label>
                                                    <div className="flex gap-2">
                                                        <input 
                                                            className="w-full bg-black/30 border border-gray-600 rounded-lg p-2 text-gray-300 text-sm font-mono focus:border-green-500 outline-none"
                                                            value={webhookUrl}
                                                            readOnly
                                                        />
                                                        <button 
                                                            onClick={() => copyToClipboard(webhookUrl)}
                                                            className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded-lg transition-colors border border-gray-600"
                                                            title="Copiar URL"
                                                        >
                                                            <ClipboardCopy className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 mt-2 md:mt-0 w-full md:w-auto justify-between md:justify-start">
                                                    <div className="flex items-center gap-2">
                                                        <label className="relative inline-flex items-center cursor-pointer">
                                                            <input 
                                                                type="checkbox" 
                                                                className="sr-only peer" 
                                                                checked={integration.active}
                                                                onChange={(e) => updateIntegration(integration.id, 'active', e.target.checked)}
                                                            />
                                                            <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
                                                        </label>
                                                    </div>
                                                    <button onClick={() => removeIntegration(integration.id)} className="text-red-400 hover:text-red-300 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
                                                        <Trash className="w-4 h-4"/>
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    })}
                                    {salesIntegrations.length === 0 && <div className="p-6 text-center text-gray-500 text-sm">Nenhuma integração ativa.</div>}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 5: Fluxos (Buttons) */}
                    {activeTab === 4 && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex justify-between items-center">
                                <h3 className="text-white font-bold text-lg">Fluxos da Página Inicial</h3>
                                <Button 
                                    onClick={handleAddFlow} 
                                    className="!py-1.5 !px-3 !text-xs !bg-blue-600 hover:!bg-blue-500 text-white"
                                >
                                    <PlusCircle className="w-3 h-3 mr-1"/> Adicionar Novo Fluxo
                                </Button>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {flows.map((flow) => (
                                    <div key={flow.id} className="bg-gray-900/50 p-4 rounded-xl border border-gray-700 relative group">
                                        <button 
                                            onClick={() => deleteFlow(flow.id)} 
                                            className="absolute top-2 right-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                            title="Remover fluxo"
                                        >
                                            <Trash className="w-4 h-4"/>
                                        </button>
                                        
                                        <div className="space-y-3">
                                            <div>
                                                <label className="text-[10px] uppercase font-bold text-gray-500">Nome do Fluxo (Interno)</label>
                                                <input 
                                                    className="w-full bg-transparent border-b border-gray-700 text-white text-sm font-bold focus:border-brand-primary outline-none py-1"
                                                    value={flow.name}
                                                    onChange={(e) => updateFlow(flow.id, 'name', e.target.value)}
                                                    placeholder="Ex: Análise de Copy"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] uppercase font-bold text-gray-500">Texto do Botão (App)</label>
                                                <input 
                                                    className="w-full bg-gray-800 border border-gray-600 rounded p-2 text-xs text-gray-300 focus:border-brand-primary outline-none mt-1"
                                                    value={flow.label}
                                                    onChange={(e) => updateFlow(flow.id, 'label', e.target.value)}
                                                    placeholder="Ex: Criar Copy Agora"
                                                />
                                            </div>
                                            <div className="flex items-center justify-between pt-2">
                                                <span className="text-xs text-gray-400">Status: {flow.active ? 'Visível' : 'Oculto'}</span>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input 
                                                        type="checkbox" 
                                                        className="sr-only peer" 
                                                        checked={flow.active} 
                                                        onChange={(e) => updateFlow(flow.id, 'active', e.target.checked)}
                                                    />
                                                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB 6: Relatórios */}
                    {activeTab === 5 && (
                        <div className="flex flex-col items-center justify-center h-full py-10 space-y-6 animate-fade-in">
                            <Activity className="w-20 h-20 text-gray-700"/>
                            <h3 className="text-2xl font-bold text-white">Central de Relatórios</h3>
                            <p className="text-gray-400 max-w-md text-center">
                                Exporte os dados completos de uso, faturamento e performance da IA para análise externa (Excel/PDF).
                            </p>
                            <div className="flex gap-4">
                                <Button className="!bg-green-600 hover:!bg-green-500"><Download className="w-4 h-4 mr-2"/> Baixar CSV Completo</Button>
                                <Button variant="secondary"><Download className="w-4 h-4 mr-2"/> Relatório em PDF</Button>
                            </div>
                        </div>
                    )}

                    {/* TAB 7: Manutenção */}
                    {activeTab === 6 && (
                        <div className="space-y-8 animate-fade-in">
                            {/* Maintenance Toggle */}
                            <div className="flex flex-col items-center justify-center py-6 border-b border-gray-700">
                                <AlertTriangle className={`w-16 h-16 ${isMaintenanceActive ? 'text-red-500 animate-pulse' : 'text-gray-700'} mb-4`}/>
                                <div className="text-center">
                                    <h3 className="text-xl font-bold text-white">Modo de Manutenção</h3>
                                    <p className="text-gray-400 text-sm max-w-md mt-1 mb-4">
                                        Ao ativar, o acesso à ferramenta Mestre IA será bloqueado para todos os alunos. Apenas administradores poderão acessar.
                                    </p>
                                </div>
                                
                                <div className="flex items-center gap-4 bg-gray-900 p-4 rounded-xl border border-gray-700">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="sr-only peer" 
                                            checked={isMaintenanceActive} 
                                            onChange={(e) => handleToggleMaintenance(e.target.checked)}
                                        />
                                        <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-red-500"></div>
                                    </label>
                                    <span className={`font-bold ${isMaintenanceActive ? 'text-red-500' : 'text-gray-500'}`}>
                                        {isMaintenanceActive ? 'BLOQUEIO GERAL ATIVO' : 'Sistema Liberado'}
                                    </span>
                                </div>
                            </div>

                            {/* Prompt Editor */}
                            <div>
                                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-brand-primary"/> Editor de Regras (Prompts)
                                </h3>
                                <p className="text-sm text-gray-400 mb-4">
                                    Personalize o comportamento da IA para cada card. As alterações são aplicadas imediatamente para todos os alunos.
                                </p>

                                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                                    <div className="mb-4">
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Selecione o Card para Editar</label>
                                        <select 
                                            className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white focus:border-brand-primary outline-none"
                                            value={selectedFlowId}
                                            onChange={(e) => handleFlowSelectionForEdit(e.target.value)}
                                        >
                                            <option value="">-- Selecione um Card --</option>
                                            {flowsForPromptEditing.map(flow => (
                                                <option key={flow.id} value={flow.id}>{flow.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {selectedFlowId && (
                                        <div className="animate-fade-in">
                                            <div className="flex justify-between items-center mb-2">
                                                <label className="block text-xs font-bold text-gray-500 uppercase">Prompt do Sistema</label>
                                                {customPrompts[selectedFlowId] && (
                                                    <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded border border-yellow-500/30 font-bold">
                                                        Personalizado
                                                    </span>
                                                )}
                                            </div>
                                            <textarea 
                                                className="w-full bg-black/50 border border-gray-600 rounded-lg p-4 text-gray-300 font-mono text-sm h-96 focus:border-brand-primary outline-none resize-y leading-relaxed"
                                                value={promptText}
                                                onChange={(e) => setPromptText(e.target.value)}
                                                placeholder="Digite as instruções para a IA..."
                                            />
                                            
                                            <div className="flex gap-4 mt-4">
                                                <Button 
                                                    variant="secondary" 
                                                    onClick={handleResetPrompt}
                                                    disabled={isSavingPrompt}
                                                    className="flex-1 !bg-gray-800 border border-gray-600 hover:!bg-gray-700"
                                                >
                                                    <RefreshCw className="w-4 h-4 mr-2"/> Restaurar Padrão
                                                </Button>
                                                <Button 
                                                    onClick={handleSavePrompt} 
                                                    isLoading={isSavingPrompt}
                                                    className="flex-1 !bg-green-600 hover:!bg-green-500 text-white font-bold"
                                                >
                                                    <Save className="w-4 h-4 mr-2"/> Salvar Regra Personalizada
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-700 bg-gray-900 flex justify-end gap-3 flex-shrink-0">
                    <Button variant="secondary" onClick={onClose}>Fechar</Button>
                    <Button onClick={handleSave} className="!bg-green-600 hover:!bg-green-500 flex items-center gap-2">
                        <Save className="w-4 h-4"/> Salvar Alterações
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};

// --- MAIN PAGE COMPONENT ---
const MestreIAAdminPage: React.FC<MestreIAAdminPageProps> = ({ onTestMode, onUseTool }) => {
  // Main State for KPI Cards
  const [stats, setStats] = useState({
    faturamento: 122000,
    recordeFaturamento: 115000,
    tarefasHoje: 4821,
    tarefasOntem: 4100,
    alunosAtivos: 1683,
    creditosVendidos: 24500,
  });

  const [activeModal, setActiveModal] = useState<'revenue' | 'tasks' | 'students' | 'credits' | 'settings' | null>(null);

  // Derived Logic for Badges
  const isRecord = stats.faturamento > stats.recordeFaturamento;
  const growth = ((stats.tarefasHoje - stats.tarefasOntem) / stats.tarefasOntem) * 100;
  const isHighGrowth = growth > 10;

  // Mock data for the 17 cards usage percentage
  const flowUsageStats = useMemo(() => [
      { label: 'Mestre dos Negócios 👔', val: 12, color: 'bg-blue-600' },
      { label: 'Kwai Turbinado 🔥', val: 10, color: 'bg-orange-500' },
      { label: 'Vendas Hoje 💰', val: 9, color: 'bg-green-500' },
      { label: 'E-mail Mkt Turbinado 📧', val: 8, color: 'bg-yellow-500' },
      { label: 'Página de Vendas 🚀', val: 7, color: 'bg-purple-500' },
      { label: 'Conteúdo Viral 🔥', val: 7, color: 'bg-pink-500' },
      { label: 'Meta Ads Zero 📱', val: 6, color: 'bg-blue-500' },
      { label: 'Google Ads Zero 🗂️', val: 6, color: 'bg-red-500' },
      { label: 'Ofertas Irresistíveis 💎', val: 5, color: 'bg-teal-400' },
      { label: 'Lançamento Perfeito 🎯', val: 5, color: 'bg-red-600' },
      { label: 'Recuperar Carrinho 🛒', val: 5, color: 'bg-orange-400' },
      { label: 'Sou Influencer 🌟', val: 4, color: 'bg-indigo-500' },
      { label: 'Thumbnails e Títulos 🖼️', val: 4, color: 'bg-lime-500' },
      { label: 'Análise Concorrente 🔍', val: 4, color: 'bg-rose-500' },
      { label: 'Calendário Conteúdo 📅', val: 3, color: 'bg-amber-500' },
      { label: 'TikTok Ads 🎵', val: 3, color: 'bg-fuchsia-500' },
      { label: 'YouTube do Zero ▶️', val: 2, color: 'bg-red-700' },
  ], []);

  useEffect(() => {
    // Simulated Real-time Updates (Mocking Firestore Snapshot)
    const interval = setInterval(() => {
        setStats(prev => ({
            ...prev,
            tarefasHoje: prev.tarefasHoje + Math.floor(Math.random() * 5), // Live increment
            faturamento: prev.faturamento + (Math.random() > 0.8 ? 97 : 0) // Random sales
        }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4 lg:p-6 animate-fade-in space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4 bg-gray-800/50 p-3 rounded-xl border border-gray-700/50">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-lg border border-brand-primary/20">
                <Crown className="w-6 h-6 text-brand-primary" />
            </div>
            <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Mestre IA <span className="text-brand-primary">Analytics</span></h1>
            <p className="text-xs text-gray-400">Monitoramento em tempo real de performance.</p>
            </div>
        </div>

        <div className="flex items-center gap-2">
            <button 
                onClick={() => setActiveModal('settings')}
                className="bg-gray-800 hover:bg-gray-700 p-2 rounded-lg transition border border-gray-700 group flex items-center justify-center"
                title="Configurações Gerais"
            >
                <Settings className="w-4 h-4 text-gray-400 group-hover:text-white" />
            </button>
            <button
                onClick={onUseTool}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-2 px-4 rounded-full shadow-md shadow-purple-900/20 flex items-center gap-2 transition"
            >
                <PlayCircle className="w-3 h-3" />
                Usar Ferramenta
            </button>
            <button
                onClick={onTestMode}
                className="bg-gradient-to-r from-brand-primary to-yellow-500 hover:from-yellow-500 hover:to-brand-primary 
                        text-black font-bold text-xs py-2 px-4 rounded-full 
                        shadow-md shadow-brand-primary/20 flex items-center gap-2 transform hover:scale-105 transition"
            >
                <Crown className="w-3 h-3" />
                TESTAR COMO ALUNO
            </button>
        </div>
      </div>

      {/* Main Stats Grid - Interactive Cards - SMALLER */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Faturamento */}
        <div 
            onClick={() => setActiveModal('revenue')}
            className="bg-gray-800 border border-gray-700 p-3 rounded-xl flex flex-col justify-between hover:border-brand-primary transition-all cursor-pointer shadow-sm group relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-1 relative z-10">
             <div className="p-1.5 bg-brand-primary/10 rounded-lg text-brand-primary group-hover:bg-brand-primary group-hover:text-black transition-colors">
                <DollarSign className="w-4 h-4" />
             </div>
             {isRecord && <span className="text-[9px] font-bold bg-yellow-500 text-black px-2 py-0.5 rounded-full animate-pulse">Recorde 🔥</span>}
          </div>
          <div className="relative z-10">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-0.5">Faturamento IA</p>
            <p className="text-lg font-black text-white group-hover:text-brand-primary transition-colors">R$ {stats.faturamento.toLocaleString()}</p>
          </div>
          {/* Subtle BG Effect */}
          <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-brand-primary/5 rounded-full blur-xl group-hover:bg-brand-primary/20 transition-all"></div>
        </div>

        {/* Card 2: Tarefas Hoje */}
        <div 
            onClick={() => setActiveModal('tasks')}
            className="bg-gray-800 border border-gray-700 p-3 rounded-xl flex flex-col justify-between hover:border-blue-500 transition-all cursor-pointer shadow-sm group relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-1 relative z-10">
            <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <TrendingUp className="w-4 h-4" />
            </div>
            {isHighGrowth && <span className="text-green-400 text-[10px] font-bold bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">+{growth.toFixed(1)}%</span>}
          </div>
          <div className="relative z-10">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-0.5">Tarefas Hoje</p>
            <p className="text-lg font-black text-white group-hover:text-blue-400 transition-colors">{stats.tarefasHoje.toLocaleString()}</p>
          </div>
        </div>

        {/* Card 3: Alunos Ativos */}
        <div 
            onClick={() => setActiveModal('students')}
            className="bg-gray-800 border border-gray-700 p-3 rounded-xl flex flex-col justify-between hover:border-purple-500 transition-all cursor-pointer shadow-sm group relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-1 relative z-10">
            <div className="p-1.5 bg-purple-500/10 rounded-lg text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-0.5">Alunos Ativos</p>
            <p className="text-lg font-black text-white group-hover:text-purple-400 transition-colors">{stats.alunosAtivos.toLocaleString()}</p>
            <p className="text-gray-600 text-[9px] mt-1">Últimos 30 dias</p>
          </div>
        </div>

        {/* Card 4: Créditos Vendidos */}
        <div 
            onClick={() => setActiveModal('credits')}
            className="bg-gray-800 border border-gray-700 p-3 rounded-xl flex flex-col justify-between hover:border-green-500 transition-all cursor-pointer shadow-sm group relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-1 relative z-10">
            <div className="p-1.5 bg-green-500/10 rounded-lg text-green-500 group-hover:bg-green-500 group-hover:text-white transition-colors">
                <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-0.5">Créditos Vendidos</p>
            <p className="text-lg font-black text-white group-hover:text-green-400 transition-colors">{stats.creditosVendidos.toLocaleString()}</p>
            <p className="text-gray-600 text-[9px] mt-1">Neste mês</p>
          </div>
        </div>
      </div>

      {/* Usage Chart Section - Atividade Recente */}
      <div className="flex flex-col gap-4">
          {/* Card 1: Activity Chart - Now full width */}
          <div className="w-full bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-brand-primary"/> Atividade Recente (Tarefas/Hora)
                </h3>
                <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/20 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Ao Vivo
                </span>
              </div>
              <div className="h-40 flex items-end gap-2 md:gap-3">
                  {[35, 50, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
                      <div key={i} className="flex-1 bg-gray-700/30 rounded-t relative group hover:bg-brand-primary/10 transition-colors h-full flex items-end">
                          <div 
                            className="w-full bg-brand-primary rounded-t transition-all duration-500 ease-out group-hover:bg-yellow-400 opacity-90"
                            style={{height: `${h}%`}}
                          ></div>
                          {/* Tooltip */}
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none border border-gray-700 shadow-lg">
                              {h * 12} tarefas
                          </div>
                      </div>
                  ))}
              </div>
              <div className="flex justify-between text-[9px] text-gray-500 mt-2 font-mono uppercase tracking-widest px-1">
                  <span>08h</span>
                  <span>12h</span>
                  <span>23h</span>
              </div>
          </div>

          {/* Card 2: Top Prompt Types - Now below and full width (grid inside for better layout on wide screens) */}
          <div className="w-full bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-sm flex flex-col h-full" style={{ scrollbarWidth: 'thin' }}>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-500"/> Top Prompt Types (17 Flows)
              </h3>
              {/* Added grid for internal items so it looks good full width */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1 overflow-y-auto pr-2 max-h-[400px] lg:max-h-full" style={{ scrollbarColor: '#374151 transparent', scrollbarWidth: 'thin' }}>
                  {flowUsageStats.map((item) => (
                      <div key={item.label} className="w-full">
                          <div className="flex justify-between text-sm text-gray-200 mb-1.5">
                              <span className="truncate mr-2 font-medium" title={item.label}>{item.label}</span>
                              <span className="font-bold">{item.val}%</span>
                          </div>
                          <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden">
                              <div className={`h-full ${item.color}`} style={{width: `${item.val}%`}}></div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>

      <div className="mt-8 animate-fade-in">
          <AiCostWidget />
      </div>

      {/* MODALS */}
      <DetailModal isOpen={activeModal === 'revenue'} onClose={() => setActiveModal(null)} title="Relatório Financeiro Detalhado">
          <RevenueDetail />
      </DetailModal>

      <DetailModal isOpen={activeModal === 'tasks'} onClose={() => setActiveModal(null)} title="Análise de Volume de Tarefas">
          <TasksDetail />
      </DetailModal>

      <DetailModal isOpen={activeModal === 'students'} onClose={() => setActiveModal(null)} title="Engajamento de Alunos">
          <StudentsDetail />
      </DetailModal>

      <DetailModal isOpen={activeModal === 'credits'} onClose={() => setActiveModal(null)} title="Vendas de Créditos (Upsell)">
          <CreditsDetail />
      </DetailModal>

      {activeModal === 'settings' && <SettingsModal onClose={() => setActiveModal(null)} />}
    </div>
  );
};

export default MestreIAAdminPage;

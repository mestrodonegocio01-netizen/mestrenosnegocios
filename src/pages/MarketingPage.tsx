
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { 
    Megaphone, CheckCircle, PlusCircle, Settings, 
    BarChart3, Link as LinkIcon, 
    Phone, Mail as MailIcon, Layers, Zap,
    Activity, AlertTriangle, MessageSquare,
    TrendingUp, ArrowLeft, ShieldCheck, Film, 
    PlayCircle, Copy, Trash, DollarSign, Crown, LockClosed, Search,
    Cpu, Target, RefreshCw, X as XIcon, Mic, Database, Save, FileText,
    Eye, EyeOff, Camera, Robot, Flash, Bell,
    User, Users, Rocket, Instagram, Tiktok, Youtube, Facebook, ClipboardCopy, Key, Globe, Download,
    Send, Brain, MousePointer, Clock, Pencil, Server, Smartphone, Code, Terminal, GitBranch, ShoppingBag, CreditCard, Box,
    Monitor, RotateCcw, Share2, Palette, Whatsapp
} from '../components/Icons';
import toast from 'react-hot-toast';
import { getCustomPrompts, saveCustomPrompt, getSalesTeam, getInfluencers, getLeads, getUsageLimit, getAppProducts, sendEvolutionMessage } from '../services/mockFirebase';
import { MESTRE_IA_PROMPTS } from '../services/prompts';
import { callMestreIA } from '../services/mestreIaService';
import { SharedAccount } from '../types';

// --- TYPES & CONFIG ---

type MarketingTab = 'dashboard' | 'ugc_automation' | 'bot_automation' | 'viral_creatives' | 'whatsapp';

const ALL_TABS: { id: MarketingTab; label: string; description: string; icon: any; color: string; bgColor: string }[] = [
    { id: 'dashboard', label: 'Dashboard 2026', description: 'Visão em tempo real', icon: BarChart3, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
    { id: 'viral_creatives', label: 'Criativos Virais', description: 'Detectar & Clonar', icon: Film, color: 'text-red-500', bgColor: 'bg-red-500/10' },
    { id: 'ugc_automation', label: 'Máquina UGC (11-13)', description: 'Fábrica de Vídeos', icon: Camera, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10' },
    { id: 'bot_automation', label: 'Bot de Vendas (14)', description: 'Monitoramento & Resposta', icon: Robot, color: 'text-green-400', bgColor: 'bg-green-500/10' },
    { id: 'whatsapp', label: 'WhatsApp Evolution', description: 'Vendedor Implacável', icon: Phone, color: 'text-green-500', bgColor: 'bg-green-500/10' },
];

// --- HELPER COMPONENTS ---

const PowerSwitch: React.FC<{ isActive: boolean }> = ({ isActive }) => (
    <div className={`w-8 h-4 rounded-full relative transition-colors duration-300 ${isActive ? 'bg-white/30' : 'bg-gray-600'}`}>
        <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all duration-300 ${isActive ? 'left-4.5' : 'left-0.5'}`} style={{left: isActive ? '18px' : '2px'}}></div>
    </div>
);

const ApiStatusBadge: React.FC<{ name: string, status: string, detail?: string, ping?: string }> = ({ name, status, detail, ping }) => (
    <div className="flex flex-col bg-gray-900 p-2.5 rounded-lg border border-gray-700 relative overflow-hidden group hover:border-gray-600 transition-colors">
        <div className="flex items-center gap-2 mb-1">
            <span className={`w-1.5 h-1.5 rounded-full ${status === 'online' ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-red-500'}`}></span>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-tight">{name}</span>
        </div>
        {(detail || ping) && (
            <div className="flex justify-between items-center mt-0.5">
                {detail && <span className="text-[9px] text-gray-500 font-mono truncate">{detail}</span>}
                {ping && <span className="text-[9px] text-green-600 font-mono ml-auto">{ping}</span>}
            </div>
        )}
    </div>
);

const MetricBox: React.FC<{ label: string, value: string, color?: string }> = ({ label, value, color = "text-white" }) => (
    <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 hover:border-gray-600 transition-colors">
        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1 tracking-wider">{label}</p>
        <p className={`text-lg font-bold ${color} font-mono tracking-tight`}>{value}</p>
    </div>
);

// --- SUB-COMPONENTS ---

// NEXUS AUTONOMOUS SYSTEM VISUALIZATION
const NexusAutonomousSystem: React.FC = () => {
    const [logs, setLogs] = useState<string[]>([]);
    const [activeStep, setActiveStep] = useState(0);
    const steps = [
        { name: 'Radar Viral', icon: Search, color: 'text-blue-400', status: 'Varrendo...' },
        { name: 'Studio IA', icon: Camera, color: 'text-purple-400', status: 'Produzindo...' },
        { name: 'Distribuição', icon: Rocket, color: 'text-green-400', status: 'Publicando...' },
        { name: 'Bot Sentinela', icon: Robot, color: 'text-yellow-400', status: 'Moderando...' },
        { name: 'Funil Scale', icon: TrendingUp, color: 'text-red-500', status: 'Injetando Ads...' }
    ];

    useEffect(() => {
        const cycle = [
            { step: 0, msg: "📡 [RADAR] Vídeo tendência detectado: 'Nicho Renda Extra' (2.1M views). Estrutura copiada." },
            { step: 1, msg: "🎬 [STUDIO] Gerando roteiro adaptado via Card 11... Renderizando no Card 12 (100%)." },
            { step: 2, msg: "🚀 [DISTRIBUIÇÃO] Card 13 ativado: Publicando em 5 contas (TikTok, Insta, Kwai)." },
            { step: 3, msg: "🤖 [SENTINELA] Bot WhatsApp: Lead 'João' qualificado como 'Quente'. Áudio de vendas enviado." },
            { step: 4, msg: "💰 [ECOSSISTEMA] Venda confirmada via Webhook Hotmart: R$ 197,00 (Produto: Mestre 15X)." },
            { step: 4, msg: "📧 [EMAIL MKT] Lead de abandono recuperado. Tag 'Cliente' aplicada no CRM." },
            { step: 4, msg: "⚡ [OTIMIZADOR] Página de Vendas (Funil & PGS): Conversão subiu para 28%. Escalando orçamento." }
        ];

        let index = 0;
        const interval = setInterval(() => {
            const current = cycle[index % cycle.length];
            setActiveStep(current.step);
            setLogs(prev => [current.msg, ...prev].slice(0, 8)); 
            index++;
        }, 2500); 

        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="col-span-full p-0 overflow-hidden border border-brand-primary/30 relative mb-6">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-yellow-500 to-red-500 animate-pulse"></div>
            <div className="bg-gray-900/90 p-4 border-b border-gray-700 flex justify-between items-center">
                <h3 className="font-black text-white uppercase flex items-center gap-2 tracking-wider">
                    <Brain className="w-6 h-6 text-brand-primary" /> Nexus Autônomo <span className="text-[10px] bg-brand-primary text-black px-2 py-0.5 rounded font-bold">LIVE</span>
                </h3>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Activity className="w-4 h-4 text-green-500 animate-pulse" /> Ecossistema Integrado (Funil + Bot + IA)
                </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Visual Pipeline */}
                <div className="flex flex-col justify-center">
                    <div className="flex justify-between items-center relative">
                        {/* Connecting Line */}
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-800 -z-0"></div>
                        <motion.div 
                            className="absolute top-1/2 left-0 h-1 bg-brand-primary -z-0" 
                            initial={{ width: '0%' }}
                            animate={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
                            transition={{ duration: 0.5 }}
                        ></motion.div>

                        {steps.map((step, idx) => (
                            <div key={idx} className="relative z-10 flex flex-col items-center gap-2">
                                <motion.div 
                                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center bg-gray-900 transition-all duration-300 ${activeStep === idx ? `border-brand-primary shadow-[0_0_15px_rgba(250,204,21,0.5)] scale-110` : activeStep > idx ? 'border-brand-primary/50 text-gray-400' : 'border-gray-700 text-gray-600'}`}
                                >
                                    <step.icon className={`w-6 h-6 ${activeStep === idx ? step.color : activeStep > idx ? 'text-gray-400' : 'text-gray-600'}`} />
                                </motion.div>
                                <p className={`text-[10px] font-bold uppercase ${activeStep === idx ? 'text-white' : 'text-gray-500'}`}>{step.name}</p>
                                {activeStep === idx && (
                                    <motion.span 
                                        initial={{ opacity: 0, y: -10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        className="absolute -bottom-6 text-[9px] text-brand-primary whitespace-nowrap bg-black/50 px-2 py-0.5 rounded"
                                    >
                                        {step.status}
                                    </motion.span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Live Terminal */}
                <div className="bg-black/50 rounded-xl border border-gray-700 p-4 font-mono text-xs h-40 overflow-hidden flex flex-col shadow-inner">
                    <div className="flex justify-between text-gray-500 mb-2 border-b border-gray-800 pb-1">
                        <span>SYSTEM LOG</span>
                        <span>AUTO-EXEC</span>
                    </div>
                    <div className="flex-1 space-y-2 overflow-hidden relative">
                        <AnimatePresence initial={false}>
                            {logs.map((log, i) => (
                                <motion.div 
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="text-green-400/90 truncate flex items-center gap-2"
                                >
                                    <span className="text-gray-600 w-[70px]">[{new Date().toLocaleTimeString()}]</span>
                                    <span>{log}</span>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {/* Matrix Fade Effect */}
                        <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-gray-900 to-transparent pointer-events-none"></div>
                    </div>
                </div>
            </div>
        </Card>
    );
};

// --- ECOSYSTEM DASHBOARD 2026 ---
const EcosystemDashboard2026: React.FC = () => {
    const [metrics, setMetrics] = useState({
        totalRevenue: 245890.00,
        activeLeads: 12450,
        aiTasks: 8420,
        messagesSent: 142500,
        conversionRate: 8.4,
        emailOpenRate: 42.5,
        funnelVisits: 89400,
        activeCampaigns: 12
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [sales, infs, leads, limit] = await Promise.all([
                    getSalesTeam(),
                    getInfluencers(),
                    getLeads(),
                    getUsageLimit()
                ]);
                
                const salesRevenue = sales.reduce((acc, s) => acc + s.revenueToday, 0);
                const infRevenue = infs.reduce((acc, i) => acc + i.totalEarnings, 0);
                const liveRevenue = 245890.00 + salesRevenue + infRevenue; 
                
                const liveLeads = 12450 + leads.length;
                const liveTasks = 8420 + Math.floor(limit.current_usage * 5); 
                
                setMetrics(prev => ({
                    ...prev,
                    totalRevenue: liveRevenue,
                    activeLeads: liveLeads,
                    aiTasks: liveTasks,
                    messagesSent: 142500 + Math.floor(Math.random() * 100),
                }));
            } catch (e) { console.error(e); }
        };
        
        fetchData();
        const interval = setInterval(fetchData, 5000); 
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="p-4 border-l-4 border-l-green-500 bg-gray-800">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-xs text-gray-400 uppercase font-bold">Receita Total do Ecossistema</p>
                        <div className="p-1.5 bg-green-500/10 rounded-lg text-green-400"><DollarSign className="w-4 h-4"/></div>
                    </div>
                    <h3 className="text-2xl font-black text-white">R$ {metrics.totalRevenue.toLocaleString('pt-BR')}</h3>
                    <p className="text-[10px] text-green-400 mt-1 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> +18% esta semana</p>
                </Card>

                <Card className="p-4 border-l-4 border-l-blue-500 bg-gray-800">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-xs text-gray-400 uppercase font-bold">Leads Ativos (Funil + Bot)</p>
                        <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400"><Users className="w-4 h-4"/></div>
                    </div>
                    <h3 className="text-2xl font-black text-white">{metrics.activeLeads.toLocaleString()}</h3>
                    <p className="text-[10px] text-gray-500 mt-1">Origem: 45% Orgânico / 55% Pago</p>
                </Card>

                <Card className="p-4 border-l-4 border-l-yellow-500 bg-gray-800">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-xs text-gray-400 uppercase font-bold">Produtividade IA (Tarefas)</p>
                        <div className="p-1.5 bg-yellow-500/10 rounded-lg text-yellow-400"><Zap className="w-4 h-4"/></div>
                    </div>
                    <h3 className="text-2xl font-black text-white">{metrics.aiTasks.toLocaleString()}</h3>
                    <p className="text-[10px] text-gray-500 mt-1">Economia estimada: R$ 42k em salários</p>
                </Card>

                <Card className="p-4 border-l-4 border-l-purple-500 bg-gray-800">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-xs text-gray-400 uppercase font-bold">Engajamento Automático</p>
                        <div className="p-1.5 bg-purple-500/10 rounded-lg text-purple-400"><MessageSquare className="w-4 h-4"/></div>
                    </div>
                    <h3 className="text-2xl font-black text-white">{metrics.messagesSent.toLocaleString()}</h3>
                    <p className="text-[10px] text-gray-500 mt-1">Msgs (WhatsApp + E-mail + Direct)</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-6 bg-gray-800 border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Activity className="w-5 h-5 text-brand-primary"/> Performance por Canal (24h)
                        </h3>
                        <div className="flex gap-2">
                            <span className="text-[10px] bg-green-900/30 text-green-400 px-2 py-1 rounded border border-green-500/20 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Tempo Real</span>
                        </div>
                    </div>
                    <div className="space-y-5">
                        <div className="relative">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white font-bold flex items-center gap-2"><Phone className="w-4 h-4 text-green-500"/> Bot WhatsApp (Evolution)</span>
                                <span className="text-green-400 font-bold">R$ 145.200 (59%)</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-green-500 h-full w-[59%]"></div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white font-bold flex items-center gap-2"><Layers className="w-4 h-4 text-blue-500"/> Páginas de Venda (Funil)</span>
                                <span className="text-blue-400 font-bold">R$ 68.400 (28%)</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-blue-500 h-full w-[28%]"></div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white font-bold flex items-center gap-2"><MailIcon className="w-4 h-4 text-yellow-500"/> E-mail Marketing AI</span>
                                <span className="text-yellow-400 font-bold">R$ 32.290 (13%)</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-yellow-500 h-full w-[13%]"></div>
                            </div>
                        </div>
                    </div>
                </Card>
                <Card className="p-6 bg-gray-800 border-gray-700">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <Brain className="w-5 h-5 text-purple-500"/> Eficiência da Máquina
                    </h3>
                    <div className="flex items-center justify-center mb-6">
                        <div className="relative w-40 h-40">
                             <svg className="w-full h-full transform -rotate-90">
                                <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-700/30" />
                                <motion.circle
                                    cx="80" cy="80" r="70"
                                    stroke="currentColor" strokeWidth="12"
                                    fill="transparent"
                                    strokeDasharray="440"
                                    strokeDashoffset="440" 
                                    animate={{ strokeDashoffset: 440 - (440 * 0.94) }} 
                                    transition={{ duration: 2, ease: "easeOut" }}
                                    className="text-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-3xl font-black text-white">94%</span>
                                <span className="text-[10px] text-gray-400 uppercase">Automação</span>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

const ConnectAccountModal: React.FC<{ isOpen: boolean, onClose: () => void, onConnect: (data: any) => void }> = ({ isOpen, onClose, onConnect }) => {
    const [platform, setPlatform] = useState('Instagram');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [productList, setProductList] = useState<string[]>([]);
    const [isProductListOpen, setIsProductListOpen] = useState(false);

    useEffect(() => {
        if(isOpen) {
             getAppProducts().then(prods => {
                 setProductList(prods.map(p => p.name));
             });
        }
    }, [isOpen]);

    const filteredProducts = productList.filter(p => p.toLowerCase().includes(productSearch.toLowerCase()));

    if (!isOpen) return null;

    const handleConnect = () => {
        if (!username) return toast.error("Digite o usuário");
        if (!productSearch) return toast.error("Vincule a um produto");
        if (!password) return toast.error("Senha da plataforma obrigatória");
        onConnect({ platform, username, product: productSearch, password });
        onClose();
    }

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[70] p-4">
            <div className="bg-gray-800 w-full max-w-md rounded-xl p-6 border border-gray-700 relative z-[71]">
                <h3 className="font-bold text-white text-lg mb-4">Conectar Nova Conta</h3>
                <div className="space-y-4">
                    <div className="relative">
                        <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">1. Vincular ao Produto</label>
                        <input className="w-full bg-gray-900 border border-gray-600 rounded-lg p-2 text-white outline-none focus:border-brand-primary placeholder-gray-500 text-sm" placeholder="Buscar ou criar produto..." value={productSearch} onChange={e => { setProductSearch(e.target.value); setIsProductListOpen(true); }} onFocus={() => setIsProductListOpen(true)} onBlur={() => setTimeout(() => setIsProductListOpen(false), 200)} />
                        {isProductListOpen && filteredProducts.length > 0 && (
                            <div className="absolute top-full left-0 w-full bg-gray-800 border border-gray-600 rounded-lg mt-1 max-h-40 overflow-y-auto custom-scrollbar z-50 shadow-xl">
                                {filteredProducts.map((p, idx) => (<div key={idx} className="p-2 hover:bg-gray-700 cursor-pointer text-sm text-gray-300" onClick={() => setProductSearch(p)}>{p}</div>))}
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">2. Plataforma</label>
                        <select className="w-full bg-gray-900 border border-gray-600 rounded-lg p-2 text-white outline-none" value={platform} onChange={(e) => setPlatform(e.target.value)}><option>Instagram</option><option>TikTok</option><option>Kwai</option><option>YouTube</option></select>
                    </div>
                    <Input label="3. Usuário (@)" value={username} onChange={e => setUsername(e.target.value)} placeholder="@seuusuario" />
                    <Input label="4. Senha de Login" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Senha da conta" />
                    <Button onClick={handleConnect} className="w-full mt-4">Conectar</Button>
                    <Button variant="secondary" onClick={onClose} className="w-full">Cancelar</Button>
                </div>
            </div>
        </div>
    );
};

const SalesRecoveryWidget: React.FC = () => {
    return (
        <Card className="p-6 bg-gray-800 border-gray-700 shadow-xl border-l-4 border-l-orange-500 mt-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
             <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                    <RotateCcw className="w-6 h-6 text-orange-500"/> Recuperação de Vendas Automática 💰
                </h3>
                <p className="text-xs text-gray-400 mt-1">O Bot Alex monitora leads pendentes e recupera vendas perdidas.</p>
             </div>
        </Card>
    );
};

const WhatsAppEvolutionView: React.FC = () => {
    return (
        <div className="space-y-6 pb-20 animate-fade-in text-gray-200">
             <Card className="p-6 bg-gray-800 border-gray-700 border-l-4 border-l-green-500">
                <h2 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-3">
                    <Phone className="w-6 h-6 text-green-500"/> BOT INTELIGENTE WHATSAPP
                </h2>
             </Card>
        </div>
    );
};

const BotAutomationView: React.FC<{ accounts: SharedAccount[], onAddAccount: (acc: SharedAccount) => void }> = ({ accounts, onAddAccount }) => {
    return (
        <div className="space-y-8 pb-20 animate-fade-in text-gray-200">
            <Card className="p-6 bg-gray-800 border border-gray-700 rounded-2xl">
                 <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-1">
                     Monitoramento & Resposta automática
                 </h2>
            </Card>
        </div>
    );
};

const ViralCreativesView: React.FC<{ onTransferToUGC: (script: string) => void }> = ({ onTransferToUGC }) => {
    const [videoUrl, setVideoUrl] = useState('');
    const handleAnalyze = () => { toast.success("Analisando estrutura viral..."); };
    return (
        <div className="space-y-6 pb-20 animate-fade-in">
            <div className="flex items-center gap-4 bg-red-900/10 p-6 rounded-xl border border-red-500/20">
                <div className="p-3 bg-red-500 rounded-lg shadow-lg shadow-red-500/20"><Film className="w-8 h-8 text-white"/></div>
                <div><h2 className="text-2xl font-black text-white uppercase">Detector & Clonador Viral</h2><p className="text-red-300 text-sm">Espione concorrentes e clone para o seu produto.</p></div>
            </div>
            <Card className="p-6 border-l-4 border-l-red-500 bg-gray-800">
                <Input label="Cole a URL do Vídeo" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
                <Button onClick={handleAnalyze} className="w-full mt-4">ANALISAR</Button>
            </Card>
        </div>
    );
};

const UGCAutomationView: React.FC<{ 
    initialScript?: string | null, 
    accounts: SharedAccount[], 
    onAddAccount: (acc: SharedAccount) => void,
    onUpdateAccounts: (accounts: SharedAccount[]) => void
}> = ({ initialScript, accounts, onAddAccount, onUpdateAccounts }) => {
    const [loading, setLoading] = useState(false);
    return (
        <div className="space-y-6 animate-fade-in pb-20">
             <Card className="p-6 border-l-4 border-l-yellow-500 bg-gray-800">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Camera className="w-6 h-6 text-yellow-500"/> Criador de Roteiros UGC Viral
                </h3>
                <Button onClick={() => setLoading(true)} className="w-full mt-4">GERAR ROTEIROS</Button>
             </Card>
        </div>
    );
};

const MarketingPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<MarketingTab>('dashboard');
    const [ugcTransferData, setUgcTransferData] = useState<string | null>(null);

    const [sharedAccounts, setSharedAccounts] = useState<SharedAccount[]>([
        { id: 1, username: '@ana.nordeste', platform: 'TikTok', status: 'ONLINE', followers: '1.4M seg', responseTime: '6s', postingStatus: 'idle', product: 'Mestre 15X' },
        { id: 2, username: '@marcos.sp', platform: 'Instagram', status: 'ONLINE', followers: '890k seg', responseTime: '7s', postingStatus: 'idle', product: 'Mentoria Elite' },
    ]);

    const handleAddAccount = (acc: SharedAccount) => { setSharedAccounts(prev => [...prev, acc]); };
    const handleUpdateAccounts = (newAccounts: SharedAccount[]) => { setSharedAccounts(newAccounts); };
    const handleTransferToUGC = (script: string) => { setUgcTransferData(script); setActiveTab('ugc_automation'); };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 p-4 md:p-8 animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white flex items-center gap-3">
                    <Megaphone className="w-8 h-8 text-brand-primary" />
                    Marketing 360º <span className="text-brand-primary">AI</span>
                </h1>
                <p className="text-gray-400 mt-2">Central de comando de marketing automatizado.</p>
            </div>

            <div className="flex overflow-x-auto gap-4 mb-8 pb-4 custom-scrollbar">
                {ALL_TABS.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-3 px-5 py-3 rounded-xl border transition-all whitespace-nowrap min-w-[200px] ${activeTab === tab.id ? `bg-gray-800 border-brand-primary` : 'bg-gray-800/50 border-gray-700'}`}>
                            <div className={`p-2 rounded-lg ${tab.bgColor}`}><Icon className={`w-5 h-5 ${tab.color}`} /></div>
                            <div className="text-left"><p className={`text-sm font-bold ${activeTab === tab.id ? 'text-white' : 'text-gray-300'}`}>{tab.label}</p></div>
                        </button>
                    )
                })}
            </div>

            <AnimatePresence mode="wait">
                <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                    {activeTab === 'dashboard' && (<div><NexusAutonomousSystem /><EcosystemDashboard2026 /></div>)}
                    {activeTab === 'viral_creatives' && <ViralCreativesView onTransferToUGC={handleTransferToUGC} />}
                    {activeTab === 'ugc_automation' && <UGCAutomationView initialScript={ugcTransferData} accounts={sharedAccounts} onAddAccount={handleAddAccount} onUpdateAccounts={handleUpdateAccounts} />}
                    {activeTab === 'bot_automation' && <BotAutomationView accounts={sharedAccounts} onAddAccount={handleAddAccount} />}
                    {activeTab === 'whatsapp' && <WhatsAppEvolutionView />}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default MarketingPage;

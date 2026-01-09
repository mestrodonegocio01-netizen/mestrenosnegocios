
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Cpu, Activity, ShieldCheck, Database, Server, GitBranch, 
    Terminal, Send, Paperclip, BarChart3, AlertTriangle, 
    CheckCircle, LockClosed, PlayCircle, Search, TrendingUp,
    Zap, DollarSign, Globe, Code, RefreshCw, Settings, ShoppingBag, Mail, MessageCircle, X as XIcon, PieChart, Brain, Target, Users, Trophy
} from '../components/Icons';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { runNexusDataCollection, generateStudentActionPlan, getStudents, runToolAnalysis, generateNexusDailyReport, runNexusFeedbackLoop } from '../services/mockFirebase';
import { NexusAnalysisResult, NexusAction, Student, ToolOptimizationReport, NexusDailyReport, NexusTrendAlert, NexusSystemOptimization } from '../types';

// --- MOCK DATA FOR NEXUS ---

interface SystemMetric {
    label: string;
    value: string;
    status: 'optimal' | 'warning' | 'critical';
    trend: string;
}

interface DeploymentStage {
    id: string;
    name: string;
    status: 'idle' | 'running' | 'success' | 'failed';
    progress: number;
    details: string;
}

const DeploymentProtocol: React.FC = () => {
    const [stages, setStages] = useState<DeploymentStage[]>([
        { id: 'sandbox', name: 'Ambiente Seguro (Sandbox)', status: 'success', progress: 100, details: 'Código isolado validado.' },
        { id: 'security', name: 'Varredura de Segurança', status: 'running', progress: 65, details: 'Verificando vulnerabilidades...' },
        { id: 'integration', name: 'Teste de Integração', status: 'idle', progress: 0, details: 'Aguardando aprovação de segurança.' },
        { id: 'production', name: 'Deploy em Produção', status: 'idle', progress: 0, details: 'Bloqueado.' },
    ]);

    useEffect(() => {
        // Simulation of the protocol running
        const interval = setInterval(() => {
            setStages(prev => {
                const newStages = [...prev];
                const runningIdx = newStages.findIndex(s => s.status === 'running');
                if (runningIdx !== -1) {
                    if (newStages[runningIdx].progress < 100) {
                        newStages[runningIdx].progress += 5;
                    } else {
                        newStages[runningIdx].status = 'success';
                        if (runningIdx + 1 < newStages.length) {
                            newStages[runningIdx + 1].status = 'running';
                        }
                    }
                }
                return newStages;
            });
        }, 800);
        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="bg-gray-900 border border-brand-primary/30 p-6 relative overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
                <ShieldCheck className="w-6 h-6 text-brand-primary" />
                <h3 className="text-lg font-bold text-white uppercase tracking-wider">Protocolo de Segurança & Implementação</h3>
            </div>
            
            <div className="space-y-6 relative z-10">
                {stages.map((stage, idx) => (
                    <div key={stage.id} className="relative">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-3">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 text-[10px] font-bold ${
                                    stage.status === 'success' ? 'border-green-500 bg-green-500/20 text-green-500' :
                                    stage.status === 'running' ? 'border-brand-primary bg-brand-primary/20 text-brand-primary' :
                                    stage.status === 'failed' ? 'border-red-500 bg-red-500/20 text-red-500' :
                                    'border-gray-700 bg-gray-800 text-gray-500'
                                }`}>
                                    {stage.status === 'success' ? <CheckCircle className="w-3 h-3"/> : idx + 1}
                                </div>
                                <span className={`text-sm font-bold ${stage.status === 'idle' ? 'text-gray-500' : 'text-white'}`}>
                                    {stage.name}
                                </span>
                            </div>
                            <span className="text-xs text-gray-400 font-mono">{stage.details}</span>
                        </div>
                        <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden ml-9 w-[calc(100%-2.25rem)]">
                            <motion.div 
                                className={`h-full ${stage.status === 'success' ? 'bg-green-500' : 'bg-brand-primary'}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${stage.progress}%` }}
                                transition={{ duration: 0.5 }}
                            />
                        </div>
                        {idx < stages.length - 1 && (
                            <div className={`absolute left-3 top-8 w-0.5 h-6 ${stages[idx+1].status !== 'idle' ? 'bg-brand-primary/50' : 'bg-gray-800'}`}></div>
                        )}
                    </div>
                ))}
            </div>
            
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        </Card>
    );
};

const NexusChat: React.FC = () => {
    const [messages, setMessages] = useState<{role: 'nexus' | 'admin', text: string, type?: 'text' | 'report' | 'code'}[]>([
        { role: 'nexus', text: 'Olá Paulo e Thales. Sistemas operantes. Monitorando 100% da plataforma. Em que posso ajudar hoje?', type: 'text' }
    ]);
    const [input, setInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;
        
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'admin', text: userMsg }]);
        setInput('');
        setIsThinking(true);

        // Simulate AI Logic
        setTimeout(() => {
            let reply = '';
            let type: 'text' | 'report' | 'code' = 'text';

            if (userMsg.toLowerCase().includes('financeiro') || userMsg.toLowerCase().includes('vendas')) {
                reply = "Analisando fluxo de caixa em tempo real...\n\nReceita Hoje: R$ 12.450,00 (+15%)\nLTV Médio: R$ 297,00\nCusto Operacional: R$ 420,00\n\nAlerta: Detectei uma oportunidade de escala no produto 'Mestre 15X'. O CPA caiu 20% nas últimas 4 horas.";
                type = 'report';
            } else if (userMsg.toLowerCase().includes('bug') || userMsg.toLowerCase().includes('erro')) {
                reply = "Varredura de logs iniciada...\n\nNenhuma anomalia crítica detectada no Core.\nEntretanto, o Webhook da Hotmart apresentou 2 falhas de timeout às 03:00 AM. Já apliquei o protocolo de retry automático. Sistema estável.";
                type = 'code';
            } else {
                reply = "Entendido. Estou processando essa solicitação com base nos dados do ecossistema. Um momento...";
            }

            setMessages(prev => [...prev, { role: 'nexus', text: reply, type }]);
            setIsThinking(false);
        }, 1500);
    };

    return (
        <div className="flex flex-col h-[600px] bg-black/40 border border-gray-700 rounded-2xl overflow-hidden relative">
            <div className="bg-gray-900/90 p-4 border-b border-gray-700 flex justify-between items-center backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-primary/20 rounded-lg flex items-center justify-center border border-brand-primary/50 relative">
                        <Cpu className="w-6 h-6 text-brand-primary" />
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">Nexus AI Core</h3>
                        <p className="text-xs text-brand-primary font-mono">ONLINE • v5.2.0 • ACESSO TOTAL</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-800 rounded text-gray-400 hover:text-white" title="Limpar Contexto"><RefreshCw className="w-4 h-4"/></button>
                    <button className="p-2 hover:bg-gray-800 rounded text-gray-400 hover:text-white" title="Configurações"><Settings className="w-4 h-4"/></button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'admin' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                            msg.role === 'admin' 
                                ? 'bg-brand-primary text-black font-medium rounded-tr-none' 
                                : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-none'
                        }`}>
                            {msg.type === 'code' && <Terminal className="w-4 h-4 text-brand-primary mb-2"/>}
                            {msg.type === 'report' && <BarChart3 className="w-4 h-4 text-brand-primary mb-2"/>}
                            <div className="whitespace-pre-wrap">{msg.text}</div>
                        </div>
                    </div>
                ))}
                {isThinking && (
                    <div className="flex justify-start">
                        <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-gray-700 flex gap-2 items-center">
                            <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce delay-75"></div>
                            <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce delay-150"></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 bg-gray-900 border-t border-gray-700">
                <div className="flex gap-2 items-center bg-black/50 p-2 rounded-xl border border-gray-600 focus-within:border-brand-primary transition-colors">
                    <button className="p-2 text-gray-400 hover:text-white transition-colors" title="Upload de Arquivo/Imagem para Análise">
                        <Paperclip className="w-5 h-5"/>
                    </button>
                    <input 
                        className="flex-1 bg-transparent border-none outline-none text-white text-sm"
                        placeholder="Comando para Nexus..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <button 
                        onClick={handleSend}
                        className="p-2 bg-brand-primary hover:bg-yellow-400 text-black rounded-lg transition-colors"
                    >
                        <Send className="w-5 h-5"/>
                    </button>
                </div>
                <div className="flex justify-between mt-2 px-1">
                    <p className="text-[9px] text-gray-500 font-mono">ACESSO ADMIN: Paulo & Thales</p>
                    <p className="text-[9px] text-gray-500 font-mono flex items-center gap-1"><LockClosed className="w-3 h-3"/> CONEXÃO CRIPTOGRAFADA</p>
                </div>
            </div>
        </div>
    );
};

// --- EVENTS MANAGER CARD (NEW) ---
const EventsManagerCard: React.FC = () => {
    // Mock State for Events
    const [events, setEvents] = useState([
        { id: 1, platform: 'Hotmart', type: 'PURCHASE_APPROVED', product: 'Mestre 15X', customer: 'João Silva', time: 'Há 2 min', status: 'success', action: 'Bot: Boas-vindas' },
        { id: 2, platform: 'Kiwify', type: 'PAYMENT_DENIED', product: 'Mentoria Elite', customer: 'Maria Oliveira', time: 'Há 5 min', status: 'warning', action: 'Bot: Recuperação' },
        { id: 3, platform: 'Kioto', type: 'CART_ABANDONED', product: 'Ebook Viral', customer: 'Carlos Tech', time: 'Há 12 min', status: 'warning', action: 'Email: Lista Recuperação' },
        { id: 4, platform: 'Hotmart', type: 'PURCHASE_APPROVED', product: 'Mestre 15X', customer: 'Ana Clara', time: 'Há 45 min', status: 'success', action: 'Bot: Boas-vindas' },
    ]);
    
    const [stats, setStats] = useState({
        processed: 1240,
        actions: 850,
        recovered: 15400
    });

    // Simulate Live Events
    useEffect(() => {
        const interval = setInterval(() => {
            const platforms = ['Hotmart', 'Kiwify', 'Kioto', 'Eduzz'];
            const types = [
                { type: 'PURCHASE_APPROVED', action: 'Bot: Boas-vindas', status: 'success' },
                { type: 'PAYMENT_DENIED', action: 'Bot: Recuperação + Email', status: 'warning' },
                { type: 'CART_ABANDONED', action: 'Email: Lista Recuperação', status: 'warning' },
                { type: 'SUBSCRIPTION_CANCELED', action: 'Nexus: Alerta Admin', status: 'critical' }
            ];
            
            const randomType = types[Math.floor(Math.random() * types.length)];
            const randomPlatform = platforms[Math.floor(Math.random() * platforms.length)];
            const newEvent = {
                id: Date.now(),
                platform: randomPlatform,
                type: randomType.type,
                product: 'Mestre 15X',
                customer: `Cliente ${Math.floor(Math.random() * 1000)}`,
                time: 'Agora',
                status: randomType.status,
                action: randomType.action
            };

            setEvents(prev => [newEvent, ...prev].slice(0, 8)); // Keep last 8
            setStats(prev => ({
                processed: prev.processed + 1,
                actions: prev.actions + 1,
                recovered: randomType.type === 'PURCHASE_APPROVED' ? prev.recovered + 197 : prev.recovered
            }));

        }, 5000); // New event every 5 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="bg-gray-900 border border-brand-primary/30 p-0 overflow-hidden relative shadow-lg">
             <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
             
             <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/90 relative z-10">
                 <div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Activity className="w-5 h-5 text-purple-500 animate-pulse"/> Gerenciador de Eventos
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1">Nexus IA: Monitorando Webhooks (Hotmart, Kiwify, Kioto...)</p>
                 </div>
                 <span className="text-[10px] bg-green-500/20 text-green-400 px-3 py-1 rounded-full border border-green-500/30 font-bold flex items-center gap-2">
                     <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></div> LISTENING
                 </span>
             </div>

             <div className="p-6">
                 {/* Quick Stats */}
                 <div className="grid grid-cols-3 gap-4 mb-6">
                     <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-center">
                         <p className="text-[10px] text-gray-500 uppercase font-bold">Eventos Proc.</p>
                         <p className="text-lg font-black text-white">{stats.processed}</p>
                     </div>
                     <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-center">
                         <p className="text-[10px] text-gray-500 uppercase font-bold">Ações Nexus</p>
                         <p className="text-lg font-black text-blue-400">{stats.actions}</p>
                     </div>
                     <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 text-center">
                         <p className="text-[10px] text-gray-500 uppercase font-bold">Recuperado</p>
                         <p className="text-lg font-black text-green-400">R$ {stats.recovered.toLocaleString()}</p>
                     </div>
                 </div>

                 {/* Live Feed */}
                 <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                     <AnimatePresence initial={false}>
                         {events.map((evt) => (
                             <motion.div 
                                key={evt.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 flex justify-between items-center group hover:bg-gray-800 transition-colors"
                             >
                                 <div className="flex items-center gap-3">
                                     <div className={`p-2 rounded-lg border ${
                                         evt.status === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-500' :
                                         evt.status === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500' :
                                         'bg-red-500/10 border-red-500/30 text-red-500'
                                     }`}>
                                         {evt.status === 'success' ? <CheckCircle className="w-4 h-4"/> : 
                                          evt.status === 'warning' ? <AlertTriangle className="w-4 h-4"/> : 
                                          <AlertTriangle className="w-4 h-4"/>}
                                     </div>
                                     <div>
                                         <div className="flex items-center gap-2">
                                             <span className="text-xs font-bold text-white">{evt.type}</span>
                                             <span className="text-[9px] bg-gray-900 px-1.5 py-0.5 rounded text-gray-400 border border-gray-700 uppercase">{evt.platform}</span>
                                         </div>
                                         <p className="text-[10px] text-gray-500">{evt.customer} • {evt.product}</p>
                                     </div>
                                 </div>

                                 <div className="text-right">
                                     <div className="text-[10px] text-brand-primary font-bold flex items-center justify-end gap-1">
                                         {evt.action.includes('Bot') ? <MessageCircle className="w-3 h-3"/> : 
                                          evt.action.includes('Email') ? <Mail className="w-3 h-3"/> : 
                                          <ShieldCheck className="w-3 h-3"/>}
                                         {evt.action}
                                     </div>
                                     <p className="text-[9px] text-gray-600">{evt.time}</p>
                                 </div>
                             </motion.div>
                         ))}
                     </AnimatePresence>
                 </div>
             </div>
        </Card>
    );
};

// --- NEW COMPONENT: ETAPA 4 - FINANCIAL SUCCESS ALIGNMENT (UPDATED FOR AUTOMATION) ---
const NexusFinancialAlignment: React.FC = () => {
    // Mock Data for "Ciclo Virtuoso" Visualization
    const metrics = {
        totalStudentIncome: 452000,
        activeStudents: 1683,
        upsellRevenue: 89000,
        retentionRate: 94
    };

    return (
        <Card className="bg-gray-800 border-l-4 border-l-green-500 p-6 relative overflow-hidden mt-6 shadow-2xl">
            <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                        <TrendingUp className="w-6 h-6 text-green-500"/> Nexus Financial Core (Etapa 4)
                    </h3>
                    <p className="text-gray-400 text-xs mt-1">
                        Monitoramento de receita validada dos alunos (APIs Marketplace).
                    </p>
                </div>
                <div className="bg-green-900/30 px-3 py-1 rounded-full border border-green-500/30 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-green-400 text-xs font-bold">DADOS VALIDADOS</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                {/* Metric 1: Renda Validada */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center group hover:border-green-500/50 transition-colors">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">Renda Total Validada (APIs)</p>
                    <p className="text-3xl font-black text-white group-hover:text-green-400 transition-colors">R$ {metrics.totalStudentIncome.toLocaleString()}</p>
                    <p className="text-[10px] text-green-500 mt-1 bg-green-500/10 px-2 py-0.5 rounded flex items-center gap-1">
                        <Globe className="w-3 h-3"/> Fontes: Hotmart, Kiwify, Etc.
                    </p>
                </div>

                {/* Metric 2: Upsell Conversion */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center group hover:border-blue-500/50 transition-colors">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">Investimento em Upsell (Retorno)</p>
                    <p className="text-3xl font-black text-white group-hover:text-blue-400 transition-colors">R$ {metrics.upsellRevenue.toLocaleString()}</p>
                    <p className="text-[10px] text-blue-400 mt-1 bg-blue-500/10 px-2 py-0.5 rounded">
                        Alunos satisfeitos compram mais.
                    </p>
                </div>

                {/* Metric 3: Retention */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center group hover:border-purple-500/50 transition-colors">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">Taxa de Retenção</p>
                    <div className="relative w-16 h-16 mb-1">
                         <svg className="w-full h-full transform -rotate-90" viewBox="0 0 64 64">
                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-gray-700" />
                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray="175" strokeDashoffset={175 - (175 * 0.94)} className="text-purple-500" strokeLinecap="round" />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">94%</span>
                    </div>
                    <p className="text-[10px] text-gray-400">Ciclo Virtuoso Confirmado</p>
                </div>
            </div>

            {/* Automation Flow Visualization */}
            <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-400 bg-black/20 p-4 rounded-xl border border-gray-800">
                <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-orange-500"/>
                    <span>Venda Externa (Hotmart)</span>
                </div>
                <div className="h-0.5 w-8 bg-gray-700 hidden md:block"></div>
                <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-blue-500"/>
                    <span>Webhook</span>
                </div>
                <div className="h-0.5 w-8 bg-gray-700 hidden md:block"></div>
                <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-purple-500"/>
                    <span>Nexus DB</span>
                </div>
                <div className="h-0.5 w-8 bg-gray-700 hidden md:block"></div>
                <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-yellow-500"/>
                    <span>Nível Atualizado</span>
                </div>
            </div>
        </Card>
    );
}

// --- NEXUS DATA COLLECTOR COMPONENT (ETAPA 2) ---
const NexusDataCollector: React.FC = () => {
    const [isCollecting, setIsCollecting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState<string[]>([]);
    const [analysisResult, setAnalysisResult] = useState<NexusAnalysisResult | null>(null);

    const startCollection = async () => {
        setIsCollecting(true);
        setLogs([]);
        setAnalysisResult(null);
        setProgress(0);

        try {
            const result = await runNexusDataCollection((msg) => {
                setLogs(prev => [msg, ...prev].slice(0, 5));
                setProgress(prev => Math.min(prev + 10, 95));
            });
            setProgress(100);
            setAnalysisResult(result);
            toast.success("Análise de Dados Concluída com Sucesso!", { icon: '📊' });
        } catch (e) {
            toast.error("Erro na coleta de dados.");
        } finally {
            setIsCollecting(false);
        }
    };

    return (
        <Card className="bg-gray-800 border-l-4 border-l-blue-500 p-6 relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                        <Database className="w-5 h-5 text-blue-400"/> Coletor de Dados & Performance
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 max-w-lg">
                        A Nexus IA varre o banco de dados em busca de padrões de comportamento, alunos em risco e oportunidades de upsell. Dados anonimizados para segurança.
                    </p>
                </div>
                <Button 
                    onClick={startCollection} 
                    isLoading={isCollecting}
                    className="!bg-blue-600 hover:!bg-blue-500 !text-xs font-bold"
                >
                    <Search className="w-4 h-4 mr-2"/> Iniciar Varredura Global
                </Button>
            </div>

            {/* Progress & Logs */}
            {isCollecting && (
                <div className="mb-6 space-y-3">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>Processando...</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                        <motion.div 
                            className="bg-blue-500 h-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="bg-black/40 p-3 rounded border border-gray-700 font-mono text-[10px] text-gray-400 h-24 overflow-hidden flex flex-col-reverse">
                        {logs.map((log, i) => (
                            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                                > {log}
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Results Display */}
            <AnimatePresence>
                {analysisResult && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        className="grid grid-cols-1 md:grid-cols-4 gap-4"
                    >
                        <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 text-center">
                            <p className="text-[10px] text-gray-500 uppercase font-bold">Total Analisado</p>
                            <p className="text-xl font-black text-white">{analysisResult.totalAnalyzed}</p>
                        </div>
                        <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 text-center">
                            <p className="text-[10px] text-gray-500 uppercase font-bold">Alunos em Risco</p>
                            <p className="text-xl font-black text-red-400">{analysisResult.highRiskCount}</p>
                        </div>
                        <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 text-center">
                            <p className="text-[10px] text-gray-500 uppercase font-bold">Alta Performance</p>
                            <p className="text-xl font-black text-green-400">{analysisResult.highPerformanceCount}</p>
                        </div>
                        <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 text-center">
                            <p className="text-[10px] text-gray-500 uppercase font-bold">ROI Médio (Base)</p>
                            <p className="text-xl font-black text-blue-400">+{analysisResult.avgROI.toFixed(1)}%</p>
                        </div>
                        
                        <div className="col-span-full mt-2 p-3 bg-blue-900/20 border border-blue-500/30 rounded text-xs text-blue-200 flex gap-2 items-center">
                            <Brain className="w-4 h-4 flex-shrink-0"/>
                            <span>
                                <strong>Insight Nexus:</strong> {analysisResult.highRiskCount > 5 ? 'Detectado alto volume de alunos em risco. Sugiro ativar campanha de "Recuperação" na aba Campanhas Internas.' : 'Base saudável. Sugiro focar em Upsell para os alunos de Alta Performance.'}
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};

// --- NEXUS ACTION PLAN GENERATOR (ETAPA 3) ---
const NexusActionGenerator: React.FC = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [generatedPlans, setGeneratedPlans] = useState<{name: string, plan: NexusAction[]}[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [targetStudentId, setTargetStudentId] = useState('');

    useEffect(() => {
        getStudents().then(setStudents);
    }, []);

    const handleGenerate = async () => {
        setIsProcessing(true);
        setGeneratedPlans([]);
        
        try {
            // If target selected, generate only for one
            const targets = targetStudentId ? students.filter(s => s.uid === targetStudentId) : students.slice(0, 5); // Limit batch for demo
            
            const results = [];
            for (const student of targets) {
                const plan = await generateStudentActionPlan(student.uid);
                if (plan.length > 0) {
                    results.push({ name: student.displayName || 'Aluno', plan });
                }
            }
            
            setGeneratedPlans(results);
            toast.success(`${results.length} Planos de Ação Gerados e Enviados!`, { icon: '🎯' });

        } catch (e) {
            toast.error("Erro ao gerar planos.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Card className="bg-gray-800 border-l-4 border-l-purple-500 p-6 relative overflow-hidden mt-6">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                        <Target className="w-5 h-5 text-purple-400"/> Gerador de Planos de Ação (IA)
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 max-w-lg">
                        Transforma os dados coletados na Etapa 2 em missões práticas e personalizadas para cada aluno.
                        Foca em resolver gargalos de vendas, engajamento e retenção.
                    </p>
                </div>
                <div className="flex gap-2">
                    <select 
                        className="bg-gray-900 border border-gray-600 rounded-lg px-3 text-xs text-white outline-none"
                        value={targetStudentId}
                        onChange={(e) => setTargetStudentId(e.target.value)}
                    >
                        <option value="">Gerar em Lote (Top 5)</option>
                        {students.map(s => <option key={s.uid} value={s.uid}>{s.displayName}</option>)}
                    </select>
                    <Button 
                        onClick={handleGenerate} 
                        isLoading={isProcessing}
                        className="!bg-purple-600 hover:!bg-purple-500 !text-xs font-bold"
                    >
                        <Brain className="w-4 h-4 mr-2"/> Gerar e Atribuir Missões
                    </Button>
                </div>
            </div>

            {/* Generated Plans Preview */}
            <AnimatePresence>
                {generatedPlans.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-4"
                    >
                        <p className="text-xs text-gray-400 font-bold uppercase">Últimos Planos Gerados:</p>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {generatedPlans.map((item, idx) => (
                                <div key={idx} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-800">
                                        <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center text-xs text-purple-400 font-bold">
                                            {item.name.charAt(0)}
                                        </div>
                                        <span className="text-sm font-bold text-white">{item.name}</span>
                                    </div>
                                    <div className="space-y-2">
                                        {item.plan.map((action, actionIdx) => (
                                            <div key={action.id} className="flex gap-2 items-start">
                                                <div className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                                    action.category === 'Social Media' ? 'bg-pink-500' :
                                                    action.category === 'Funil' ? 'bg-blue-500' :
                                                    action.category === 'Produto' ? 'bg-green-500' : 'bg-yellow-500'
                                                }`}></div>
                                                <div>
                                                    <p className="text-xs text-gray-300 font-bold">{action.title}</p>
                                                    <p className="text-[10px] text-gray-500 leading-tight">{action.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};

// --- NEXUS TOOL OPTIMIZER (ETAPA 6) ---
const NexusToolOptimizer: React.FC = () => {
    const [report, setReport] = useState<ToolOptimizationReport | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleScan = async () => {
        setIsScanning(true);
        setReport(null);
        setProgress(0);

        // Simulate progress bar
        const interval = setInterval(() => {
            setProgress(prev => {
                if(prev >= 90) return prev;
                return prev + 10;
            });
        }, 100);

        try {
            const data = await runToolAnalysis();
            clearInterval(interval);
            setProgress(100);
            setTimeout(() => {
                setReport(data);
                setIsScanning(false);
                toast.success("Varredura de Ferramentas Concluída!");
            }, 500);
        } catch (e) {
            clearInterval(interval);
            setIsScanning(false);
            toast.error("Erro na análise.");
        }
    };

    return (
        <Card className="bg-gray-800 border-l-4 border-l-yellow-500 p-6 relative overflow-hidden mt-6 shadow-2xl">
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                        <Settings className="w-6 h-6 text-yellow-500"/> Otimizador de Ferramentas Nexus (Etapa 6)
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 max-w-2xl">
                        A IA correlaciona o ROI dos alunos com o uso das ferramentas do "Mestre IA". Identifica quais cards geram lucro e quais travam o progresso, sugerindo melhorias no sistema ou recomendando trocas de ferramentas aos alunos.
                    </p>
                </div>
                <Button 
                    onClick={handleScan} 
                    isLoading={isScanning}
                    className="!bg-yellow-600 hover:!bg-yellow-500 text-black font-bold !text-xs"
                >
                    <Search className="w-4 h-4 mr-2"/> Analisar Performance das Tools
                </Button>
            </div>

            {/* Scanning Progress */}
            {isScanning && (
                <div className="mb-6 relative z-10">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>Analisando logs de uso e tickets...</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                        <motion.div 
                            className="bg-yellow-500 h-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Report View */}
            <AnimatePresence>
                {report && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10"
                    >
                        {/* Left: System Improvements */}
                        <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2 uppercase">
                                <Cpu className="w-4 h-4 text-red-400"/> Correções Críticas (Admin)
                            </h4>
                            <div className="space-y-3">
                                {report.systemImprovements.map(imp => (
                                    <div key={imp.id} className="bg-gray-800 p-3 rounded-lg border border-gray-600 hover:border-yellow-500/50 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-bold text-white bg-gray-700 px-2 py-0.5 rounded">{imp.toolName}</span>
                                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${imp.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                                {imp.priority}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-300 mb-1">🔴 {imp.description}</p>
                                        <div className="mt-2 pt-2 border-t border-gray-700 flex justify-between items-center">
                                            <span className="text-[10px] text-gray-500">{imp.affectedStudents} alunos afetados</span>
                                            <span className="text-[10px] text-green-400 font-bold flex items-center gap-1">
                                                <Zap className="w-3 h-3"/> {imp.recommendedAction}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {report.systemImprovements.length === 0 && <p className="text-gray-500 text-xs italic">Nenhuma falha crítica detectada.</p>}
                            </div>
                        </div>

                        {/* Right: Student Refinement */}
                        <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2 uppercase">
                                <Users className="w-4 h-4 text-blue-400"/> Sugestões de Refinamento (Aluno)
                            </h4>
                            <div className="space-y-3">
                                {report.studentRecommendations.map(rec => (
                                    <div key={rec.id} className="bg-gray-800 p-3 rounded-lg border border-gray-600 hover:border-blue-500/50 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-bold text-white">Aluno ID: {rec.studentId}</span>
                                            <span className="text-[10px] text-gray-400 bg-gray-900 px-2 py-0.5 rounded">Pendente</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-gray-300 mb-2">
                                            <span className="line-through opacity-50">{rec.currentToolId}</span> 
                                            <TrendingUp className="w-3 h-3 text-green-400"/> 
                                            <span className="font-bold text-blue-300">{rec.suggestedToolId}</span>
                                        </div>
                                        <p className="text-[10px] text-gray-400 italic">"{rec.reason}"</p>
                                        <div className="mt-2 text-right">
                                             <button className="text-[10px] font-bold text-blue-400 hover:text-white uppercase">Enviar Recomendação →</button>
                                        </div>
                                    </div>
                                ))}
                                {report.studentRecommendations.length === 0 && <p className="text-gray-500 text-xs italic">Nenhuma recomendação necessária.</p>}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none"></div>
        </Card>
    );
};

// --- NEW COMPONENT: ETAPA 7 - NEXUS CONTINUOUS EVOLUTION LOOP (FEEDBACK) ---
const NexusEvolutionLoop: React.FC = () => {
    const [report, setReport] = useState<NexusDailyReport | null>(null);
    const [alerts, setAlerts] = useState<NexusTrendAlert[]>([]);
    const [optimizations, setOptimizations] = useState<NexusSystemOptimization[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'alerts' | 'auto_tuning'>('overview');

    useEffect(() => {
        loadAnalysis();
    }, []);

    const loadAnalysis = async () => {
        setLoading(true);
        try {
            const dailyReport = await generateNexusDailyReport();
            setReport(dailyReport);

            const loopResult = await runNexusFeedbackLoop();
            setAlerts(loopResult.alerts);
            setOptimizations(loopResult.optimizations);
        } catch (e) {
            toast.error("Erro ao carregar análise evolutiva.");
        } finally {
            setLoading(false);
        }
    };

    const handleApplyOptimization = (id: string) => {
        setOptimizations(prev => prev.map(opt => opt.id === id ? { ...opt, status: 'applied' } : opt));
        toast.success("Otimização aplicada ao sistema! (Simulação)", { icon: '🚀' });
    };

    return (
        <Card className="bg-gray-800 border-l-4 border-l-indigo-500 p-6 relative overflow-hidden mt-6 shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                        <RefreshCw className="w-6 h-6 text-indigo-500 animate-spin-slow"/> Nexus Evolução Contínua (Etapa 7)
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 max-w-2xl">
                        O cérebro central que fecha o ciclo. Analisa resultados globais, aprende com o sucesso dos alunos e propõe melhorias automáticas na plataforma.
                    </p>
                </div>
                <Button onClick={loadAnalysis} variant="secondary" className="!py-1.5 !px-3 !text-xs">
                    <RefreshCw className={`w-3 h-3 mr-2 ${loading ? 'animate-spin' : ''}`}/> Atualizar Ciclo
                </Button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-700 pb-1 relative z-10">
                <button 
                    onClick={() => setActiveTab('overview')} 
                    className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 ${activeTab === 'overview' ? 'border-indigo-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    Relatório de Inteligência
                </button>
                <button 
                    onClick={() => setActiveTab('alerts')} 
                    className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'alerts' ? 'border-red-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    Alertas de Tendência {alerts.length > 0 && <span className="bg-red-500 text-white text-[9px] px-1.5 rounded-full">{alerts.length}</span>}
                </button>
                <button 
                    onClick={() => setActiveTab('auto_tuning')} 
                    className={`px-4 py-2 text-xs font-bold uppercase transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'auto_tuning' ? 'border-green-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    Auto-Otimização (RL) {optimizations.filter(o => o.status === 'proposed').length > 0 && <span className="bg-green-500 text-black text-[9px] px-1.5 rounded-full">{optimizations.filter(o => o.status === 'proposed').length}</span>}
                </button>
            </div>

            <div className="min-h-[250px] relative z-10">
                {loading ? (
                    <div className="flex justify-center items-center h-full py-10">
                        <LoadingSpinner />
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        {activeTab === 'overview' && report && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold">Aprendizado da IA</p>
                                    <h4 className="text-2xl font-black text-indigo-400">+{report.learningProgress}%</h4>
                                    <p className="text-[10px] text-gray-400 mt-1">Precisão aprimorada hoje</p>
                                </div>
                                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold">Satisfação Média</p>
                                    <h4 className="text-2xl font-black text-yellow-400">{report.avgSatisfaction}/5.0</h4>
                                    <p className="text-[10px] text-gray-400 mt-1">Baseado em feedback real</p>
                                </div>
                                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold">Uso Total IA</p>
                                    <h4 className="text-2xl font-black text-white">{report.totalUsage.toLocaleString()}</h4>
                                    <p className="text-[10px] text-gray-400 mt-1">Requisições processadas</p>
                                </div>
                                <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold">Ferramentas Top 3</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {report.topTools.map((tool, i) => (
                                            <span key={i} className="text-[9px] bg-gray-800 px-2 py-0.5 rounded text-gray-300">{tool}</span>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'alerts' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                                {alerts.map(alert => (
                                    <div key={alert.id} className={`p-4 rounded-lg border flex items-start gap-3 ${
                                        alert.severity === 'high' || alert.severity === 'critical' ? 'bg-red-900/10 border-red-500/30' : 'bg-yellow-900/10 border-yellow-500/30'
                                    }`}>
                                        <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${alert.severity === 'high' ? 'text-red-500' : 'text-yellow-500'}`}/>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-1">
                                                <h4 className={`text-sm font-bold ${alert.severity === 'high' ? 'text-red-400' : 'text-yellow-400'}`}>
                                                    Alerta de Tendência: {alert.category.replace('_', ' ').toUpperCase()}
                                                </h4>
                                                <span className="text-[10px] text-gray-500">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                            <p className="text-xs text-gray-300 mb-2">{alert.message}</p>
                                            {alert.recommendedAutoAction && (
                                                <div className="bg-black/30 p-2 rounded text-[10px] text-gray-400 font-mono">
                                                    <strong className="text-gray-300">Sugestão:</strong> {alert.recommendedAutoAction}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {alerts.length === 0 && <p className="text-gray-500 text-center py-4">Nenhuma anomalia detectada.</p>}
                            </motion.div>
                        )}

                        {activeTab === 'auto_tuning' && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                                <p className="text-xs text-gray-400 mb-2 bg-indigo-900/20 p-2 rounded border border-indigo-500/20">
                                    O Nexus propõe ajustes nos parâmetros do sistema baseados em Reinforcement Learning (Aprendizado por Reforço) para maximizar o sucesso dos alunos.
                                </p>
                                {optimizations.map(opt => (
                                    <div key={opt.id} className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className="p-2 bg-gray-800 rounded-lg border border-gray-600">
                                                <Settings className="w-5 h-5 text-indigo-400"/>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-sm font-bold text-white">{opt.targetModule}</span>
                                                    <span className="text-[9px] bg-gray-800 px-2 py-0.5 rounded text-gray-400 uppercase">{opt.changeType.replace('_', ' ')}</span>
                                                </div>
                                                <p className="text-xs text-gray-400">{opt.description}</p>
                                                <p className="text-[10px] text-green-400 mt-1 font-bold">Confiança da IA: {opt.confidenceScore}%</p>
                                            </div>
                                        </div>
                                        {opt.status === 'proposed' ? (
                                            <Button onClick={() => handleApplyOptimization(opt.id)} className="!bg-indigo-600 hover:!bg-indigo-500 !text-xs whitespace-nowrap">
                                                Aprovar & Aplicar
                                            </Button>
                                        ) : (
                                            <span className="text-xs font-bold text-green-500 bg-green-500/10 px-3 py-1 rounded border border-green-500/20 flex items-center gap-1">
                                                <CheckCircle className="w-3 h-3"/> Aplicado
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </div>
        </Card>
    );
};

const NexusAIPage: React.FC = () => {
    return (
        <div className="p-6 animate-fade-in space-y-6 pb-20">
            <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-brand-primary to-green-400 rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
                    <Cpu className="w-6 h-6 text-black" />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-white uppercase tracking-tight">
                        Nexus <span className="text-brand-primary">AI</span>
                    </h1>
                    <p className="text-gray-400 text-sm">Central de Inteligência do Admin • Monitoramento Global</p>
                </div>
            </div>

            {/* ETAPA 2: Data Collector */}
            <NexusDataCollector />

            {/* ETAPA 3: Action Generator */}
            <NexusActionGenerator />

            {/* ETAPA 4: Financial Alignment & Virtuous Cycle */}
            <NexusFinancialAlignment />
            
            {/* ETAPA 6: Tool Optimizer (NEW) */}
            <NexusToolOptimizer />

            {/* ETAPA 7: Continuous Evolution (NEW) */}
            <NexusEvolutionLoop />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Chat takes up 2 columns */}
                <div className="xl:col-span-2">
                    <NexusChat />
                </div>

                {/* Right Panel: Protocol & Strategy & Events */}
                <div className="space-y-6">
                    <DeploymentProtocol />
                    <EventsManagerCard />
                </div>
            </div>
        </div>
    );
};

export default NexusAIPage;

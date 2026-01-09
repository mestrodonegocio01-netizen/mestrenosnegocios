import React, { useState, useEffect, useRef } from 'react';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Brain, TrendingUp, Box, CheckCircle, Clock, AlertTriangle, Trash, MessageCircle, Instagram, Tiktok, Search, Activity, Link as LinkIcon } from '../../../components/Icons';
import { SharedAccount } from '../../../types';
import { ConnectAccountModal } from '../components/ConnectAccountModal';
import { getAppProducts } from '../../../services/mockFirebase';
import toast from 'react-hot-toast';

interface SalesLink {
    id: number;
    offerName: string;
    url: string;
    product: string;
    isDefault: boolean;
}

interface BotAutomationTabProps {
    accounts: SharedAccount[];
    onAddAccount: (acc: SharedAccount) => void;
}

interface BotLog {
    id: string;
    platform: 'Instagram' | 'TikTok' | 'Kwai';
    user: string;
    comment: string;
    action: string;
    reply: string;
    timestamp: number;
}

export const BotAutomationTab: React.FC<BotAutomationTabProps> = ({ accounts, onAddAccount }) => {
    const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
    const [autoBoostEnabled, setAutoBoostEnabled] = useState(true);
    const [liveLogs, setLiveLogs] = useState<BotLog[]>([]);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Links State
    const [links, setLinks] = useState<SalesLink[]>([
        { id: 1, offerName: 'Básico', url: 'https://mestredosnegocios.com.br/basico', product: 'Mestre Básico', isDefault: false },
        { id: 2, offerName: 'Pro 48h', url: 'https://mestredosnegocios.com.br/pro-48h', product: 'Mestre Pro', isDefault: true },
    ]);
    const [newLink, setNewLink] = useState({ offerName: '', url: '', product: '', isDefault: false });

    // Rules State
    const [rules, setRules] = useState([
        { id: 1, text: 'Se comentário contiver "quanto custa" → responder com link do produto mais vendido hoje' },
        { id: 2, text: 'Se for mulher + palavra "mãe" → mandar link do Pro' },
        { id: 3, text: 'Se comentário for positivo (emoji/elogio) → curtir e agradecer' }
    ]);
    const [newRuleText, setNewRuleText] = useState('');

    // --- SIMULAÇÃO DE MONITORAMENTO EM TEMPO REAL ---
    useEffect(() => {
        const users = ['mariasilva', 'joao_tech', 'fer_oliveira', 'carlos_mkt', 'ana_vendas', 'lucas_pro', 'bia_digital'];
        const comments = [
            'Quanto custa?', 'Como faço pra entrar?', 'Funciona pra iniciante?', 
            'Tem suporte?', 'Quero saber o valor', 'Amei o vídeo! 😍', 
            'Manda o link no direct', 'Qual o site oficial?'
        ];
        const platforms: ('Instagram' | 'TikTok' | 'Kwai')[] = ['Instagram', 'TikTok', 'Kwai'];

        const interval = setInterval(() => {
            if (accounts.length === 0) return;

            const randomUser = users[Math.floor(Math.random() * users.length)];
            const randomComment = comments[Math.floor(Math.random() * comments.length)];
            const randomPlatform = platforms[Math.floor(Math.random() * platforms.length)];
            
            const newLog: BotLog = {
                id: `log-${Date.now()}`,
                platform: randomPlatform,
                user: `@${randomUser}`,
                comment: randomComment,
                action: 'Analisando Intenção (Nexus IA)...',
                reply: randomComment.includes('?') || randomComment.toLowerCase().includes('valor') || randomComment.toLowerCase().includes('custa')
                    ? `Olá! Te enviei os detalhes e o link com desconto no direct. Dá uma olhadinha! 🚀`
                    : `Obrigado pelo carinho! Vamos pra cima! 🔥`,
                timestamp: Date.now()
            };

            setLiveLogs(prev => [newLog, ...prev].slice(0, 10)); // Mantém os últimos 10
        }, 5000);

        return () => clearInterval(interval);
    }, [accounts]);

    const handleConnectAccount = (data: any) => {
        const newAcc: SharedAccount = { 
            id: Date.now(), 
            username: data.username, 
            platform: data.platform, 
            status: 'ONLINE', 
            followers: '0 seg', 
            responseTime: '8s', 
            postingStatus: 'idle',
            product: data.product
        };
        onAddAccount(newAcc);
        toast.success(`Conta ${data.platform} conectada e vinculada ao produto: ${data.product}!`);
    };

    const handleAddRule = () => {
        if(!newRuleText) return;
        setRules([...rules, { id: Date.now(), text: newRuleText }]);
        setNewRuleText('');
        toast.success("Regra adicionada à fila.");
    }

    const handleSaveRules = () => {
        toast.success("REGRAS SALVAS E ATIVAS IMEDIATAMENTE!", { icon: '⚡' });
    }

    return (
        <div className="space-y-8 animate-fade-in text-gray-200 pb-20">
            {/* CABEÇALHO DE STATUS */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
                 <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-1">
                                Monitoramento & Resposta automática
                            </h2>
                            <p className="text-gray-400 text-sm">Gestão centralizada de interações em tempo real com Nexus IA.</p>
                        </div>
                        <span className="bg-green-500/20 text-green-400 text-xs font-bold px-3 py-1 rounded-full border border-green-500/30 flex items-center gap-2 animate-pulse">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span> SISTEMA ATIVO
                        </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Status Bot</p>
                            <p className="text-green-400 font-bold flex items-center gap-2">● ONLINE</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Contas Ativas</p>
                            <p className="text-white font-bold">{accounts.length + 45}</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Tempo Médio</p>
                            <p className="text-white font-bold">4.2s</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Respostas (24h)</p>
                            <p className="text-yellow-400 font-bold">12.482</p>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">ROAS Bot</p>
                            <p className="text-purple-400 font-bold">52x</p>
                        </div>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            </div>

            {/* MAIN GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Seção 1 – ADICIONAR CONTAS */}
                <Card className="p-6 bg-gray-800 border-gray-700 min-h-[500px] flex flex-col relative z-10 shadow-xl">
                    <h3 className="text-lg font-bold text-white mb-6 border-b border-gray-700 pb-2 uppercase tracking-wide flex items-center gap-2">
                        <PlusCircle className="w-5 h-5 text-gray-400"/> Seção 1 – ADICIONAR CONTAS
                    </h3>
                    <div className="mb-6">
                         <Button onClick={() => setIsConnectModalOpen(true)} className="w-full font-bold uppercase !bg-brand-primary text-black hover:!bg-yellow-400 h-12 shadow-lg shadow-brand-primary/10">
                            + CONECTAR NOVA CONTA
                        </Button>
                    </div>

                    <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-3 tracking-widest">Lista de contas sob monitoramento:</h4>
                    <div className="space-y-2 flex-1 overflow-y-auto custom-scrollbar pr-1">
                        {accounts.map(acc => (
                            <div key={acc.id} className="flex items-center justify-between p-3 bg-gray-900 rounded-xl border border-gray-700 hover:border-gray-600 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-inner ${
                                        acc.platform === 'TikTok' ? 'bg-black border border-gray-600' : 
                                        acc.platform === 'Instagram' ? 'bg-pink-600' :
                                        acc.platform === 'Kwai' ? 'bg-orange-500' : 'bg-red-600'
                                    }`}>
                                        {acc.platform === 'Instagram' ? <Instagram className="w-5 h-5"/> : acc.platform === 'TikTok' ? <Tiktok className="w-5 h-5"/> : acc.platform[0]}
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-sm">{acc.username}</p>
                                        <p className="text-[10px] text-gray-500">{acc.followers} • {acc.product}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-green-400 font-bold text-[10px] block">● {acc.status}</span>
                                    <span className="text-gray-500 text-[9px] uppercase">Rsp: {acc.responseTime}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Seção 2 – REGRAS PERSONALIZADAS */}
                <Card className="p-6 bg-gray-800 border-gray-700 relative overflow-hidden min-h-[500px] flex flex-col shadow-xl">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-2xl pointer-events-none"></div>
                    <h3 className="text-lg font-bold text-white mb-6 border-b border-gray-700 pb-2 uppercase tracking-wide flex items-center gap-2">
                        <Brain className="w-5 h-5 text-gray-400"/> Seção 2 – REGRAS DO BOT
                    </h3>
                    
                    <div className="space-y-3 font-mono text-[10px] mb-6 overflow-y-auto custom-scrollbar p-3 bg-gray-900 rounded-xl border border-gray-700 flex-1">
                        <p className="text-gray-500 mb-2 border-b border-gray-800 pb-1 flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500"/> NEXUS_LOGIC_ENGINE.v5</p>
                        {rules.map((rule, idx) => (
                            <div key={rule.id} className="flex gap-2 text-gray-300 group">
                                <span className="text-yellow-500 font-bold">Rule_{idx+1}:</span>
                                <span className="flex-1">{rule.text}</span>
                                <button className="opacity-0 group-hover:opacity-100 text-red-500 transition-opacity"><Trash className="w-3 h-3"/></button>
                            </div>
                        ))}
                    </div>

                    <div className="bg-green-900/20 border border-green-500/30 p-4 rounded-xl mb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-500/20 rounded-lg text-green-400">
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">Escala Automática</p>
                                    <p className="text-[10px] text-gray-400">Impulsionar posts com maior taxa de cliques.</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    checked={autoBoostEnabled}
                                    onChange={(e) => {
                                        setAutoBoostEnabled(e.target.checked);
                                        toast.success(e.target.checked ? "Escala Automática ATIVADA" : "Escala Automática PAUSADA");
                                    }}
                                />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:bg-green-500"></div>
                            </label>
                        </div>
                    </div>

                    <div className="space-y-3 mt-auto">
                        <div className="flex gap-2">
                            <input 
                                className="flex-1 bg-gray-900 border border-gray-600 rounded-lg p-3 text-white text-sm focus:border-brand-primary outline-none"
                                placeholder="Nova regra lógica..."
                                value={newRuleText}
                                onChange={e => setNewRuleText(e.target.value)}
                            />
                            <Button onClick={handleAddRule} className="whitespace-nowrap h-12">+ ADD</Button>
                        </div>
                        <Button 
                            onClick={handleSaveRules}
                            className="w-full !bg-brand-primary hover:!bg-yellow-400 text-black font-black uppercase !py-3 shadow-lg h-12"
                        >
                            SALVAR E ATIVAR REGRAS
                        </Button>
                    </div>
                </Card>
            </div>

            {/* --- NOVO DISPLAY DE MONITORAMENTO EM TEMPO REAL --- */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="col-span-full"
            >
                <Card className="p-0 overflow-hidden border border-brand-primary/30 bg-gray-900 shadow-2xl relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-brand-primary to-green-500"></div>
                    
                    <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-gray-800/50 backdrop-blur-sm relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-brand-primary/20 rounded-xl flex items-center justify-center border border-brand-primary/40 shadow-inner">
                                <Activity className="w-6 h-6 text-brand-primary animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-white uppercase tracking-tighter">Live Monitor: Bot de Resposta Automática</h3>
                                <p className="text-xs text-gray-500 font-mono">Status: <span className="text-green-400 font-bold uppercase animate-pulse">Scanning Global Flux...</span></p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                             <div className="bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-700 text-[10px] text-gray-400 font-bold flex items-center gap-2">
                                 <span className="w-2 h-2 rounded-full bg-brand-primary"></span> 17 CONECTORES ATIVOS
                             </div>
                             <div className="bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-700 text-[10px] text-gray-400 font-bold flex items-center gap-2">
                                 <span className="w-2 h-2 rounded-full bg-blue-500"></span> 0 LATÊNCIA
                             </div>
                        </div>
                    </div>

                    <div className="p-0 h-[500px] flex flex-col bg-black/40">
                         {/* Console Header */}
                         <div className="bg-gray-900/80 px-4 py-2 flex justify-between items-center text-[10px] font-mono text-gray-600 border-b border-gray-800">
                             <span>ID_EVENT</span>
                             <span>SOURCE_USER</span>
                             <span className="hidden md:inline">INPUT_COMMENT</span>
                             <span>ACTION_TAKEN</span>
                         </div>

                         {/* Live Feed Container */}
                         <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20 p-4 space-y-4">
                             {liveLogs.length === 0 ? (
                                 <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-4">
                                     <Search className="w-12 h-12 opacity-20 animate-spin-slow" />
                                     <p className="font-mono text-xs uppercase tracking-widest">Aguardando interações sociais...</p>
                                 </div>
                             ) : (
                                <AnimatePresence initial={false}>
                                    {liveLogs.map((log) => (
                                        <motion.div 
                                            key={log.id}
                                            initial={{ opacity: 0, x: -20, height: 0 }}
                                            animate={{ opacity: 1, x: 0, height: 'auto' }}
                                            className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-gray-800/40 rounded-xl border border-gray-700/50 hover:border-brand-primary/30 transition-all group relative"
                                        >
                                            <div className="md:col-span-2 flex items-center gap-2">
                                                <div className={`p-1.5 rounded-lg ${log.platform === 'Instagram' ? 'bg-pink-600/20 text-pink-400' : log.platform === 'TikTok' ? 'bg-white/10 text-white' : 'bg-orange-600/20 text-orange-400'}`}>
                                                    {log.platform === 'Instagram' ? <Instagram className="w-4 h-4"/> : log.platform === 'TikTok' ? <Tiktok className="w-4 h-4"/> : <Activity className="w-4 h-4"/>}
                                                </div>
                                                <span className="text-xs font-mono text-gray-500">#{log.id.slice(-4)}</span>
                                            </div>

                                            <div className="md:col-span-2 flex items-center">
                                                <span className="text-sm font-black text-white group-hover:text-brand-primary transition-colors">{log.user}</span>
                                            </div>

                                            <div className="md:col-span-3 flex items-center">
                                                <div className="bg-black/30 px-3 py-1.5 rounded-lg border border-gray-700 w-full">
                                                    <p className="text-xs text-gray-400 italic">"{log.comment}"</p>
                                                </div>
                                            </div>

                                            <div className="md:col-span-5 flex flex-col justify-center">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[9px] font-bold text-blue-400 uppercase tracking-tighter flex items-center gap-1">
                                                        <Brain className="w-3 h-3"/> {log.action}
                                                    </span>
                                                </div>
                                                <div className="bg-brand-primary/10 px-3 py-2 rounded-lg border border-brand-primary/20 flex items-start gap-2">
                                                    <MessageCircle className="w-3 h-3 text-brand-primary shrink-0 mt-0.5"/>
                                                    <p className="text-[11px] text-brand-primary leading-tight font-medium">
                                                        {log.reply}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            {/* Log Timestamp floating */}
                                            <div className="absolute bottom-1 right-2 text-[8px] text-gray-600 font-mono">
                                                {new Date(log.timestamp).toLocaleTimeString()}
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                             )}
                         </div>

                         {/* Console Footer */}
                         <div className="bg-gray-900/90 px-6 py-3 border-t border-gray-800 flex justify-between items-center z-10">
                             <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                                    <span className="text-[10px] text-gray-400 font-bold uppercase">Escaneando 37 páginas...</span>
                                </div>
                                <div className="hidden md:flex items-center gap-2">
                                    <LinkIcon className="w-3 h-3 text-blue-400"/>
                                    <span className="text-[10px] text-gray-500 uppercase">Integrado com Checkout Mestre</span>
                                </div>
                             </div>
                             <div className="flex items-center gap-3">
                                 <span className="text-[10px] text-gray-600 font-mono">SISTEMA_AUTONOMO_ATIVO.EXE</span>
                                 <div className="w-1 h-4 bg-brand-primary animate-pulse"></div>
                             </div>
                         </div>
                    </div>
                </Card>
            </motion.div>

            <ConnectAccountModal 
                isOpen={isConnectModalOpen} 
                onClose={() => setIsConnectModalOpen(false)} 
                onConnect={handleConnectAccount}
            />
        </div>
    );
};
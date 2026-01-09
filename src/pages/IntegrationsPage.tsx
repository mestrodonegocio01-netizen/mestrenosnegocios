
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import { 
    Link as LinkIcon, Smartphone, Brain, PlusCircle, Trash, ClipboardCopy, Key, 
    Settings, Activity, Database, X as XIcon, Terminal, Code, Server, 
    Mail as MailIcon, Layers, Camera, Film, Mic, CheckCircle, Zap, RefreshCw, LogOut, AlertTriangle, ShieldCheck,
    Globe, LockClosed, TrendingUp, DollarSign, Eye, EyeOff, MousePointer, Filter, BarChart3, Rocket, PlayCircle, Archive, GitBranch, FileText, Pencil,
    PieChart, Monitor, Sliders, Cpu, Wifi, UserCog, Coins, Image, Search, Trophy, CloudUpload, Target, Facebook, Google, ShoppingBag
} from '../components/Icons';
import toast from 'react-hot-toast';
import { callMestreIA } from '../services/mestreIaService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { getAppProducts, getAdminIntegrations, saveAdminIntegration, deleteAdminIntegration } from '../services/mockFirebase';
import { AppProduct } from '../types';
import { useAuth } from '../hooks/useAuth';

// --- HELPER MODALS ---

const CreateInstanceModal: React.FC<{ isOpen: boolean, onClose: () => void, onConfirm: (name: string) => void }> = ({ isOpen, onClose, onConfirm }) => {
    const [name, setName] = useState('');
    
    if (!isOpen) return null;

    const handleSubmit = () => {
        if (!name.trim()) return toast.error("Nome obrigatório");
        onConfirm(name);
        setName('');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[90] p-4">
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-800 w-full max-w-sm rounded-xl p-6 border border-gray-700 shadow-2xl relative z-[100]"
            >
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-white text-lg">Nova Instância</h3>
                    <button onClick={onClose}><XIcon className="w-5 h-5 text-gray-400 hover:text-white"/></button>
                </div>
                <Input 
                    label="Nome de Identificação" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    placeholder="Ex: Comercial_01" 
                    autoFocus
                />
                <div className="flex gap-3 mt-6">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
                    <Button onClick={handleSubmit} className="flex-1 !bg-green-600 hover:!bg-green-500">Criar</Button>
                </div>
            </motion.div>
        </div>
    );
};

const ConfirmActionModal: React.FC<{ isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, description: string, confirmText?: string, isDestructive?: boolean }> = ({ isOpen, onClose, onConfirm, title, description, confirmText = 'Confirmar', isDestructive = false }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[90] p-4">
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-800 w-full max-w-sm rounded-xl p-6 border border-gray-700 shadow-2xl text-center relative z-[100]"
            >
                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className={`w-6 h-6 ${isDestructive ? 'text-red-500' : 'text-yellow-500'}`} />
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{title}</h3>
                <p className="text-gray-400 text-sm mb-6">{description}</p>
                <div className="flex gap-3">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
                    <Button 
                        onClick={() => { onConfirm(); onClose(); }} 
                        className={`flex-1 ${isDestructive ? '!bg-red-600 hover:!bg-red-500' : '!bg-green-600 hover:!bg-green-500'}`}
                    >
                        {confirmText}
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};

// --- WHATSMEOW MANAGER COMPONENT ---
const WhatsmeowManager: React.FC<{ isAdmin?: boolean }> = ({ isAdmin }) => {
    // SAFE INITIALIZATION: Ensure array exists
    const [instances, setInstances] = useState<any[]>([]);
    
    useEffect(() => {
        if (isAdmin) {
             setInstances([
                { id: 'wm-1', name: 'Go_Worker_Primary', status: 'connected', port: 3001, uptime: '14d 2h', ram: '24MB', goroutines: 42, phone: '5511999991111' },
                { id: 'wm-2', name: 'Go_Worker_Backup', status: 'disconnected', port: 3002, uptime: '0s', ram: '0MB', goroutines: 0, phone: '' }
             ]);
        } else {
            setInstances([]);
        }
    }, [isAdmin]);

    const [isMonitoring, setIsMonitoring] = useState(true);
    const [monitorStatus, setMonitorStatus] = useState('Protegido: v2.55.x Compatível');
    const [consoleLogs, setConsoleLogs] = useState<string[]>([
        '> Fiber v2.50.0 started on port :3001',
        '> WhatsMeow engine initialized',
        '> Store: SQLite3 connected',
        '> Waiting for QR Scan...',
        '> Client connected! Session saved.'
    ]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [qrCode, setQrCode] = useState<string | null>(null);

    useEffect(() => {
        if (isMonitoring && isAdmin) {
            const interval = setInterval(() => {
                const logs = [
                    '> [IA GUARD] Verificando hash do binário WhatsApp...',
                    '> [IA GUARD] Nenhuma alteração de protocolo detectada.',
                    '> [IA GUARD] Latência de conexão: 12ms',
                    '> [IA GUARD] Protocolo de criptografia Noise: OK'
                ];
                const randomLog = logs[Math.floor(Math.random() * logs.length)];
                addLog(randomLog);
            }, 8000);
            return () => clearInterval(interval);
        }
    }, [isMonitoring, isAdmin]);

    const addLog = (msg: string) => {
        setConsoleLogs(prev => [`> ${msg}`, ...prev.slice(0, 8)]);
    };

    const toggleAiMonitor = () => {
        setIsMonitoring(!isMonitoring);
        if (!isMonitoring) {
            toast.success("IA Guardião Ativado: Monitorando atualizações do binário WA.");
            setMonitorStatus("Protegido: v2.55.x Compatível");
            if(isAdmin) addLog("[SYSTEM] AI Monitor STARTED");
        } else {
            toast.error("Monitoramento de segurança pausado.");
            setMonitorStatus("Vulnerável: Monitoramento manual");
            if(isAdmin) addLog("[SYSTEM] AI Monitor STOPPED");
        }
    };

    const handleCreate = (name: string) => {
        const port = 3000 + instances.length + 1;
        setInstances([...instances, { id: `wm-${Date.now()}`, name, status: 'disconnected', port, uptime: '0s', ram: '0MB', goroutines: 0, phone: '' }]);
        if(isAdmin) addLog(`[Fiber] Nova instância '${name}' alocada na porta :${port}`);
        toast.success(`Instância ${name} criada em Go/Fiber!`);
    };

    const handleConnect = (id: string) => {
        setQrCode('mock-qr');
        if(isAdmin) addLog(`[${id}] Gerando QR Code via WebSocket...`);
        toast.loading("Gerando QR Code High-Perf...", { duration: 2000 });
        
        setTimeout(() => {
            setQrCode(null);
            setInstances(prev => prev.map(i => i.id === id ? { ...i, status: 'connected', phone: '5511988887777', ram: '18MB', goroutines: 12, uptime: '1s' } : i));
            toast.dismiss();
            toast.success("Conectado via WhatsMeow!");
            if(isAdmin) addLog(`[${id}] Handshake completo. Sessão persistida.`);
        }, 3000);
    };

    const handleDisconnect = (id: string) => {
        if(confirm("Desconectar sessão Go?")) {
            setInstances(prev => prev.map(i => i.id === id ? { ...i, status: 'disconnected', phone: '', ram: '0MB', goroutines: 0, uptime: '0s' } : i));
            if(isAdmin) addLog(`[${id}] Sessão encerrada. Memória liberada.`);
            toast.success("Desconectado.");
        }
    };

    const handleDelete = (id: string) => {
        if(confirm("Excluir container Fiber?")) {
            setInstances(prev => prev.filter(i => i.id !== id));
            if(isAdmin) addLog(`[${id}] Container destruído.`);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header com Botão IA Autônomo */}
            <div className="bg-black/40 border border-green-500/30 rounded-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-3">
                            <Terminal className="w-6 h-6 text-green-500"/> API REST High-Performance (Whatsmeow + Fiber)
                        </h3>
                        <p className="text-gray-400 text-xs mt-1 font-mono">
                            Arquitetura Golang para ultra-baixa latência e concorrência massiva.
                        </p>
                    </div>

                    {isAdmin && (
                        <button 
                            onClick={toggleAiMonitor}
                            className={`px-4 py-2 rounded-lg border font-bold text-xs uppercase flex items-center gap-3 transition-all shadow-lg ${isMonitoring ? 'bg-green-900/30 border-green-500 text-green-400 shadow-green-500/10' : 'bg-gray-800 border-gray-600 text-gray-500'}`}
                        >
                            <div className="relative">
                                <ShieldCheck className="w-5 h-5"/>
                                {isMonitoring && <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-ping"></span>}
                            </div>
                            <div className="text-left">
                                <span className="block text-[9px] opacity-70">Guardião de Protocolo</span>
                                <span>{isMonitoring ? 'AUTO-UPDATE ATIVO' : 'AUTO-UPDATE OFF'}</span>
                            </div>
                        </button>
                    )}
                </div>

                <div className="mt-6 flex items-center gap-2 text-xs font-mono bg-black/50 p-2 rounded border border-gray-700/50">
                    <span className={isMonitoring ? 'text-green-500' : 'text-red-500'}>Status do Driver:</span>
                    <span className="text-gray-300">{monitorStatus}</span>
                </div>
            </div>

            {/* Lista de Instâncias Fiber */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`${isAdmin ? 'lg:col-span-2' : 'col-span-full'} space-y-4`}>
                    <div className="flex justify-between items-center">
                        <h4 className="text-white font-bold flex items-center gap-2">
                            <Server className="w-4 h-4 text-blue-400"/> Containers Ativos
                        </h4>
                        <Button onClick={() => setIsCreateOpen(true)} className="!py-1.5 !px-3 !text-xs !bg-blue-600 hover:!bg-blue-500">
                            <PlusCircle className="w-3 h-3 mr-1"/> Nova Instância Go
                        </Button>
                    </div>

                    {!isAdmin && instances.length === 0 && (
                         <div className="text-center py-8 border-2 border-dashed border-gray-700 rounded-xl">
                             <p className="text-gray-500 text-sm">Nenhuma instância conectada.</p>
                         </div>
                    )}

                    {instances.map(inst => (
                        <div key={inst.id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 hover:border-green-500/30 transition-colors">
                            <div className="flex items-center gap-4 w-full md:w-auto">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-xs ${inst.status === 'connected' ? 'bg-green-600' : 'bg-gray-700'}`}>
                                    GO
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="text-white font-bold text-sm">{inst.name}</p>
                                        <span className={`text-[9px] px-1.5 rounded font-bold uppercase border ${inst.status === 'connected' ? 'text-green-400 border-green-500/30 bg-green-500/10' : 'text-gray-400 border-gray-600'}`}>
                                            {inst.status === 'connected' ? 'ONLINE' : 'OFFLINE'}
                                        </span>
                                    </div>
                                    {isAdmin && (
                                        <p className="text-xs text-gray-400 font-mono mt-0.5">
                                            Port: {inst.port} | RAM: {inst.ram} | GR: {inst.goroutines}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-xs font-mono text-gray-500 bg-black/20 px-3 py-1 rounded">
                                <Activity className="w-3 h-3"/> Uptime: {inst.uptime}
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                                {inst.status === 'connected' ? (
                                    <>
                                        <span className="text-green-400 font-bold text-xs mr-2">{inst.phone}</span>
                                        <Button variant="secondary" onClick={() => handleDisconnect(inst.id)} className="!py-1.5 !px-3 !text-xs !bg-red-900/20 text-red-400 border-red-900/50">
                                            Desconectar
                                        </Button>
                                    </>
                                ) : (
                                    <Button onClick={() => handleConnect(inst.id)} className="!py-1.5 !px-3 !text-xs !bg-green-600 hover:!bg-green-500">
                                        Gerar QR (Fiber)
                                    </Button>
                                )}
                                <button onClick={() => handleDelete(inst.id)} className="p-2 text-gray-600 hover:text-red-400"><Trash className="w-4 h-4"/></button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Console Logs Mock */}
                {isAdmin && (
                    <div className="bg-[#1e1e1e] rounded-xl border border-gray-700 p-4 font-mono text-xs flex flex-col h-[400px]">
                        <div className="flex justify-between items-center mb-2 border-b border-gray-700 pb-2">
                            <span className="text-gray-400 font-bold flex items-center gap-2"><Code className="w-3 h-3"/> System Logs</span>
                            <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1 text-gray-300">
                            {consoleLogs.map((log, i) => (
                                <div key={i} className="break-all opacity-80 hover:opacity-100 transition-opacity">
                                    <span className="text-blue-500 mr-2">[{new Date().toLocaleTimeString().split(' ')[0]}]</span>
                                    {log}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            {/* QR Modal Overlay */}
            {qrCode && (
                <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[200]">
                    <div className="bg-white p-6 rounded-xl text-center">
                        <p className="text-black font-bold mb-4">Escaneie com WhatsApp</p>
                        <div className="w-64 h-64 bg-gray-200 mx-auto flex items-center justify-center mb-4">
                            <RefreshCw className="w-10 h-10 text-gray-400 animate-spin"/>
                        </div>
                        <p className="text-xs text-gray-500">Engine: WhatsMeow (Go)</p>
                    </div>
                </div>
            )}

            <CreateInstanceModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onConfirm={handleCreate} />
        </div>
    );
}

// --- WEBHOOK GENERATOR MODAL (AI DEVELOPER) ---
const WebhookGeneratorModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    const [docs, setDocs] = useState('');
    const [codeResult, setCodeResult] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleGenerate = async () => {
        if (!docs.trim()) return toast.error("Cole a documentação primeiro.");
        setLoading(true);
        try {
            const res = await callMestreIA('dev_integrator', { docs });
            // Clean markdown code blocks if present
            const cleanCode = res.output.replace(/```typescript/g, '').replace(/```javascript/g, '').replace(/```/g, '').trim();
            setCodeResult(cleanCode);
            toast.success("Código gerado com sucesso! Segurança garantida.");
        } catch (error) {
            toast.error("Erro ao gerar código.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[80] p-4">
            <div className="bg-gray-900 w-full max-w-4xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-800">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Terminal className="w-6 h-6 text-brand-primary"/> Assistente de Integração (Backend IA)
                    </h2>
                    <button onClick={onClose}><XIcon className="w-6 h-6 text-gray-400 hover:text-white"/></button>
                </div>
                
                <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                    {/* Input Section */}
                    <div className="flex-1 p-6 border-r border-gray-700 overflow-y-auto custom-scrollbar">
                        <p className="text-sm text-gray-400 mb-4">
                            Cole aqui a <strong>documentação</strong> ou o <strong>JSON de exemplo</strong> que o fornecedor (Hotmart, Eduzz, etc.) te enviou. A IA vai escrever o código seguro para você.
                        </p>
                        <textarea 
                            className="w-full h-96 bg-black/50 border border-gray-600 rounded-xl p-4 text-white font-mono text-xs focus:border-brand-primary outline-none resize-none leading-relaxed"
                            placeholder={`Exemplo de JSON:\n{\n  "event": "PURCHASE_APPROVED",\n  "data": { "email": "cliente@email.com", "price": 97.00 }\n}`}
                            value={docs}
                            onChange={e => setDocs(e.target.value)}
                        />
                        <Button 
                            onClick={handleGenerate} 
                            isLoading={loading}
                            className="w-full mt-4 !bg-brand-primary text-black hover:!bg-yellow-400 font-bold"
                        >
                            {loading ? 'Analisando Segurança & Gerando...' : 'GERAR CÓDIGO SEGURO'}
                        </Button>
                    </div>

                    {/* Output Section */}
                    <div className="flex-1 p-6 bg-[#1e1e1e] overflow-y-auto custom-scrollbar relative">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-xs font-bold text-blue-400 uppercase flex items-center gap-2">
                                <Code className="w-4 h-4"/> Código Gerado (Node.js)
                            </span>
                            {codeResult && (
                                <button 
                                    onClick={() => { navigator.clipboard.writeText(codeResult); toast.success("Código copiado!"); }}
                                    className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-white transition-colors"
                                >
                                    Copiar
                                </button>
                            )}
                        </div>
                        {codeResult ? (
                            <pre className="text-xs font-mono text-gray-300 whitespace-pre-wrap leading-relaxed">
                                {codeResult}
                            </pre>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-600 opacity-50">
                                <Server className="w-12 h-12 mb-2"/>
                                <p className="text-xs text-center">O código gerado aparecerá aqui.<br/>Pronto para copiar e colar no seu backend.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- DOMAIN INTEGRATION COMPONENT ---
const DomainIntegrationView: React.FC = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';
    const [showSecrets, setShowSecrets] = useState(false);
    
    // SAFE INITIALIZATION
    const [providers, setProviders] = useState<any[]>([]);
    
    useEffect(() => {
        getAdminIntegrations('domain').then(setProviders);
    }, []);

    const [isAdding, setIsAdding] = useState(false);
    const [newProvider, setNewProvider] = useState({ name: '', type: 'Cloudflare', apiKey: '', zoneId: '', domain: '', product: '' });
    const [availableProducts, setAvailableProducts] = useState<AppProduct[]>([]);

    useEffect(() => {
        getAppProducts().then(setAvailableProducts);
    }, []);

    const handleAddProvider = async () => {
        if (!newProvider.name || !newProvider.apiKey || !newProvider.domain || !newProvider.product) return toast.error("Preencha todos os campos obrigatórios");
        
        const newItem = { 
            id: Date.now(), 
            name: newProvider.name, 
            type: newProvider.type, 
            status: 'active', 
            domain: newProvider.domain,
            dnsRecords: 0,
            product: newProvider.product
        };
        
        await saveAdminIntegration('domain', newItem);
        setProviders(prev => [...prev, newItem]);
        setIsAdding(false);
        setNewProvider({ name: '', type: 'Cloudflare', apiKey: '', zoneId: '', domain: '', product: '' });
        toast.success("Provedor de DNS conectado com sucesso!");
    };
    
    const handleDelete = async (id: number) => {
        if(confirm("Desconectar domínio? Isso pode afetar páginas ativas.")) {
            await deleteAdminIntegration('domain', id);
            setProviders(prev => prev.filter((p: any) => p.id !== id));
            toast.success("Domínio desconectado.");
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Globe className="w-5 h-5 text-blue-400"/> Provedores de Domínio & DNS
                    </h3>
                    <p className="text-gray-400 text-xs mt-1">Conecte para permitir que o sistema crie subdomínios automaticamente (Funil & PGS).</p>
                </div>
                <div className="flex gap-2">
                    {isAdmin && (
                        <Button onClick={() => setShowSecrets(!showSecrets)} className="!py-1.5 !px-3 !text-xs !bg-gray-700 hover:!bg-gray-600 text-white flex items-center gap-2">
                             {showSecrets ? <EyeOff className="w-3 h-3"/> : <Eye className="w-3 h-3"/>}
                             {showSecrets ? 'Ocultar Chaves' : 'Ver Chaves'}
                        </Button>
                    )}
                    <Button onClick={() => setIsAdding(true)} className="!py-1.5 !px-3 !text-xs !bg-blue-600 hover:!bg-blue-500">
                        <PlusCircle className="w-3 h-3 mr-1"/> Adicionar Provedor
                    </Button>
                </div>
            </div>

            {isAdding && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-900 p-4 rounded-xl border border-blue-500/30 mb-4">
                    <h4 className="text-white font-bold text-sm mb-3">Nova Conexão DNS</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="md:col-span-2">
                             <label className="text-xs text-gray-400 uppercase font-bold mb-1 block">Vincular ao Produto (Obrigatório)</label>
                             <select className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-white text-sm outline-none" value={newProvider.product} onChange={e => setNewProvider({...newProvider, product: e.target.value})}>
                                 <option value="">Selecione...</option>
                                 {availableProducts.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                             </select>
                        </div>
                        <Input label="Nome da Conexão" placeholder="Ex: Minha Cloudflare" value={newProvider.name} onChange={e => setNewProvider({...newProvider, name: e.target.value})} />
                        <div>
                            <label className="text-xs text-gray-400 uppercase font-bold mb-1 block">Provedor</label>
                            <select className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-white text-sm outline-none" value={newProvider.type} onChange={e => setNewProvider({...newProvider, type: e.target.value})}>
                                <option>Cloudflare</option><option>GoDaddy</option><option>Hostinger</option><option>cPanel / WHM</option><option>Route53 (AWS)</option><option>Vercel</option>
                            </select>
                        </div>
                        <Input label="Domínio Base" placeholder="meusite.com" value={newProvider.domain} onChange={e => setNewProvider({...newProvider, domain: e.target.value})} />
                        <Input 
                            label="API Key / Token" 
                            type={showSecrets ? "text" : "password"} 
                            placeholder="Global API Key ou Token" 
                            value={newProvider.apiKey} 
                            onChange={e => setNewProvider({...newProvider, apiKey: e.target.value})} 
                        />
                        {newProvider.type === 'Cloudflare' && (
                            <Input label="Zone ID" placeholder="ID da Zona Cloudflare" value={newProvider.zoneId} onChange={e => setNewProvider({...newProvider, zoneId: e.target.value})} />
                        )}
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancelar</Button>
                        <Button onClick={handleAddProvider} className="!bg-blue-600 hover:!bg-blue-500">Salvar Conexão</Button>
                    </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providers.map((prov: any) => (
                    <div key={prov.id} className="bg-gray-900 p-4 rounded-xl border border-gray-700 hover:border-blue-500/50 transition-colors group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-2 relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-800 rounded-lg border border-gray-600 font-bold text-gray-300 text-xs">
                                    <CloudUpload className="w-4 h-4 text-blue-400"/>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{prov.name}</h4>
                                    <p className="text-[10px] text-gray-500">{prov.type} • {prov.domain}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${prov.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-gray-700 text-gray-400 border-gray-600'}`}>{prov.status.toUpperCase()}</span>
                            </div>
                        </div>
                        <div className="mt-2 mb-3">
                             <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-2 py-1 rounded flex items-center gap-1 w-fit border border-brand-primary/20">
                                 <ShoppingBag className="w-3 h-3"/> {prov.product}
                             </span>
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-800 relative z-10">
                             <span className="text-xs text-gray-400 flex items-center gap-1"><Database className="w-3 h-3"/> {prov.dnsRecords} Registros DNS</span>
                             <button onClick={() => handleDelete(prov.id)} className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"><Trash className="w-3 h-3"/> Desconectar</button>
                        </div>
                        {/* Background Decor */}
                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-all"></div>
                    </div>
                ))}
                {providers.length === 0 && <div className="col-span-full text-center py-8 text-gray-500 text-sm">Nenhum domínio conectado.</div>}
            </div>
            
            <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl flex gap-3 mt-4">
                <ShieldCheck className="w-6 h-6 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-blue-200 font-bold text-sm">Autonomia Garantida</h4>
                    <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                        Ao conectar seu provedor DNS, o sistema "Funil & PGS" poderá criar subdomínios (ex: <code>oferta-v1.seudominio.com</code>) automaticamente para cada teste A/B, garantindo isolamento de cookies e prevenção de bloqueios ("Subdomínios Limpos").
                    </p>
                </div>
            </div>
        </div>
    );
}

// --- TRAFFIC ACCOUNTS VIEW ---
const TrafficAccountsView: React.FC = () => {
    const [accounts, setAccounts] = useState<any[]>([]);
    const [newAccount, setNewAccount] = useState({ platform: 'Meta Ads', name: '', accountId: '', pixelId: '', conversionId: '', product: '' });
    const [isAdding, setIsAdding] = useState(false);
    const [availableProducts, setAvailableProducts] = useState<AppProduct[]>([]);

    useEffect(() => {
        getAppProducts().then(setAvailableProducts);
        getAdminIntegrations('traffic').then(setAccounts);
    }, []);

    const handleAdd = async () => {
        if (!newAccount.name || !newAccount.accountId || !newAccount.product) return toast.error("Preencha os campos obrigatórios");
        
        const newItem = {
            id: Date.now().toString(),
            name: newAccount.name,
            platform: newAccount.platform,
            accountId: newAccount.accountId,
            status: 'active',
            product: newAccount.product
        };
        
        await saveAdminIntegration('traffic', newItem);
        setAccounts(prev => [...prev, newItem]);
        
        setNewAccount({ platform: 'Meta Ads', name: '', accountId: '', pixelId: '', conversionId: '', product: '' });
        setIsAdding(false);
        toast.success("Conta de tráfego conectada ao Nexus!");
    };
    
    const handleDelete = async (id: string) => {
        if(confirm("Remover conta de tráfego?")) {
            await deleteAdminIntegration('traffic', id);
            setAccounts(prev => prev.filter(a => String(a.id) !== String(id)));
            toast.success("Conta removida.");
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Target className="w-5 h-5 text-red-500"/> Contas de Tráfego
                    </h3>
                    <p className="text-gray-400 text-xs mt-1">Conecte suas contas de anúncio para leitura de dados e otimização.</p>
                </div>
                <Button onClick={() => setIsAdding(true)} className="!py-1.5 !px-3 !text-xs !bg-red-600 hover:!bg-red-500">
                    <PlusCircle className="w-3 h-3 mr-1"/> Adicionar Conta
                </Button>
            </div>

            {isAdding && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-900 p-4 rounded-xl border border-red-500/30 mb-4">
                     <h4 className="text-white font-bold text-sm mb-3">Nova Conexão de Tráfego</h4>
                     <div className="space-y-4">
                        <div>
                             <label className="text-xs text-gray-400 uppercase font-bold mb-1 block">Vincular ao Produto (Obrigatório)</label>
                             <select className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-white text-sm outline-none" value={newAccount.product} onChange={e => setNewAccount({...newAccount, product: e.target.value})}>
                                 <option value="">Selecione...</option>
                                 {availableProducts.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                             </select>
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Plataforma</label>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setNewAccount({...newAccount, platform: 'Meta Ads'})}
                                    className={`flex-1 py-2 rounded border flex items-center justify-center gap-2 text-xs font-bold transition-colors ${newAccount.platform === 'Meta Ads' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                                >
                                    <Facebook className="w-4 h-4"/> Meta Ads
                                </button>
                                <button 
                                    onClick={() => setNewAccount({...newAccount, platform: 'Google Ads'})}
                                    className={`flex-1 py-2 rounded border flex items-center justify-center gap-2 text-xs font-bold transition-colors ${newAccount.platform === 'Google Ads' ? 'bg-red-600 border-red-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                                >
                                    <Google className="w-4 h-4"/> Google Ads
                                </button>
                            </div>
                        </div>
                        <Input label="Nome da Conta (Interno)" placeholder="Ex: Conta 01 - Nicho Black" value={newAccount.name} onChange={e => setNewAccount({...newAccount, name: e.target.value})} />
                        <Input label="ID da Conta (Act ID)" placeholder="Ex: 123456789" value={newAccount.accountId} onChange={e => setNewAccount({...newAccount, accountId: e.target.value})} />
                        
                        {newAccount.platform === 'Meta Ads' ? (
                            <Input label="Pixel ID" placeholder="Ex: 8372..." value={newAccount.pixelId} onChange={e => setNewAccount({...newAccount, pixelId: e.target.value})} />
                        ) : (
                            <Input label="Conversion ID" placeholder="Ex: AW-938..." value={newAccount.conversionId} onChange={e => setNewAccount({...newAccount, conversionId: e.target.value})} />
                        )}

                        <div className="flex justify-end gap-2">
                            <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancelar</Button>
                            <Button onClick={handleAdd} className="!bg-red-600 hover:!bg-red-500">Conectar API</Button>
                        </div>
                     </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {accounts.map(acc => (
                    <div key={acc.id} className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col justify-between group hover:border-red-500/30 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                {acc.platform === 'Meta Ads' ? <Facebook className="w-5 h-5 text-blue-500"/> : <Google className="w-5 h-5 text-red-500"/>}
                                <div>
                                    <h4 className="font-bold text-white text-sm">{acc.name}</h4>
                                    <p className="text-[10px] text-gray-500 font-mono">ID: {acc.accountId}</p>
                                </div>
                            </div>
                            <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-bold uppercase">Ativa</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-800 pt-3">
                             <span className="text-[10px] text-gray-400 flex items-center gap-1">
                                 <ShoppingBag className="w-3 h-3"/> {acc.product}
                             </span>
                             <button onClick={() => handleDelete(acc.id)} className="text-gray-600 hover:text-white text-xs"><Trash className="w-3 h-3"/></button>
                        </div>
                    </div>
                 ))}
                 {accounts.length === 0 && <div className="col-span-full text-center py-8 text-gray-500 text-sm">Nenhuma conta de tráfego conectada.</div>}
            </div>
        </div>
    )
}

// --- SMTP CONFIG VIEW ---
const SmtpConfigView: React.FC = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';
    const [showSecrets, setShowSecrets] = useState(false);
    
    // SAFE INITIALIZATION WITH PERSISTENCE
    const [smtpConfigs, setSmtpConfigs] = useState<any[]>([]);

    useEffect(() => {
        getAdminIntegrations('smtp').then(setSmtpConfigs);
    }, []);

    const [newConfig, setNewConfig] = useState({ host: '', port: '587', user: '', password: '', senderName: '', senderEmail: '', product: '' });
    const [isAdding, setIsAdding] = useState(false);
    const [availableProducts, setAvailableProducts] = useState<AppProduct[]>([]);

    useEffect(() => {
        getAppProducts().then(setAvailableProducts);
    }, []);

    const handleSave = async () => {
        if (!newConfig.host || !newConfig.user || !newConfig.password || !newConfig.product) {
            return toast.error("Preencha Host, Usuário, Senha e Produto.");
        }
        const newItem = { 
            id: Date.now(), 
            host: newConfig.host, 
            user: newConfig.user, 
            product: newConfig.product, 
            status: 'active' 
        };
        await saveAdminIntegration('smtp', newItem);
        setSmtpConfigs(prev => [...prev, newItem]);
        setNewConfig({ host: '', port: '587', user: '', password: '', senderName: '', senderEmail: '', product: '' });
        setIsAdding(false);
        toast.success("Credenciais SMTP salvas com sucesso!");
    };
    
    const handleDelete = async (id: number) => {
        if(confirm("Remover configuração SMTP?")) {
            await deleteAdminIntegration('smtp', id);
            setSmtpConfigs(prev => prev.filter((c: any) => c.id !== id));
            toast.success("SMTP removido.");
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Server className="w-5 h-5 text-green-400"/> Configurações de Disparo (SMTP)
                    </h3>
                    <p className="text-gray-400 text-xs mt-1">Conecte sua hospedagem de e-mail para disparos transacionais.</p>
                </div>
                <div className="flex gap-2">
                    {isAdmin && (
                        <Button onClick={() => setShowSecrets(!showSecrets)} className="!py-1.5 !px-3 !text-xs !bg-gray-700 hover:!bg-gray-600 text-white flex items-center gap-2">
                             {showSecrets ? <EyeOff className="w-3 h-3"/> : <Eye className="w-3 h-3"/>}
                             {showSecrets ? 'Ocultar Chaves' : 'Ver Chaves'}
                        </Button>
                    )}
                    <Button onClick={() => setIsAdding(true)} className="!py-1.5 !px-3 !text-xs !bg-green-600 hover:!bg-green-500">
                        <PlusCircle className="w-3 h-3 mr-1"/> Novo SMTP
                    </Button>
                </div>
            </div>

            {isAdding && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-900 p-6 rounded-xl border border-green-500/30 mb-4">
                     <h4 className="text-white font-bold text-sm mb-4">Novo Servidor SMTP</h4>
                     <div className="space-y-4">
                         <div>
                             <label className="text-xs text-gray-400 uppercase font-bold mb-1 block">Vincular ao Produto (Obrigatório)</label>
                             <select className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-white text-sm outline-none" value={newConfig.product} onChange={e => setNewConfig({...newConfig, product: e.target.value})}>
                                 <option value="">Selecione...</option>
                                 {availableProducts.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                             </select>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-2">
                                <Input label="Servidor SMTP (Host)" placeholder="ex: smtp.hostinger.com" value={newConfig.host} onChange={e => setNewConfig({...newConfig, host: e.target.value})} />
                            </div>
                            <div>
                                <Input label="Porta" placeholder="587" value={newConfig.port} onChange={e => setNewConfig({...newConfig, port: e.target.value})} />
                            </div>
                        </div>
                        <Input label="E-mail de Envio (Usuário)" placeholder="contato@seudominio.com" value={newConfig.user} onChange={e => setNewConfig({...newConfig, user: e.target.value})} />
                        <Input 
                            label="Senha do E-mail" 
                            type={showSecrets ? "text" : "password"} 
                            placeholder="********" 
                            value={newConfig.password} 
                            onChange={e => setNewConfig({...newConfig, password: e.target.value})} 
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Nome do Remetente" placeholder="Ex: João - Mestre 15X" value={newConfig.senderName} onChange={e => setNewConfig({...newConfig, senderName: e.target.value})} />
                            <Input label="E-mail de Resposta" placeholder="suporte@seudominio.com" value={newConfig.senderEmail} onChange={e => setNewConfig({...newConfig, senderEmail: e.target.value})} />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancelar</Button>
                            <Button onClick={handleSave} className="!bg-green-600 hover:!bg-green-500">Salvar SMTP</Button>
                        </div>
                     </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {smtpConfigs.map((conf: any) => (
                    <div key={conf.id} className="bg-gray-900 p-4 rounded-xl border border-gray-700 hover:border-green-500/50 transition-colors flex flex-col justify-between">
                         <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gray-800 rounded-lg border border-gray-600 font-bold text-gray-300 text-xs">
                                    <MailIcon className="w-4 h-4 text-green-400"/>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{conf.host}</h4>
                                    <p className="text-[10px] text-gray-500">{conf.user}</p>
                                </div>
                            </div>
                            <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-bold uppercase">Ativo</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-800 pt-3">
                             <span className="text-[10px] text-brand-primary flex items-center gap-1">
                                 <ShoppingBag className="w-3 h-3"/> {conf.product}
                             </span>
                             <button onClick={() => handleDelete(conf.id)} className="text-red-400 hover:text-red-300 text-xs"><Trash className="w-3 h-3"/></button>
                        </div>
                    </div>
                ))}
                {smtpConfigs.length === 0 && <div className="col-span-full text-center py-8 text-gray-500 text-sm">Nenhum servidor SMTP configurado.</div>}
            </div>
        </div>
    )
}

// --- HUB INTEGRATIONS VIEW ---
const IntegrationsPage: React.FC = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';
    const [activeTab, setActiveTab] = useState<'webhooks' | 'whatsapp' | 'ai' | 'domains' | 'traffic' | 'smtp'>('whatsapp');
    
    // Webhooks State (only for admins)
    const [integrations, setIntegrations] = useState<any[]>([]);

    useEffect(() => {
        if(isAdmin) {
             getAdminIntegrations('webhooks').then(setIntegrations);
        }
    }, [isAdmin]);

    const [newIntegration, setNewIntegration] = useState({ name: '', platform: 'Hotmart', action: 'Liberar Acesso', product: '' });
    const [isCreating, setIsCreating] = useState(false);
    const [availableProducts, setAvailableProducts] = useState<AppProduct[]>([]);
    const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
    
    // NEW: Secret Toggle for Hub
    const [showSecrets, setShowSecrets] = useState(false);

    useEffect(() => {
        getAppProducts().then(setAvailableProducts);
    }, []);

    // --- WHATSAPP STATE (EVOLUTION MANAGER) ---
    const [evolutionConfig, setEvolutionConfig] = useState({
        serverUrl: 'https://api.evolution.com',
        globalKey: 'global-secret-key-123456'
    });
    
    // Evolution Instances (Legacy)
    const [waInstances, setWaInstances] = useState<any[]>([]);

    useEffect(() => {
        if (isAdmin) {
             getAdminIntegrations('whatsapp').then(setWaInstances);
        } else {
            setWaInstances([]);
        }
    }, [isAdmin]);
    
    const [connectingInstance, setConnectingInstance] = useState<string | null>(null);
    
    // Engine Selector for WhatsApp
    const [whatsAppEngine, setWhatsAppEngine] = useState<'evolution' | 'whatsmeow'>('evolution');
    
    // Modal States
    const [isCreateInstanceOpen, setIsCreateInstanceOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<{ isOpen: boolean, type: 'logout' | 'delete', instanceId: string | null }>({ isOpen: false, type: 'logout', instanceId: null });

    // --- AI STATE (DYNAMIC - MULTIMODAL SUPPORT) ---
    const [aiConfigs, setAiConfigs] = useState<any[]>([]);

    useEffect(() => {
        if(isAdmin) {
            getAdminIntegrations('ai').then(setAiConfigs);
        }
    }, [isAdmin]);

    // Handlers
    const handleCreateWebhook = async () => {
        if (!newIntegration.name || !newIntegration.product) return toast.error("Nome e Produto obrigatórios");
        const newId = Date.now();
        const newItem = {
            id: newId,
            name: newIntegration.name,
            platform: newIntegration.platform,
            status: 'active',
            eventsToday: 0,
            lastEvent: '-',
            url: `https://api.mestre15x.com/wh/${newIntegration.platform.toLowerCase()}/${newId}`,
            action: newIntegration.action,
            product: newIntegration.product
        };
        
        await saveAdminIntegration('webhooks', newItem);
        setIntegrations(prev => [...prev, newItem]);
        setIsCreating(false);
        toast.success("Webhook criado com sucesso!");
    };

    const copyUrl = (url: string) => {
        navigator.clipboard.writeText(url);
        toast.success("Copiado!");
    };

    // WhatsApp Instance Handlers
    const handleCreateInstance = async (name: string) => {
        const newInst = {
            id: `wa-${Date.now()}`,
            instanceName: name,
            status: 'disconnected',
            battery: 0,
            phone: '',
            profilePic: '',
            lastActivity: 'Agora'
        };
        await saveAdminIntegration('whatsapp', newInst);
        setWaInstances(prev => [...prev, newInst]);
        toast.success("Instância criada! Escaneie o QR Code para conectar.");
    };

    const handleScanQR = (id: string) => {
        setConnectingInstance(id);
        // Simulate QR Scan Process
        setTimeout(() => {
            setWaInstances(prev => {
                const updated = prev.map(inst => 
                    inst.id === id ? { 
                        ...inst, 
                        status: 'connected', 
                        battery: 98, 
                        phone: '5511988887777', 
                        profilePic: `https://i.pravatar.cc/150?u=${id}` 
                    } : inst
                );
                const connectedItem = updated.find(i => i.id === id);
                if (connectedItem) saveAdminIntegration('whatsapp', connectedItem);
                return updated;
            });

            setConnectingInstance(null);
            toast.success("WhatsApp Conectado com Sucesso!", { icon: '🟢' });
        }, 3000);
    };

    const confirmLogout = (id: string) => {
        setConfirmAction({ isOpen: true, type: 'logout', instanceId: id });
    };

    const confirmDelete = (id: string) => {
        setConfirmAction({ isOpen: true, type: 'delete', instanceId: id });
    };

    const executeConfirmAction = async () => {
        const { type, instanceId } = confirmAction;
        if (!instanceId) return;

        if (type === 'logout') {
            setWaInstances(prev => {
                const updated = prev.map(inst => 
                    inst.id === instanceId ? { ...inst, status: 'disconnected', battery: 0, phone: '', profilePic: '' } : inst
                );
                const item = updated.find(i => i.id === instanceId);
                if(item) saveAdminIntegration('whatsapp', item);
                return updated;
            });
            toast.success("Instância desconectada.");
        } else if (type === 'delete') {
            await deleteAdminIntegration('whatsapp', instanceId);
            setWaInstances(prev => prev.filter(inst => inst.id !== instanceId));
            toast.success("Instância removida.");
        }
        setConfirmAction({ ...confirmAction, isOpen: false });
    };

    const handleRestartInstance = (id: string) => {
        toast.loading("Reiniciando serviços...", { duration: 2000 });
        setTimeout(() => toast.success("Instância reiniciada."), 2000);
    };

    // Dynamic AI Handlers
    const handleAddAi = async () => {
        const newId = `custom-${Date.now()}`;
        const newItem = {
            id: newId,
            name: '',
            status: 'missing',
            key: '',
            capabilities: ['text'] // Default capability
        };
        await saveAdminIntegration('ai', newItem);
        setAiConfigs(prev => [...prev, newItem]);
    };

    const handleRemoveAi = async (id: string) => {
        if(confirm("Tem certeza que deseja remover esta IA?")) {
            await deleteAdminIntegration('ai', id);
            setAiConfigs(prev => prev.filter(ai => ai.id !== id));
            toast.success("IA removida.");
        }
    };

    const handleUpdateAi = (id: string, field: string, value: string) => {
        setAiConfigs(prev => {
            const updated = prev.map(ai => {
                if (ai.id === id) {
                    const newAi = { ...ai, [field]: value };
                    if (field === 'key') {
                        newAi.status = value.trim().length > 5 ? 'connected' : 'missing';
                    }
                    saveAdminIntegration('ai', newAi);
                    return newAi;
                }
                return ai;
            });
            return updated;
        });
    };

    const handleToggleCapability = (id: string, capability: string) => {
        setAiConfigs(prev => {
            const updated = prev.map(ai => {
                if (ai.id === id) {
                    const capabilities = ai.capabilities.includes(capability)
                        ? ai.capabilities.filter(c => c !== capability)
                        : [...ai.capabilities, capability];
                    const newAi = { ...ai, capabilities };
                    saveAdminIntegration('ai', newAi);
                    return newAi;
                }
                return ai;
            });
            return updated;
        });
    };

    // Helper to calculate redundancy status
    const getAiStatus = (index: number, capability: string) => {
        // Find previous AIs with same capability
        const previousWithSame = aiConfigs.slice(0, index).filter(ai => ai.capabilities.includes(capability));
        if (previousWithSame.length === 0) return { label: 'Primário', color: 'text-green-400' };
        return { label: 'Backup Automático', color: 'text-yellow-400' };
    };

    return (
        <div>
            <Card className="bg-gray-800 border-gray-700 overflow-hidden flex flex-col min-h-[600px] shadow-2xl relative">
                {/* Internal Tabs */}
                <div className="flex border-b border-gray-700 bg-gray-900/50 overflow-x-auto custom-scrollbar">
                    {isAdmin && (
                        <button 
                            onClick={() => setActiveTab('webhooks')}
                            className={`flex-1 min-w-[150px] py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'webhooks' ? 'text-white border-b-2 border-orange-500 bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            <LinkIcon className="w-4 h-4"/> Webhooks
                        </button>
                    )}
                    <button 
                        onClick={() => setActiveTab('whatsapp')}
                        className={`flex-1 min-w-[150px] py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'whatsapp' ? 'text-white border-b-2 border-green-500 bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        <Smartphone className="w-4 h-4"/> WhatsApp
                    </button>
                    {isAdmin && (
                        <button 
                            onClick={() => setActiveTab('ai')}
                            className={`flex-1 min-w-[150px] py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'ai' ? 'text-white border-b-2 border-yellow-500 bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                        >
                            <Brain className="w-4 h-4"/> I.A. Brains
                        </button>
                    )}
                    <button 
                        onClick={() => setActiveTab('domains')}
                        className={`flex-1 min-w-[150px] py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'domains' ? 'text-white border-b-2 border-blue-500 bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        <Globe className="w-4 h-4"/> Domínios
                    </button>
                    <button 
                        onClick={() => setActiveTab('traffic')}
                        className={`flex-1 min-w-[150px] py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'traffic' ? 'text-white border-b-2 border-red-500 bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        <Target className="w-4 h-4"/> Contas Ads
                    </button>
                    <button 
                        onClick={() => setActiveTab('smtp')}
                        className={`flex-1 min-w-[150px] py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'smtp' ? 'text-white border-b-2 border-green-400 bg-gray-800' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                    >
                        <Server className="w-4 h-4"/> SMTP
                    </button>
                </div>

                <div className="p-6 flex-1 bg-gray-800">
                    {/* TAB 1: WEBHOOKS (ADMIN ONLY) */}
                    {activeTab === 'webhooks' && isAdmin && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-white">Conectores de Plataforma</h3>
                                <div className="flex gap-2">
                                    <Button onClick={() => setIsGeneratorOpen(true)} className="!py-1.5 !px-3 !text-xs !bg-purple-600 hover:!bg-purple-500 text-white flex items-center gap-1">
                                        <Brain className="w-4 h-4"/> Gerar c/ IA
                                    </Button>
                                    <Button onClick={() => setIsCreating(true)} className="!py-1.5 !px-3 !text-xs !bg-orange-600 hover:!bg-orange-500">
                                        <PlusCircle className="w-4 h-4 mr-2"/> Novo Webhook
                                    </Button>
                                </div>
                            </div>

                            {isCreating && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-900 p-4 rounded-xl border border-orange-500/30 mb-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div className="md:col-span-2">
                                            <label className="text-xs text-gray-400 uppercase font-bold mb-1 block">Vincular ao Produto (Obrigatório)</label>
                                            <select className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-white text-sm outline-none" value={newIntegration.product} onChange={e => setNewIntegration({...newIntegration, product: e.target.value})}>
                                                <option value="">Selecione...</option>
                                                {availableProducts.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                                            </select>
                                        </div>
                                        <Input label="Nome" placeholder="Ex: Vendas Produto X" value={newIntegration.name} onChange={e => setNewIntegration({...newIntegration, name: e.target.value})} />
                                        <div>
                                            <label className="text-xs text-gray-400 uppercase font-bold mb-1 block">Plataforma</label>
                                            <select className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-white text-sm outline-none" value={newIntegration.platform} onChange={e => setNewIntegration({...newIntegration, platform: e.target.value})}>
                                                <option>Hotmart</option><option>Kiwify</option><option>Eduzz</option><option>Braip</option><option>Kirvano</option><option>Meta Ads</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="secondary" onClick={() => setIsCreating(false)}>Cancelar</Button>
                                        <Button onClick={handleCreateWebhook} className="!bg-orange-600 hover:!bg-orange-500">Criar</Button>
                                    </div>
                                </motion.div>
                            )}

                            <div className="space-y-4">
                                {integrations.map(int => (
                                    <div key={int.id} className="bg-gray-900 p-4 rounded-xl border border-gray-700 hover:border-orange-500/50 transition-colors group">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-gray-800 rounded-lg border border-gray-600 font-bold text-gray-300 text-xs">
                                                    {int.platform.slice(0,2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-white text-sm">{int.name}</h4>
                                                    <p className="text-[10px] text-gray-500">Último evento: {int.lastEvent}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded border border-green-500/30 font-bold">ATIVO</span>
                                                <button 
                                                    onClick={() => { 
                                                        if(confirm("Deletar?")) {
                                                            deleteAdminIntegration('webhooks', int.id).then(() => {
                                                                setIntegrations(prev => prev.filter(i => i.id !== int.id));
                                                                toast.success("Webhook deletado.");
                                                            });
                                                        }
                                                    }} 
                                                    className="text-gray-600 hover:text-red-400"
                                                >
                                                    <Trash className="w-4 h-4"/>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="mt-2 mb-3">
                                             <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-2 py-1 rounded flex items-center gap-1 w-fit border border-brand-primary/20">
                                                 <ShoppingBag className="w-3 h-3"/> {int.product}
                                             </span>
                                        </div>
                                        <div className="flex items-center justify-between bg-black/30 p-2 rounded border border-gray-700/50">
                                            <code className="text-xs text-gray-400 font-mono truncate mr-2">{int.url}</code>
                                            <button onClick={() => copyUrl(int.url)} className="text-orange-400 hover:text-orange-300 text-[10px] font-bold flex items-center gap-1">
                                                <ClipboardCopy className="w-3 h-3"/> COPIAR
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB 2: WHATSAPP (EVOLUTION + WHATSMEOW) */}
                    {activeTab === 'whatsapp' && (
                        <div className="space-y-6 animate-fade-in">
                            
                            {/* Engine Switcher */}
                            <div className="flex justify-center mb-6">
                                <div className="bg-gray-900 p-1 rounded-xl flex gap-1 border border-gray-700">
                                    <button 
                                        onClick={() => setWhatsAppEngine('evolution')}
                                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${whatsAppEngine === 'evolution' ? 'bg-green-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                                    >
                                        Gerenciador Padrão (Evolution)
                                    </button>
                                    <button 
                                        onClick={() => setWhatsAppEngine('whatsmeow')}
                                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${whatsAppEngine === 'whatsmeow' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                                    >
                                        <Zap className="w-3 h-3"/> API REST High-Perf (Whatsmeow)
                                    </button>
                                </div>
                            </div>

                            {whatsAppEngine === 'whatsmeow' ? (
                                <WhatsmeowManager isAdmin={isAdmin} />
                            ) : (
                                <>
                                    {/* Evolution Manager (Global Keys) - ONLY FOR ADMIN */}
                                    {isAdmin && (
                                        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 relative overflow-hidden mb-6">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-2xl pointer-events-none"></div>
                                            <div className="flex flex-col md:flex-row gap-6 relative z-10">
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                                            <Server className="w-5 h-5 text-green-500"/> Credenciais Globais Evolution API
                                                        </h3>
                                                        <Button onClick={() => setShowSecrets(!showSecrets)} className="!py-1.5 !px-3 !text-xs !bg-gray-700 hover:!bg-gray-600 text-white flex items-center gap-2">
                                                             {showSecrets ? <EyeOff className="w-3 h-3"/> : <Eye className="w-3 h-3"/>}
                                                             {showSecrets ? 'Ocultar Chaves' : 'Ver Chaves'}
                                                        </Button>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Server URL</label>
                                                            <input 
                                                                className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2.5 text-white text-sm font-mono focus:border-green-500 outline-none"
                                                                value={evolutionConfig.serverUrl}
                                                                onChange={e => setEvolutionConfig({...evolutionConfig, serverUrl: e.target.value})}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Global API Key</label>
                                                            <input 
                                                                type={showSecrets ? "text" : "password"}
                                                                className="w-full bg-gray-800 border border-gray-600 rounded-lg p-2.5 text-white text-sm font-mono focus:border-green-500 outline-none"
                                                                value={evolutionConfig.globalKey}
                                                                onChange={e => setEvolutionConfig({...evolutionConfig, globalKey: e.target.value})}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-end">
                                                    <Button className="!bg-green-600 hover:!bg-green-500 shadow-lg shadow-green-900/20 text-sm h-10 w-full md:w-auto">
                                                        Salvar Configuração
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Instances Manager */}
                                    <div>
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                                <Smartphone className="w-5 h-5 text-brand-primary"/> Gerenciador de Instâncias (Evolution)
                                            </h3>
                                            <Button onClick={() => setIsCreateInstanceOpen(true)} className="!py-2 !px-4 !text-xs !bg-blue-600 hover:!bg-blue-500">
                                                <PlusCircle className="w-3 h-3 mr-1"/> Criar Instância
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {waInstances.map(inst => (
                                                <div key={inst.id} className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden hover:border-gray-600 transition-all shadow-lg flex flex-col h-full">
                                                    {/* Instance Header */}
                                                    <div className="p-4 border-b border-gray-800 bg-gray-800/50 flex justify-between items-center">
                                                        <span className="font-bold text-white text-sm truncate" title={inst.instanceName}>{inst.instanceName}</span>
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${inst.status === 'connected' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full ${inst.status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                                                            {inst.status === 'connected' ? 'ONLINE' : 'OFFLINE'}
                                                        </span>
                                                    </div>

                                                    {/* Instance Body */}
                                                    <div className="p-6 flex-1 flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-gray-800">
                                                        {inst.status === 'connected' ? (
                                                            <>
                                                                <div className="relative mb-4">
                                                                    <img src={inst.profilePic} className="w-20 h-20 rounded-full border-4 border-green-500 shadow-xl" alt="Profile" />
                                                                    <div className="absolute -bottom-1 -right-1 bg-green-600 text-white text-[10px] font-bold px-1.5 rounded shadow border border-green-400">
                                                                        {inst.battery}%
                                                                    </div>
                                                                </div>
                                                                <p className="text-white font-mono font-bold text-lg mb-1">{inst.phone}</p>
                                                                <p className="text-gray-500 text-xs">Ativo desde {inst.lastActivity}</p>
                                                            </>
                                                        ) : (
                                                            <>
                                                                {connectingInstance === inst.id ? (
                                                                    <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center mb-4 relative overflow-hidden">
                                                                        <div className="absolute inset-0 bg-white opacity-50 z-10"></div>
                                                                        <RefreshCw className="w-8 h-8 text-black animate-spin z-20"/>
                                                                    </div>
                                                                ) : (
                                                                    <div 
                                                                        className="w-32 h-32 bg-white rounded-lg flex items-center justify-center mb-4 cursor-pointer hover:opacity-90 transition-opacity border-4 border-white shadow-lg group relative"
                                                                        onClick={() => handleScanQR(inst.id)}
                                                                    >
                                                                        <div className="grid grid-cols-4 grid-rows-4 gap-1 w-full h-full p-2">
                                                                            {/* Mock QR Pattern */}
                                                                            <div className="bg-black col-span-2 row-span-2"></div>
                                                                            <div className="bg-black col-span-1 row-span-1 col-start-4"></div>
                                                                            <div className="bg-black col-span-1 row-span-1 row-start-2 col-start-3"></div>
                                                                            <div className="bg-black col-span-2 row-span-2 row-start-3 col-start-1"></div>
                                                                            <div className="bg-black col-span-1 row-span-1 row-start-3 col-start-3"></div>
                                                                            <div className="bg-black col-span-1 row-span-1 row-start-4 col-start-4"></div>
                                                                        </div>
                                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                                                                            <span className="text-white font-bold text-xs">LER QR CODE</span>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                <p className="text-gray-400 text-xs text-center px-4">
                                                                    {connectingInstance === inst.id ? 'Conectando...' : 'Clique no QR Code para escanear e conectar'}
                                                                </p>
                                                            </>
                                                        )}
                                                    </div>

                                                    {/* Instance Footer Actions */}
                                                    <div className="p-3 bg-gray-900 border-t border-gray-800 grid grid-cols-3 gap-2">
                                                        <button 
                                                            onClick={() => handleRestartInstance(inst.id)} 
                                                            className="flex flex-col items-center justify-center p-2 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
                                                            title="Reiniciar"
                                                        >
                                                            <RefreshCw className="w-4 h-4 mb-1"/>
                                                            <span className="text-[9px] font-bold">RESTART</span>
                                                        </button>
                                                        <button 
                                                            onClick={() => inst.status === 'connected' ? confirmLogout(inst.id) : handleScanQR(inst.id)} 
                                                            className={`flex flex-col items-center justify-center p-2 rounded hover:bg-gray-800 transition-colors ${inst.status === 'connected' ? 'text-yellow-500 hover:text-yellow-400' : 'text-blue-500 hover:text-blue-400'}`}
                                                            title={inst.status === 'connected' ? 'Desconectar' : 'Conectar'}
                                                        >
                                                            {inst.status === 'connected' ? <LogOut className="w-4 h-4 mb-1"/> : <Zap className="w-4 h-4 mb-1"/>}
                                                            <span className="text-[9px] font-bold">{inst.status === 'connected' ? 'LOGOUT' : 'CONNECT'}</span>
                                                        </button>
                                                        <button 
                                                            onClick={() => confirmDelete(inst.id)} 
                                                            className="flex flex-col items-center justify-center p-2 rounded hover:bg-red-900/20 text-red-500 hover:text-red-400 transition-colors"
                                                            title="Excluir Instância"
                                                        >
                                                            <Trash className="w-4 h-4 mb-1"/>
                                                            <span className="text-[9px] font-bold">DELETE</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* TAB 3: AI BRAINS (DINÂMICO & MULTIMODAL & REDUNDÂNCIA) */}
                    {activeTab === 'ai' && isAdmin && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-white">Chaves de Inteligência Artificial</h3>
                                <div className="flex gap-2">
                                    <Button onClick={() => setShowSecrets(!showSecrets)} className="!py-1.5 !px-3 !text-xs !bg-gray-700 hover:!bg-gray-600 text-white flex items-center gap-2">
                                         {showSecrets ? <EyeOff className="w-3 h-3"/> : <Eye className="w-3 h-3"/>}
                                         {showSecrets ? 'Ocultar Chaves' : 'Ver Chaves'}
                                    </Button>
                                    <Button onClick={handleAddAi} className="!py-1.5 !px-3 !text-xs !bg-yellow-600 hover:!bg-yellow-500 text-black">
                                        <PlusCircle className="w-3 h-3 mr-1"/> Adicionar Nova IA
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="bg-blue-900/20 p-4 rounded-xl border border-blue-500/30 flex gap-4 items-start">
                                <ShieldCheck className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1"/>
                                <div>
                                    <h4 className="text-blue-200 font-bold text-sm">Arquitetura de Alta Disponibilidade (Redundância Automática)</h4>
                                    <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                                        O sistema opera em modo <strong>Cascata</strong>. Se você adicionar múltiplas IAs com a mesma capacidade (ex: Texto), a primeira da lista será a <strong>Primária</strong>. Caso ela falhe (timeout, cota excedida ou erro 500), o sistema automaticamente redireciona a requisição para a IA de <strong>Backup</strong> sem interrupção para o aluno.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <AnimatePresence>
                                    {aiConfigs.map((ai, index) => (
                                        <motion.div 
                                            key={ai.id}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex flex-col relative group"
                                        >
                                            <div className="flex flex-col md:flex-row items-center gap-4 w-full">
                                                {/* Icon based on types */}
                                                <div className="p-3 bg-gray-800 rounded-lg border border-gray-600 flex gap-1">
                                                    {ai.capabilities.includes('text') && <Brain className="w-4 h-4 text-brand-primary"/>}
                                                    {ai.capabilities.includes('image') && <Camera className="w-4 h-4 text-pink-500"/>}
                                                    {ai.capabilities.includes('video') && <Film className="w-4 h-4 text-green-500"/>}
                                                    {ai.capabilities.includes('audio') && <Mic className="w-4 h-4 text-blue-500"/>}
                                                    {ai.capabilities.length === 0 && <Brain className="w-4 h-4 text-gray-500"/>}
                                                </div>
                                                
                                                {/* Name */}
                                                <div className="flex-1 w-full text-center md:text-left">
                                                    <input 
                                                        className="bg-transparent font-bold text-white text-sm border-b border-gray-700 focus:border-brand-primary outline-none w-full mb-1"
                                                        value={ai.name}
                                                        onChange={(e) => handleUpdateAi(ai.id, 'name', e.target.value)}
                                                        placeholder="Nome da IA (ex: Google Gemini)"
                                                    />
                                                    <p className={`text-xs font-bold ${ai.status === 'connected' ? 'text-green-400' : 'text-red-400'}`}>
                                                        {ai.status === 'connected' ? '● CONECTADO' : '● AUSENTE'}
                                                    </p>
                                                </div>
                                                
                                                {/* Key Input */}
                                                <div className="w-full md:w-1/3 relative">
                                                    <input 
                                                        type={showSecrets ? "text" : "password"} 
                                                        className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white text-sm font-mono focus:border-brand-primary outline-none transition-colors"
                                                        placeholder="Cole sua API Key aqui..."
                                                        value={ai.key}
                                                        onChange={(e) => handleUpdateAi(ai.id, 'key', e.target.value)}
                                                    />
                                                </div>

                                                {/* Remove Button */}
                                                <button 
                                                    onClick={() => handleRemoveAi(ai.id)}
                                                    className="text-gray-600 hover:text-red-400 p-2 transition-colors absolute top-2 right-2 md:relative md:top-auto md:right-auto"
                                                    title="Remover"
                                                >
                                                    <Trash className="w-4 h-4"/>
                                                </button>
                                            </div>

                                            {/* Capabilities Toggles (Multimodal & Redundancy) */}
                                            <div className="mt-4 pt-3 border-t border-gray-800 flex flex-col md:flex-row gap-4 items-start md:items-center">
                                                <div className="flex flex-wrap gap-2 items-center">
                                                    <span className="text-[10px] text-gray-500 uppercase font-bold mr-2">Capacidades:</span>
                                                    
                                                    {['text', 'image', 'video', 'audio'].map(cap => {
                                                        const isActive = ai.capabilities.includes(cap);
                                                        // Redundancy Check Logic
                                                        const status = getAiStatus(index, cap);
                                                        
                                                        return (
                                                            <div key={cap} className="flex flex-col items-center">
                                                                <button 
                                                                    onClick={() => handleToggleCapability(ai.id, cap)}
                                                                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-all capitalize ${
                                                                        isActive 
                                                                            ? 'bg-gray-800 text-white border-brand-primary' 
                                                                            : 'bg-gray-800 text-gray-500 border-gray-700 hover:border-gray-600'
                                                                    }`}
                                                                >
                                                                    {cap}
                                                                </button>
                                                                {isActive && (
                                                                    <span className={`text-[8px] mt-1 font-bold ${status.color}`}>{status.label}</span>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </div>
                    )}

                    {/* TAB 4: DOMAINS */}
                    {activeTab === 'domains' && <DomainIntegrationView />}
                    
                    {/* TAB 5: TRAFFIC ACCOUNTS */}
                    {activeTab === 'traffic' && <TrafficAccountsView />}

                    {/* TAB 6: SMTP CONFIG */}
                    {activeTab === 'smtp' && <SmtpConfigView />}
                </div>
            </Card>

            {/* AI Generator Modal */}
            <WebhookGeneratorModal isOpen={isGeneratorOpen} onClose={() => setIsGeneratorOpen(false)} />
            
            {/* Create Instance Modal - MOVED OUTSIDE CARD */}
            <CreateInstanceModal isOpen={isCreateInstanceOpen} onClose={() => setIsCreateInstanceOpen(false)} onConfirm={handleCreateInstance} />
            
            {/* Confirmation Modal - MOVED OUTSIDE CARD */}
            <ConfirmActionModal 
                isOpen={confirmAction.isOpen} 
                onClose={() => setConfirmAction({...confirmAction, isOpen: false})} 
                onConfirm={executeConfirmAction}
                title={confirmAction.type === 'logout' ? 'Desconectar WhatsApp?' : 'Excluir Instância?'}
                description={confirmAction.type === 'logout' ? 'O bot parará de responder imediatamente.' : 'Esta ação não pode ser desfeita. Todos os dados da instância serão perdidos.'}
                confirmText={confirmAction.type === 'logout' ? 'Desconectar' : 'Excluir Definitivamente'}
                isDestructive={true}
            />
        </div>
    );
};

export default IntegrationsPage;

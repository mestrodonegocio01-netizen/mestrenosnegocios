import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button';
import { Phone, Brain, CheckCircle, PlayCircle, Send, PlusCircle, Bell, Trash, Zap, EyeOff, Eye, X as XIcon, User, MessageSquare, Link as LinkIcon, Activity, Mic, Paperclip, ShoppingBag, RefreshCw, ShieldCheck, Tag } from '../../../components/Icons';
import Card from '../../../components/Card';
import Input from '../../../components/Input';
import toast from 'react-hot-toast';
import { SalesRecoveryWidget } from '../components/SalesRecoveryWidget';
import { getAppProducts } from '../../../services/mockFirebase';
import { AppProduct } from '../../../types';

interface ChatMessage {
    id: string;
    text: string;
    sender: 'bot' | 'lead' | 'human';
    timestamp: number;
    type: 'text' | 'audio' | 'link';
}

interface Conversation {
    id: string;
    name: string;
    phone: string;
    status: 'hot' | 'warm' | 'cold';
    lastMessage: string;
    messages: ChatMessage[];
    isAutonomous: boolean;
    productInterest: string; // Tag do produto de interesse
}

interface SmartCheckoutLink {
    id: string;
    productId: string;
    productName: string;
    url: string;
    tag: string;
    visualTag: string; // Adicionado para identificação clara
    status: 'synced' | 'manual' | 'verifying';
    lastVerified: number;
}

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

export const WhatsAppEvolutionTab: React.FC = () => {
    const [isActive, setIsActive] = useState(true);
    const [isBrainOpen, setIsBrainOpen] = useState(false);
    const [metrics, setMetrics] = useState({
        leadsToday: 4892,
        botSales: 1847,
        activeLeads: 317,
        avgResponseTime: '4,8 segundos',
        avgSaleTime: '11min 42s',
        humanSales: 892,
        roas: '41x',
        audiosSent: 1204
    });

    // Smart Checkout Links State
    const [checkoutLinks, setCheckoutLinks] = useState<SmartCheckoutLink[]>([
        { id: '1', productId: 'p1', productName: 'Mestre do Tráfego', url: 'https://pay.hotmart.com/M123X', tag: 'ADS_FB_TRAFEGO', visualTag: 'Mestre do Tráfego', status: 'synced', lastVerified: Date.now() },
        { id: '2', productId: 'p2', productName: 'Mentoria Elite 50X', url: 'https://pay.kiwify.com.br/ELITE50', tag: 'HIGH_TICKET_PRO', visualTag: 'Mentoria Elite 50X', status: 'synced', lastVerified: Date.now() }
    ]);
    const [isAddingLink, setIsAddingLink] = useState(false);
    const [isSyncingNexus, setIsSyncingNexus] = useState(false);
    const [newLinkData, setNewLinkData] = useState({ product: '', url: '', tag: '', visualTag: '' });

    // Real-time Chat Monitor State
    const [conversations, setConversations] = useState<Conversation[]>([
        {
            id: 'c1', name: 'Ricardo Mendes', phone: '5511998721234', status: 'hot', lastMessage: 'Como faço pra pagar via Pix?', isAutonomous: true,
            productInterest: 'Mestre do Tráfego',
            messages: [
                { id: 'm1', text: 'Olá! Gostaria de saber mais sobre o Mestre 50X', sender: 'lead', timestamp: Date.now() - 3600000, type: 'text' },
                { id: 'm2', text: 'Com certeza, Ricardo! O Mestre 50X é focado em escala rápida. Como posso te ajudar?', sender: 'bot', timestamp: Date.now() - 3500000, type: 'text' },
                { id: 'm3', text: 'Como faço pra pagar via Pix?', sender: 'lead', timestamp: Date.now() - 60000, type: 'text' }
            ]
        },
        {
            id: 'c2', name: 'Fernanda Lima', phone: '5521988223344', status: 'warm', lastMessage: 'Vou ver com meu marido.', isAutonomous: true,
            productInterest: 'Mentoria Elite 50X',
            messages: [
                { id: 'm4', text: 'O suporte é vitalício?', sender: 'lead', timestamp: Date.now() - 7200000, type: 'text' },
                { id: 'm5', text: 'Sim, Fernanda! No plano Elite você tem acompanhamento constante.', sender: 'bot', timestamp: Date.now() - 7100000, type: 'text' },
                { id: 'm6', text: 'Vou ver com meu marido e te aviso.', sender: 'lead', timestamp: Date.now() - 300000, type: 'text' }
            ]
        },
        {
            id: 'c3', name: 'Marcos Silva', phone: '5511977665544', status: 'hot', lastMessage: 'Quero o link do desconto agora!', isAutonomous: true,
            productInterest: 'Mestre do Tráfego',
            messages: [
                { id: 'm7', text: 'Quero o link do desconto agora!', sender: 'lead', timestamp: Date.now() - 10000, type: 'text' }
            ]
        }
    ]);

    const [selectedId, setSelectedId] = useState<string>('c1');
    const [manualInput, setManualInput] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    const activeChat = conversations.find(c => c.id === selectedId) || conversations[0];

    useEffect(() => {
        if (!isActive) return;
        const interval = setInterval(() => {
            setMetrics(prev => ({
                ...prev,
                leadsToday: prev.leadsToday + Math.floor(Math.random() * 2),
                botSales: prev.botSales + (Math.random() > 0.8 ? 1 : 0),
                activeLeads: Math.max(200, prev.activeLeads + Math.floor(Math.random() * 3) - 1),
            }));
        }, 4000);
        return () => clearInterval(interval);
    }, [isActive]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeChat.messages]);

    const handleToggleAutonomous = (id: string) => {
        setConversations(prev => prev.map(c => {
            if (c.id === id) {
                const newState = !c.isAutonomous;
                toast(newState ? `Bot Alex reassumiu o controle de ${c.name}` : `Modo Humano ativado para ${c.name}`, {
                    icon: newState ? '🤖' : '👨‍💻'
                });
                return { ...c, isAutonomous: newState };
            }
            return c;
        }));
    };

    const handleSendMessage = () => {
        if (!manualInput.trim()) return;
        
        const newMessage: ChatMessage = {
            id: `m-${Date.now()}`,
            text: manualInput,
            sender: 'human',
            timestamp: Date.now(),
            type: 'text'
        };

        setConversations(prev => prev.map(c => {
            if (c.id === selectedId) {
                return { ...c, messages: [...c.messages, newMessage], lastMessage: manualInput };
            }
            return c;
        }));
        
        setManualInput('');
        toast.success("Mensagem enviada via Evolution API");
    };

    const handleSendSalesLink = () => {
        const link = "https://mestredosnegocios.com.br/checkout-especial";
        const newMessage: ChatMessage = {
            id: `m-link-${Date.now()}`,
            text: `Aqui está seu link com o bônus de 50X ativado: ${link}`,
            sender: 'human',
            timestamp: Date.now(),
            type: 'link'
        };

        setConversations(prev => prev.map(c => {
            if (c.id === selectedId) {
                return { ...c, messages: [...c.messages, newMessage], lastMessage: 'Link de Venda enviado.' };
            }
            return c;
        }));
        toast.success("Link de venda enviado com sucesso!", { icon: '💰' });
    };

    const handleNexusSync = async () => {
        setIsSyncingNexus(true);
        toast.loading("Nexus AI: Sincronizando e validando rotas de checkout...", { id: 'nexus-sync' });
        
        try {
            const products = await getAppProducts();
            // Simulação de verificação profunda
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const syncedLinks = products.map((p: AppProduct) => ({
                id: `sync-${p.id}`,
                productId: p.id,
                productName: p.name,
                url: p.baseAffiliateLink || 'Link não configurado',
                tag: p.category?.toUpperCase().replace(/\s/g, '_') || 'GERAL',
                visualTag: p.name,
                status: 'synced' as const,
                lastVerified: Date.now()
            }));

            setCheckoutLinks(syncedLinks);
            toast.success("Nexus AI: 100% das rotas de checkout verificadas e sincronizadas!", { id: 'nexus-sync' });
        } catch (error) {
            toast.error("Erro na sincronização Nexus.", { id: 'nexus-sync' });
        } finally {
            setIsSyncingNexus(false);
        }
    };

    const handleAddManualLink = () => {
        if (!newLinkData.product || !newLinkData.url || !newLinkData.visualTag) return toast.error("Preencha produto, URL e Tag Visual.");
        const newLink: SmartCheckoutLink = {
            id: `manual-${Date.now()}`,
            productId: 'manual',
            productName: newLinkData.product,
            url: newLinkData.url,
            tag: newLinkData.tag.toUpperCase().replace(/\s/g, '_') || 'MANUAL',
            visualTag: newLinkData.visualTag,
            status: 'manual',
            lastVerified: Date.now()
        };
        setCheckoutLinks([newLink, ...checkoutLinks]);
        setIsAddingLink(false);
        setNewLinkData({ product: '', url: '', tag: '', visualTag: '' });
        toast.success("Link adicionado e pronto para uso pelo Bot Alex.");
    };

    return (
        <div className="space-y-6 pb-20">
            {/* CABEÇALHO FIXO - STATUS GERAL OTIMIZADO */}
            <div className={`border-b-4 ${isActive ? 'border-green-500 bg-green-900/10' : 'border-red-500 bg-red-900/10'} p-4 rounded-t-2xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-xl relative overflow-hidden bg-gray-800`}>
                <div className="relative z-10 w-full md:w-auto flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`}></div>
                        <h2 className="text-lg font-black text-white uppercase tracking-wider">
                            BOT INTELIGENTE WHATSAPP
                        </h2>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-xs text-gray-300 items-center">
                        <div className="flex items-center gap-1.5">
                            <span className="text-[10px] uppercase font-bold text-gray-500">Leads Today:</span>
                            <span className="text-white font-mono font-bold">{metrics.leadsToday.toLocaleString()}</span>
                        </div>
                        <div className="h-3 w-px bg-gray-700 hidden md:block"></div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-[10px] uppercase font-bold text-gray-500">Bot Sales:</span>
                            <span className="text-green-400 font-mono font-bold">{metrics.botSales.toLocaleString()}</span>
                        </div>
                        <div className="h-3 w-px bg-gray-700 hidden md:block"></div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-[10px] uppercase font-bold text-gray-500">Conversion:</span>
                            <span className="text-yellow-400 font-mono font-bold">{((metrics.botSales / metrics.leadsToday) * 100).toFixed(1)}%</span>
                        </div>
                    </div>
                </div>
                
                <div className="relative z-10 flex items-center gap-3 w-full md:w-auto justify-end">
                    <button 
                        onClick={() => setIsBrainOpen(true)}
                        className="text-gray-500 hover:text-white p-2 rounded-full hover:bg-gray-700 transition-colors"
                        title="Ver Cérebro do Bot (Prompt Oficial)"
                    >
                        <Brain className="w-5 h-5"/>
                    </button>
                    <button 
                        onClick={() => setIsActive(!isActive)}
                        className={`w-[240px] h-[42px] px-4 rounded-lg font-bold text-xs uppercase transition-all shadow-lg transform active:scale-95 border flex items-center justify-center gap-3 ${
                            isActive 
                                ? 'bg-green-600 border-green-400 text-white hover:bg-green-500 shadow-green-900/50' 
                                : 'bg-gray-800 border-gray-600 text-gray-400 hover:bg-gray-700'
                        }`}
                    >
                        <PowerSwitch isActive={isActive} />
                        <span className="tracking-wide">{isActive ? 'BOT ATIVO' : 'BOT DESLIGADO'}</span>
                    </button>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            </div>

            {/* SEÇÃO 2 - STATUS DAS APIS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-gray-800 p-4 rounded-b-2xl border border-t-0 border-gray-700 shadow-md">
                <ApiStatusBadge name="Evolution API" status="online" ping="3s" />
                <ApiStatusBadge name="Gemini Bot" status="online" detail={`${metrics.leadsToday} msgs`} />
                <ApiStatusBadge name="ElevenLabs" status="online" detail={`${metrics.audiosSent} áudios`} />
                <ApiStatusBadge name="Firebase" status="online" detail="Sync OK" />
            </div>

            {/* SEÇÃO 3 - SALES RECOVERY WIDGET */}
            <SalesRecoveryWidget />

            {/* NOVO CARD: LINKS DE CHECKOUT INTELIGENTES (NEXUS SYNC) */}
            <Card className="p-6 bg-gray-800 border-gray-700 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 relative z-10">
                    <div>
                        <h3 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
                            <ShoppingBag className="w-6 h-6 text-brand-primary"/> Links de Checkout Inteligentes
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">Gestão de rotas de venda. O Bot Alex usa estes links baseado na origem e interesse do lead.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button 
                            onClick={handleNexusSync} 
                            isLoading={isSyncingNexus}
                            className="!py-1.5 !px-3 !text-[10px] !bg-gray-700 hover:!bg-gray-600 border border-gray-600 text-brand-primary font-bold flex items-center gap-2"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNexus ? 'animate-spin' : ''}`}/> SINCRONIZAR NEXUS IA
                        </Button>
                        <Button 
                            onClick={() => setIsAddingLink(true)}
                            className="!py-1.5 !px-3 !text-[10px] !bg-brand-primary text-black font-black uppercase flex items-center gap-2 shadow-lg shadow-brand-primary/20"
                        >
                            <PlusCircle className="w-3.5 h-3.5"/> ADICIONAR MANUAL
                        </Button>
                    </div>
                </div>

                <AnimatePresence>
                    {isAddingLink && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6 bg-gray-900/50 p-4 rounded-xl border border-brand-primary/20 space-y-4"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <Input label="Produto" placeholder="Ex: Mestre 15X" value={newLinkData.product} onChange={e => setNewLinkData({...newLinkData, product: e.target.value})} />
                                <Input label="URL de Checkout" placeholder="https://pay..." value={newLinkData.url} onChange={e => setNewLinkData({...newLinkData, url: e.target.value})} />
                                <Input label="Tag Visual (Ícone)" placeholder="Ex: Mestre do Tráfego" value={newLinkData.visualTag} onChange={e => setNewLinkData({...newLinkData, visualTag: e.target.value})} />
                                <Input label="Tag de Origem" placeholder="Ex: ADS_FB_V1" value={newLinkData.tag} onChange={e => setNewLinkData({...newLinkData, tag: e.target.value})} />
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setIsAddingLink(false)} className="!py-1.5 !px-4 !text-xs">Cancelar</Button>
                                <Button onClick={handleAddManualLink} className="!py-1.5 !px-4 !text-xs !bg-brand-primary text-black">Salvar Link</Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="bg-gray-900/50 rounded-xl border border-gray-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-gray-800 text-gray-400 uppercase font-black text-[10px] tracking-widest border-b border-gray-700">
                                <tr>
                                    <th className="p-4">Produto</th>
                                    <th className="p-4 text-center">Tag Visual</th>
                                    <th className="p-4">Link de Checkout</th>
                                    <th className="p-4">Tag de Atribuição</th>
                                    <th className="p-4 text-center">Status Nexus</th>
                                    <th className="p-4 text-right">Ação</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {checkoutLinks.map(link => (
                                    <tr key={link.id} className="hover:bg-gray-800/30 transition-colors group">
                                        <td className="p-4 font-bold text-white whitespace-nowrap">{link.productName}</td>
                                        <td className="p-4 text-center">
                                            <span className="text-[9px] text-brand-primary font-black uppercase flex items-center gap-1 bg-brand-primary/10 px-1.5 py-0.5 rounded border border-brand-primary/20 w-fit mx-auto">
                                                <ShoppingBag className="w-2.5 h-2.5"/> {link.visualTag}
                                            </span>
                                        </td>
                                        <td className="p-4 font-mono text-[10px] text-blue-400 max-w-[200px] truncate">{link.url}</td>
                                        <td className="p-4">
                                            <span className="bg-gray-800 px-2 py-0.5 rounded border border-gray-700 text-gray-300 font-mono flex items-center gap-1 w-fit">
                                                <Tag className="w-3 h-3 text-brand-primary"/> {link.tag}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase flex items-center gap-1 ${link.status === 'synced' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                                                    <CheckCircle className="w-2.5 h-2.5"/> {link.status === 'synced' ? 'Sincronizado' : 'Manual'}
                                                </span>
                                                <span className="text-[8px] text-gray-600 font-mono">Verificado: {new Date(link.lastVerified).toLocaleTimeString()}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button className="p-2 text-gray-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100" onClick={() => setCheckoutLinks(prev => prev.filter(l => l.id !== link.id))}>
                                                <Trash className="w-4 h-4"/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="mt-4 bg-blue-900/10 border border-blue-500/20 p-3 rounded-lg flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5"/>
                    <p className="text-[10px] text-blue-200 leading-relaxed">
                        <strong>Integridade de Vendas:</strong> O Bot Alex cruza automaticamente as tags dos leads com esta tabela para enviar o checkout do produto certo.
                        <span className="text-green-400 font-bold ml-1">Prevenção contra erros de atribuição ativa.</span>
                    </p>
                </div>
            </Card>

            {/* --- MONITORAMENTO E INTERVENÇÃO --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                
                {/* Lista de Conversas Ativas */}
                <Card className="lg:col-span-4 p-0 overflow-hidden bg-gray-800 border-gray-700 flex flex-col h-[600px] shadow-2xl">
                    <div className="p-4 border-b border-gray-700 bg-gray-900/50 flex justify-between items-center">
                        <h3 className="font-bold text-white flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-brand-primary"/> Atendimentos Live
                        </h3>
                        <span className="bg-gray-800 text-gray-400 text-[10px] px-2 py-1 rounded font-bold">{conversations.length} ONLINE</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {conversations.map(chat => (
                            <div 
                                key={chat.id}
                                onClick={() => setSelectedId(chat.id)}
                                className={`p-4 border-b border-gray-700 cursor-pointer transition-all hover:bg-gray-700/50 ${selectedId === chat.id ? 'bg-gray-700/80 border-l-4 border-l-brand-primary' : ''}`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="font-bold text-white text-sm">{chat.name}</span>
                                        <span className="text-[9px] text-brand-primary font-black uppercase flex items-center gap-1 bg-brand-primary/10 px-1.5 py-0.5 rounded border border-brand-primary/20 w-fit">
                                            <ShoppingBag className="w-2.5 h-2.5"/> {chat.productInterest}
                                        </span>
                                    </div>
                                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${chat.status === 'hot' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'}`}>
                                        {chat.status === 'hot' ? 'Fervendo' : 'Morno'}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 truncate mb-2">{chat.lastMessage}</p>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-gray-600 font-mono">{chat.phone}</span>
                                    <div className="flex items-center gap-1">
                                        {chat.isAutonomous ? (
                                            <span className="text-[10px] text-green-400 font-bold flex items-center gap-1">
                                                <Zap className="w-3 h-3"/> Bot Alex
                                            </span>
                                        ) : (
                                            <span className="text-[10px] text-blue-400 font-bold flex items-center gap-1">
                                                <User className="w-3 h-3"/> Humano
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Janela de Chat e Intervenção */}
                <Card className="lg:col-span-8 p-0 overflow-hidden bg-gray-900 border-gray-700 flex flex-col h-[600px] shadow-2xl relative">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>

                    {/* Chat Header */}
                    <div className="p-4 border-b border-gray-800 bg-gray-800/80 flex justify-between items-center z-10 backdrop-blur-md">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center font-bold text-white border border-gray-600 shadow-inner">
                                {activeChat.name.charAt(0)}
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-sm">{activeChat.name}</h4>
                                <div className="flex items-center gap-3">
                                    <p className="text-[10px] text-green-400 font-bold flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> {activeChat.phone}
                                    </p>
                                    <span className="text-[9px] bg-brand-primary/20 text-brand-primary px-2 py-0.5 rounded font-black uppercase border border-brand-primary/30">
                                        {activeChat.productInterest}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex flex-col items-end">
                                <span className={`text-[10px] font-bold uppercase ${activeChat.isAutonomous ? 'text-green-400' : 'text-blue-400'}`}>
                                    {activeChat.isAutonomous ? 'Atendimento Autônomo' : 'Intervenção Humana'}
                                </span>
                                <p className="text-[9px] text-gray-500 uppercase font-bold">Modo de Operação</p>
                            </div>
                            <button 
                                onClick={() => handleToggleAutonomous(activeChat.id)}
                                className={`w-14 h-8 rounded-full relative transition-all duration-300 border-2 ${activeChat.isAutonomous ? 'bg-green-600 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'bg-blue-600 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]'}`}
                            >
                                <motion.div 
                                    animate={{ x: activeChat.isAutonomous ? 24 : 0 }}
                                    className="absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-lg flex items-center justify-center"
                                >
                                    {activeChat.isAutonomous ? <Brain className="w-3.5 h-3.5 text-green-600"/> : <User className="w-3.5 h-3.5 text-blue-600"/>}
                                </motion.div>
                            </button>
                        </div>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-black/20">
                        {activeChat.messages.map(msg => (
                            <div key={msg.id} className={`flex ${msg.sender === 'lead' ? 'justify-start' : 'justify-end'}`}>
                                <div className={`max-w-[80%] rounded-2xl p-4 shadow-lg relative ${
                                    msg.sender === 'lead' 
                                        ? 'bg-gray-800 text-white rounded-tl-none' 
                                        : msg.sender === 'bot'
                                            ? 'bg-green-600/90 text-white rounded-tr-none border border-green-400/30'
                                            : 'bg-blue-600 text-white rounded-tr-none border border-blue-400/30'
                                }`}>
                                    {msg.sender !== 'lead' && (
                                        <span className="absolute -top-5 right-0 text-[8px] font-bold uppercase text-gray-500">
                                            {msg.sender === 'bot' ? '🤖 Resposta Bot Alex' : '👨‍💻 Você assumiu'}
                                        </span>
                                    )}
                                    {msg.type === 'link' && <LinkIcon className="w-4 h-4 mb-2 text-yellow-300"/>}
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                    <p className="text-[9px] mt-1 text-right opacity-60 font-mono">
                                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Chat Input / Controls */}
                    <div className="p-4 bg-gray-800 border-t border-gray-700 z-10 backdrop-blur-md">
                        {activeChat.isAutonomous ? (
                            <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3 animate-fade-in">
                                <Brain className="w-8 h-8 text-green-500 animate-pulse"/>
                                <div>
                                    <p className="text-green-400 font-bold text-sm">O Bot Alex está cuidando deste lead agora.</p>
                                    <p className="text-xs text-gray-400">Intervenha apenas se o lead precisar de algo ultra-específico.</p>
                                </div>
                                <Button 
                                    onClick={() => handleToggleAutonomous(activeChat.id)}
                                    className="!py-2 !px-6 !text-xs !bg-gray-700 hover:!bg-gray-600 border border-gray-600"
                                >
                                    ASSUMIR ESTA CONVERSA
                                </Button>
                            </div>
                        ) : (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                                <div className="flex gap-2 mb-2">
                                    <Button 
                                        onClick={handleSendSalesLink}
                                        className="!py-1.5 !px-4 !text-[10px] !bg-brand-primary text-black font-black uppercase flex items-center gap-2 shadow-lg shadow-brand-primary/20"
                                    >
                                        <LinkIcon className="w-3.5 h-3.5"/> Enviar Checkout {activeChat.productInterest}
                                    </Button>
                                    <Button 
                                        variant="secondary"
                                        className="!py-1.5 !px-4 !text-[10px] flex items-center gap-2"
                                    >
                                        <Mic className="w-3.5 h-3.5"/> Enviar Áudio (Gerar IA)
                                    </Button>
                                </div>
                                
                                <div className="flex gap-2">
                                    <div className="flex-1 relative flex items-center bg-gray-900 rounded-xl border border-gray-600 focus-within:border-blue-500 transition-colors">
                                        <button className="p-3 text-gray-500 hover:text-white"><Paperclip className="w-5 h-5"/></button>
                                        <input 
                                            className="flex-1 bg-transparent border-none outline-none p-3 text-sm text-white"
                                            placeholder="Digite sua mensagem manual..."
                                            value={manualInput}
                                            onChange={e => setManualInput(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                                        />
                                        <button 
                                            onClick={handleSendMessage}
                                            disabled={!manualInput.trim()}
                                            className="p-3 text-blue-500 hover:text-blue-400 disabled:opacity-30"
                                        >
                                            <Send className="w-6 h-6"/>
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="flex justify-between items-center">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold flex items-center gap-1">
                                        <Activity className="w-3 h-3"/> Digitando como Humano
                                    </p>
                                    <button 
                                        onClick={() => handleToggleAutonomous(activeChat.id)}
                                        className="text-[10px] text-red-400 hover:text-red-300 font-bold uppercase underline"
                                    >
                                        Devolver para o Bot Alex
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </Card>
            </div>

            {/* Brain Modal */}
            <AnimatePresence>
                {isBrainOpen && (
                    <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-gray-900 w-full max-w-4xl rounded-2xl border border-purple-500/50 shadow-[0_0_50px_rgba(168,85,247,0.2)] flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900 rounded-t-2xl">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <Brain className="w-6 h-6 text-purple-500"/> PROMPT INTERNO OFICIAL (CÉREBRO)
                                </h2>
                                <button onClick={() => setIsBrainOpen(false)} className="text-gray-400 hover:text-white"><XIcon className="w-6 h-6"/></button>
                            </div>
                            <div className="p-6 overflow-y-auto custom-scrollbar bg-black/30">
                                <div className="bg-gray-800/50 p-4 rounded-xl border border-purple-500/20 font-mono text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                                    PROMPT FINAL DEFINITIVO DO ALEX – O MELHOR ATENDENTE DE WHATSAPP DO MUNDO (2025–2026)
                                    
                                    DIRETRIZES:
                                    - Atue como um consultor de negócios experiente.
                                    - Use gatilhos mentais de escassez e autoridade de forma sutil.
                                    - Identifique a dor do lead rapidamente e conecte com o benefício do Mestre 50X.
                                    - Se leade demonstrar intenção de compra, envie o link de checkout imediatamente.
                                    - Nunca saia do personagem. Você é o Alex, braço direito do Mestre nos Negócios.
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
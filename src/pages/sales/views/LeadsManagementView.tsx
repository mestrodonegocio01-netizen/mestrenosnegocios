
import React, { useState, useEffect, useRef } from 'react';
import { SalesPerson, Lead, WhatsAppMessage } from '../../../types';
import { getLeads, getWhatsAppChat, sendEvolutionMessage, claimLead, getAutomaticCheckoutLinkForLead } from '../../../services/mockFirebase';
import { SalesScriptsModal } from '../modals/SalesScriptsModal';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { MessageSquare, ArrowLeft, FileText, Link as LinkIcon, CheckCircle, Send, Mic } from '../../../components/Icons';

export type LeadFilter = 'mine' | 'new' | 'free' | 'all' | 'closed';

const formatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

export const LeadsManagementView: React.FC<{ user: SalesPerson }> = ({ user }) => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<LeadFilter>('new');
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [chatMessages, setChatMessages] = useState<WhatsAppMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isScriptsOpen, setIsScriptsOpen] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getLeads().then(data => {
            setLeads(data);
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages, selectedLead]);

    const filteredLeads = leads.filter(lead => {
        if (filter === 'mine') return lead.assignedTo === user.uid && lead.status !== 'closed';
        if (filter === 'new') return lead.status === 'new' && !lead.assignedTo;
        if (filter === 'all') return true;
        if (filter === 'closed') return lead.assignedTo === user.uid && lead.status === 'closed';
        return true;
    });

    const handleSelectLead = async (lead: Lead) => {
        if (!lead.assignedTo && filter === 'new') {
            await claimLead(lead.id, user.uid);
            const updatedLead = { ...lead, assignedTo: user.uid, status: 'in_progress' as const };
            setLeads(prevLeads => prevLeads.map(l => l.id === lead.id ? updatedLead : l));
            setSelectedLead(updatedLead);
            toast.success("Lead movido para 'Meus'!");
        } else {
            setSelectedLead(lead);
        }
        // Assuming getWhatsAppChat returns WhatsAppMessage[]
        const msgs = await getWhatsAppChat();
        setChatMessages(msgs as WhatsAppMessage[]);
    };

    const handleSendWhatsApp = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if(!chatInput.trim() || !selectedLead) return;
        await sendEvolutionMessage(selectedLead.phone, chatInput);
        setChatMessages(prev => [...prev, {
            id: 'msg-' + Date.now(),
            text: chatInput,
            sender: 'agent',
            agentName: user.displayName || 'Vendedor',
            timestamp: Date.now(),
            status: 'sent',
            type: 'text'
        }]);
        setChatInput('');
    };

    const sendAudioMessage = async (audioUrl: string) => {
        if (!selectedLead) return;
        await sendEvolutionMessage(selectedLead.phone, "[AUDIO]");
        setChatMessages(prev => [...prev, {
            id: 'msg-' + Date.now(),
            text: '',
            sender: 'agent',
            agentName: user.displayName || 'Vendedor',
            timestamp: Date.now(),
            status: 'sent',
            type: 'audio',
            mediaUrl: audioUrl
        }]);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };
            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const audioUrl = URL.createObjectURL(audioBlob);
                sendAudioMessage(audioUrl);
            };
            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            toast.error("Permissão de microfone negada ou não suportada.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const handleCopyScript = (text: string) => {
        setChatInput(text);
        toast.success("Script copiado para o campo de texto!");
    };

    const handleCopyCheckoutLink = () => {
        if (!selectedLead) return;
        const link = getAutomaticCheckoutLinkForLead(selectedLead, user);
        navigator.clipboard.writeText(link);
        toast.success("Link de checkout inteligente copiado!", {
            icon: <CheckCircle className="w-5 h-5 text-green-500"/>
        });
        const products = ['PROD_TRAFEGO', 'HIGH_TICKET'];
        const matchedTag = selectedLead.tags?.find(t => products.includes(t));
        if (matchedTag) {
            toast(`Sistema: Tag [${matchedTag}] detectada. Link sincronizado.`, { icon: '🤖' });
        }
    };

    const handleCloseLead = () => {
        if (!selectedLead) return;
        setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, status: 'closed' } : l));
        setSelectedLead(null);
        toast.success("Atendimento encerrado. Lead movido para Fechados.");
    };

    return (
        <div className="flex h-full bg-gray-900 md:rounded-xl md:border md:border-gray-700 overflow-hidden md:shadow-2xl">
            <div className={`w-full md:w-80 bg-gray-800 border-r border-gray-700 flex flex-col ${selectedLead ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 border-b border-gray-700 bg-gray-900/50">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-white flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-green-400"/> WhatsApp Leads
                        </h3>
                        <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded border border-green-500/30 font-bold">Evolution API</span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                        <button onClick={() => setFilter('new')} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'new' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-400'}`}>Novos</button>
                        <button onClick={() => setFilter('mine')} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'mine' ? 'bg-brand-primary text-black' : 'bg-gray-700 text-gray-400'}`}>Meus</button>
                        <button onClick={() => setFilter('closed')} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'closed' ? 'bg-gray-600 text-white' : 'bg-gray-700 text-gray-400'}`}>Fechados</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {loading && <div className="p-4"><LoadingSpinner size="sm"/></div>}
                    {!loading && filteredLeads.length === 0 && <div className="p-8 text-center text-gray-500 text-sm">Nenhum lead nesta lista.</div>}
                    {filteredLeads.map(lead => (
                        <div key={lead.id} onClick={() => handleSelectLead(lead)} className={`p-4 border-b border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors ${selectedLead?.id === lead.id ? 'bg-gray-700 border-l-4 border-l-green-500' : ''}`}>
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-white text-sm">{lead.name}</span>
                                <span className="text-[10px] text-gray-500">{formatTime(lead.lastInteraction)}</span>
                            </div>
                            <div className="flex flex-wrap gap-1 mb-1">
                                {lead.tags?.map(t => (
                                    <span key={t} className="bg-blue-900/30 text-blue-300 text-[8px] px-1 rounded border border-blue-800 uppercase font-bold">{t}</span>
                                ))}
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] bg-gray-900 px-2 py-0.5 rounded text-blue-300">{lead.productInterest}</span>
                                {lead.status === 'new' && <span className="text-[10px] text-green-400 font-bold animate-pulse">NOVO</span>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`flex-1 flex flex-col bg-gray-900 ${!selectedLead ? 'hidden md:flex' : 'flex'}`}>
                {selectedLead ? (
                    <>
                        <div className="h-16 border-b border-gray-700 flex items-center justify-between px-4 bg-gray-800 flex-shrink-0">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setSelectedLead(null)} className="md:hidden text-gray-400"><ArrowLeft className="w-5 h-5"/></button>
                                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center font-bold text-white">
                                    {selectedLead.name.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{selectedLead.name}</h4>
                                    <p className="text-xs text-green-400 flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full"></span> WhatsApp Online</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => setIsScriptsOpen(true)}
                                    className="p-2 bg-gray-700 hover:bg-yellow-500 hover:text-black text-yellow-400 rounded-lg transition-colors"
                                    title="Scripts de Vendas"
                                >
                                    <FileText className="w-5 h-5"/>
                                </button>
                                <button 
                                    onClick={() => handleCopyCheckoutLink()}
                                    className="p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors border border-green-400/30 flex items-center gap-2"
                                    title="Link de Checkout Inteligente"
                                >
                                    <LinkIcon className="w-5 h-5"/>
                                    <span className="text-[10px] font-bold hidden lg:inline">LINK INTELIGENTE</span>
                                </button>
                                <button 
                                    onClick={handleCloseLead}
                                    className="p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
                                    title="Encerrar Atendimento"
                                >
                                    <CheckCircle className="w-5 h-5"/>
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20 min-h-0">
                            {chatMessages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[75%] rounded-lg p-3 text-sm ${msg.sender === 'agent' ? 'bg-green-600 text-white rounded-tr-none' : 'bg-gray-800 text-white rounded-tl-none'}`}>
                                        {msg.type === 'audio' && msg.mediaUrl ? (
                                            <audio controls src={msg.mediaUrl} className="w-64 h-8 mt-1 rounded" />
                                        ) : (
                                            <p>{msg.text}</p>
                                        )}
                                        <p className="text-[9px] text-right mt-1 opacity-70">{formatTime(msg.timestamp)}</p>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        <form onSubmit={handleSendWhatsApp} className="p-2 bg-gray-800 border-t border-gray-700 flex-shrink-0">
                            <div className="flex gap-2 items-center bg-gray-900 rounded-full px-2 py-1 border border-gray-700">
                                <input 
                                    className="flex-1 bg-transparent border-none px-4 py-3 text-white focus:ring-0 outline-none placeholder-gray-500"
                                    placeholder={isRecording ? "Gravando áudio..." : "Digite uma mensagem..."}
                                    value={chatInput}
                                    onChange={e => setChatInput(e.target.value)}
                                    disabled={isRecording}
                                />
                                {chatInput.trim() ? (
                                    <button type="submit" className="bg-green-600 hover:bg-green-500 p-3 rounded-full text-white transition-colors">
                                        <Send className="w-5 h-5"/>
                                    </button>
                                ) : (
                                    <button 
                                        type="button"
                                        onMouseDown={startRecording}
                                        onMouseUp={stopRecording}
                                        onTouchStart={startRecording}
                                        onTouchEnd={stopRecording}
                                        className={`p-3 rounded-full transition-all ${isRecording ? 'bg-red-600 text-white animate-pulse shadow-lg shadow-red-900/50' : 'text-gray-400 hover:text-white'}`}
                                        title="Segure para gravar"
                                    >
                                        <Mic className="w-6 h-6"/>
                                    </button>
                                )}
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8 text-center">
                        <MessageSquare className="w-16 h-16 mb-4 opacity-20"/>
                        <p className="text-lg font-medium">Selecione um lead para iniciar o atendimento</p>
                    </div>
                )}
            </div>
            
            {isScriptsOpen && (
                <SalesScriptsModal 
                    onClose={() => setIsScriptsOpen(false)} 
                    onCopy={handleCopyScript} 
                    lead={selectedLead}
                />
            )}
        </div>
    )
};

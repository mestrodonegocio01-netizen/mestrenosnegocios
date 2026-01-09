
import React, { useState, useRef, useEffect } from 'react';
import { SupportTicket, SupportAgent } from '../../../types';
import Button from '../../../components/Button';
import { MessageSquare, CheckCircle, TrendingUp, User, Send, Paperclip, Mic, File, RefreshCw, Star, Clock, ArrowLeft } from '../../../components/Icons';
import { uploadFileToStorage, sendTicketMessage } from '../../../services/mockFirebase';
import toast from 'react-hot-toast';

interface TicketsViewProps {
    tickets: SupportTicket[];
    selectedTicket: SupportTicket | null;
    setSelectedTicket: (t: SupportTicket | null) => void;
    onSendMessage: (e: React.FormEvent) => void;
    newMessage: string;
    setNewMessage: (m: string) => void;
    handleResolve: (id: string) => void;
    handleEscalate: (id: string) => void;
    handleViewStudent: (id: string) => void;
    agent: SupportAgent;
    markAsRead: (id: string) => void;
}

export const TicketsView: React.FC<TicketsViewProps> = ({ 
    tickets, selectedTicket, setSelectedTicket, onSendMessage, 
    newMessage, setNewMessage, handleResolve, handleEscalate, 
    handleViewStudent, agent, markAsRead
}) => {
    const [activeTab, setActiveTab] = useState<'queue' | 'active' | 'resolved'>('active');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [selectedTicket?.messages]);

    const counts = {
        queue: tickets.filter(t => t.status === 'open').length,
        active: tickets.filter(t => t.status === 'in_progress' || t.status === 'pending_closure').length,
        resolved: tickets.filter(t => t.status === 'resolved').length
    };

    const filteredTickets = tickets.filter(t => {
        if (activeTab === 'queue') return t.status === 'open';
        if (activeTab === 'active') return t.status === 'in_progress' || t.status === 'pending_closure';
        if (activeTab === 'resolved') return t.status === 'resolved';
        return false;
    });

    const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedTicket) return;
        setIsUploading(true);
        const toastId = toast.loading("Enviando arquivo...");
        try {
            const url = await uploadFileToStorage(file);
            const type = file.type.startsWith('image/') ? 'image' : 'file';
            await sendTicketMessage(selectedTicket.id, `📎 Anexo: ${file.name}`, agent, url, type);
            toast.success("Enviado!", { id: toastId });
        } catch (error) {
            toast.error("Erro no envio.", { id: toastId });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];
            mediaRecorder.ondataavailable = (event) => { if (event.data.size > 0) audioChunksRef.current.push(event.data); };
            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const file = new File([audioBlob], `audio_${Date.now()}.webm`, { type: 'audio/webm' });
                setIsUploading(true);
                const tid = toast.loading("Enviando áudio...");
                try {
                    const url = await uploadFileToStorage(file);
                    if (selectedTicket) await sendTicketMessage(selectedTicket.id, "🎤 Mensagem de áudio", agent, url, 'file');
                    toast.success("Áudio enviado!", { id: tid });
                } catch (err) { toast.error("Erro no áudio.", { id: tid }); } finally { setIsUploading(false); }
            };
            mediaRecorder.start();
            setIsRecording(true);
            toast("Gravando...", { icon: '🎙️', id: 'recording-support' });
        } catch (err) { toast.error("Erro no microfone."); }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            toast.dismiss('recording-support');
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    return (
        <div className="flex flex-col md:flex-row h-full p-4 md:p-6 pt-0 md:pt-4 gap-4 md:gap-6 w-full">
            {/* Ticket List Column - Hidden on mobile if ticket is selected */}
            <div className={`w-full md:w-1/3 bg-gray-800 rounded-xl border border-gray-700 flex-col overflow-hidden shadow-lg ${selectedTicket ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 border-b border-gray-700 flex gap-2 bg-gray-900/50 overflow-x-auto no-scrollbar">
                    <button onClick={() => setActiveTab('queue')} className={`flex-1 py-2 px-2 text-[10px] font-bold rounded uppercase transition-all whitespace-nowrap ${activeTab === 'queue' ? 'bg-orange-600 text-white shadow-lg' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
                        Espera {counts.queue > 0 && <span className="bg-white/20 px-1.5 rounded-full ml-1">{counts.queue}</span>}
                    </button>
                    <button onClick={() => setActiveTab('active')} className={`flex-1 py-2 px-2 text-[10px] font-bold rounded uppercase transition-all whitespace-nowrap ${activeTab === 'active' ? 'bg-blue-600 text-white shadow-lg' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
                        Abertos {counts.active > 0 && <span className="bg-white/20 px-1.5 rounded-full ml-1">{counts.active}</span>}
                    </button>
                    <button onClick={() => setActiveTab('resolved')} className={`flex-1 py-2 px-2 text-[10px] font-bold rounded uppercase transition-all whitespace-nowrap ${activeTab === 'resolved' ? 'bg-green-600 text-white shadow-lg' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
                        Fechados
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {filteredTickets.map(ticket => (
                        <div key={ticket.id} onClick={() => { setSelectedTicket(ticket); markAsRead(ticket.id); }} className={`p-4 border-b border-gray-700 cursor-pointer transition-colors ${selectedTicket?.id === ticket.id ? 'bg-gray-700 border-l-4 border-l-brand-primary' : 'bg-gray-800 hover:bg-gray-750'}`}>
                            <div className="flex justify-between items-start mb-1">
                                <p className="font-bold text-sm text-white truncate">{ticket.studentName}</p>
                                {ticket.unreadCount && ticket.unreadCount > 0 && <span className="bg-red-500 w-2 h-2 rounded-full"></span>}
                            </div>
                            <p className="text-xs text-gray-400 truncate mb-2">{ticket.messages[ticket.messages.length - 1]?.text || 'Anexo recebido'}</p>
                            <div className="flex justify-between items-center text-[10px] text-gray-500">
                                <span className={`px-1.5 py-0.5 rounded border uppercase ${ticket.status === 'open' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : ticket.status === 'pending_closure' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}`}>{ticket.status === 'pending_closure' ? 'Aguardando' : ticket.status}</span>
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {new Date(ticket.lastMessageAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                        </div>
                    ))}
                    {filteredTickets.length === 0 && <div className="p-10 text-center text-gray-500 text-sm">Nenhum chamado nesta lista.</div>}
                </div>
            </div>

            {/* Chat Column - Full width on mobile when selected, flex-1 on desktop */}
            <div className={`flex-1 bg-gray-800 rounded-xl border border-gray-700 flex-col overflow-hidden shadow-2xl relative ${!selectedTicket ? 'hidden md:flex' : 'flex'}`}>
                {selectedTicket ? (
                    <>
                        <div className="h-16 border-b border-gray-700 flex items-center justify-between px-4 md:px-6 bg-gray-900/50">
                            <div className="flex items-center gap-2">
                                <button className="md:hidden text-gray-400 p-1" onClick={() => setSelectedTicket(null)} aria-label="Voltar para lista">
                                    <ArrowLeft className="w-5 h-5"/>
                                </button>
                                <div>
                                    <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
                                        {selectedTicket.studentName}
                                        <button onClick={() => handleViewStudent(selectedTicket.studentId)} className="text-gray-400 hover:text-blue-400 ml-2 transition-colors"><User className="w-5 h-5"/></button>
                                    </h3>
                                    <p className="text-xs text-gray-400 truncate max-w-[200px] md:max-w-none">ID: {selectedTicket.studentId} • {selectedTicket.subject}</p>
                                </div>
                            </div>
                            {selectedTicket.status !== 'resolved' && (
                                <div className="flex gap-2">
                                    <Button variant="secondary" className="!text-xs !py-1" onClick={() => handleEscalate(selectedTicket.id)}><TrendingUp className="w-3 h-3 md:mr-1"/> <span className="hidden md:inline">Escalar</span></Button>
                                    <Button onClick={() => handleResolve(selectedTicket.id)} className="!text-xs !py-1 !bg-green-600 hover:!bg-green-500">Resolver</Button>
                                </div>
                            )}
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-950 custom-scrollbar">
                            {selectedTicket.messages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.user.role === 'support' || msg.user.uid === agent.uid ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] md:max-w-[75%] rounded-xl p-3 text-sm ${msg.user.role === 'support' || msg.user.uid === agent.uid ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-700 text-white rounded-tl-none'}`}>
                                        <p className="font-bold text-[10px] mb-1 opacity-70 uppercase tracking-widest">{msg.user.name}</p>
                                        {msg.messageType === 'image' && msg.attachmentUrl && (
                                            <div className="mb-2 rounded-lg overflow-hidden border border-black/10">
                                                <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer"><img src={msg.attachmentUrl} alt="Anexo" className="max-w-full h-auto" /></a>
                                            </div>
                                        )}
                                        {msg.messageType === 'file' && msg.attachmentUrl && (
                                            <div className="mb-2 flex items-center gap-2 bg-black/10 p-2 rounded-lg">
                                                <File className="w-4 h-4 text-blue-300"/>
                                                {msg.attachmentUrl.includes('.webm') || msg.attachmentUrl.includes('.mp3') ? <audio controls src={msg.attachmentUrl} className="w-full h-8" /> : <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-[150px]">Baixar Arquivo</a>}
                                            </div>
                                        )}
                                        {msg.text && <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>}
                                        <p className="text-[9px] text-right mt-1 opacity-70">{new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                        {selectedTicket.status !== 'resolved' ? (
                            <form onSubmit={onSendMessage} className="p-4 bg-gray-800 border-t border-gray-700">
                                <div className="flex gap-2 md:gap-3 bg-gray-900 p-2 rounded-xl border border-gray-700 focus-within:border-brand-primary transition-all shadow-inner">
                                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-blue-400" title="Anexar"><Paperclip className="w-5 h-5"/></button>
                                    <input type="file" value="" ref={fileInputRef} className="hidden" onChange={handleFileAttach} />
                                    <input className="flex-1 bg-transparent border-none text-white text-sm outline-none px-2 min-w-0" placeholder={isRecording ? "Gravando..." : "Digite..."} value={newMessage} onChange={e => setNewMessage(e.target.value)} disabled={isRecording} />
                                    <button type="button" onMouseDown={startRecording} onMouseUp={stopRecording} className={`p-2 transition-colors ${isRecording ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-blue-500'}`} title="Segure para gravar"><Mic className="w-5 h-5"/></button>
                                    <Button type="submit" className="!rounded-lg !px-3 md:!px-4 !py-2 !bg-brand-primary text-black hover:!bg-yellow-400 font-bold" disabled={!newMessage.trim() && !isRecording}><Send className="w-5 h-5"/></Button>
                                </div>
                                {isUploading && <div className="mt-2 text-[10px] text-brand-primary font-bold uppercase animate-pulse flex items-center gap-2"><RefreshCw className="w-3 h-3 animate-spin"/> Enviando arquivo...</div>}
                            </form>
                        ) : (
                            <div className="p-4 bg-gray-800 border-t border-gray-700 text-center text-gray-500 text-sm">
                                Este chamado foi encerrado. {selectedTicket.nps && <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded inline-block"><p className="text-yellow-400 font-bold flex items-center justify-center gap-2"><Star className="w-4 h-4 fill-current"/> Avaliação: {selectedTicket.nps.score}</p></div>}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8 text-center">
                        <MessageSquare className="w-16 h-16 mb-4 opacity-20"/>
                        <p>Selecione um atendimento para começar.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

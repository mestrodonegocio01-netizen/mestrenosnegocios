import React, { useState, useEffect, useRef } from 'react';
import { SupportAgent, SupportTicket, Student, LinkRequest, RefundRequest, Influencer, FinanceRequest, WalletTransaction } from '../types';
import { 
    getSupportTickets, resolveTicket, mockStudents, 
    getRefundRequests, 
    updateRefundRequest, createEscalationRequest, 
    markTicketAsRead, updateSupportAgent,
    getPendingPartnerRequests, updatePartnerRequestStatus,
    searchStudents, getStudentsPaginated, updateStudent, consumeCredits,
    maskUserData, createFinanceRequest, getStudentWalletHistory,
    mockInfluencers
} from '../services/mockFirebase';
import Button from '../components/Button';
import Card from '../components/Card';
import { 
    MessageSquare, CheckCircle, Star, User, LogOut, Search, 
    DollarSign, Link as LinkIcon, Users, ShieldCheck, TrendingUp, X as XIcon, Activity, Brain, Clock, Zap, RefreshCw, Key, PlusCircle, LockClosed, FileText, Calendar, Menu, Wallet
} from '../components/Icons';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import StudentProfileView from '../components/StudentProfileView';
import { MeusResultados } from './painel/sections/MeusResultados';
import { useAuth } from '../hooks/useAuth';
import CampaignBanner from '../components/CampaignBanner';
import { getNexusSupportAdvice } from '../services/mestreIaService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Input from '../components/Input';

// Modular Views & Components
import { TicketsView } from './support/views/TicketsView';
import { TeamChatView } from './support/views/TeamChatView';
import { PartnerApprovalView } from './support/views/PartnerApprovalView';
import { RefundsTriageView } from './support/views/RefundsTriageView';
import { SupportProfileView } from './support/views/SupportProfileView';
import { ProductivityView } from './support/views/ProductivityView';
import { EscalationModal, RefundTriageModal } from './support/components/SupportModals';

interface SupportAgentDashboardProps {
    agent: SupportAgent;
    onLogout: () => void;
}

// --- MODAL DE GESTÃO DE CRÉDITOS ---
const CreditManagementModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    student: Student; 
    agent: SupportAgent;
}> = ({ isOpen, onClose, student, agent }) => {
    const [history, setHistory] = useState<WalletTransaction[]>([]);
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            getStudentWalletHistory(student.uid).then(data => {
                setHistory(data);
                setIsLoading(false);
            });
        }
    }, [isOpen, student.uid]);

    const handleRequestCredits = async () => {
        if (!amount || Number(amount) <= 0) return toast.error("Informe uma quantidade válida.");
        if (!reason || reason.length < 10) return toast.error("Informe um motivo detalhado para auditoria.");

        setIsSubmitting(true);
        try {
            await createFinanceRequest(student.uid, student.displayName || 'Aluno', agent, Number(amount), reason);
            toast.success("Solicitação enviada para aprovação do Financeiro/Admin!", { icon: '⏳' });
            onClose();
        } catch (e) {
            toast.error("Erro ao solicitar créditos.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4" role="dialog" aria-modal="true" aria-labelledby="modal-credits-title">
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-800 w-full max-w-4xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col md:flex-row overflow-hidden max-h-[90vh]"
            >
                <div className="md:w-3/5 p-6 border-b md:border-b-0 md:border-r border-gray-700 flex flex-col bg-gray-900/50">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-white flex items-center gap-2">
                            <FileText className="w-5 h-5 text-blue-400"/> Extrato de Créditos
                        </h3>
                        <span className="text-xs bg-gray-800 px-2 py-1 rounded text-gray-300 border border-gray-700">Saldo Atual: <strong className="text-white">{student.creditBalance}</strong></span>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20 rounded-xl border border-gray-800 h-48 md:h-auto">
                        {isLoading ? (
                            <div className="p-10 flex justify-center"><LoadingSpinner size="sm"/></div>
                        ) : history.length === 0 ? (
                            <div className="p-10 text-center text-gray-500 text-sm">Sem histórico de movimentação.</div>
                        ) : (
                            <div className="w-full">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-gray-800 text-gray-400 font-bold sticky top-0">
                                        <tr>
                                            <th className="p-3">Data</th>
                                            <th className="p-3">Tipo</th>
                                            <th className="p-3">Descrição</th>
                                            <th className="p-3 text-right">Valor</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {history.map(tx => (
                                            <tr key={tx.id} className="hover:bg-gray-800/30">
                                                <td className="p-3 text-gray-500">{new Date(tx.timestamp).toLocaleDateString()}</td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-0.5 rounded uppercase text-[9px] font-bold ${
                                                        tx.type === 'usage' ? 'bg-red-900/20 text-red-400' : 
                                                        tx.type === 'purchase' ? 'bg-green-900/20 text-green-400' : 
                                                        'bg-blue-900/20 text-blue-400'
                                                    }`}>
                                                        {tx.type === 'usage' ? 'Uso' : tx.type === 'purchase' ? 'Compra' : 'Bônus'}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-gray-300 truncate max-w-[100px] md:max-w-[150px]" title={tx.description}>{tx.description}</td>
                                                <td className={`p-3 text-right font-mono font-bold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                    {tx.amount > 0 ? '+' : ''}{tx.amount}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="md:w-2/5 p-6 bg-gray-800 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="font-bold text-white text-lg" id="modal-credits-title">Solicitar Créditos</h3>
                            <p className="text-xs text-gray-400 mt-1">Escala para aprovação financeira.</p>
                        </div>
                        <button onClick={onClose} className="text-gray-500 hover:text-white" aria-label="Fechar Modal"><XIcon className="w-5 h-5"/></button>
                    </div>

                    <div className="space-y-4 flex-1">
                        <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg flex gap-3">
                            <LockClosed className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5"/>
                            <p className="text-xs text-yellow-200 leading-relaxed">
                                <strong>Atenção:</strong> Você não tem permissão para adicionar créditos diretamente.
                            </p>
                        </div>

                        <Input 
                            label="Quantidade de Créditos" 
                            type="number" 
                            placeholder="Ex: 50" 
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                        />

                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Motivo da Solicitação (Auditoria)</label>
                            <textarea 
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white text-sm focus:border-brand-primary outline-none h-32 resize-none"
                                placeholder="Ex: Bônus por erro no sistema, restituição de uso indevido..."
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                        <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
                        <Button onClick={handleRequestCredits} isLoading={isSubmitting} className="flex-[2] !bg-yellow-600 hover:!bg-yellow-500 text-black font-bold shadow-lg shadow-yellow-900/20">
                            SOLICITAR APROVAÇÃO
                        </Button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

// --- VIEW GESTÃO DE ALUNOS ---
const StudentsListView: React.FC<{ onOpenStudent: (s: Student) => void, agent: SupportAgent }> = ({ onOpenStudent, agent }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(false);
    const [creditModalStudent, setCreditModalStudent] = useState<Student | null>(null);

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;
        setLoading(true);
        const results = await searchStudents(searchTerm);
        const maskedResults = results.map(s => maskUserData(s) as Student);
        setStudents(maskedResults);
        setLoading(false);
    };

    const handleQuickAction = async (student: Student, action: string) => {
        if (action === 'manage_credits') {
            setCreditModalStudent(student);
        } else if (action === 'reset_password') {
            if (confirm("Deseja enviar email de redefinição de senha para o aluno?")) {
                toast.success("Email de redefinição enviado!");
            }
        }
    };

    return (
        <div className="p-4 md:p-6 space-y-6 overflow-y-auto h-full custom-scrollbar">
            <div className="flex justify-between items-center">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                    <Users className="w-6 h-6 text-blue-400"/> Central do Aluno
                </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                    <input 
                        type="text" 
                        placeholder="Buscar por Nome, E-mail ou CPF..." 
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-3 text-white outline-none focus:border-blue-500 transition-all text-sm"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    />
                </div>
                <Button onClick={handleSearch} isLoading={loading} className="!bg-blue-600 hover:!bg-blue-500 w-full sm:w-auto">BUSCAR</Button>
            </div>

            <div className="space-y-4">
                {students.map(s => (
                    <Card key={s.uid} className="p-5 bg-gray-800 border-gray-700 hover:border-blue-500/50 transition-all group">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
                                <div className="relative shrink-0">
                                    <img src={s.photoURL || `https://i.pravatar.cc/150?u=${s.email}`} className="w-14 h-14 rounded-full border-2 border-gray-600 object-cover" alt={s.displayName || 'Aluno'} />
                                    <div className="absolute -bottom-1 -right-1 bg-gray-900 rounded-full p-1 border border-gray-600" title="Dados Mascarados">
                                        <LockClosed className="w-3 h-3 text-gray-400"/>
                                    </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-bold text-white text-lg truncate">{s.displayName}</p>
                                    <p className="text-xs text-gray-500 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 font-mono truncate">
                                        <span>{s.email}</span>
                                        <span className="hidden sm:inline text-gray-600">|</span>
                                        <span>CPF: {s.cpf}</span>
                                    </p>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className="text-[10px] bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded font-bold border border-blue-500/20">{s.gamification?.level || 'Iniciante'}</span>
                                        <span className="text-[10px] bg-green-900/30 text-green-400 px-2 py-0.5 rounded font-bold border border-green-500/20">Saldo: {s.creditBalance || 0} cr</span>
                                        {s.financial?.status === 'refunded' && <span className="text-[10px] bg-red-900/30 text-red-400 px-2 py-0.5 rounded font-bold border border-red-500/20">REEMBOLSADO</span>}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0 overflow-x-auto">
                                <Button variant="secondary" onClick={() => onOpenStudent(s)} className="!py-2 !px-3 !text-xs text-gray-300 bg-gray-700 hover:bg-gray-600 border-gray-600 whitespace-nowrap">
                                    <User className="w-4 h-4 mr-2"/> Ver Perfil
                                </Button>
                                <Button onClick={() => handleQuickAction(s, 'manage_credits')} className="!py-2 !px-3 !text-xs !bg-green-600/10 text-green-400 border border-green-500/30 hover:!bg-green-600/20 whitespace-nowrap">
                                    <DollarSign className="w-4 h-4 mr-2"/> Créditos
                                </Button>
                                <button onClick={() => handleQuickAction(s, 'reset_password')} className="p-2 bg-gray-700 hover:bg-yellow-900/40 rounded-lg text-yellow-400 border border-gray-600 shrink-0" title="Resetar Senha" aria-label="Resetar Senha">
                                    <Key className="w-4 h-4"/>
                                </button>
                            </div>
                        </div>
                    </Card>
                ))}
                {students.length === 0 && !loading && searchTerm && (
                    <div className="text-center py-16 border-2 border-dashed border-gray-700 rounded-2xl">
                        <Search className="w-12 h-12 text-gray-600 mx-auto mb-3"/>
                        <p className="text-gray-500">Nenhum aluno encontrado para "{searchTerm}"</p>
                    </div>
                )}
            </div>

            {/* Modal de Créditos */}
            {creditModalStudent && (
                <CreditManagementModal 
                    isOpen={!!creditModalStudent}
                    onClose={() => setCreditModalStudent(null)}
                    student={creditModalStudent}
                    agent={agent}
                />
            )}
        </div>
    );
};

const SupportAgentDashboardPage: React.FC<SupportAgentDashboardProps> = ({ agent, onLogout }) => {
    const { refreshUser } = useAuth();
    const [view, setView] = useState<'tickets' | 'partners' | 'refunds' | 'students' | 'chat' | 'profile' | 'productivity'>('tickets');
    
    // UI State
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [partnerRequests, setPartnerRequests] = useState<Influencer[]>([]);
    const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
    const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
    const [newMessage, setNewMessage] = useState('');
    
    const [refundModalRequest, setRefundModalRequest] = useState<RefundRequest | null>(null);
    const [isEscalationOpen, setIsEscalationOpen] = useState(false);
    const [escalationTicketId, setEscalationTicketId] = useState<string | null>(null);
    const [studentProfileModal, setStudentProfileModal] = useState<Student | null>(null);
    const [showStudentResults, setShowStudentResults] = useState(false);

    const [nexusAdvice, setNexusAdvice] = useState<any>(null);
    const [isAnalyzingWithNexus, setIsAnalyzingWithNexus] = useState(false);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 15000); 
        return () => clearInterval(interval);
    }, []);

    const loadData = async () => {
        const [t, p, r] = await Promise.all([
            getSupportTickets(), getPendingPartnerRequests(), getRefundRequests()
        ]);
        setTickets(t);
        setPartnerRequests(p);
        setRefundRequests(r);
        if (selectedTicket) {
            const updated = t.find(x => x.id === selectedTicket.id);
            if (updated) setSelectedTicket(updated);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedTicket) return;
        const targetTicketId = selectedTicket.id;
        const msg = newMessage;
        setNewMessage(''); 
        const { sendTicketMessage } = await import('../services/mockFirebase');
        await sendTicketMessage(targetTicketId, msg, agent as any);
        loadData();
    };

    const handleCallNexusSupport = async () => {
        if (!selectedTicket) return;
        setIsAnalyzingWithNexus(true);
        setNexusAdvice(null);
        
        try {
            const requester = mockStudents.find(s => s.uid === selectedTicket.studentId) || 
                              (await getPendingPartnerRequests()).find(i => i.uid === selectedTicket.studentId);
            
            const advice = await getNexusSupportAdvice({
                ticketContent: selectedTicket.messages.map(m => m.text).join('\n'),
                userData: requester,
                userResults: (requester as Student)?.gamification,
                userRole: requester?.role || 'aluno'
            });

            setNexusAdvice(advice);
            toast.success("Nexus IA gerou orientações!");
        } catch (e) {
            console.error("Nexus Advice Error", e);
            toast.error("Nexus IA indisponível.");
        } finally {
            setIsAnalyzingWithNexus(false);
        }
    };

    const handleResolve = async (ticketId: string) => {
        await resolveTicket(ticketId);
        toast.success("Ticket resolvido.");
        loadData();
    };

    const handleEscalate = (ticketId: string) => {
        setEscalationTicketId(ticketId);
        setIsEscalationOpen(true);
    };

    const confirmEscalation = async (reason: string) => {
        if (!escalationTicketId) return;
        await createEscalationRequest({ ticketId: escalationTicketId, reason, agentId: agent.uid, agentName: agent.displayName });
        toast.success("Chamado escalado.");
        setIsEscalationOpen(false);
        setEscalationTicketId(null);
    };

    const handleViewStudent = (studentId: string) => {
        const student = mockStudents.find(s => s.uid === studentId);
        if (student) setStudentProfileModal(student);
        else toast.error("Aluno não localizado.");
    };

    const getGuaranteeStatus = (student: Student) => {
        if (!student.purchaseDate) return { label: 'N/A', color: 'text-gray-500' };
        const buyDate = new Date(student.purchaseDate);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - buyDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 7) return { label: 'Garantia Incondicional', color: 'text-green-400', day: diffDays };
        return { label: 'Prazo Expirado', color: 'text-gray-500', day: diffDays };
    };

    const MenuButton = ({ id, label, icon: Icon, badge }: { id: typeof view, label: string, icon: any, badge?: number }) => (
        <button 
            onClick={() => { setView(id); setIsMobileMenuOpen(false); }} 
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all mb-1 ${view === id ? 'bg-green-600 text-white font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}
        >
            <div className="flex items-center gap-3"><Icon className="w-5 h-5"/> {label}</div>
            {badge !== undefined && badge > 0 && <span className="bg-red-500 text-white text-[9px] px-2 py-0.5 rounded-full">{badge}</span>}
        </button>
    );

    const renderView = () => {
        switch (view) {
            case 'tickets': 
                return (
                    <div className="flex flex-col md:flex-row h-full overflow-hidden">
                        <TicketsView 
                            tickets={tickets} 
                            selectedTicket={selectedTicket} 
                            setSelectedTicket={setSelectedTicket} 
                            onSendMessage={handleSendMessage} 
                            newMessage={newMessage} 
                            setNewMessage={setNewMessage} 
                            handleResolve={handleResolve} 
                            handleEscalate={handleEscalate} 
                            handleViewStudent={handleViewStudent} 
                            agent={agent} 
                            markAsRead={markTicketAsRead}
                        />
                        
                        <AnimatePresence>
                            {selectedTicket && (
                                <motion.div 
                                    initial={{ width: 0, opacity: 0 }} 
                                    animate={{ width: "100%", maxWidth: "350px", opacity: 1 }}
                                    className="bg-gray-800 border-l border-gray-700 flex flex-col h-full overflow-hidden absolute md:relative right-0 top-0 z-20 md:z-auto w-full md:w-[350px]"
                                >
                                    <div className="p-4 border-b border-gray-700 bg-gray-900/50 flex items-center justify-between">
                                        <h4 className="text-xs font-black text-white uppercase tracking-widest">Inteligência Aluno</h4>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleCallNexusSupport()} className="p-1.5 bg-brand-primary/10 rounded-lg text-brand-primary hover:bg-brand-primary hover:text-black transition-all">
                                                <Brain className="w-4 h-4"/>
                                            </button>
                                            <button className="md:hidden text-gray-400" onClick={() => setSelectedTicket(null)}>
                                                <XIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-gray-900/95 md:bg-transparent">
                                        <div className="space-y-4">
                                            {(() => {
                                                const s = mockStudents.find(x => x.uid === selectedTicket.studentId);
                                                if (!s) return <p className="text-xs text-gray-500 italic">Usuário Parceiro.</p>;
                                                const guarantee = getGuaranteeStatus(s);
                                                return (
                                                    <div className="space-y-3">
                                                        <div className="bg-gray-900 p-3 rounded-xl border border-gray-700">
                                                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Garantia</p>
                                                            <p className={`text-xs font-bold ${guarantee.color}`}>{guarantee.label}</p>
                                                        </div>
                                                        <div className="bg-gray-900 p-3 rounded-xl border border-gray-700">
                                                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Nível</p>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-white font-black text-sm">{s.gamification?.level}</span>
                                                            </div>
                                                        </div>
                                                        <Button onClick={() => setShowStudentResults(true)} variant="secondary" className="w-full !py-2 !text-[10px] uppercase font-black">
                                                            <Activity className="w-3 h-3 mr-2"/> Ver Resultados
                                                        </Button>
                                                    </div>
                                                );
                                            })()}
                                        </div>

                                        <div className="border-t border-gray-700 pt-6">
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="p-1.5 bg-purple-600 rounded-lg shadow-lg">
                                                    <Brain className="w-4 h-4 text-white" />
                                                </div>
                                                <h5 className="text-xs font-black text-white uppercase">Nexus Advice</h5>
                                            </div>

                                            {isAnalyzingWithNexus ? (
                                                <div className="text-center py-8">
                                                    <LoadingSpinner size="sm" />
                                                </div>
                                            ) : nexusAdvice ? (
                                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                                                    <div className="bg-purple-900/10 border border-purple-500/20 p-3 rounded-xl">
                                                        <p className="text-xs text-gray-300 italic">"{nexusAdvice.diagnosis}"</p>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {nexusAdvice.advice.map((a: string, i: number) => (
                                                            <div key={i} className="flex gap-2 items-start bg-gray-900 p-2 rounded-lg border border-gray-700">
                                                                <Zap className="w-3 h-3 text-yellow-500 shrink-0 mt-0.5"/>
                                                                <p className="text-[10px] text-gray-200">{a}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <div className="text-center py-6 border border-dashed border-gray-700 rounded-xl">
                                                    <p className="text-[10px] text-gray-500 px-4">Clique no cérebro para análise IA.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            case 'chat': return <TeamChatView agent={agent} />;
            case 'partners': return <PartnerApprovalView requests={partnerRequests} onAction={async (uid, action) => { await updatePartnerRequestStatus(uid, action); toast.success("Processado!"); loadData(); }} />;
            case 'refunds': return <RefundsTriageView requests={refundRequests} onAnalyze={setRefundModalRequest} />;
            case 'students': return <StudentsListView onOpenStudent={handleViewStudent} agent={agent} />;
            case 'productivity': return <ProductivityView agent={agent} />;
            case 'profile': return <SupportProfileView agent={agent} />;
            default: return null;
        }
    };

    return (
        <div className="flex h-screen bg-gray-900 text-gray-200 font-sans overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 bg-gray-800 border-r border-gray-700 flex-col z-20">
                <div className="p-6 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/50"><MessageSquare className="w-6 h-6 text-green-500"/></div>
                        <div><h1 className="text-lg font-bold text-white leading-tight">Suporte 15X</h1><p className="text-xs text-gray-400">{agent.displayName}</p></div>
                    </div>
                </div>
                <nav className="flex-1 p-4 overflow-y-auto">
                    <MenuButton id="tickets" label="Atendimentos" icon={MessageSquare} badge={tickets.filter(t => t.status === 'open').length} />
                    <MenuButton id="students" label="Central Alunos" icon={Users} />
                    <MenuButton id="partners" label="Aprovar Parceiros" icon={ShieldCheck} />
                    <MenuButton id="productivity" label="Produtividade" icon={Activity} />
                    <MenuButton id="chat" label="Chat Interno" icon={Users} />
                    
                    {agent.permissions.viewFinance && (
                        <MenuButton id="refunds" label="Reembolsos" icon={DollarSign} />
                    )}
                    
                    <div className="h-px bg-gray-700 my-2"></div>
                    <MenuButton id="profile" label="Meu Perfil" icon={User} />
                </nav>
                <div className="p-4 border-t border-gray-700"><button onClick={onLogout} className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-white transition-colors p-2 font-bold"><LogOut className="w-5 h-5"/> Sair</button></div>
            </aside>

            {/* Mobile Header & Overlay */}
            <div className={`fixed inset-0 bg-black/50 z-40 md:hidden ${isMobileMenuOpen ? 'block' : 'hidden'}`} onClick={() => setIsMobileMenuOpen(false)}></div>
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 border-r border-gray-700 flex flex-col transition-transform duration-300 md:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                 <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <MessageSquare className="w-6 h-6 text-green-500"/>
                        <span className="font-bold text-white">Menu Suporte</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-400"><XIcon className="w-5 h-5"/></button>
                 </div>
                 <nav className="flex-1 p-4 overflow-y-auto">
                    <MenuButton id="tickets" label="Atendimentos" icon={MessageSquare} badge={tickets.filter(t => t.status === 'open').length} />
                    <MenuButton id="students" label="Central Alunos" icon={Users} />
                    <MenuButton id="partners" label="Aprovar Parceiros" icon={ShieldCheck} />
                    <MenuButton id="productivity" label="Produtividade" icon={Activity} />
                    <MenuButton id="chat" label="Chat Interno" icon={Users} />
                    {agent.permissions.viewFinance && <MenuButton id="refunds" label="Reembolsos" icon={DollarSign} />}
                    <div className="h-px bg-gray-700 my-2"></div>
                    <MenuButton id="profile" label="Meu Perfil" icon={User} />
                 </nav>
                 <div className="p-4 border-t border-gray-700"><button onClick={onLogout} className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-white font-bold"><LogOut className="w-5 h-5"/> Sair</button></div>
            </aside>

            <main className="flex-1 bg-gray-900 relative flex flex-col overflow-hidden w-full">
                {/* Mobile Header Bar */}
                <div className="md:hidden bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center shrink-0 z-10">
                     <div className="flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-green-500"/>
                        <span className="font-bold text-white">Suporte</span>
                     </div>
                     <button onClick={() => setIsMobileMenuOpen(true)} className="text-white"><Menu className="w-6 h-6"/></button>
                </div>

                <div className="p-4 md:p-6 pb-0 flex-shrink-0"><CampaignBanner user={agent} /></div>
                
                <div className="flex-1 overflow-hidden relative">
                    <AnimatePresence mode="wait">
                        <motion.div key={view} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="h-full w-full">
                            {renderView()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            <AnimatePresence>
                {refundModalRequest && <RefundTriageModal request={refundModalRequest} onClose={() => setRefundModalRequest(null)} onAction={async (id, action) => { if(action === 'forward') await updateRefundRequest(id, {status: 'pending_admin', processedBy: agent.displayName}); else await updateRefundRequest(id, {status: 'rejected'}); setRefundModalRequest(null); loadData(); }} />}
                {isEscalationOpen && <EscalationModal onClose={() => setIsEscalationOpen(false)} onConfirm={confirmEscalation} />}
                
                {showStudentResults && selectedTicket && (
                     <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[210] p-4 overflow-y-auto">
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-gray-900 w-full max-w-6xl rounded-[2rem] border border-brand-primary/30 shadow-2xl relative flex flex-col max-h-[90vh]">
                            <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/80">
                                <h3 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                    <Activity className="w-6 h-6 text-brand-primary"/> Auditoria de Resultados: {selectedTicket.studentName}
                                </h3>
                                <button onClick={() => setShowStudentResults(false)} className="p-2 bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                                    <XIcon className="w-6 h-6"/>
                                </button>
                            </div>
                            <div className="p-8 overflow-y-auto flex-1">
                                <MeusResultados onBack={() => setShowStudentResults(false)} />
                            </div>
                        </motion.div>
                     </div>
                )}

                {studentProfileModal && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[80] p-4">
                        <div className="w-full max-w-4xl relative max-h-[90vh] overflow-y-auto rounded-xl bg-gray-900 border border-gray-700">
                            <StudentProfileView student={studentProfileModal} viewer="support" onClose={() => setStudentProfileModal(null)} onAction={(action) => {
                                if (action === 'chat') { 
                                    setStudentProfileModal(null); 
                                    setView('tickets'); 
                                    const ticket = tickets.find(t => t.studentId === studentProfileModal.uid && t.status !== 'resolved'); 
                                    if (ticket) setSelectedTicket(ticket); 
                                }
                            }} />
                            <button onClick={() => setStudentProfileModal(null)} className="absolute top-4 right-4 p-2 text-white/50 hover:text-white"><XIcon className="w-6 h-6"/></button>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SupportAgentDashboardPage;
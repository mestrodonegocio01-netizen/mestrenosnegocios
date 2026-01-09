
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { TeamUser, LinkRequest, RefundRequest, ChatMessage, Student } from '../types';
import { 
    getLinkRequests, getRefundRequests, getTeamUsers, 
    listenToAllSupportThreads, updateLinkRequest, approveLinkRequestAndEnableProduct,
    updateRefundRequest, searchStudents, getStudentsPaginated, updateStudent
} from '../services/mockFirebase';
import { LoadingSpinner } from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';

// Import Views
import DashboardView from './admin/views/DashboardView';
import AppProductsView from './admin/views/AppProductsView';
import RequestsView from './admin/views/RequestsView';
import InfluencersView from './admin/views/InfluencersView';
import SalesTeamView from './admin/views/SalesTeamView';
import VerificationView from './admin/views/VerificationView';
import LevelsView from './admin/views/LevelsView';
import AdvancedChatView from './admin/views/AdvancedChatView';
import RefundsView from './admin/views/RefundsView';
import AccessRecoveryView from './admin/views/AccessRecoveryView';
import FinancialView from './admin/views/FinancialView';
import CommissionsView from './admin/views/CommissionsView';
import ProductivityView from './admin/views/ProductivityView';
import TeamManagementView from './admin/views/TeamManagementView';
import AuditView from './admin/views/AuditView';
import EvolutionManagementView from './admin/views/EvolutionManagementView';
import SystemSettingsView from './admin/views/SystemSettingsView';

// Import Layout Components
import AdminNavigation, { AdminView } from './admin/components/AdminNavigation';
import { Eye } from '../components/Icons';
import Button from '../components/Button';
import SalesDashboardPage from './SalesDashboardPage';
import SupportAgentDashboardPage from './SupportAgentDashboardPage';
import { mockSalesTeam, mockSupportAgents } from '../services/mockFirebase';
import { ApproveRequestModal, RejectRequestModal, RequestAnalysisModal, RefundTriageModal, RefundApprovalModal, StudentDetailsModal } from './admin/modals/AdminModals';

const AdminPage: React.FC = () => {
    const { user, impersonateUser: authImpersonate } = useAuth();
    const [viewMode, setViewMode] = useState<'super_admin' | 'sales_mirror' | 'support_mirror'>('super_admin');
    const [currentView, setCurrentView] = useState<AdminView>('dashboard');
    
    // Global State managed here to share counters/notifications across tabs
    const [requests, setRequests] = useState<LinkRequest[]>([]);
    const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentAdminProfile, setCurrentAdminProfile] = useState<TeamUser | null>(null);

    // Global Modals State
    const [analysisRequest, setAnalysisRequest] = useState<LinkRequest | null>(null);
    const [approveModalRequest, setApproveModalRequest] = useState<LinkRequest | null>(null);
    const [rejectModalRequest, setRejectModalRequest] = useState<LinkRequest | null>(null);
    const [refundTriageModal, setRefundTriageModal] = useState<RefundRequest | null>(null);
    const [refundApprovalModal, setRefundApprovalModal] = useState<RefundRequest | null>(null);
    const [studentDetailsModal, setStudentDetailsModal] = useState<Student | null>(null);

    useEffect(() => {
        const loadData = async () => {
            const [reqs, refunds, team] = await Promise.all([getLinkRequests(), getRefundRequests(), getTeamUsers()]);
            setRequests(reqs);
            setRefundRequests(refunds);
            
            if (user?.email) {
                const adminProfile = team.find(t => t.email === user.email);
                setCurrentAdminProfile(adminProfile || null);
            }
            setLoading(false);
        }
        loadData();
    }, [user]);

    // --- SHARED ACTIONS ---
    const handleApproveLink = async (reqId: string, link: string) => {
        await approveLinkRequestAndEnableProduct(reqId, link);
        setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'approved', affiliateLink: link } : r));
        setApproveModalRequest(null);
        setAnalysisRequest(null);
        toast.success('Link aprovado e produto liberado!');
    }

    const handleRejectLink = async (reqId: string, reason: string) => {
        await updateLinkRequest(reqId, { status: 'rejected', rejectionReason: reason });
        setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'rejected', rejectionReason: reason } : r));
        setRejectModalRequest(null);
        setAnalysisRequest(null);
        toast.success('Pedido rejeitado.');
    }

    const handleRefundForward = async (reqId: string) => { 
        await updateRefundRequest(reqId, { status: 'pending_admin', processedBy: user?.displayName || 'Support' }); 
        setRefundRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'pending_admin', processedBy: user?.displayName || 'Support' } : r));
        setRefundTriageModal(null); 
        toast.success("Reembolso enviado para Admin."); 
    }
    
    const handleRefundFinalApprove = async (reqId: string) => { 
        await updateRefundRequest(reqId, { status: 'approved', processedBy: user?.displayName || 'Admin', processedAt: Date.now() }); 
        setRefundRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'approved', processedBy: user?.displayName || 'Admin', processedAt: Date.now() } : r));
        setRefundApprovalModal(null); 
        toast.success("Reembolso aprovado e usuário bloqueado."); 
    }

    const handleProfileActions = async (action: string, payload?: any) => {
        if (!studentDetailsModal) return;
        switch (action) {
            case 'chat':
                setStudentDetailsModal(null);
                setCurrentView('chat');
                break;
            case 'impersonate':
                await authImpersonate(studentDetailsModal.uid);
                break;
            case 'edit':
                await updateStudent(studentDetailsModal.uid, { displayName: studentDetailsModal.displayName + " (Editado)" });
                toast.success("Dados atualizados.");
                break;
            case 'block':
                if(confirm("Bloquear este aluno?")) {
                    await updateStudent(studentDetailsModal.uid, { internalId: 'BLOCKED' }); 
                    toast.error("Aluno bloqueado.");
                }
                break;
        }
    };

    if (loading) return <div className="flex justify-center items-center h-full"><LoadingSpinner /></div>;
    if (!user) return null;

    if (viewMode === 'sales_mirror') { 
        return (<div className="border-[10px] border-blue-600 rounded-xl overflow-hidden relative"><div className="bg-blue-600 text-white text-center py-2 font-bold uppercase tracking-wider text-sm sticky top-0 z-50 flex justify-between px-4 items-center"><span>Modo Espelho: Visão do Comercial</span><Button onClick={() => setViewMode('super_admin')} className="!py-1 !text-xs !bg-white !text-blue-600 hover:!bg-gray-100">Sair do Modo Espelho</Button></div><SalesDashboardPage salesPerson={mockSalesTeam[0]} onLogout={() => setViewMode('super_admin')} /></div>) 
    }
    if (viewMode === 'support_mirror') { 
        return (<div className="border-[10px] border-purple-600 rounded-xl overflow-hidden relative"><div className="bg-purple-600 text-white text-center py-2 font-bold uppercase tracking-wider text-sm sticky top-0 z-50 flex justify-between px-4 items-center"><span>Modo Espelho: Visão do Suporte</span><Button onClick={() => setViewMode('super_admin')} className="!py-1 !text-xs !bg-white !text-purple-600 hover:!bg-gray-100">Sair do Modo Espelho</Button></div><SupportAgentDashboardPage agent={mockSupportAgents[0]} onLogout={() => setViewMode('super_admin')} /></div>) 
    }

    const pendingCount = requests.filter(r => r.status === 'pending').length;
    const isSuperAdmin = currentAdminProfile?.role === 'super_admin';

    return (
        <div className="space-y-8 pb-20">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Painel Admin</h1>
                    <div className="flex items-center gap-2 text-gray-400">
                        <span>Bem-vindo, {user.displayName?.split(' ')[0] || 'Admin'}</span>
                        <span className="text-xs bg-gray-800 px-2 py-0.5 rounded border border-gray-700">
                            {currentAdminProfile?.permissions?.viewSensitiveData ? 'Acesso Completo' : 'Acesso Restrito'}
                        </span>
                    </div>
                </div>
                {isSuperAdmin && (
                    <div className="bg-gray-900 border border-gray-700 p-2 rounded-lg flex gap-4 shadow-xl">
                        <button onClick={() => setViewMode('sales_mirror')} className="px-4 py-1 rounded text-xs font-bold transition-colors flex items-center gap-2 bg-gray-800 text-gray-400 hover:bg-gray-700">Ver como Comercial <Eye className="w-3 h-3"/></button>
                        <button onClick={() => setViewMode('support_mirror')} className="px-4 py-1 rounded text-xs font-bold transition-colors flex items-center gap-2 bg-gray-900 text-gray-400 hover:bg-gray-700">Ver como Suporte <Eye className="w-3 h-3"/></button>
                    </div>
                )}
            </div>

            <AdminNavigation 
                currentView={currentView} 
                setCurrentView={setCurrentView} 
                pendingCount={pendingCount} 
                isSuperAdmin={isSuperAdmin} 
            />

            <div className="bg-gray-900/50 rounded-xl border border-gray-700 p-6 min-h-[500px]">
                <AnimatePresence mode="wait">
                    <motion.div key={currentView} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                        {currentView === 'dashboard' && <DashboardView onOpenStudent={(s) => setStudentDetailsModal(s)} onNavigateTo={setCurrentView} refundCount={refundRequests.filter(r => r.status === 'pending_support').length} requestCount={pendingCount} />}
                        {currentView === 'app_products' && <AppProductsView navigateTo={setCurrentView as any} />}
                        {currentView === 'requests' && <RequestsView requests={requests} onAnalyze={r => setAnalysisRequest(r)} />}
                        {currentView === 'influencers' && <InfluencersView />}
                        {currentView === 'sales_team' && <SalesTeamView onViewMonitoring={() => toast("Monitoramento disponível em breve.")} />}
                        {currentView === 'verification' && <VerificationView />}
                        {currentView === 'levels' && <LevelsView />}
                        {currentView === 'chat' && <AdvancedChatView adminUser={user} />}
                        {currentView === 'refunds' && <RefundsView requests={refundRequests} onOpenTriage={r => setRefundTriageModal(r)} onOpenApproval={r => setRefundApprovalModal(r)} currentUserRole={currentAdminProfile?.role || 'viewer'} />}
                        {currentView === 'access_recovery' && <AccessRecoveryView adminName={user.displayName || 'Admin'} />}
                        {currentView === 'financial' && <FinancialView />}
                        {currentView === 'commissions' && <CommissionsView user={user} permissions={currentAdminProfile?.permissions} />}
                        {currentView === 'productivity' && <ProductivityView />}
                        {currentView === 'team' && <TeamManagementView />}
                        {currentView === 'audit' && <AuditView />}
                        {currentView === 'evolution' && <EvolutionManagementView />}
                        {currentView === 'settings' && <SystemSettingsView />}
                    </motion.div>
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {analysisRequest && <RequestAnalysisModal request={analysisRequest} onClose={() => setAnalysisRequest(null)} onApproveStart={req => { setAnalysisRequest(null); setApproveModalRequest(req); }} onRejectStart={req => { setAnalysisRequest(null); setRejectModalRequest(req); }} />}
                {approveModalRequest && <ApproveRequestModal request={approveModalRequest} onClose={() => setApproveModalRequest(null)} onApprove={handleApproveLink} canViewSensitive={!!currentAdminProfile?.permissions?.viewSensitiveData} />}
                {rejectModalRequest && <RejectRequestModal request={rejectModalRequest} onClose={() => setRejectModalRequest(null)} onReject={handleRejectLink} />}
                {refundTriageModal && <RefundTriageModal request={refundTriageModal} onClose={() => setRefundTriageModal(null)} onForward={handleRefundForward} />}
                {refundApprovalModal && <RefundApprovalModal request={refundApprovalModal} onClose={() => setRefundApprovalModal(null)} onApprove={handleRefundFinalApprove} />}
                {studentDetailsModal && <StudentDetailsModal student={studentDetailsModal} onClose={() => setStudentDetailsModal(null)} onOpenChat={() => {}} canViewSensitive={!!currentAdminProfile?.permissions?.viewSensitiveData} onAction={handleProfileActions} permissions={currentAdminProfile?.permissions} />}
            </AnimatePresence>
        </div>
    );
};

export default AdminPage;

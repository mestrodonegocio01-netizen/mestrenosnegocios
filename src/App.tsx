
import React, { useState, useMemo, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { createRefundRequest, signOut, mockTeamUsers } from './services/mockFirebase';
import toast from 'react-hot-toast';
import Button from './components/Button';
import RenewalCheckoutModal from './components/RenewalCheckoutModal';

// Import Pages
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import DashboardPage from './pages/DashboardPage';
import TrainingPage from './pages/TrainingPage';
import ProductsPage from './pages/ProductsPage';
import SupportPage from './pages/SupportPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import AdminTrainingPage from './pages/AdminTrainingPage';
import MestreIAAdminPage from './pages/MestreIAAdminPage'; 
import MestreIAPage from './pages/MestreIAPage'; 
import MarketingPage from './pages/MarketingPage'; 
import IntegrationsPage from './pages/IntegrationsPage';
import EmailPage from './pages/EmailPage';
import SystemHealthPage from './pages/SystemHealthPage';
import FunnelsPage from './pages/FunnelsPage'; 
import NexusAIPage from './pages/NexusAIPage';
import AffiliateInvitePage from './pages/AffiliateInvitePage';
import InternalCampaignsPage from './pages/InternalCampaignsPage'; 
import FinancialPage from './pages/FinancialPage';
import PortalLoginPage from './pages/portal/PortalLoginPage'; 
import StudentCourseCreatorView from './pages/painel/views/StudentCourseCreatorView';

// ... (Resto dos imports e constantes permanecem iguais)
import InfluencerLoginPage from './pages/InfluencerLoginPage';
import InfluencerDashboardPage from './pages/InfluencerDashboardPage';
import SalesLoginPage from './pages/SalesLoginPage';
import SalesDashboardPage from './pages/SalesDashboardPage';
import SupportAgentDashboardPage from './pages/SupportAgentDashboardPage';
import CoachPage from './pages/CoachPage';
import ChatPage from './pages/ChatPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import { StudentHeader } from './components/StudentHeader';
import { StudentSidebar } from './components/layout/StudentSidebar';
import { AdminLayout } from './layouts/AdminLayout'; // Import AdminLayout
import { 
    ShieldCheck, FileText, Crown, Megaphone, Link as LinkIcon, 
    Filter, Mail, HeartPulse, Filter as FilterIcon, Cpu, Rocket, MousePointer, 
    Home, BookOpen, DollarSign, Sparkles, Bot, ShoppingBag, Users, User, MessageSquare, Brain
} from './components/Icons';
import { Influencer, SalesPerson, SupportAgent, Student } from './types';
import { CheckCircle, AlertTriangle, LockClosed, MessageCircle, Eye, ArrowLeft } from './components/Icons';

export type StudentPage = 'dashboard' | 'training' | 'financial' | 'products' | 'marketing' | 'integrations' | 'funnels' | 'email_marketing' | 'support' | 'profile' | 'coach' | 'community' | 'mestre_ia' | 'create_course' | 'my_results' | 'wallet' | 'recharge'; 
const ADMIN_EMAIL = 'ana@mestredosnegocios.com';

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-center" reverseOrder={false} />
      <div className="min-h-screen bg-brand-secondary text-gray-200 font-sans">
        <AppContent />
      </div>
    </AuthProvider>
  );
}

function AppContent() {
  const [isLoggingInAsAdmin, setIsLoggingInAsAdmin] = useState(true); 
  const { user, signOut, isImpersonating } = useAuth();
  
  // Routing States
  const [viewMode, setViewMode] = useState<'student' | 'admin' | 'influencer' | 'sales' | 'support_agent' | 'affiliate_invite' | 'portal_login'>('student');
  const [isInfluencerLoginOpen, setIsInfluencerLoginOpen] = useState(false);
  const [isSalesLoginOpen, setIsSalesLoginOpen] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  
  const [influencerUser, setInfluencerUser] = useState<Influencer | null>(null);
  const [salesUser, setSalesUser] = useState<SalesPerson | null>(null);
  const [supportUser, setSupportUser] = useState<SupportAgent | null>(null);

  // Check for URL params on mount
  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      // Route: Affiliate Invite
      if (params.get('invite') === 'true') {
          setViewMode('affiliate_invite');
      }
      // Route: White Label Portal Login (e.g. ?school=joao-academy)
      if (params.get('school')) {
          setViewMode('portal_login');
      }
  }, []);

  // ... (Handlers de login/logout existentes)
  const handleInfluencerLogin = (inf: Influencer) => { setInfluencerUser(inf); setIsInfluencerLoginOpen(false); setViewMode('influencer'); }
  const handleInfluencerLogout = () => { setInfluencerUser(null); setViewMode('student'); }
  const handleSalesLogin = (sp: SalesPerson) => { setSalesUser(sp); setIsSalesLoginOpen(false); setViewMode('sales'); }
  const handleSalesLogout = () => { setSalesUser(null); setViewMode('student'); }
  const handleSupportLogin = (agent: SupportAgent) => { setSupportUser(agent); setIsLoggingInAsAdmin(false); setViewMode('support_agent'); }
  const handleSupportLogout = () => { setSupportUser(null); setViewMode('student'); }

  // Rota Especial: Login do Portal (White Label)
  if (viewMode === 'portal_login') {
      return <PortalLoginPage />;
  }
  
  if (viewMode === 'affiliate_invite') {
      return <AffiliateInvitePage onSuccess={(email) => {
          window.history.pushState({}, '', '/');
          setIsInfluencerLoginOpen(true);
          setViewMode('student');
          toast("Cadastro realizado! Faça login para continuar.", { icon: '👏' });
      }} />;
  }

  // ... (Resto do roteamento existente: Influencer, Sales, Support, Modais de Login)
  if (viewMode === 'influencer' && influencerUser) { return <InfluencerDashboardPage influencer={influencerUser} onLogout={handleInfluencerLogout} />; }
  if (viewMode === 'sales' && salesUser) { return <SalesDashboardPage salesPerson={salesUser} onLogout={handleSalesLogout} />; }
  if (viewMode === 'support_agent' && supportUser && !isImpersonating) { return <SupportAgentDashboardPage agent={supportUser} onLogout={handleSupportLogout} />; }
  if (isInfluencerLoginOpen) { return <InfluencerLoginPage onLoginSuccess={handleInfluencerLogin} onBack={() => setIsInfluencerLoginOpen(false)} />; }
  if (isSalesLoginOpen) { return <SalesLoginPage onLoginSuccess={handleSalesLogin} onBack={() => setIsSalesLoginOpen(false)} />; }
  if (isForgotPasswordOpen) { return <ForgotPasswordPage onBack={() => setIsForgotPasswordOpen(false)} />; }

  if (!user) {
    if (isLoggingInAsAdmin) {
        return <AdminLoginPage onSwitchToStudent={() => setIsLoggingInAsAdmin(false)} onSupportLoginSuccess={handleSupportLogin} onForgotPassword={() => setIsForgotPasswordOpen(true)} />;
    }
    return <LoginPage onSwitchToAdmin={() => setIsLoggingInAsAdmin(true)} onSwitchToInfluencer={() => setIsInfluencerLoginOpen(true)} onSwitchToSales={() => setIsSalesLoginOpen(true)} onForgotPassword={() => setIsForgotPasswordOpen(true)} />;
  }

  // ... (Roteamento autenticado existente: Admin, Student Layout)
  if ((user.role === 'support' || user.role === 'support_agent') && !isImpersonating) { return <SupportAgentDashboardPage agent={user as unknown as SupportAgent} onLogout={signOut} />; }
  if ((user.role === 'sales_agent' || user.role === 'sales_manager') && !isImpersonating) { return <SalesDashboardPage salesPerson={user as unknown as SalesPerson} onLogout={signOut} />; }
  
  const isAdminUser = (user.email === ADMIN_EMAIL || user.email?.endsWith('@mestredosnegocios.com') || mockTeamUsers.some(u => u.email === user.email));
  if (isAdminUser && !isImpersonating) { return <AdminLayout />; } else { return <StudentLayout />; }
}

function StudentLayout() {
    const { user, renewAccess, loading, refreshUser, isImpersonating, stopImpersonation } = useAuth();
    const [history, setHistory] = useState<StudentPage[]>(['dashboard']);
    const activePage = history[history.length - 1];
    
    const [showRefundModal, setShowRefundModal] = useState(false);
    const [isRenewalModalOpen, setIsRenewalModalOpen] = useState(false);
    const [supportBadge, setSupportBadge] = useState(1);

    const student = user as Student;
    const isRefundRequested = student.financial?.refundRequested;
    const isRefunded = student.financial?.status === 'refunded';

    // ... (Memo de subscriptionStatus e handlers existentes)
    const { daysSincePurchase, isEligibleForRefund, isExpired, isRenewPeriod, daysRemaining, expirationDate } = useMemo(() => {
        const purchaseDate = user?.purchaseDate ? new Date(user.purchaseDate) : new Date();
        const now = new Date();
        const refundDeadline = new Date(purchaseDate);
        refundDeadline.setDate(refundDeadline.getDate() + 7);
        refundDeadline.setHours(23, 59, 59, 999);
        const isEligibleForRefund = now <= refundDeadline;
        const diffTime = now.getTime() - purchaseDate.getTime();
        const daysSincePurchase = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const validityDays = 365;
        const daysRemainingCalc = validityDays - daysSincePurchase;
        const isExpired = daysRemainingCalc < 0;
        const isRenewPeriod = daysRemainingCalc <= 30 && !isExpired;
        const expirationDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
        return { daysSincePurchase, isEligibleForRefund, isExpired, isRenewPeriod, daysRemaining: daysRemainingCalc, expirationDate };
    }, [user]);

    const handleRefundRequest = async () => { if (!user) return; await createRefundRequest(user); await refreshUser(); setShowRefundModal(false); toast.success("Pedido de reembolso enviado. Vamos analisar em até 7 dias."); }
    const navigateTo = (page: StudentPage) => { if (page === activePage) return; setHistory(prev => [...prev, page]); if (page === 'support') setSupportBadge(0); };
    const goBack = () => { if (history.length > 1) { setHistory(prev => prev.slice(0, -1)); } };
    const openRenewalModal = () => { setIsRenewalModalOpen(true); }

    const pageComponent = useMemo(() => {
        switch (activePage) {
            case 'dashboard': return <DashboardPage navigateTo={navigateTo} onOpenRenewal={openRenewalModal} />;
            case 'training': return <TrainingPage navigateTo={navigateTo} />;
            case 'financial': return <FinancialPage navigateTo={navigateTo} />;
            case 'products': return <ProductsPage navigateTo={navigateTo} />;
            case 'marketing': return <MarketingPage />;
            case 'integrations': return <IntegrationsPage />;
            case 'funnels': return <FunnelsPage />;
            case 'email_marketing': return <EmailPage />;
            case 'support': return <SupportPage />;
            case 'community': return <ChatPage />;
            case 'profile': return <ProfilePage onOpenRefund={() => setShowRefundModal(true)} onOpenRenewal={openRenewalModal} />; 
            case 'coach': return <CoachPage />;
            case 'mestre_ia': return <MestreIAPage />;
            case 'create_course': return <StudentCourseCreatorView navigateTo={navigateTo} />;
            case 'my_results': return <DashboardPage navigateTo={navigateTo} onOpenRenewal={openRenewalModal} />;
            default: return <DashboardPage navigateTo={navigateTo} onOpenRenewal={openRenewalModal} />;
        }
    }, [activePage]);

    // ... (Bloco de tela bloqueada existente e JSX do layout)
    if (isExpired || isRefunded) { return ( <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 relative overflow-hidden"> <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div> <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-800/90 backdrop-blur-xl p-8 rounded-2xl shadow-2xl max-w-md w-full text-center border border-gray-700 relative z-10" > <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6"> <LockClosed className="w-10 h-10 text-red-500" /> </div> <h1 className="text-2xl font-bold text-white mb-2"> {isRefunded ? "Acesso Revogado" : "Acesso Expirado"} </h1> <p className="text-gray-400 mb-6"> {isRefunded ? "Seu reembolso foi aprovado e o acesso à plataforma foi encerrado." : <>Seu acesso Multiplicador Digital 15X expirou em <span className="text-white font-semibold">{expirationDate.toLocaleDateString()}</span>.</>} </p> {!isRefunded && ( <> <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 mb-8 text-left"> <p className="text-sm text-gray-300 mb-2 font-bold">Renove agora e receba:</p> <ul className="space-y-2 text-sm text-gray-400"> <li className="flex items-center"><CheckCircle className="w-4 h-4 text-green-500 mr-2"/> +12 meses de acesso completo</li> <li className="flex items-center"><CheckCircle className="w-4 h-4 text-green-500 mr-2"/> Acesso a novos produtos</li> <li className="flex items-center"><CheckCircle className="w-4 h-4 text-green-500 mr-2"/> Suporte prioritário</li> </ul> </div> <Button className="w-full !py-4 text-lg !bg-green-600 hover:!bg-green-500 shadow-lg shadow-green-900/30 animate-pulse" onClick={openRenewalModal} > RENOVAR POR R$97 </Button> <> )} <p className="text-xs text-gray-500 mt-4">Dúvidas? suporte@mestredosnegocios.com</p> </motion.div> <RenewalCheckoutModal isOpen={isRenewalModalOpen} onClose={() => setIsRenewalModalOpen(false)} onConfirm={renewAccess} daysRemaining={daysRemaining} expirationDate={expirationDate} /> </div> ) }

    return (
        <div className="flex flex-col md:flex-row h-screen relative">
            {isImpersonating && ( <div className="fixed top-0 left-0 w-full bg-indigo-600 z-[60] flex justify-between items-center px-4 py-2 shadow-lg"> <div className="flex items-center gap-2 text-white font-bold text-sm"> <Eye className="w-5 h-5" /> <span>Modo Personificação: Visualizando como {user?.displayName}</span> </div> <Button onClick={stopImpersonation} className="!py-1 !px-3 !text-xs !bg-white !text-indigo-600 hover:!bg-gray-100 font-bold" > Voltar para Admin/Suporte </Button> </div> )}
            <StudentSidebar 
                activePage={activePage} 
                navigateTo={navigateTo} 
                supportBadge={supportBadge} 
                isImpersonating={isImpersonating} 
            />
            <main className={`flex-1 pb-20 md:pb-0 overflow-y-auto relative ${isImpersonating ? 'pt-12' : ''}`}>
                <StudentHeader canGoBack={history.length > 1} goBack={goBack} navigateTo={navigateTo} />
                {isRenewPeriod && daysRemaining <= 7 && !isRefundRequested && ( <div className="bg-red-600/20 border-b border-red-600/50 text-red-200 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 sticky top-0 z-30 backdrop-blur-md"> <div className="flex items-center gap-2 text-sm font-medium"> <AlertTriangle className="w-5 h-5 flex-shrink-0" /> <span> Aviso Urgente: Seu acesso expira em <span className="font-bold">{daysRemaining} dias</span>. </span> </div> <Button className="!py-1 !px-4 text-xs !bg-red-600 hover:!bg-red-500 text-white" onClick={openRenewalModal} > RENOVAR AGORA </Button> </div> )}
                <AnimatePresence mode="wait"> <motion.div key={activePage} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className={activePage === 'mestre_ia' ? "" : "p-4 sm:p-6 lg:p-8"} > {pageComponent} </motion.div> </AnimatePresence>
                {activePage !== 'support' && ( <button onClick={() => navigateTo('support')} className="fixed bottom-24 right-4 md:bottom-6 md:right-6 bg-brand-primary text-brand-secondary rounded-full p-4 shadow-lg hover:scale-110 transition-transform z-40" aria-label="Abrir chat de suporte" > <MessageCircle className="w-8 h-8" /> {supportBadge > 0 && ( <span className="absolute -top-1 -right-1 flex h-5 w-5"> <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span> <span className="relative inline-flex rounded-full h-5 w-5 bg-sky-500 justify-center items-center text-xs text-white">{supportBadge}</span> </span> )} </button> )}
            </main>
            <AnimatePresence> {showRefundModal && ( <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4" > <div className="bg-gray-800 p-6 rounded-xl max-w-md w-full border border-gray-700 relative shadow-2xl"> <Button className="flex-1 !bg-red-600 hover:!bg-red-700 text-white" onClick={handleRefundRequest}>PEDIR REEMBOLSO</Button> <Button variant="secondary" className="flex-1" onClick={() => setShowRefundModal(false)}>Cancelar</Button> </div> </motion.div> )} </AnimatePresence>
            <RenewalCheckoutModal isOpen={isRenewalModalOpen} onClose={() => setIsRenewalModalOpen(false)} onConfirm={renewAccess} daysRemaining={daysRemaining} expirationDate={expirationDate} />
        </div>
    );
}

export default App;
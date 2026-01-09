
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

// Hooks & Types
import { useAuth } from '../../hooks/useAuth';
import { StudentPage, Student } from '../../types';
import { AlertTriangle, Eye, LockClosed, CheckCircle } from '../../components/Icons';
import Button from '../../components/Button';
import { StudentHeader } from '../../components/StudentHeader';
import RenewalCheckoutModal from '../../components/RenewalCheckoutModal';
import { StudentSidebar } from '../../components/layout/StudentSidebar';

// Page Imports
import MestreIAPage from '../MestreIAPage';
import MarketingPage from '../MarketingPage';
import IntegrationsPage from '../IntegrationsPage';
import FunnelsPage from '../FunnelsPage';
import EmailPage from '../EmailPage';
import CoachPage from '../CoachPage';
import ChatPage from '../ChatPage';
import ProfilePage from '../ProfilePage';
import SupportPage from '../SupportPage';
import FinancialPage from '../FinancialPage';

// Local Sections
import { InicioSection } from './sections/InicioSection';
import { TreinamentosSection } from './sections/TreinamentosSection';
import { ProdutosSection } from './sections/ProdutosSection';
import { MeusResultados } from './sections/MeusResultados';
import StudentCourseCreatorView from './views/StudentCourseCreatorView'; // Import added for create_course case
import { WalletSection } from './sections/WalletSection'; // Import added for wallet case
import { RechargeSection } from './sections/RechargeSection'; // Import added for recharge case

interface PainelDoAlunoProps {
    activePage: StudentPage;
    navigateTo: (page: StudentPage) => void;
    onOpenRenewal?: () => void;
}

export const PainelDoAluno: React.FC<PainelDoAlunoProps> = ({ activePage, navigateTo, onOpenRenewal }) => {
    const { user, renewAccess, isImpersonating, stopImpersonation } = useAuth();
    const student = user as Student;
    
    // Internal state for renewal modal if not handled by parent (optional)
    const [isRenewalModalOpen, setIsRenewalModalOpen] = useState(false);
    const [showRefundModal, setShowRefundModal] = useState(false);

    // Subscription Logic
    const subscriptionStatus = useMemo(() => {
        if (!user?.purchaseDate) return { daysRemaining: 365, isRenewPeriod: false, isExpired: false, isRefunded: false };
        
        const purchaseDate = new Date(user.purchaseDate);
        const now = new Date();
        const diffTime = now.getTime() - purchaseDate.getTime();
        const daysSincePurchase = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const validityDays = 365;
        const daysRemaining = validityDays - daysSincePurchase;
        const isExpired = daysRemaining < 0;
        const isRenewPeriod = daysRemaining <= 30 && !isExpired;
        const isRefunded = student?.financial?.status === 'refunded';
        
        return {
            daysRemaining,
            isExpired,
            isRenewPeriod,
            isRefunded,
            expirationDate: new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000))
        };
    }, [user, student]);

    const handleOpenRenewal = () => {
        if (onOpenRenewal) onOpenRenewal();
        else setIsRenewalModalOpen(true);
    };
    
    const goBack = () => {
        // Logic handled by parent history usually, but if needed here:
        // navigateTo('dashboard'); 
    };

    // Render Logic - Mapping Pages to Components
    const renderContent = () => {
        switch (activePage) {
            case 'dashboard': return <InicioSection navigateTo={navigateTo} />;
            case 'my_results': return <MeusResultados onBack={() => navigateTo('dashboard')} />;
            case 'training': return <TreinamentosSection navigateTo={navigateTo} />;
            case 'products': return <ProdutosSection navigateTo={navigateTo} />;
            case 'financial': return <FinancialPage navigateTo={navigateTo} />;
            case 'mestre_ia': return <MestreIAPage />;
            case 'coach': return <CoachPage />;
            case 'marketing': return <MarketingPage />;
            case 'integrations': return <IntegrationsPage />;
            case 'funnels': return <FunnelsPage />;
            case 'email_marketing': return <EmailPage />;
            case 'support': return <SupportPage />;
            case 'community': return <ChatPage />;
            case 'profile': return <ProfilePage onOpenRefund={() => setShowRefundModal(true)} onOpenRenewal={handleOpenRenewal} />;
            case 'create_course': return <StudentCourseCreatorView navigateTo={navigateTo} />;
            case 'wallet': return <WalletSection navigateTo={navigateTo} />;
            case 'recharge': return <RechargeSection />;
            default: return <InicioSection navigateTo={navigateTo} />;
        }
    };

    // Blocked Screen (Expired/Refunded)
    if (subscriptionStatus.isExpired || subscriptionStatus.isRefunded) {
         return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 relative overflow-hidden">
                 <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>
                 <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-gray-800/90 backdrop-blur-xl p-8 rounded-2xl shadow-2xl max-w-md w-full text-center border border-gray-700 relative z-10"
                 >
                     <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <LockClosed className="w-10 h-10 text-red-500" />
                     </div>
                     <h1 className="text-2xl font-bold text-white mb-2">
                        {subscriptionStatus.isRefunded ? "Acesso Revogado" : "Acesso Expirado"}
                     </h1>
                     <p className="text-gray-400 mb-6">
                         {subscriptionStatus.isRefunded 
                            ? "Seu reembolso foi aprovado e o acesso à plataforma foi encerrado." 
                            : <>Seu acesso Multiplicador Digital 15X expirou em <span className="text-white font-semibold">{subscriptionStatus.expirationDate.toLocaleDateString()}</span>.</>}
                     </p>
                     
                     {!subscriptionStatus.isRefunded && (
                         <>
                            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 mb-8 text-left">
                                <p className="text-sm text-gray-300 mb-2 font-bold">Renove agora e receba:</p>
                                <ul className="space-y-2 text-sm text-gray-400">
                                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-green-500 mr-2"/> +12 meses de acesso completo</li>
                                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-green-500 mr-2"/> Acesso a novos produtos</li>
                                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-green-500 mr-2"/> Suporte prioritário</li>
                                </ul>
                            </div>

                            <Button 
                                className="w-full !py-4 text-lg !bg-green-600 hover:!bg-green-500 shadow-lg shadow-green-900/30 animate-pulse"
                                onClick={handleOpenRenewal}
                            >
                                RENOVAR POR R$97
                            </Button>
                         </>
                     )}
                     <p className="text-xs text-gray-500 mt-4">Dúvidas? suporte@mestredosnegocios.com</p>
                 </motion.div>
                 <RenewalCheckoutModal 
                    isOpen={isRenewalModalOpen} 
                    onClose={() => setIsRenewalModalOpen(false)} 
                    onConfirm={renewAccess}
                    daysRemaining={subscriptionStatus.daysRemaining}
                    expirationDate={subscriptionStatus.expirationDate}
                />
            </div>
        );
    }

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="mt-6"
            >
                {renderContent()}
                <RenewalCheckoutModal 
                    isOpen={isRenewalModalOpen} 
                    onClose={() => setIsRenewalModalOpen(false)} 
                    onConfirm={renewAccess}
                    daysRemaining={subscriptionStatus.daysRemaining}
                    expirationDate={subscriptionStatus.expirationDate}
                />
            </motion.div>
        </AnimatePresence>
    );
};

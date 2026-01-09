
import React, { useState, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { StudentPage } from '../types';
import { StudentHeader } from '../components/StudentHeader';
import { StudentSidebar } from '../components/layout/StudentSidebar';
import { MessageCircle, Eye } from '../components/Icons';
import Button from '../components/Button';
import { PainelDoAluno } from '../pages/painel/PainelDoAluno';
import RenewalCheckoutModal from '../components/RenewalCheckoutModal';

export const StudentLayout: React.FC = () => {
    const { user, isImpersonating, stopImpersonation, renewAccess } = useAuth();
    
    // Internal state for normal mode
    const [history, setHistory] = useState<StudentPage[]>(['dashboard']);
    const activePage = history[history.length - 1];
    const [supportBadge, setSupportBadge] = useState(1);
    const [isRenewalModalOpen, setIsRenewalModalOpen] = useState(false);

    const navigateTo = (page: StudentPage) => {
        if (page === activePage) return;
        setHistory(prev => [...prev, page]);
        if (page === 'support') setSupportBadge(0);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const goBack = () => {
        if (history.length > 1) {
            const newHistory = history.slice(0, -1);
            setHistory(newHistory);
        }
    };

    // Calculate subscription status for the renewal modal
    const subscriptionStatus = useMemo(() => {
        if (!user?.purchaseDate) return { daysRemaining: 365, expirationDate: new Date() };
        const purchaseDate = new Date(user.purchaseDate);
        const now = new Date();
        const diffTime = now.getTime() - purchaseDate.getTime();
        const daysSincePurchase = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const validityDays = 365;
        const daysRemaining = validityDays - daysSincePurchase;
        const expirationDate = new Date(purchaseDate.getTime() + (365 * 24 * 60 * 60 * 1000));
        return { daysRemaining, expirationDate };
    }, [user]);

    return (
        <div className="flex flex-col md:flex-row h-screen relative bg-brand-secondary overflow-hidden">
            
            {/* Banner de Personificação (Staff visualizando como aluno) */}
            {isImpersonating && (
                <div className="fixed top-0 left-0 w-full bg-indigo-600 z-[100] flex justify-between items-center px-4 py-2 shadow-lg">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                        <Eye className="w-5 h-5" />
                        <span>Modo Personificação: Visualizando como {user?.displayName}</span>
                    </div>
                    <Button 
                        onClick={stopImpersonation} 
                        className="!py-1 !px-3 !text-xs !bg-white !text-indigo-600 hover:!bg-gray-100 font-bold"
                    >
                        Voltar para Admin
                    </Button>
                </div>
            )}

            {/* Menu Lateral Estático */}
            <StudentSidebar 
                activePage={activePage} 
                navigateTo={navigateTo} 
                supportBadge={supportBadge} 
                isImpersonating={isImpersonating} 
            />

            {/* Área de Conteúdo Principal */}
            <main className={`flex-1 overflow-y-auto relative bg-gray-900 scroll-smooth ${isImpersonating ? 'pt-12' : ''}`}>
                <div className="p-4 sm:p-6 lg:p-8 pb-24 md:pb-8">
                    <StudentHeader 
                        canGoBack={history.length > 1} 
                        goBack={goBack} 
                        navigateTo={navigateTo} 
                    />

                    {/* Dispatcher das Seções do Painel */}
                    <PainelDoAluno activePage={activePage} navigateTo={navigateTo} />
                </div>

                {/* Botão Flutuante de Suporte */}
                {activePage !== 'support' && (
                    <button 
                        onClick={() => navigateTo('support')} 
                        className="fixed bottom-24 right-4 md:bottom-6 md:right-6 bg-brand-primary text-brand-secondary rounded-full p-4 shadow-lg hover:scale-110 transition-transform z-40"
                    >
                        <MessageCircle className="w-8 h-8" />
                        {supportBadge > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-5 w-5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-5 w-5 bg-sky-500 justify-center items-center text-xs text-white">{supportBadge}</span>
                            </span>
                        )}
                    </button>
                )}
            </main>

            <RenewalCheckoutModal 
                isOpen={isRenewalModalOpen} 
                onClose={() => setIsRenewalModalOpen(false)} 
                onConfirm={renewAccess}
                daysRemaining={subscriptionStatus.daysRemaining}
                expirationDate={subscriptionStatus.expirationDate}
            />
        </div>
    );
};

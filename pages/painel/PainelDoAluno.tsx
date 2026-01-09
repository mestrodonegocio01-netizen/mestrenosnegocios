
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
import { StudentPage } from '../../types';

// Page/Section Imports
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
import ProductsPage from '../ProductsPage';

// Local Sections
import { InicioSection } from './sections/InicioSection';
import { TreinamentosSection } from './sections/TreinamentosSection';
import { MeusResultados } from './sections/MeusResultados';
import { WalletSection } from './sections/WalletSection';
import { RechargeSection } from './sections/RechargeSection';
import StudentCourseCreatorView from './views/StudentCourseCreatorView';

interface PainelDoAlunoProps {
    activePage: StudentPage;
    navigateTo: (page: StudentPage) => void;
}

export const PainelDoAluno: React.FC<PainelDoAlunoProps> = ({ activePage, navigateTo }) => {

    const renderContent = () => {
        switch (activePage) {
            case 'dashboard': 
                return <InicioSection navigateTo={navigateTo} />;
            case 'my_results': 
                return <MeusResultados onBack={() => navigateTo('dashboard')} />;
            case 'training': 
                return <TreinamentosSection navigateTo={navigateTo} />;
            case 'products': 
                return <ProductsPage navigateTo={navigateTo} />;
            case 'financial': 
                return <FinancialPage navigateTo={navigateTo} />;
            case 'mestre_ia': 
                return <MestreIAPage />;
            case 'coach': 
                return <CoachPage />;
            case 'marketing': 
                return <MarketingPage />;
            case 'integrations': 
                return <IntegrationsPage />;
            case 'funnels': 
                return <FunnelsPage />;
            case 'email_marketing': 
                return <EmailPage />;
            case 'support': 
                return <SupportPage />;
            case 'community': 
                return <ChatPage />;
            case 'profile': 
                return <ProfilePage />;
            case 'wallet': 
                return <WalletSection navigateTo={navigateTo} />;
            case 'recharge': 
                return <RechargeSection />;
            case 'create_course': 
                return <StudentCourseCreatorView navigateTo={navigateTo} />;
            default: 
                return <InicioSection navigateTo={navigateTo} />;
        }
    };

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
            </motion.div>
        </AnimatePresence>
    );
};

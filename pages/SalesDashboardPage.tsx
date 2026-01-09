import React, { useState, useEffect } from 'react';
import { SalesPerson, AppProduct } from '../types';
import { 
    Home, MessageSquare, DollarSign, User, LogOut, TrendingUp, Menu, Users, 
    Wallet, Link as LinkIcon
} from '../components/Icons';
import { AnimatePresence } from 'framer-motion';
import { CompletionWizard } from './sales/modals/CompletionWizard';
import { getAppProducts } from '../services/mockFirebase';

// Modular Views
import { PerformanceView } from './sales/views/PerformanceView';
import { FinancialView } from './sales/views/FinancialView';
import { LinksView } from './sales/views/LinksView';
import { ProfileView } from './sales/views/ProfileView';
import { LeadsManagementView } from './sales/views/LeadsManagementView';
import { SalesInternalChat } from './sales/components/SalesInternalChat';

export type ViewState = 'dashboard' | 'chat' | 'financial' | 'links' | 'profile' | 'internal_chat';

export interface SalesDashboardPageProps {
    salesPerson: SalesPerson;
    onLogout: () => void;
}

const SalesDashboardPage: React.FC<SalesDashboardPageProps> = ({ salesPerson: initialSalesPerson, onLogout }) => {
    const [salesPerson, setSalesPerson] = useState<SalesPerson>(initialSalesPerson);
    const [view, setView] = useState<ViewState>('dashboard');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [products, setProducts] = useState<AppProduct[]>([]);

    useEffect(() => {
        getAppProducts().then(setProducts);
    }, []);

    const isRegistrationIncomplete = !salesPerson.registrationCompleted;

    const handleWizardComplete = (data: Partial<SalesPerson>) => {
        setSalesPerson(prev => ({ ...prev, ...data, registrationCompleted: true }));
    };

    const NavButton = ({ id, icon, label, badge }: { id: ViewState, icon: React.ReactNode, label: string, badge?: number }) => (
        <button 
            onClick={() => { setView(id); setIsMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-start px-4 py-3 rounded-xl transition-all relative group ${view === id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20 font-bold' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
        >
            <div className={`${view === id ? 'text-white' : 'text-gray-400 group-hover:text-blue-400'}`}>
                {icon}
            </div>
            <span className="ml-3 text-sm">{label}</span>
            {badge && <span className="absolute top-2 right-4 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-gray-900">{badge}</span>}
        </button>
    );

    return (
        <div className="flex h-screen bg-gray-900 text-gray-200 font-sans overflow-hidden">
            {isRegistrationIncomplete && (
                <CompletionWizard salesPerson={salesPerson} onComplete={handleWizardComplete} onLogout={onLogout} />
            )}

            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0c0d12] border-r border-gray-800 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 border-b border-gray-800 flex items-center gap-3">
                    <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
                        <TrendingUp className="w-6 h-6 text-white"/>
                    </div>
                    <div>
                        <h2 className="font-black text-white leading-tight uppercase text-sm tracking-tighter">Comercial 50X</h2>
                        <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Painel Vendedor</p>
                    </div>
                </div>
                
                <div className="space-y-1 w-full px-3 py-6 flex-1 overflow-y-auto custom-scrollbar">
                    <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.2em] px-4 mb-3">Principal</p>
                    <NavButton id="dashboard" icon={<Home className="w-5 h-5"/>} label="Performance" />
                    <NavButton id="chat" icon={<MessageSquare className="w-5 h-5"/>} label="Leads WhatsApp" badge={3} />
                    
                    <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.2em] px-4 mb-3 mt-6">Financeiro</p>
                    <NavButton id="financial" icon={<Wallet className="w-5 h-5"/>} label="Minhas Comissões" />
                    <NavButton id="links" icon={<LinkIcon className="w-5 h-5"/>} label="Meus Links" />
                    
                    <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.2em] px-4 mb-3 mt-6">Equipe</p>
                    <NavButton id="internal_chat" icon={<Users className="w-5 h-5"/>} label="Chat Interno" />
                    
                    <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.2em] px-4 mb-3 mt-6">Sua Conta</p>
                    <NavButton id="profile" icon={<User className="w-5 h-5"/>} label="Meus Dados" />
                </div>
                
                <div className="p-4 border-t border-gray-800 bg-black/20">
                    <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 p-3 text-red-400 hover:bg-red-900/10 hover:text-red-300 rounded-xl transition-colors font-black uppercase text-xs tracking-widest">
                        <LogOut className="w-4 h-4"/> Sair
                    </button>
                </div>
            </aside>

            {isMobileMenuOpen && <div className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>}

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                <div className="md:hidden h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4 z-20 shrink-0">
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-6 h-6 text-blue-500"/>
                        <span className="font-black text-white uppercase tracking-tighter text-sm">Comercial</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(true)} className="text-white p-2 hover:bg-gray-700 rounded-lg"><Menu className="w-6 h-6"/></button>
                </div>

                <main className={`flex-1 overflow-hidden bg-gray-950 relative ${view === 'chat' ? 'p-0' : 'p-4 md:p-8'}`}>
                    <AnimatePresence mode="wait">
                        {view === 'dashboard' && <PerformanceView salesPerson={salesPerson} />}
                        {view === 'chat' && <LeadsManagementView user={salesPerson} />}
                        {view === 'financial' && <FinancialView />}
                        {view === 'links' && <LinksView products={products} salesPerson={salesPerson} />}
                        {view === 'internal_chat' && (
                            <div className="h-full flex flex-col">
                                <h2 className="text-2xl font-black text-white mb-4 px-2 uppercase tracking-tighter">Chat da Equipe</h2>
                                <div className="flex-1 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                                    <SalesInternalChat user={salesPerson} />
                                </div>
                            </div>
                        )}
                        {view === 'profile' && <ProfileView salesPerson={salesPerson} />}
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default SalesDashboardPage;
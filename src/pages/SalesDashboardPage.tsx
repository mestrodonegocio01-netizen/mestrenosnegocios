
import React, { useState, useMemo } from 'react';
import { SalesPerson } from '../types';
import { 
    Home, MessageSquare, DollarSign, User, LogOut, TrendingUp, Menu, Users, BarChart3, Activity
} from '../components/Icons';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../components/Card';
import RankingSection from '../components/RankingSection';
import CampaignBanner from '../components/CampaignBanner';
import { CompletionWizard } from './sales/modals/CompletionWizard';
import { SalesInternalChat } from './sales/components/SalesInternalChat';
import { LeadsManagementView } from './sales/views/LeadsManagementView';
import { LinksView } from './sales/views/LinksView';
import { FinancialView } from './sales/views/FinancialView';
import { ProfileView } from './sales/views/ProfileView';
import { getAppProducts } from '../services/mockFirebase';

export type ViewState = 'dashboard' | 'chat' | 'financial' | 'links' | 'profile' | 'internal_chat';

export interface SalesDashboardPageProps {
    salesPerson: SalesPerson;
    onLogout: () => void;
}

const SalesDashboardPage: React.FC<SalesDashboardPageProps> = ({ salesPerson: initialSalesPerson, onLogout }) => {
    const [salesPerson, setSalesPerson] = useState<SalesPerson>(initialSalesPerson);
    const [view, setView] = useState<ViewState>('dashboard');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day');
    const [products, setProducts] = useState<any[]>([]);

    // Load products for LinksView
    React.useEffect(() => {
        getAppProducts().then(setProducts);
    }, []);

    // Redireciona para o Wizard se o cadastro não estiver completo
    const isRegistrationIncomplete = !salesPerson.registrationCompleted;

    const stats = useMemo(() => {
        let multiplier = 1;
        if (period === 'week') multiplier = 7;
        if (period === 'month') multiplier = 30;
        return {
            leads: Math.floor(42 * multiplier * (0.8 + Math.random() * 0.4)),
            sales: Math.floor(salesPerson.salesToday * multiplier * (0.8 + Math.random() * 0.4)),
            revenue: salesPerson.revenueToday * multiplier,
            conversion: '12%'
        };
    }, [period, salesPerson]);

    const handleWizardComplete = (data: Partial<SalesPerson>) => {
        setSalesPerson(prev => ({ ...prev, ...data, registrationCompleted: true }));
    };

    const NavButton = ({ id, icon, label, badge }: { id: ViewState, icon: React.ReactNode, label: string, badge?: number }) => (
        <button 
            onClick={() => { setView(id); setIsMobileMenuOpen(false); }}
            className={`w-full flex items-center justify-start px-4 py-3 rounded-xl transition-all relative group ${view === id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
            title={label}
        >
            <div className={`${view === id ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}>
                {icon}
            </div>
            <span className="ml-3 font-medium text-sm hidden md:inline">{label}</span>
            <span className="md:hidden ml-3 font-medium text-sm">{label}</span>
            {badge && <span className="absolute top-2 right-2 md:top-3 md:right-3 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-gray-900">{badge}</span>}
        </button>
    );

    return (
        <div className="flex h-screen bg-gray-900 text-gray-200 font-sans overflow-hidden">
            {isRegistrationIncomplete && (
                <CompletionWizard salesPerson={salesPerson} onComplete={handleWizardComplete} onLogout={onLogout} />
            )}

            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-gray-700 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 border-b border-gray-700 flex items-center gap-3">
                    <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
                        <TrendingUp className="w-6 h-6 text-white"/>
                    </div>
                    <div>
                        <h2 className="font-bold text-white leading-tight">Comercial 15X</h2>
                        <p className="text-xs text-gray-400">{salesPerson.displayName}</p>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden ml-auto text-gray-400"><Menu className="w-6 h-6"/></button>
                </div>
                
                <div className="space-y-1 w-full px-3 py-4 flex-1 overflow-y-auto">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-4 mb-2">Principal</p>
                    <NavButton id="dashboard" icon={<Home className="w-5 h-5"/>} label="Visão Geral" />
                    <NavButton id="chat" icon={<MessageSquare className="w-5 h-5"/>} label="Leads WhatsApp" badge={3} />
                    
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-4 mb-2 mt-4">Equipe</p>
                    <NavButton id="internal_chat" icon={<Users className="w-5 h-5"/>} label="Chat Interno" />
                    
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-4 mb-2 mt-4">Financeiro</p>
                    <NavButton id="financial" icon={<DollarSign className="w-5 h-5"/>} label="Minhas Comissões" />
                    <NavButton id="links" icon={<DollarSign className="w-5 h-5"/>} label="Meus Links" />
                    <NavButton id="profile" icon={<User className="w-5 h-5"/>} label="Meu Perfil" />
                </div>
                
                <div className="p-4 border-t border-gray-700">
                    <button onClick={() => onLogout()} className="w-full flex items-center justify-center gap-2 p-3 text-red-400 hover:bg-red-900/10 hover:text-red-300 rounded-lg transition-colors font-bold">
                        <LogOut className="w-5 h-5"/> Sair
                    </button>
                </div>
            </aside>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>}

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Mobile Header */}
                <div className="md:hidden h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4 z-20 shrink-0">
                    <div className="flex items-center gap-2"><TrendingUp className="w-6 h-6 text-blue-500"/><span className="font-bold text-white">Dashboard</span></div>
                    <button onClick={() => setIsMobileMenuOpen(true)} className="text-white"><Menu className="w-6 h-6"/></button>
                </div>

                <main className={`flex-1 overflow-hidden bg-gray-900 relative ${view === 'chat' ? 'p-0' : 'p-4 md:p-8'}`}>
                    {view === 'dashboard' && <CampaignBanner user={salesPerson} />}
                    <AnimatePresence mode="wait">
                        {view === 'dashboard' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6 overflow-y-auto h-full pb-20 custom-scrollbar">
                                <div className="flex flex-col md:flex-row justify-between items-center mb-2 gap-4">
                                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                        <Activity className="w-6 h-6 text-brand-primary"/> Performance de Vendas
                                    </h2>
                                    <div className="flex bg-gray-800 p-1 rounded-lg border border-gray-700">
                                        {(['day', 'week', 'month'] as const).map(p => (
                                            <button key={p} onClick={() => setPeriod(p)} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all capitalize ${period === p ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}>{p === 'day' ? 'Hoje' : p === 'week' ? '7 Dias' : '30 Dias'}</button>
                                        ))}
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <Card className="p-5 border-l-4 border-l-blue-500 bg-gray-800"><p className="text-gray-400 text-xs font-bold uppercase">Leads Atendidos</p><h3 className="text-2xl font-bold text-white mt-1">{stats.leads}</h3></Card>
                                    <Card className="p-5 border-l-4 border-l-green-500 bg-gray-800"><p className="text-gray-400 text-xs font-bold uppercase">Vendas Fechadas</p><h3 className="text-2xl font-bold text-green-400 mt-1">{stats.sales}</h3></Card>
                                    <Card className="p-5 border-l-4 border-l-yellow-500 bg-gray-800"><p className="text-gray-400 text-xs font-bold uppercase">Comissão Estimada</p><h3 className="text-2xl font-bold text-yellow-400 mt-1">R$ {(stats.revenue * 0.1).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h3></Card>
                                    <Card className="p-5 border-l-4 border-l-purple-500 bg-gray-800"><p className="text-gray-400 text-xs font-bold uppercase">Taxa Conversão</p><h3 className="text-2xl font-bold text-white mt-1">{stats.conversion}</h3></Card>
                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
                                    <Card className="lg:col-span-2 p-6 bg-gray-800 border-gray-700 flex flex-col">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="font-bold text-white flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-500"/> Gráfico de Vendas</h3>
                                        </div>
                                        <div className="flex-1 flex items-end gap-3 px-2 pb-2">
                                            {[45, 70, 30, 85, 55, 90, 60].map((h, i) => (
                                                <div key={i} className="flex-1 bg-blue-500/20 rounded-t-lg relative group h-full flex items-end">
                                                    <div className="w-full bg-blue-500 rounded-t-lg hover:bg-blue-400 transition-all" style={{ height: `${h}%` }}></div>
                                                    <div className="absolute -bottom-6 w-full text-center text-[10px] text-gray-500">Dia {i+1}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                    
                                    <RankingSection title="Ranking da Equipe" className="h-full" />
                                </div>
                            </motion.div>
                        )}
                        {view === 'chat' && <LeadsManagementView user={salesPerson} />}
                        {view === 'internal_chat' && (
                            <div className="h-full flex flex-col">
                                <h2 className="text-2xl font-bold text-white mb-4 px-2">Chat da Equipe</h2>
                                <div className="flex-1 border border-gray-700 rounded-xl overflow-hidden shadow-2xl">
                                    <SalesInternalChat user={salesPerson} />
                                </div>
                            </div>
                        )}
                        {view === 'links' && <LinksView products={products} salesPerson={salesPerson} />}
                        {view === 'financial' && <FinancialView />}
                        
                        {view === 'profile' && (
                             <div className="p-6 bg-gray-800 rounded-xl border border-gray-700 max-w-2xl mx-auto mt-10 shadow-2xl">
                                 <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 border-b border-gray-700 pb-4">
                                     <User className="w-6 h-6 text-brand-primary"/> Dados de Cadastro
                                 </h3>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                     <div className="space-y-3">
                                         <p className="text-xs text-gray-500 uppercase font-bold">Pessoal</p>
                                         <div className="bg-gray-900 p-3 rounded-lg border border-gray-700">
                                            <p className="text-white text-sm font-bold">{salesPerson.displayName}</p>
                                            <p className="text-gray-400 text-xs">{salesPerson.email}</p>
                                            <p className="text-gray-400 text-xs mt-1">CPF: {salesPerson.cpf}</p>
                                         </div>
                                     </div>
                                     <div className="space-y-3">
                                         <p className="text-xs text-gray-500 uppercase font-bold">Recebimento</p>
                                         <div className="bg-gray-900 p-3 rounded-lg border border-gray-700">
                                            <p className="text-white text-sm font-bold">{salesPerson.bankName}</p>
                                            <p className="text-green-400 text-xs font-mono mt-1">Pix: {salesPerson.pixKey}</p>
                                         </div>
                                     </div>
                                 </div>
                             </div>
                        )}
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default SalesDashboardPage;

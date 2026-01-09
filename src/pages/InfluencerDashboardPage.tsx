import React, { useState, useEffect, useRef } from 'react';
import { Influencer } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import CampaignBanner from '../components/CampaignBanner';
import { 
    Home, Wallet, Settings, LogOut, ChevronDown, Bell, PlusCircle, 
    TrendingUp, ShoppingBag, Brain, PlayCircle, MessageCircle, X as XIcon, Menu, Link as LinkIcon
} from '../components/Icons';
import toast from 'react-hot-toast';

interface InfluencerDashboardPageProps {
    influencer: Influencer;
    onLogout: () => void;
}

type Tab = 'overview' | 'links' | 'marketplace' | 'financial' | 'mestre_ia_partner' | 'videos' | 'support';

const InfluencerDashboardPage: React.FC<InfluencerDashboardPageProps> = ({ influencer, onLogout }) => {
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [credits, setCredits] = useState(15); // Mock credits
    
    const profileMenuRef = useRef<HTMLDivElement>(null);

    // Close profile menu on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
                setIsProfileMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [profileMenuRef]);

    const MenuItems = () => (
        <>
            <button onClick={() => { setActiveTab('overview'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'overview' ? 'bg-brand-primary text-black font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <Home className="w-5 h-5" /> Visão Geral
            </button>
            <button onClick={() => { setActiveTab('links'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'links' ? 'bg-brand-primary text-black font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <LinkIcon className="w-5 h-5" /> Meus Links
            </button>
            <button onClick={() => { setActiveTab('marketplace'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'marketplace' ? 'bg-brand-primary text-black font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <ShoppingBag className="w-5 h-5" /> Novos Produtos
            </button>
            <button onClick={() => { setActiveTab('financial'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'financial' ? 'bg-brand-primary text-black font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <Wallet className="w-5 h-5" /> Financeiro
            </button>
            <button onClick={() => { setActiveTab('mestre_ia_partner'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'mestre_ia_partner' ? 'bg-purple-600 text-white font-bold shadow-lg shadow-purple-900/40' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <Brain className="w-5 h-5" /> Mestre IA <span className="ml-auto text-[9px] bg-black/30 px-2 py-0.5 rounded text-yellow-400">PRO</span>
            </button>
            <button onClick={() => { setActiveTab('videos'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'videos' ? 'bg-brand-primary text-black font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <PlayCircle className="w-5 h-5" /> Vídeos Educativos
            </button>
            <button onClick={() => { setActiveTab('support'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'support' ? 'bg-brand-primary text-black font-bold' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                <MessageCircle className="w-5 h-5" /> Suporte
            </button>
        </>
    );

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col md:flex-row">
            {/* Mobile Header */}
            <div className="md:hidden bg-gray-800 border-b border-gray-700 sticky top-0 z-30">
                <div className="p-4 flex items-center justify-between">
                     <div className="flex items-center gap-3 cursor-pointer" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                         <img src={influencer.photoURL || `https://i.pravatar.cc/150?u=${influencer.email}`} alt="Profile" className="w-10 h-10 rounded-full border-2 border-brand-primary"/>
                         <div>
                             <p className="font-bold text-white text-sm">@{influencer.displayName}</p>
                             <p className="text-[10px] text-gray-400 uppercase">Parceiro Influencer</p>
                         </div>
                         <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`}/>
                     </div>
                     <div className="bg-gray-900 px-3 py-1 rounded-full border border-gray-700 cursor-pointer hover:border-brand-primary transition-colors" onClick={() => setActiveTab('financial')}>
                         <span className="text-green-400 font-bold text-xs">R$ {influencer.totalEarnings.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                     </div>
                </div>

                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-gray-700 bg-gray-800">
                            <nav className="p-4 space-y-2">
                                <MenuItems />
                                <div className="h-px bg-gray-700 my-2"></div>
                                <button onClick={() => { setIsEditProfileOpen(true); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-700 hover:text-white transition-all">
                                    <Settings className="w-5 h-5" /> Editar Perfil
                                </button>
                                <button onClick={onLogout} className="w-full flex items-center justify-start px-4 py-3 gap-3 text-red-400 hover:text-white transition-colors">
                                    <LogOut className="w-5 h-5"/> Sair
                                </button>
                            </nav>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 bg-gray-800 border-r border-gray-700 flex-col z-20 h-screen sticky top-0">
                <div className="p-6 border-b border-gray-700">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-brand-primary/20 flex items-center justify-center border border-brand-primary/50">
                            <TrendingUp className="w-6 h-6 text-brand-primary"/>
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white leading-tight">Painel do Parceiro</h1>
                            <p className="text-xs text-gray-400">Influencer / Afiliado</p>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    <MenuItems />
                </nav>
            </aside>
            
            <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                <div className="flex flex-col md:flex-row justify-between items-center bg-gray-800/50 p-4 rounded-2xl border border-gray-700 mb-6 backdrop-blur-sm relative z-[100]">
                    <div className="relative" ref={profileMenuRef}>
                        <button className="flex items-center gap-4 hover:bg-gray-800 p-2 rounded-xl transition-colors" onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}>
                            <div className="relative">
                                <img src={influencer.photoURL || `https://i.pravatar.cc/150?u=${influencer.email}`} alt="Avatar" className="w-12 h-12 rounded-full border-2 border-brand-primary object-cover"/>
                                <div className="absolute -bottom-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-gray-900"></div>
                            </div>
                            <div className="text-left">
                                <h1 className="text-lg font-bold text-white flex items-center gap-2">@{influencer.displayName}<ChevronDown className="w-4 h-4 text-gray-400"/></h1>
                                <p className="text-xs text-gray-400">Parceiro Influencer</p>
                            </div>
                        </button>

                        <AnimatePresence>
                            {isProfileMenuOpen && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 mt-2 w-64 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden">
                                    <div className="p-2 border-b border-gray-700">
                                        <div className="px-4 py-2">
                                            <p className="text-white font-bold text-sm truncate">{influencer.displayName}</p>
                                            <p className="text-gray-500 text-xs truncate">{influencer.email}</p>
                                        </div>
                                    </div>
                                    <div className="p-2 space-y-1">
                                        <button onClick={() => { setActiveTab('overview'); setIsProfileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg flex items-center gap-2"><Home className="w-4 h-4"/> Visão Geral</button>
                                        <button onClick={() => { setActiveTab('financial'); setIsProfileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg flex items-center gap-2"><Wallet className="w-4 h-4"/> Financeiro</button>
                                        <button onClick={() => { setIsEditProfileOpen(true); setIsProfileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg flex items-center gap-2"><Settings className="w-4 h-4"/> Editar Perfil</button>
                                    </div>
                                    <div className="p-2 border-t border-gray-700 bg-gray-950">
                                        <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg flex items-center gap-2"><LogOut className="w-4 h-4"/> Sair</button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    
                    <div className="flex items-center gap-6 mt-4 md:mt-0">
                        <div className="text-right hidden sm:block">
                             <p className="text-brand-primary font-black text-sm tracking-wide">{credits} CRÉDITOS</p>
                             <p className="text-[10px] text-gray-400 uppercase font-bold">Créditos de Investimento</p>
                        </div>
                        <Button className="!py-1.5 !px-3 !text-xs !bg-brand-primary hover:!bg-yellow-400 text-black font-bold shadow-lg shadow-brand-primary/20 flex items-center gap-2" onClick={() => toast.success("Recarga de créditos em breve!")}>
                             <PlusCircle className="w-4 h-4"/> Comprar Créditos
                        </Button>
                        <div className="relative cursor-pointer group bg-gray-800 p-2 rounded-full border border-gray-700 hover:border-gray-500 transition-colors">
                            <Bell className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-gray-800 animate-pulse"></span>
                        </div>
                    </div>
                </div>

                <CampaignBanner user={influencer} />
                
                {/* Content Placeholder */}
                <div className="mt-8 text-center text-gray-500">
                    <p>Conteúdo da aba: {activeTab}</p>
                </div>

            </main>
        </div>
    );
};

export default InfluencerDashboardPage;
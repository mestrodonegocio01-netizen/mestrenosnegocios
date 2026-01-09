
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Added RefreshCw to imports
import { TrendingUp, ShoppingBag, Tiktok, Instagram, Facebook, Youtube, ArrowRight, ArrowLeft, Users, Activity, Search, Globe, CheckCircle, RefreshCw } from '../../../components/Icons';
import Card from '../../../components/Card';
import { getAppProducts } from '../../../services/mockFirebase';
import { AppProduct } from '../../../types';
import { LoadingSpinner } from '../../../components/LoadingSpinner';

// Tipagem para simulação de contas individuais
interface SocialAccount {
    id: string;
    username: string;
    followers: number;
    reach: number;
    growth: number;
    status: 'online' | 'offline';
}

export const SocialGrowthWidget: React.FC = () => {
    const [selectedProduct, setSelectedProduct] = useState('');
    const [view, setView] = useState<'platforms' | 'accounts'>('platforms');
    const [activePlatform, setActivePlatform] = useState<string | null>(null);
    const [products, setProducts] = useState<AppProduct[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAppProducts().then(prods => {
            setProducts(prods);
            if (prods.length > 0 && !selectedProduct) {
                setSelectedProduct(prods[0].name);
            }
            setLoading(false);
        });
    }, []);

    // Simulação de base de dados massiva (Gera contas para teste de escala)
    const allMockAccounts = useMemo(() => {
        const platforms = ['TikTok', 'Instagram', 'Facebook', 'YouTube', 'Kwai'];
        const accounts: Record<string, SocialAccount[]> = {};
        
        platforms.forEach(p => {
            // Gera entre 15 e 40 contas por plataforma para testar o scroll e layout
            accounts[p] = Array.from({ length: 25 }).map((_, i) => ({
                id: `${p}-${i}`,
                username: `@${selectedProduct.toLowerCase().replace(/\s+/g, '.')}_acc_${i+1}`,
                followers: Math.floor(Math.random() * 50000) + 1000,
                reach: Math.floor(Math.random() * 100000) + 5000,
                growth: +(Math.random() * 15).toFixed(1),
                status: Math.random() > 0.1 ? 'online' : 'offline'
            }));
        });
        return accounts;
    }, [selectedProduct]);

    // Cálculo dos Agregados (Visão Nível 1)
    const platformAggregates = useMemo(() => {
        // Fix: Explicitly cast accounts to SocialAccount[] to avoid 'unknown' type errors
        return Object.entries(allMockAccounts).map(([platform, accounts]) => {
            const accountList = accounts as SocialAccount[];
            return {
                platform,
                totalFollowers: accountList.reduce((acc, curr) => acc + curr.followers, 0),
                totalReach: accountList.reduce((acc, curr) => acc + curr.reach, 0),
                avgGrowth: +(accountList.reduce((acc, curr) => acc + curr.growth, 0) / accountList.length).toFixed(1),
                count: accountList.length
            };
        });
    }, [allMockAccounts]);

    const handlePlatformClick = (platform: string) => {
        setActivePlatform(platform);
        setView('accounts');
    };

    const getPlatformIcon = (platform: string, size = "w-5 h-5") => {
        switch (platform) {
            case 'TikTok': return <Tiktok className={`${size} text-white`} />;
            case 'Instagram': return <Instagram className={`${size} text-pink-500`} />;
            case 'Facebook': return <Facebook className={`${size} text-blue-500`} />;
            case 'YouTube': return <Youtube className={`${size} text-red-500`} />;
            case 'Kwai': return <span className={`${size} flex items-center justify-center font-black text-orange-500 bg-white rounded-full text-[10px]`}>K</span>;
            default: return <Globe className={`${size} text-gray-400`} />;
        }
    };

    const getPlatformColor = (platform: string) => {
        switch (platform) {
            case 'TikTok': return 'border-gray-600 bg-black';
            case 'Instagram': return 'border-pink-500/50 bg-gradient-to-tr from-yellow-900/20 via-pink-900/20 to-purple-900/20';
            case 'Facebook': return 'border-blue-500/50 bg-blue-900/20';
            case 'YouTube': return 'border-red-500/50 bg-red-900/20';
            case 'Kwai': return 'border-orange-500/50 bg-orange-900/20';
            default: return 'border-gray-700 bg-gray-800';
        }
    };

    if (loading) return <Card className="p-20 flex justify-center"><LoadingSpinner /></Card>;

    return (
        <Card className="p-6 border border-brand-primary/30 bg-gray-800 shadow-2xl relative overflow-hidden mb-8 min-h-[450px] flex flex-col">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            
            {/* Header com Seletor de Produto */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 relative z-10">
                <div className="flex items-center gap-3">
                    {view === 'accounts' ? (
                        <button 
                            onClick={() => setView('platforms')}
                            className="p-2 bg-gray-700 hover:bg-gray-600 rounded-xl text-white transition-colors border border-gray-600 shadow-lg"
                        >
                            <ArrowLeft className="w-5 h-5"/>
                        </button>
                    ) : (
                        <div className="p-2.5 bg-brand-primary/20 rounded-xl border border-brand-primary/30">
                            <TrendingUp className="w-6 h-6 text-brand-primary"/>
                        </div>
                    )}
                    <div>
                        <h3 className="text-xl font-black text-white uppercase tracking-tight">
                            {view === 'platforms' ? 'Monitoramento de Redes' : `Contas: ${activePlatform}`}
                        </h3>
                        <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mt-1">
                            {view === 'platforms' ? 'Agregado de Ativos por Plataforma' : `Listagem de contas conectadas ao produto`}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col w-full md:w-auto">
                    <label className="text-[10px] font-black text-brand-primary uppercase mb-1 ml-1 tracking-wider">Produto Selecionado</label>
                    <div className="relative min-w-[280px]">
                        <ShoppingBag className="w-4 h-4 text-brand-primary absolute left-3 top-3"/>
                        <select 
                            className="w-full bg-gray-900 border border-gray-600 rounded-lg py-2.5 pl-10 pr-4 text-white text-sm font-bold uppercase focus:border-brand-primary outline-none appearance-none cursor-pointer hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-50"
                            value={selectedProduct}
                            onChange={e => { setSelectedProduct(e.target.value); setView('platforms'); }}
                            disabled={view === 'accounts'}
                        >
                            {products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                        </select>
                        <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-3 pointer-events-none"/>
                    </div>
                </div>
            </div>

            <div className="flex-1 relative z-10 overflow-hidden flex flex-col">
                <AnimatePresence mode="wait">
                    {view === 'platforms' ? (
                        <motion.div 
                            key="platforms"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
                        >
                            {platformAggregates.map((agg) => (
                                <div 
                                    key={agg.platform}
                                    onClick={() => handlePlatformClick(agg.platform)}
                                    className={`p-5 rounded-[2rem] border-2 cursor-pointer transition-all hover:scale-[1.03] flex flex-col justify-between h-52 group ${getPlatformColor(agg.platform)}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="p-3 bg-gray-900/80 rounded-2xl border border-white/10 shadow-xl group-hover:border-white/30 transition-colors">
                                            {getPlatformIcon(agg.platform, "w-6 h-6")}
                                        </div>
                                        <span className="text-[10px] bg-green-500 text-black px-2 py-0.5 rounded-full font-black">+{agg.avgGrowth}%</span>
                                    </div>
                                    
                                    <div>
                                        <h4 className="text-white font-black text-lg uppercase tracking-tighter">{agg.platform}</h4>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-4">{agg.count} contas conectadas</p>
                                        
                                        <div className="grid grid-cols-2 gap-2 border-t border-white/5 pt-3">
                                            <div>
                                                <p className="text-[8px] text-gray-500 uppercase font-black">Followers</p>
                                                <p className="text-xs font-black text-white">{(agg.totalFollowers / 1000).toFixed(1)}k</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[8px] text-gray-500 uppercase font-black">Alcance</p>
                                                <p className="text-xs font-black text-brand-primary">{(agg.totalReach / 1000).toFixed(1)}k</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="accounts"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex flex-col h-full"
                        >
                            <div className="flex items-center justify-between mb-4 px-2">
                                <div className="flex items-center gap-2">
                                    {getPlatformIcon(activePlatform!, "w-4 h-4")}
                                    <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Total de 25 contas detectadas no Nexus</span>
                                </div>
                                <div className="relative">
                                    <Search className="w-3 h-3 absolute left-2.5 top-2.5 text-gray-500"/>
                                    <input className="bg-gray-900 border border-gray-700 rounded-lg pl-7 pr-3 py-1.5 text-[10px] text-white outline-none focus:border-brand-primary w-48" placeholder="Filtrar @usuario..." />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 min-h-[300px]">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 pb-4">
                                    {activePlatform && allMockAccounts[activePlatform].map((acc) => (
                                        <div key={acc.id} className="bg-gray-900/80 border border-gray-700 rounded-2xl p-4 hover:border-brand-primary/40 transition-all group relative">
                                            <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></div>
                                            
                                            <p className="text-white font-bold text-xs truncate mb-3" title={acc.username}>{acc.username}</p>
                                            
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center text-[10px]">
                                                    <span className="text-gray-500 font-bold uppercase">Seguidores</span>
                                                    <span className="text-white font-black">{acc.followers.toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-[10px]">
                                                    <span className="text-gray-500 font-bold uppercase">Alcance</span>
                                                    <span className="text-brand-primary font-black">{acc.reach.toLocaleString()}</span>
                                                </div>
                                                <div className="pt-2 border-t border-gray-800 flex justify-between items-center">
                                                    <span className="text-[9px] text-green-400 font-bold">+{acc.growth}%</span>
                                                    <button className="text-[9px] text-gray-600 hover:text-white font-black uppercase tracking-tighter">Detalhes</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Rodapé Informativo */}
            <div className="mt-4 pt-4 border-t border-gray-700/50 flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-widest relative z-10">
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><CheckCircle className="w-3 h-3 text-green-500"/> APIs Integradas</span>
                    {/* Fixed: RefreshCw was missing from imports */}
                    <span className="flex items-center gap-1.5"><RefreshCw className="w-3 h-3 text-brand-primary animate-spin-slow"/> Sincronização em tempo real</span>
                </div>
                {view === 'platforms' && (
                    <span>Clique em uma plataforma para ver as contas individuais</span>
                )}
            </div>
        </Card>
    );
};

// Adicionando o ícone ChevronDown que faltava no arquivo localmente ou importando
const ChevronDown: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m6 9 6 6 6-6"/>
    </svg>
);

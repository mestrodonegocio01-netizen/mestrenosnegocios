
import React, { useState, useMemo } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { Brain, Image, Film, Mic, DollarSign, Activity, Zap, RefreshCw, ArrowLeft, TrendingUp } from '../../../components/Icons';
import { motion, AnimatePresence } from 'framer-motion';
import { AiIntegration } from '../types';

const BRL_RATE = 5.52; // Câmbio simulado do dia

export const AiStatusDetail: React.FC<{ metrics: any[], aiIntegrations: AiIntegration[] }> = ({ metrics, aiIntegrations }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Mock data expansion for the integrations
    const integrationsWithData = useMemo(() => {
        return aiIntegrations.map(ai => ({
            ...ai,
            usage: {
                tokens: Math.floor(Math.random() * 5000000) + 1000000,
                requests: Math.floor(Math.random() * 50000) + 5000,
                costUSD: +(Math.random() * 150 + 20).toFixed(2)
            }
        }));
    }, [aiIntegrations]);

    const selectedProvider = integrationsWithData.find(ai => ai.id === selectedId);

    const formatBRL = (usd: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(usd * BRL_RATE);
    };

    const formatUSD = (usd: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(usd);
    };

    return (
        <div className="space-y-6">
            <AnimatePresence mode="wait">
                {!selectedId ? (
                    <motion.div 
                        key="list"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-6"
                    >
                        {/* Summary Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             {metrics.map((m, idx) => (
                                <div key={idx} className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-lg">
                                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{m.label}</span>
                                    <div className="flex justify-between items-center mt-1">
                                        <span className={`text-2xl font-black ${m.status === 'warning' ? 'text-yellow-400' : 'text-white'}`}>{m.value}{m.unit}</span>
                                        <StatusBadge status={m.status} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Comprehensive List of Integrated AIs */}
                        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-2xl">
                            <div className="p-4 bg-gray-900/50 border-b border-gray-700 flex justify-between items-center">
                                <h4 className="text-white font-bold flex items-center gap-2">
                                    <Brain className="w-5 h-5 text-brand-primary"/> Provedores Conectados (Hub de IA)
                                </h4>
                                <span className="text-[10px] text-gray-500 uppercase font-bold">Clique para detalhes de custo</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {integrationsWithData.map((ai) => (
                                    <button 
                                        key={ai.id} 
                                        onClick={() => setSelectedId(ai.id)}
                                        className="bg-gray-900 p-4 rounded-2xl border border-gray-600 hover:border-brand-primary/50 hover:bg-gray-800/50 transition-all text-left group"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-gray-800 rounded-lg border border-gray-700 group-hover:bg-brand-primary/10 transition-colors">
                                                    {ai.type.includes('image') ? <Image className="w-5 h-5 text-pink-400"/> :
                                                     ai.type.includes('video') ? <Film className="w-5 h-5 text-green-400"/> :
                                                     ai.type.includes('audio') ? <Mic className="w-5 h-5 text-blue-400"/> :
                                                     <Brain className="w-5 h-5 text-brand-primary"/>}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white text-sm group-hover:text-brand-primary transition-colors">{ai.name}</p>
                                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">{ai.api}</p>
                                                </div>
                                            </div>
                                            <span className={`w-2 h-2 rounded-full ${ai.status === 'online' ? 'bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]' : ai.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}`}></span>
                                        </div>
                                        
                                        <div className="space-y-2 border-t border-gray-800 pt-2 mt-2">
                                            <div className="flex justify-between text-[10px]">
                                                <span className="text-gray-500 uppercase font-bold">Uptime (24h)</span>
                                                <span className={`font-bold ${parseFloat(ai.uptime) > 99 ? 'text-green-400' : 'text-yellow-400'}`}>{ai.uptime}</span>
                                            </div>
                                            <div className="flex gap-1 mt-1 overflow-hidden">
                                                {ai.type.map((t: string) => (
                                                    <span key={t} className="text-[8px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700 uppercase font-black">{t}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="detail"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <button 
                            onClick={() => setSelectedId(null)}
                            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest"
                        >
                            <ArrowLeft className="w-4 h-4"/> Voltar à Listagem
                        </button>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Provedor Info */}
                            <Card className="p-6 bg-gray-800 border-gray-700 flex flex-col items-center text-center">
                                <div className="p-4 bg-gray-900 rounded-3xl border border-gray-700 mb-4 shadow-xl">
                                    {selectedProvider?.type.includes('image') ? <Image className="w-12 h-12 text-pink-400"/> :
                                     selectedProvider?.type.includes('video') ? <Film className="w-12 h-12 text-green-400"/> :
                                     selectedProvider?.type.includes('audio') ? <Mic className="w-12 h-12 text-blue-400"/> :
                                     <Brain className="w-12 h-12 text-brand-primary"/>}
                                </div>
                                <h3 className="text-2xl font-black text-white uppercase">{selectedProvider?.name}</h3>
                                <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">{selectedProvider?.api}</p>
                                
                                <div className="w-full mt-6 space-y-3">
                                    <div className="flex justify-between p-3 bg-gray-900 rounded-xl border border-gray-700">
                                        <span className="text-gray-500 text-xs font-bold uppercase">Status</span>
                                        <span className="text-green-400 text-xs font-black uppercase flex items-center gap-1"><Zap className="w-3 h-3"/> {selectedProvider?.status}</span>
                                    </div>
                                    <div className="flex justify-between p-3 bg-gray-900 rounded-xl border border-gray-700">
                                        <span className="text-gray-500 text-xs font-bold uppercase">Latência</span>
                                        <span className="text-white text-xs font-mono">{selectedProvider?.latency}</span>
                                    </div>
                                </div>
                            </Card>

                            {/* Detalhes Financeiros */}
                            <Card className="lg:col-span-2 p-6 bg-gray-800 border-gray-700 border-l-4 border-l-brand-primary">
                                <div className="flex justify-between items-center mb-8">
                                    <h4 className="text-white font-black uppercase tracking-tighter text-lg flex items-center gap-2">
                                        <DollarSign className="w-6 h-6 text-brand-primary"/> Volume de Uso e Custos Reais
                                    </h4>
                                    <span className="text-[10px] text-gray-500 bg-gray-900 px-2 py-1 rounded border border-gray-700 uppercase font-bold">Ciclo: Mensal</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className="bg-gray-900 p-5 rounded-2xl border border-gray-700 shadow-inner">
                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Custo Total (USD)</p>
                                        <h4 className="text-3xl font-black text-white">{formatUSD(selectedProvider?.usage?.costUSD || 0)}</h4>
                                        <div className="mt-4 flex items-center gap-2 text-[10px] text-gray-500">
                                            <Activity className="w-3 h-3"/> Faturamento Bruto Atribuído: $4.2k
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 p-5 rounded-2xl border border-brand-primary/20 shadow-inner relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-2 opacity-10"><RefreshCw className="w-12 h-12 text-brand-primary animate-spin-slow"/></div>
                                        <p className="text-brand-primary text-[10px] font-black uppercase tracking-widest mb-1">Conversão Estimada (BRL)</p>
                                        <h4 className="text-3xl font-black text-brand-primary">{formatBRL(selectedProvider?.usage?.costUSD || 0)}</h4>
                                        <p className="text-[9px] text-gray-500 mt-4 uppercase font-bold">Taxa Base: 1 USD = R$ {BRL_RATE.toFixed(2)}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-xs mb-1.5">
                                            <span className="text-gray-400 font-bold uppercase tracking-widest">Requisições (API Calls)</span>
                                            <span className="text-white font-black">{selectedProvider?.usage?.requests.toLocaleString()}</span>
                                        </div>
                                        <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                                            <div className="bg-blue-500 h-full w-[65%] shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-xs mb-1.5">
                                            <span className="text-gray-400 font-bold uppercase tracking-widest">Tokens / Processamento</span>
                                            <span className="text-white font-black">{(selectedProvider?.usage?.tokens || 0 / 1000000).toFixed(1)}M</span>
                                        </div>
                                        <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                                            <div className="bg-purple-500 h-full w-[42%] shadow-[0_0_8px_rgba(168,85,247,0.5)]"></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                                    <div className="flex items-center gap-2 text-yellow-500/80">
                                        <TrendingUp className="w-5 h-5"/>
                                        <span className="text-[10px] font-black uppercase tracking-widest">O ROI desta IA é de 14.5x</span>
                                    </div>
                                    <Button variant="secondary" className="!py-2 !text-[10px] font-black uppercase tracking-widest border-gray-600">
                                        Exportar Extrato Financeiro
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

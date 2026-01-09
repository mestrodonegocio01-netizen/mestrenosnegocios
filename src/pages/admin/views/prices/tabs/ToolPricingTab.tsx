
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Calculator, Search, Save, AlertTriangle, CheckCircle, Coins, DollarSign, RefreshCw, TrendingUp, Server, Brain, ShieldCheck, Zap, Box, Activity, Users, Mic, List, PlayCircle
} from '../../../../../components/Icons';
import { LoadingSpinner } from '../../../../../components/LoadingSpinner';
import { getToolCosts, saveToolCost } from '../../../../../services/mockFirebase';
import { ToolCost } from '../../../../../types';
import toast from 'react-hot-toast';
import { SYSTEM_MODULES, SystemToolExtended } from '../constants';
import Button from '../../../../../components/Button';
import { AICreditGate } from '../../../../../components/AICreditGate';

export const ToolPricingTab: React.FC = () => {
    const [tools, setTools] = useState<ToolCost[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [usdRate, setUsdRate] = useState(5.50); 
    const [isFetchingRate, setIsFetchingRate] = useState(false);
    const [isNexusActive, setIsNexusActive] = useState(true);
    const [creditValueBRL, setCreditValueBRL] = useState(1.00); 
    const [isSaving, setIsSaving] = useState(false);
    
    // State for Testing Gate
    const [testingGate, setTestingGate] = useState<{id: string, cost: number, name: string} | null>(null);

    const fetchRealUSD = async () => {
        setIsFetchingRate(true);
        try {
            const response = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL');
            const data = await response.json();
            const rate = parseFloat(data.USDBRL.bid);
            setUsdRate(rate);
            toast.success(`Dólar atualizado: R$ ${rate.toFixed(2)}`, { icon: '💵' });
        } catch (error) {
            toast.error("Erro ao buscar cotação.");
        } finally {
            setIsFetchingRate(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const savedCosts = await getToolCosts();
                const allTools: any[] = [];

                SYSTEM_MODULES.forEach((module) => {
                    module.tools.forEach((toolDef) => {
                        const savedTool = savedCosts.find(t => t.toolId === toolDef.id);
                        allTools.push({
                            toolId: toolDef.id,
                            toolName: toolDef.label,
                            costPerTask: savedTool ? savedTool.costPerTask : 5,
                            realCostEstimate: toolDef.costUSD,
                            baseUnit: toolDef.baseUnit,
                            billingType: toolDef.billingType,
                            description: toolDef.description
                        });
                    });
                });
                setTools(allTools);
                await fetchRealUSD();
            } catch (error) {
                toast.error("Erro ao carregar matriz financeira.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const formatBRL = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
    const formatUSD = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    const handleUpdateCost = (toolId: string, newCost: number) => {
        setTools(prev => prev.map(t => t.toolId === toolId ? { ...t, costPerTask: newCost } : t));
    };

    const handleSaveAll = async () => {
        setIsSaving(true);
        try {
            await Promise.all(tools.map(t => saveToolCost(t)));
            toast.success('Matriz de Preços Salva!');
        } catch (error) {
            toast.error('Erro ao salvar.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="animate-fade-in space-y-6">
             {/* Painel de Controle Superior */}
             <div className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] border border-brand-primary/20 p-6 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="flex flex-col xl:flex-row gap-8 items-center justify-between relative z-10">
                    <div className="flex gap-4 items-start">
                        <div className="p-4 bg-brand-primary/10 rounded-2xl border border-brand-primary/30 shadow-lg">
                            <Brain className={`w-10 h-10 ${isNexusActive ? 'text-brand-primary animate-pulse' : 'text-gray-500'}`}/>
                        </div>
                        <div>
                            <h4 className="text-white font-black text-2xl tracking-tighter uppercase flex items-center gap-2">
                                Nexus Financial Core
                                {isNexusActive && <span className="text-[10px] bg-brand-primary text-black px-2 py-0.5 rounded font-black">CONTROLE DE MARGEM</span>}
                            </h4>
                            <p className="text-sm text-gray-400 mt-1 max-w-md">Gerencie custos de API (Texto, Imagem, Voz) e defina sua margem de lucro por crédito.</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 w-full xl:w-auto bg-black/40 p-4 rounded-2xl border border-gray-700">
                        {/* Contador Total de Ferramentas */}
                        <div className="flex flex-col items-center sm:items-start border-r border-gray-700/50 pr-4 last:border-0">
                            <span className="text-[10px] text-gray-500 uppercase font-black mb-1">Módulos Ativos</span>
                            <div className="flex items-center gap-2">
                                <List className="w-4 h-4 text-brand-primary"/>
                                <span className="text-white font-black text-xl">{tools.length}</span>
                                <span className="text-[9px] text-gray-500 font-bold uppercase mt-1">Tools</span>
                            </div>
                        </div>
                        
                        <div className="flex flex-col items-center sm:items-start border-r border-gray-700/50 pr-4 last:border-0">
                            <span className="text-[10px] text-gray-500 uppercase font-black mb-1">Câmbio Base</span>
                            <div className="flex items-center gap-2">
                                <span className="text-green-500 font-bold">$1 = </span>
                                <input type="number" step="0.01" className="w-20 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 text-white font-mono text-sm" value={usdRate} onChange={e => setUsdRate(parseFloat(e.target.value) || 0)} />
                                <button onClick={fetchRealUSD} className="p-1 text-brand-primary hover:bg-gray-700 rounded"><RefreshCw className={`w-4 h-4 ${isFetchingRate ? 'animate-spin' : ''}`}/></button>
                            </div>
                        </div>
                        <div className="flex flex-col items-center sm:items-start border-r border-gray-700/50 pr-4 last:border-0">
                            <span className="text-[10px] text-gray-500 uppercase font-black mb-1">Custo do Crédito</span>
                            <div className="flex items-center gap-2">
                                <span className="text-brand-primary font-bold">R$ </span>
                                <input type="number" step="0.01" className="w-20 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 text-white font-mono text-sm" value={creditValueBRL} onChange={e => setCreditValueBRL(parseFloat(e.target.value) || 0)} />
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center border-r border-gray-700/50 pr-4">
                            <span className="text-[9px] text-brand-primary uppercase font-black mb-1">Proteção Nexus</span>
                            <button onClick={() => setIsNexusActive(!isNexusActive)} className={`w-full py-1.5 px-3 rounded-lg font-black text-[10px] transition-all flex items-center justify-center gap-2 ${isNexusActive ? 'bg-brand-primary text-black shadow-lg shadow-yellow-500/20' : 'bg-gray-800 text-gray-400'}`}>
                                {isNexusActive ? <ShieldCheck className="w-3 h-3"/> : <Zap className="w-3 h-3"/>} {isNexusActive ? 'LIGADA' : 'DESLIGADA'}
                            </button>
                        </div>
                        <div className="flex items-center">
                            <Button onClick={handleSaveAll} isLoading={isSaving} className="w-full !bg-green-600 font-black uppercase text-[10px] tracking-widest shadow-lg shadow-green-900/30">
                                <Save className="w-4 h-4 mr-2"/> SALVAR MATRIZ
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-500"/>
                    <input className="w-full bg-gray-800 border border-gray-700 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white focus:border-brand-primary outline-none shadow-xl transition-all" placeholder="Buscar ferramenta ou módulo..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                
                <div className="flex gap-2">
                    <div className="bg-purple-900/20 border border-purple-500/30 px-4 py-2 rounded-xl flex items-center gap-2">
                        <Mic className="w-4 h-4 text-purple-400"/>
                        <span className="text-[10px] font-bold text-white uppercase">Custos de Áudio IA Monitorados</span>
                    </div>
                </div>
            </div>

            {loading ? <div className="flex justify-center p-20"><LoadingSpinner size="lg"/></div> : (
                <div className="space-y-16 pb-32">
                    {SYSTEM_MODULES.map(module => {
                        const moduleTools = module.tools.filter(t => t.label.toLowerCase().includes(searchTerm.toLowerCase()) || module.label.toLowerCase().includes(searchTerm.toLowerCase()));
                        if (moduleTools.length === 0) return null;
                        return (
                            <div key={module.id} className="space-y-8">
                                <div className="flex items-center gap-4 px-2">
                                    <div className="p-2.5 bg-gray-800 rounded-2xl text-brand-primary border border-gray-700 shadow-lg">{module.icon}</div>
                                    <div><h3 className="text-2xl font-black text-white uppercase tracking-tighter">{module.label}</h3><p className="text-xs text-gray-500 font-medium">{module.description}</p></div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                                    {moduleTools.map(toolDef => {
                                        const toolState = tools.find(t => t.toolId === toolDef.id) || { costPerTask: 5 };
                                        const costBRL = toolDef.costUSD * usdRate;
                                        const revenueBRL = toolState.costPerTask * creditValueBRL;
                                        const profitBRL = revenueBRL - costBRL;
                                        const margin = revenueBRL > 0 ? (profitBRL / revenueBRL) * 100 : 0;
                                        const isLoss = profitBRL < 0;
                                        const isAudio = toolDef.id.includes('audio') || toolDef.id.includes('voice');

                                        return (
                                            <motion.div key={toolDef.id} className={`bg-gray-800 border rounded-[2.5rem] overflow-hidden transition-all duration-500 shadow-2xl relative ${isNexusActive && isLoss ? 'border-red-500 bg-red-900/10 shadow-red-900/20 ring-4 ring-red-500/20' : isAudio ? 'border-purple-500/40' : 'border-gray-700 hover:border-brand-primary/50'}`}>
                                                <div className="p-6 bg-gray-900/50 border-b border-gray-700 flex justify-between items-start">
                                                    <div className="flex-1 min-w-0 pr-4">
                                                        <h4 className="font-black text-white text-base leading-tight truncate" title={toolDef.label}>{toolDef.label}</h4>
                                                        <p className="text-[9px] text-gray-500 font-mono mt-1 uppercase tracking-widest">{toolDef.id}</p>
                                                    </div>
                                                    <div className={`p-2 rounded-xl flex-shrink-0 ${isAudio ? 'bg-purple-500/20 text-purple-400' : toolDef.billingType === 'monthly' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/10 text-green-400'}`}>{isAudio ? <Mic className="w-5 h-5"/> : <Box className="w-5 h-5"/>}</div>
                                                </div>
                                                <div className="p-6 space-y-6">
                                                    {toolDef.description && (
                                                        <p className="text-[10px] text-gray-400 leading-relaxed italic">"{toolDef.description}"</p>
                                                    )}
                                                    <div className="space-y-3">
                                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] flex items-center gap-2"><Activity className="w-3 h-3"/> Cobrança por Unidade</p>
                                                        <div className="bg-black/30 p-3 rounded-2xl border border-gray-700 flex justify-between items-center"><span className="text-[11px] text-white font-bold">{toolDef.baseUnit}</span><span className={`text-[9px] font-bold uppercase ${toolDef.billingType === 'monthly' ? 'text-blue-400' : 'text-gray-500'}`}>{toolDef.billingType === 'monthly' ? 'MENSALIDADE' : 'EXECUÇÃO'}</span></div>
                                                    </div>
                                                    <div className="space-y-3">
                                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] flex items-center gap-2"><Server className="w-3 h-3"/> Custo Real (API/Infra)</p>
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div className="bg-black/30 p-3 rounded-2xl border border-gray-700 text-center"><span className="text-[9px] text-gray-500 font-bold mb-1 block uppercase">USD ($)</span><span className="text-white font-mono font-black text-sm">{formatUSD(toolDef.costUSD)}</span></div>
                                                            <div className="bg-black/30 p-3 rounded-2xl border border-gray-700 text-center"><span className="text-[9px] text-gray-500 font-bold mb-1 block uppercase">BRL (R$)</span><span className="text-green-500/80 font-mono font-black text-sm">{formatBRL(costBRL)}</span></div>
                                                        </div>
                                                    </div>
                                                    <div className={`p-5 rounded-3xl border shadow-inner transition-colors ${isLoss ? 'bg-red-900/20 border-red-500/40' : 'bg-gray-900/80 border-brand-primary/20'}`}>
                                                        <div className="flex justify-between items-center mb-3">
                                                            <label className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isLoss ? 'text-red-400' : 'text-brand-primary'}`}><Coins className="w-3.5 h-3.5"/> Preço Aluno (Créditos)</label>
                                                            <div className={`flex items-center gap-2 px-2 py-1 rounded-lg border transition-all ${isLoss ? 'bg-red-900 border-red-500' : 'bg-gray-800 border-gray-700'}`}>
                                                                <input type="number" className="w-16 bg-transparent text-white font-black text-right outline-none text-base" value={toolState.costPerTask} onChange={(e) => handleUpdateCost(toolDef.id, parseFloat(e.target.value) || 0)} />
                                                                <span className="text-[9px] text-gray-500 font-black">CRÉD</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold border-t border-gray-800 pt-3">
                                                            <span>Receita Alvo Est.:</span>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-white bg-gray-800 px-2 py-0.5 rounded">{formatBRL(revenueBRL)}</span>
                                                                
                                                                {/* BOTÃO DE TESTE DE GATE */}
                                                                <button 
                                                                    onClick={() => setTestingGate({
                                                                        id: toolDef.id, 
                                                                        cost: toolState.costPerTask, 
                                                                        name: toolDef.label
                                                                    })}
                                                                    className="p-1.5 bg-gray-700 hover:bg-white hover:text-black rounded-lg transition-colors border border-gray-600"
                                                                    title="Simular Gate (Visão do Aluno)"
                                                                >
                                                                    <PlayCircle className="w-3 h-3"/>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className={`p-4 rounded-2xl border flex justify-between items-center shadow-lg ${!isLoss ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}><div className="flex flex-col"><span className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Lucro Líquido</span><span className={`font-black text-lg ${!isLoss ? 'text-green-400' : 'text-red-400'}`}>{formatBRL(profitBRL)}</span></div><div className="text-right flex flex-col"><span className="text-[9px] text-gray-500 uppercase font-black tracking-widest">Margem Real</span><span className={`font-black text-lg ${!isLoss ? 'text-green-400' : 'text-red-400'}`}>{margin.toFixed(0)}%</span></div></div>
                                                </div>
                                                <div className="h-1.5 w-full bg-gray-900/50"><motion.div className={`h-full ${!isLoss ? 'bg-green-500' : 'bg-red-500'} shadow-[0_0_10px_rgba(34,197,94,0.3)]`} initial={{ width: 0 }} animate={{ width: `${Math.max(5, Math.min(100, margin))}%` }} transition={{ duration: 1 }} /></div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            
            {/* Modal de Teste do Gate */}
            <AICreditGate 
                isOpen={!!testingGate}
                onClose={() => setTestingGate(null)}
                onConfirm={() => { toast.success("Gate validado com sucesso! Fluxo liberado."); setTestingGate(null); }}
                onOpenShop={() => { toast.success("Redirecionamento para Loja (Simulação)"); setTestingGate(null); }}
                toolId={testingGate?.id}
                cost={testingGate?.cost} // Pass explicit cost from input to test unsaved values
                balance={100} // Mock balance for admin testing
                title={`Teste: ${testingGate?.name}`}
                description="Visualização de teste do administrador. O valor exibido reflete a configuração atual."
            />
        </div>
    );
};

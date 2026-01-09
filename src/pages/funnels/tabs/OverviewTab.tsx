
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../../../components/Card';
import { Globe, Eye, TrendingUp, AlertTriangle, Rocket } from '../../../components/Icons';
import { PageItem } from '../types';
import Button from '../../../components/Button';
import { LeadModeModal } from '../modals/FunnelsModals';

interface Props {
    activePages: PageItem[];
}

export const OverviewTab: React.FC<Props> = ({ activePages }) => {
    const [showLeadMode, setShowLeadMode] = useState(false);

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 bg-gray-800 border-l-4 border-l-purple-500 h-full">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Globe className="w-5 h-5 text-purple-500"/> Páginas Ativas</h3>
                <div className="space-y-3">
                    {activePages.map((pg, i) => (
                        <div key={i} className="flex justify-between items-center bg-gray-900 p-3 rounded border border-gray-700">
                            <div>
                                <p className="text-white text-sm font-bold">{pg.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <a href={`https://${pg.url}`} target="_blank" className="text-xs text-blue-400 hover:underline">{pg.url}</a>
                                    <button onClick={() => setShowLeadMode(true)} className="text-gray-500 hover:text-white" title="Modo Lead"><Eye className="w-3 h-3"/></button>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] bg-gray-800 px-2 py-1 rounded text-gray-400 mb-1 block">{pg.type}</span>
                                <span className={`text-[10px] font-bold ${pg.status === 'active' ? 'text-green-400' : pg.status === 'archived' ? 'text-gray-500' : 'text-yellow-400'}`}>
                                    ● {pg.status === 'archived' ? 'ARQUIVADO' : pg.status.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <Card className="p-6 bg-gray-800 border-l-4 border-l-green-500 h-full">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-500"/> Performance do Funil</h3>
                <div className="space-y-4">
                    <div className="relative pt-4">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>Visitantes (12k)</span>
                            <span>Checkout (2.4k)</span>
                            <span>Venda (890)</span>
                        </div>
                        <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden flex">
                            <div className="bg-blue-500 h-full w-[20%]" title="Visitante -> Checkout"></div>
                            <div className="bg-green-500 h-full w-[37%]" title="Checkout -> Venda"></div>
                        </div>
                        <p className="text-center text-xs text-gray-500 mt-2">Funil de Conversão Global: <span className="text-white font-bold">7.4%</span></p>
                    </div>
                    <div className="bg-gray-900 p-3 rounded border border-gray-700">
                        <p className="text-xs text-gray-400 uppercase font-bold mb-1">Alertas do Otimizador</p>
                        <p className="text-sm text-yellow-400 flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> Checkout com abandono alto (60%)</p>
                        <p className="text-xs text-gray-500 mt-1">Ação sugerida: A IA criou uma nova página de recuperação.</p>
                    </div>
                    
                    <div className="bg-blue-900/20 p-3 rounded border border-blue-500/30 animate-fade-in">
                        <p className="text-xs text-blue-300 uppercase font-bold mb-1 flex items-center gap-1">
                            <Rocket className="w-3 h-3"/> Origem de Tráfego Inteligente
                        </p>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-white">Escala Viral (Orgânico -> Pago)</span>
                            <span className="text-green-400 font-bold">+150 Leads/h</span>
                        </div>
                        <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden">
                            <div className="bg-blue-500 h-full w-[65%] animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </Card>

            <LeadModeModal isOpen={showLeadMode} onClose={() => setShowLeadMode(false)} title="Página Vendas Exemplo" />
        </motion.div>
    );
};

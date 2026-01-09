
import React, { useState } from 'react';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import { ShieldCheck, Download, Activity, BarChart3, Trophy, X as XIcon } from '../../../components/Icons';
import { motion } from 'framer-motion';
import RankingSection from '../../../components/RankingSection';

const ProductivityView: React.FC = () => { 
    // Mock Data for Support Team
    const supportStats = [
        { name: 'Ana Clara', calls: 842, resolved: '92%', logged: '184h 32m', avgTime: '3 min 12s', sat: 4.92, stars: 5 },
        { name: 'Pedro Suporte', calls: 618, resolved: '88%', logged: '176h 10m', avgTime: '4 min 51s', sat: 4.76, stars: 4 },
        { name: 'Mariana', calls: 312, resolved: '85%', logged: '98h 45m', avgTime: '6 min 03s', sat: 4.68, stars: 4 },
        { name: 'Lucas', calls: 75, resolved: '81%', logged: '42h 18m', avgTime: '8 min 27s', sat: 4.55, stars: 4 },
    ];

    const [viewingAgent, setViewingAgent] = useState<any>(null);

    return ( 
        <div className="space-y-8 animate-fade-in"> 
            <Card className="p-6 border border-gray-700 bg-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <ShieldCheck className="w-6 h-6 text-brand-primary"/> RANKING DE PRODUTIVIDADE DA EQUIPE DE SUPORTE
                        </h2>
                        <p className="text-gray-400 text-sm mt-1">Métricas detalhadas de atendimento e satisfação.</p>
                    </div>
                    <Button variant="secondary" className="!py-2 !text-xs flex items-center gap-2">
                        <Download className="w-4 h-4"/> EXPORTAR RELATÓRIO COMPLETO (PDF/CSV)
                    </Button>
                </div>

                <div className="bg-gray-900/50 rounded-xl border border-gray-700 p-4 mb-8">
                    <h3 className="text-sm font-bold text-gray-300 uppercase mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4"/> Resumo geral da equipe
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center md:text-left">
                        <div className="border-r border-gray-700/50 pr-4 last:border-0">
                            <p className="text-xs text-gray-500 font-bold uppercase">Atendentes ativos</p>
                            <p className="text-xl font-black text-white">6</p>
                        </div>
                        <div className="border-r border-gray-700/50 pr-4 last:border-0">
                            <p className="text-xs text-gray-500 font-bold uppercase">Chamados totais</p>
                            <p className="text-2xl font-bold text-white">1.847</p>
                        </div>
                        <div className="border-r border-gray-700/50 pr-4 last:border-0">
                            <p className="text-xs text-gray-500 font-bold uppercase">Tempo médio resp.</p>
                            <p className="text-xl font-black text-blue-400">4 min 28s</p>
                        </div>
                        <div className="border-r border-gray-700/50 pr-4 last:border-0">
                            <p className="text-xs text-gray-500 font-bold uppercase">Satisfação média</p>
                            <div className="flex items-center justify-center md:justify-start gap-2">
                                <p className="text-xl font-black text-yellow-400">4,81</p>
                                <span className="text-[10px] text-gray-400">/ 5,00 ★★★★★</span>
                            </div>
                        </div>
                        <div className="col-span-2 md:col-span-4 border-t border-gray-700/50 pt-4 mt-2 flex justify-between items-center">
                             <p className="text-xs text-gray-400">Taxa de resolução no primeiro contato: <span className="text-green-400 font-bold">89,4%</span></p>
                        </div>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase">
                        <BarChart3 className="w-4 h-4 text-purple-500"/> Gráficos de Desempenho
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-4 flex flex-col h-48">
                            <p className="text-xs text-gray-500 font-bold uppercase mb-2 text-center">Chamados por dia</p>
                            <div className="flex-1 flex items-end justify-between gap-1 px-2">
                                {[40, 65, 45, 80, 55, 90, 70].map((h, idx) => (
                                    <div key={idx} className="w-full bg-blue-500/40 hover:bg-blue-500 transition-colors rounded-t" style={{ height: `${h}%` }}></div>
                                ))}
                            </div>
                            <div className="flex justify-between text-[10px] text-gray-500 mt-1 px-1">
                                <span>Seg</span><span>Dom</span>
                            </div>
                        </div>

                        <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-4 flex flex-col h-48 justify-center">
                            <p className="text-xs text-gray-500 font-bold uppercase mb-3 text-center">Tempo logado (h)</p>
                            <div className="space-y-2 w-full">
                                {supportStats.slice(0,4).map((s, i) => (
                                    <div key={i} className="flex items-center text-xs gap-2">
                                        <span className="text-gray-400 w-16 truncate text-right">{s.name.split(' ')[0]}</span>
                                        <div className="flex-1 bg-gray-700 rounded-full h-2 overflow-hidden">
                                            <div className="bg-green-500 h-full" style={{ width: `${(parseInt(s.logged)/200)*100}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-4 flex flex-col items-center justify-center h-48">
                            <p className="text-xs text-gray-500 font-bold uppercase mb-2">Satisfação Média</p>
                            <div className="relative w-24 h-24 rounded-full border-8 border-yellow-500 border-t-yellow-200 border-l-yellow-500 flex items-center justify-center shadow-lg">
                                <span className="text-xl font-bold text-white">4.8</span>
                            </div>
                            <div className="flex gap-3 mt-3 text-[10px] text-gray-400">
                                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Promotores</span>
                                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-200"></div> Neutros</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-0 overflow-x-auto">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase">
                        <Trophy className="w-4 h-4 text-yellow-500"/> Ranking de produtividade (últimos 30 dias)
                    </h3>
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-700 text-gray-300 text-xs uppercase font-bold">
                            <tr>
                                <th className="px-4 py-3 rounded-tl-lg">#</th>
                                <th className="px-4 py-3">Atendente</th>
                                <th className="px-4 py-3 text-center">Chamados</th>
                                <th className="px-4 py-3 text-center">Resolvidos</th>
                                <th className="px-4 py-3 text-center">Tempo Logado</th>
                                <th className="px-4 py-3 text-center">Méd./Resp</th>
                                <th className="px-4 py-3 text-center">Satisfação</th>
                                <th className="px-4 py-3 text-right rounded-tr-lg">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700 bg-gray-900/30">
                            {supportStats.map((agent, i) => (
                                <tr key={i} className="hover:bg-gray-700/30 transition-colors">
                                    <td className="px-4 py-3 font-bold text-white">{i + 1}</td>
                                    <td className="px-4 py-3 text-white font-medium">{agent.name}</td>
                                    <td className="px-4 py-3 text-center text-gray-300">{agent.calls}</td>
                                    <td className="px-4 py-3 text-center text-green-400 font-bold">{agent.resolved}</td>
                                    <td className="px-4 py-3 text-center text-gray-300">{agent.logged}</td>
                                    <td className="px-4 py-3 text-center text-blue-300">{agent.avgTime}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="font-bold text-white mr-1">{agent.sat}</span>
                                        <span className="text-yellow-400 text-xs">{'★'.repeat(agent.stars)}{'☆'.repeat(5-agent.stars)}</span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button 
                                            onClick={() => setViewingAgent(agent)} 
                                            className="text-xs font-bold text-brand-primary hover:text-yellow-300 hover:underline"
                                        >
                                            [Ver detalhes]
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <RankingSection title="Rankings de Produtividade (Tempo Real)" />

            {viewingAgent && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[70] p-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }} 
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gray-800 w-full max-w-md rounded-xl border border-gray-700 shadow-2xl p-6"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center font-bold text-xl text-white">
                                    {viewingAgent.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">{viewingAgent.name}</h3>
                                    <p className="text-sm text-gray-400">Agente de Suporte</p>
                                </div>
                            </div>
                            <button onClick={() => setViewingAgent(null)}><XIcon className="w-6 h-6 text-gray-400 hover:text-white"/></button>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-gray-500 text-xs font-bold uppercase">Chamados</p>
                                    <p className="text-xl font-bold text-white">{viewingAgent.calls}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 text-xs font-bold uppercase">Resolvidos</p>
                                    <p className="text-xl font-bold text-green-400">{viewingAgent.resolved}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 text-xs font-bold uppercase">Tempo Logado</p>
                                    <p className="text-white">{viewingAgent.logged}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 text-xs font-bold uppercase">Média/Resp</p>
                                    <p className="text-blue-400">{viewingAgent.avgTime}</p>
                                </div>
                            </div>
                            
                            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                                <p className="text-gray-500 text-xs font-bold uppercase mb-2">Satisfação (NPS)</p>
                                <div className="flex items-center gap-3">
                                    <span className="text-3xl font-black text-yellow-400">{viewingAgent.sat}</span>
                                    <div className="flex flex-col">
                                        <span className="text-yellow-400 text-sm flex">{'★'.repeat(viewingAgent.stars)}{'☆'.repeat(5-viewingAgent.stars)}</span>
                                        <span className="text-gray-500 text-xs">Baseado em avaliações recentes</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button onClick={() => setViewingAgent(null)} className="w-full">Fechar</Button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div> 
    ); 
};

export default ProductivityView;

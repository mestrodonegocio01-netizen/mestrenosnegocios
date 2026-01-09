
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import Card from '../../../components/Card';
import { 
    TrendingUp, BarChart3, DollarSign, Target, CheckCircle, 
    Zap, Brain, Trophy, Activity,
    BookOpen, ShieldCheck,
    ArrowRight, ArrowLeft, Download
} from '../../../components/Icons';
import { useAlunoData } from '../../../hooks/useAlunoData';
import Button from '../../../components/Button';
import toast from 'react-hot-toast';
import { Student } from '../../../types';

interface MeusResultadosProps {
    onBack?: () => void;
    studentOverride?: Student; // Permite que o suporte passe um aluno específico
}

export const MeusResultados: React.FC<MeusResultadosProps> = ({ onBack, studentOverride }) => {
    const { student: authStudent } = useAlunoData();
    
    // Usa o override se fornecido (visão suporte), caso contrário usa o logado
    const student = studentOverride || authStudent;
    
    const stats = useMemo(() => {
        if (!student) return null;
        
        const totalAiActions = student.nexusActionPlan?.length || 0;
        const completedAiActions = student.nexusActionPlan?.filter(a => a.status === 'completed').length || 0;
        const aiExecutionRate = totalAiActions > 0 ? Math.round((completedAiActions / totalAiActions) * 100) : 0;

        const creditPurchasesTotal = student.walletTransactions
            ?.filter(tx => tx.type === 'purchase')
            .reduce((acc, tx) => acc + (tx.amount), 0) || 0;

        const totalInvestment = (student.purchaseValue || 0) + (creditPurchasesTotal * 1.00); 
        const totalRevenue = student.incomeHistory?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
        const roi = totalInvestment > 0 ? ((totalRevenue - totalInvestment) / totalInvestment) * 100 : 0;
        
        const totalLessons = 64; 
        const completedLessonsCount = student.completedLessons?.length || 0;
        const trainingProgress = Math.round((completedLessonsCount / totalLessons) * 100);

        const postingConsistency = Math.min(100, Math.round(((student.gamification?.totalVerifiedPosts || 0) / 2250) * 100));

        return {
            totalInvestment,
            totalRevenue,
            roi,
            trainingProgress,
            aiExecutionRate,
            postingConsistency,
            totalSales: student.incomeHistory?.length || 0,
            verifiedPosts: student.gamification?.totalVerifiedPosts || 0,
            benchmarks: {
                avgAiExecution: 85,
                avgPosting: 90,
                avgTraining: 95
            }
        };
    }, [student]);

    if (!stats) return null;

    const CircularProgress = ({ percent, label, icon: Icon, color, sublabel }: { percent: number, label: string, icon: any, color: string, sublabel?: string }) => (
        <div className="flex flex-col items-center gap-3">
            <div className="relative w-28 h-28 md:w-36 md:h-36">
                <svg className="w-full h-full transform -rotate-90">
                    <circle cx="50%" cy="50%" r="42%" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-gray-800" />
                    <motion.circle
                        cx="50%" cy="50%" r="42%"
                        stroke="currentColor" strokeWidth="10"
                        fill="transparent"
                        strokeDasharray="264"
                        strokeDashoffset={264 - (264 * percent) / 100}
                        animate={{ strokeDashoffset: 264 - (264 * percent) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className={color}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Icon className={`w-6 h-6 md:w-8 md:h-8 ${color} mb-1`} />
                    <span className="text-xl md:text-2xl font-black text-white leading-none">{percent}%</span>
                </div>
            </div>
            <div className="text-center">
                <p className="text-[10px] md:text-xs font-black text-white uppercase tracking-widest">{label}</p>
                {sublabel && <p className="text-[9px] text-gray-500 mt-1 font-bold">{sublabel}</p>}
            </div>
        </div>
    );

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8 pb-20"
        >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    {onBack && (
                        <button onClick={onBack} className="p-2 hover:bg-gray-800 rounded-xl text-gray-400 transition-colors border border-gray-700">
                            <ArrowLeft className="w-6 h-6"/>
                        </button>
                    )}
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                            Performance <span className="text-brand-primary">50X</span>
                        </h1>
                        <p className="text-gray-400 text-sm">Auditoria de resultados e engajamento do usuário.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                     <div className="bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-xl flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-green-500" />
                        <span className="text-xs font-bold text-green-400 uppercase tracking-widest">Auditoria Nexus Ativa</span>
                    </div>
                </div>
            </div>

            <Card className="p-8 bg-gray-800/40 border-gray-700 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="flex items-center gap-2 mb-8 border-b border-gray-700 pb-4">
                    <Target className="w-5 h-5 text-brand-primary"/>
                    <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em]">Índices de Aproveitamento & Dedicação</h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
                    <CircularProgress 
                        percent={stats.trainingProgress} 
                        label="Estudo Teórico" 
                        sublabel="Aulas Concluídas"
                        icon={BookOpen} 
                        color="text-blue-500" 
                    />
                    <CircularProgress 
                        percent={stats.aiExecutionRate} 
                        label="Execução IA" 
                        sublabel="Sugestões Aplicadas"
                        icon={Brain} 
                        color="text-purple-500" 
                    />
                    <CircularProgress 
                        percent={stats.postingConsistency} 
                        label="Consistência" 
                        sublabel="Volume de Postagens"
                        icon={Activity} 
                        color="text-orange-500" 
                    />
                    <CircularProgress 
                        percent={stats.roi > 0 ? 100 : 0} 
                        label="Sucesso Financeiro" 
                        sublabel="Vendas Realizadas"
                        icon={DollarSign} 
                        color="text-green-500" 
                    />
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-8 border-2 border-brand-primary/20 bg-gray-900 shadow-xl relative overflow-hidden">
                    <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex flex-col h-full">
                        <div className="mb-8">
                            <h3 className="text-2xl font-black text-white uppercase mb-2 flex items-center gap-2">
                                <Trophy className="w-8 h-8 text-brand-primary" /> Trilha do Sucesso (Nexus Intelligence)
                            </h3>
                            <p className="text-gray-400 text-sm">Comparativo de performance em relação aos alunos do Top 1%.</p>
                        </div>
                        
                        <div className="space-y-8 flex-1">
                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold text-gray-300 uppercase">Execução das Dicas de IA</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase">USUÁRIO: <span className="text-brand-primary">{stats.aiExecutionRate}%</span> vs TOP: <span className="text-green-500">{stats.benchmarks.avgAiExecution}%</span></span>
                                </div>
                                <div className="h-7 w-full bg-gray-800 rounded-full overflow-hidden flex relative border border-gray-700">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stats.aiExecutionRate}%` }}
                                        className="h-full bg-brand-primary z-10 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                                    />
                                    <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-green-500 z-20 flex items-center" style={{ left: `${stats.benchmarks.avgAiExecution}%` }}>
                                        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-black text-white uppercase bg-green-600 px-2 py-0.5 rounded shadow-sm border border-green-400">Meta Elite</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold text-gray-300 uppercase">Consistência Diária</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase">USUÁRIO: <span className="text-brand-primary">{stats.postingConsistency}%</span> vs TOP: <span className="text-green-500">{stats.benchmarks.avgPosting}%</span></span>
                                </div>
                                <div className="h-7 w-full bg-gray-800 rounded-full overflow-hidden flex relative border border-gray-700">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stats.postingConsistency}%` }}
                                        className="h-full bg-brand-primary z-10 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                                    />
                                    <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-green-500 z-20 flex items-center" style={{ left: `${stats.benchmarks.avgPosting}%` }}>
                                        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-black text-white uppercase bg-green-600 px-2 py-0.5 rounded shadow-sm border border-green-400">Meta Elite</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 p-4 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl">
                             <p className="text-xs text-brand-primary leading-relaxed font-bold">
                                <Zap className="w-4 h-4 inline mr-2"/>
                                Insight Nexus: A consistência atual está {(stats.postingConsistency < stats.benchmarks.avgPosting) ? 'abaixo' : 'acima'} da curva de escala acelerada.
                             </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6 bg-gray-800 border-gray-700 flex flex-col justify-between shadow-lg">
                    <div>
                        <h3 className="text-sm font-bold text-white uppercase mb-6 flex items-center gap-2 border-b border-gray-700 pb-3">
                            <DollarSign className="w-4 h-4 text-green-400"/> Status de Retorno
                        </h3>
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-400 font-bold uppercase">Receita Bruta</span>
                                <span className="text-xl font-black text-green-400">R$ {stats.totalRevenue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-400 font-bold uppercase">Investimento Total</span>
                                <span className="text-sm font-bold text-white">R$ {stats.totalInvestment.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="pt-4 border-t border-gray-700 flex justify-between items-center">
                                <span className="text-xs text-gray-400 font-bold uppercase">ROI Real</span>
                                <span className={`text-2xl font-black ${stats.roi > 0 ? 'text-green-400' : 'text-gray-600'}`}>{stats.roi.toFixed(0)}%</span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6">
                        <Button className="w-full !py-3 !bg-brand-primary text-black font-black uppercase text-xs shadow-xl" onClick={() => toast.success("Relatório gerado!")}>
                            <Download className="w-4 h-4 mr-2"/> BAIXAR RELATÓRIO
                        </Button>
                    </div>
                </Card>
            </div>
        </motion.div>
    );
};


import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import { 
    TrendingUp, BarChart3, DollarSign, Target, CheckCircle, 
    Zap, Brain, Star, Rocket, Trophy, Clock, Share2, 
    ArrowLeft, ShoppingBag, Users, Activity,
    BookOpen, Layers, MousePointer, ShieldCheck,
    ArrowRight, Download
} from '../../../components/Icons';
import { useAlunoData } from '../../../hooks/useAlunoData';

interface MeusResultadosProps {
    onBack: () => void;
}

export const MeusResultados: React.FC<MeusResultadosProps> = ({ onBack }) => {
    const { student } = useAlunoData();
    
    const stats = useMemo(() => {
        if (!student) return null;
        
        // 1. Métricas de Execução IA (Nexus Action Plan)
        const totalAiActions = student.nexusActionPlan?.length || 0;
        const completedAiActions = student.nexusActionPlan?.filter(a => a.status === 'completed').length || 0;
        const aiExecutionRate = totalAiActions > 0 ? Math.round((completedAiActions / totalAiActions) * 100) : 0;

        // 2. Métricas Financeiras
        const currentBalance = (student as any).creditBalance || 0;
        const totalInvestment = (student.purchaseValue || 0) + (50 - currentBalance) * 1;
        const totalRevenue = student.incomeHistory?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
        const roi = totalInvestment > 0 ? ((totalRevenue - totalInvestment) / totalInvestment) * 100 : 0;
        
        // 3. Progresso Técnico (Aulas)
        const totalLessons = 64; 
        const completedLessonsCount = student.completedLessons?.length || 0;
        const trainingProgress = Math.round((completedLessonsCount / totalLessons) * 100);

        // 4. Consistência de Postagens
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
            // Benchmarks (Top 1% Students)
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
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-800 rounded-xl text-gray-400 transition-colors border border-gray-700">
                        <ArrowLeft className="w-6 h-6"/>
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                            Resultados <span className="text-brand-primary">Reais</span>
                        </h1>
                        <p className="text-gray-400 text-sm">Onde a sua dedicação se transforma em lucro.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                     <div className="bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-xl flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-green-500" />
                        <span className="text-xs font-bold text-green-400 uppercase tracking-widest">Auditoria Nexus Ativa</span>
                    </div>
                </div>
            </div>

            {/* SEÇÃO 1: Os 4 Pilares da Dedicação */}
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

            {/* SEÇÃO 2: COMPARATIVO COM TOP ALUNOS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-8 border-2 border-brand-primary/20 bg-gray-900 shadow-xl relative overflow-hidden">
                    <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex flex-col h-full">
                        <div className="mb-8">
                            <h3 className="text-2xl font-black text-white uppercase mb-2 flex items-center gap-2">
                                <Trophy className="w-8 h-8 text-brand-primary" /> Trilha do Sucesso (Nexus Intelligence)
                            </h3>
                            <p className="text-gray-400 text-sm">O Nexus analisou o comportamento dos alunos que faturam +R$ 10.000/mês. Veja como você está em relação a eles:</p>
                        </div>
                        
                        <div className="space-y-8 flex-1">
                            {/* Bar 1: Execução IA */}
                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold text-gray-300 uppercase">Execução das Dicas de IA</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase">VOCÊ: <span className="text-brand-primary">{stats.aiExecutionRate}%</span> vs TOP: <span className="text-green-500">{stats.benchmarks.avgAiExecution}%</span></span>
                                </div>
                                <div className="h-7 w-full bg-gray-800 rounded-full overflow-hidden flex relative border border-gray-700">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stats.aiExecutionRate}%` }}
                                        className="h-full bg-brand-primary z-10 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                                    />
                                    <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-green-500 z-20 flex items-center" style={{ left: `${stats.benchmarks.avgAiExecution}%` }}>
                                        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-black text-white uppercase bg-green-600 px-2 py-0.5 rounded shadow-sm border border-green-400">Meta Top 1%</span>
                                    </div>
                                </div>
                            </div>

                            {/* Bar 2: Consistência de Postagens */}
                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold text-gray-300 uppercase">Consistência Diária</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase">VOCÊ: <span className="text-brand-primary">{stats.postingConsistency}%</span> vs TOP: <span className="text-green-500">{stats.benchmarks.avgPosting}%</span></span>
                                </div>
                                <div className="h-7 w-full bg-gray-800 rounded-full overflow-hidden flex relative border border-gray-700">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stats.postingConsistency}%` }}
                                        className="h-full bg-brand-primary z-10 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                                    />
                                    <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-green-500 z-20 flex items-center" style={{ left: `${stats.benchmarks.avgPosting}%` }}>
                                        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-black text-white uppercase bg-green-600 px-2 py-0.5 rounded shadow-sm border border-green-400">Meta Top 1%</span>
                                    </div>
                                </div>
                            </div>

                             {/* Bar 3: Estudo do Método */}
                             <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold text-gray-300 uppercase">Domínio do Método (Aulas)</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase">VOCÊ: <span className="text-brand-primary">{stats.trainingProgress}%</span> vs TOP: <span className="text-green-500">{stats.benchmarks.avgTraining}%</span></span>
                                </div>
                                <div className="h-7 w-full bg-gray-800 rounded-full overflow-hidden flex relative border border-gray-700">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stats.trainingProgress}%` }}
                                        className="h-full bg-brand-primary z-10 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                                    />
                                    <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-green-500 z-20 flex items-center" style={{ left: `${stats.benchmarks.avgTraining}%` }}>
                                        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[8px] font-black text-white uppercase bg-green-600 px-2 py-0.5 rounded shadow-sm border border-green-400">Meta Top 1%</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 p-4 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl">
                             <p className="text-xs text-brand-primary leading-relaxed font-bold">
                                <Zap className="w-4 h-4 inline mr-2"/>
                                Dica do Nexus: Alunos que mantêm a "Execução IA" acima de 80% atingem a primeira venda 3x mais rápido. Seu foco hoje deve ser concluir as missões amarelas.
                             </p>
                        </div>
                    </div>
                </Card>

                {/* Resumo Financeiro Curto */}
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
                                <span className="text-xs text-gray-400 font-bold uppercase">Investimento</span>
                                <span className="text-sm font-bold text-white">R$ {stats.totalInvestment.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="pt-4 border-t border-gray-700 flex justify-between items-center">
                                <span className="text-xs text-gray-400 font-bold uppercase">ROI Real</span>
                                <span className={`text-2xl font-black ${stats.roi > 0 ? 'text-green-400' : 'text-gray-600'}`}>{stats.roi.toFixed(0)}%</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-auto pt-6">
                        <Button 
                            className="w-full !py-3 !text-xs font-black uppercase tracking-widest bg-gray-700 hover:bg-gray-600"
                            onClick={() => {
                                toast("Redirecionando para Financeiro...");
                            }}
                        >
                            Ver Extrato Detalhado
                        </Button>
                    </div>
                </Card>
            </div>

            {/* Estudos de Caso */}
            <div className="space-y-4">
                <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Users className="w-6 h-6 text-brand-primary"/> Estude quem já chegou lá
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { title: "Caso 1: Escala no Kwai", desc: "Como este aluno bateu R$ 15k/mês mantendo 90% de consistência de posts.", tags: ["Consistência", "Kwai"], color: "border-orange-500/30" },
                        { title: "Caso 2: Otimização c/ IA", desc: "Este aluno reduziu o CPA em 50% aplicando 100% das dicas do Nexus.", tags: ["Execução IA", "CPA"], color: "border-purple-500/30" },
                        { title: "Caso 3: Funil de Elite", desc: "A estratégia usada para converter leads frios no High Ticket sem aparecer.", tags: ["Funil", "WhatsApp"], color: "border-blue-500/30" }
                    ].map((item, idx) => (
                        <Card key={idx} className={`p-5 bg-gray-800/50 border ${item.color} hover:bg-gray-800 transition-all cursor-pointer group`}>
                            <div className="flex gap-2 mb-3">
                                {item.tags.map(t => <span key={t} className="text-[8px] bg-gray-900 text-gray-400 px-2 py-0.5 rounded-full border border-gray-700 font-bold uppercase">{t}</span>)}
                            </div>
                            <h4 className="text-white font-bold text-sm mb-2 group-hover:text-brand-primary transition-colors">{item.title}</h4>
                            <p className="text-xs text-gray-400 leading-relaxed mb-4">{item.desc}</p>
                            <button className="text-[10px] font-black text-brand-primary uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                Ver Trilha <ArrowRight className="w-3 h-3"/>
                            </button>
                        </Card>
                    ))}
                </div>
            </div>

            {/* CTA Final */}
            <div className="flex flex-col items-center justify-center pt-6 border-t border-gray-800 gap-4">
                <p className="text-gray-500 text-xs italic text-center max-w-lg">
                    "O Nexus monitora sua evolução e identifica padrões. Quanto maior seu índice de execução, mais rápido o algoritmo aprende a te entregar resultados."
                </p>
                <div className="flex gap-4 w-full max-w-md">
                     <Button 
                        className="flex-1 !py-3 !bg-white !text-black font-black uppercase text-xs rounded-xl flex items-center justify-center gap-2 shadow-xl hover:scale-105 transition-transform"
                        onClick={() => toast.success("Gerando PDF de Performance...")}
                    >
                        <Download className="w-4 h-4" /> Baixar Meu Relatório
                    </Button>
                    <Button 
                        className="flex-1 !py-3 !bg-brand-primary !text-black font-black uppercase text-xs rounded-xl flex items-center justify-center gap-2 shadow-xl hover:scale-105 transition-transform"
                        onClick={() => {
                            toast("Abrindo Mestre IA...");
                        }}
                    >
                        <Brain className="w-4 h-4" /> Próxima Missão IA
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};

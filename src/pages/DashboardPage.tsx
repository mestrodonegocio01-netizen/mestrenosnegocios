
import React, { useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input'; // Added Import
import { PlusCircle, Clock, CheckCircle, BarChart3, Trophy, ShoppingBag, BookOpen, MessageSquare, Users, Star, Home, Crown, Zap, LockClosed, ArrowRight, Sparkles, Bot, AlertTriangle, Target, DollarSign, X as XIcon, RefreshCw } from '../components/Icons';
import toast from 'react-hot-toast';
import { StudentPage } from '../App';
import DailyCheckinModal from '../components/DailyCheckinModal';
import LevelDetailModal from '../components/LevelDetailModal';
import { Student } from '../types';
import { submitDailyProductStats, submitFinancialResult } from '../services/mockFirebase'; // Added submitFinancialResult
import { motion, AnimatePresence } from 'framer-motion';
import CampaignBanner from '../components/CampaignBanner';

interface DashboardPageProps {
  navigateTo: (page: StudentPage) => void;
  onOpenRenewal: () => void;
}

// --- NEW MODAL: Income Report ---
const IncomeReportModal: React.FC<{ isOpen: boolean, onClose: () => void, onSubmit: (amount: number, source: string) => void }> = ({ isOpen, onClose, onSubmit }) => {
    const [amount, setAmount] = useState('');
    const [source, setSource] = useState('Venda de Produto (Manual)');
    const [isCelebrating, setIsCelebrating] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = () => {
        const val = parseFloat(amount);
        if (!val || val <= 0) return toast.error("Informe um valor válido.");

        setIsCelebrating(true);
        setTimeout(() => {
            onSubmit(val, source);
            setIsCelebrating(false);
            onClose();
        }, 2000);
    };

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[70] p-4">
             {isCelebrating && (
                 <div className="absolute inset-0 flex items-center justify-center z-[80] pointer-events-none">
                     <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: [0, 1.2, 1] }}
                        transition={{ duration: 0.5 }}
                        className="text-6xl"
                     >
                         🎉 💸 🚀
                     </motion.div>
                 </div>
             )}
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                className="bg-gray-900 w-full max-w-sm rounded-2xl border border-green-500/50 relative shadow-2xl p-6 overflow-hidden"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 via-yellow-400 to-green-500"></div>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon className="w-5 h-5"/></button>

                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/50">
                        <DollarSign className="w-8 h-8 text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Parabéns pela Venda!</h2>
                    <p className="text-xs text-gray-400 mt-2 bg-gray-800 p-2 rounded">
                        <strong className="text-green-400 block mb-1">DICA:</strong>
                        Se você usa Hotmart/Kiwify, suas vendas já aparecem automaticamente aqui. Use este formulário apenas para vendas externas (Pix direto, Serviços).
                    </p>
                </div>

                <div className="space-y-4">
                    <Input 
                        label="Valor Recebido (R$)" 
                        type="number" 
                        value={amount} 
                        onChange={e => setAmount(e.target.value)} 
                        placeholder="0,00"
                        className="!text-lg font-bold text-green-400"
                        autoFocus
                    />
                    <div>
                        <label className="text-sm font-bold text-gray-400 block mb-2">Origem</label>
                        <select 
                            className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white outline-none"
                            value={source}
                            onChange={e => setSource(e.target.value)}
                        >
                            <option>Venda de Produto (Manual)</option>
                            <option>Produtor / Infoproduto</option>
                            <option>Serviço (UGC/Copy/Design)</option>
                            <option>Outros</option>
                        </select>
                    </div>
                    
                    <Button onClick={handleSubmit} className="w-full !bg-green-600 hover:!bg-green-500 font-bold !py-3 text-lg shadow-lg shadow-green-900/40">
                        CONFIRMAR LUCRO
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};

const DashboardPage: React.FC<DashboardPageProps> = ({ navigateTo, onOpenRenewal }) => {
  const { user, loading } = useAuth();
  const [isCheckinOpen, setIsCheckinOpen] = useState(false);
  const [isLevelModalOpen, setIsLevelModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);

  const student = user as Student;
  const level = student?.gamification?.level || 'Iniciante';

  // Updated Checkin Logic
  const handleDailySubmit = async (count: number, product: string) => {
      if (!user) return;
      await submitDailyProductStats(user.uid, product, count);
      toast.success("Produção registrada com sucesso!");
  };

  const handleIncomeSubmit = async (amount: number, source: string) => {
      if (!user) return;
      // Mark as manual validation
      await submitFinancialResult(user.uid, amount, source, 'manual', 'Registro manual pelo aluno');
      toast.success("Resultado registrado! A IA está analisando seu progresso.");
  };

  // Calculate Access Validity
  const { daysRemaining, isRenewPeriod } = useMemo(() => {
      if (!user?.purchaseDate) return { daysRemaining: 365, isRenewPeriod: false };
      
      const purchaseDate = new Date(user.purchaseDate);
      const now = new Date();
      const diffTime = now.getTime() - purchaseDate.getTime();
      const daysSincePurchase = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const validityDays = 365;
      const remaining = validityDays - daysSincePurchase;
      
      return {
          daysRemaining: remaining,
          isRenewPeriod: remaining <= 30
      };
  }, [user]);

  const GridButton = ({ icon, label, onClick, color = "text-brand-primary" }: { icon: React.ReactNode, label: string, onClick: () => void, color?: string }) => (
      <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClick}
          className="flex flex-col items-center justify-center p-4 bg-gray-800/60 border border-gray-700 rounded-xl hover:bg-gray-700 hover:border-brand-primary/50 transition-all shadow-lg h-32 w-full"
      >
          <div className={`mb-3 p-3 rounded-full bg-gray-900/50 ${color}`}>
              {icon}
          </div>
          <span className="text-sm font-bold text-white text-center leading-tight">{label}</span>
      </motion.button>
  );

  return (
    <div className="space-y-6 relative min-h-[calc(100vh-100px)]">
        {/* Header Compacto */}
        <div className="flex flex-col md:flex-row items-center justify-between bg-gray-800/50 p-4 rounded-2xl border border-gray-700 gap-4">
            <div className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => navigateTo('profile')}>
                <img 
                    src={user?.photoURL || `https://i.pravatar.cc/150?u=${user?.email}`} 
                    alt="Avatar" 
                    className="w-12 h-12 rounded-full border-2 border-brand-primary"
                />
                <div>
                    <h1 className="text-lg font-bold text-white">Olá, {user?.displayName?.split(' ')[0]}! 👋</h1>
                    <div className="flex items-center gap-3">
                         <button 
                            onClick={(e) => { e.stopPropagation(); setIsLevelModalOpen(true); }}
                            className="text-xs text-gray-400 hover:text-brand-primary flex items-center gap-1"
                        >
                            <Trophy className="w-3 h-3 text-yellow-500"/> Nível: {level}
                        </button>
                        
                        {/* Auto-Sync Indicator */}
                        <div className="flex items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20" title="Suas vendas na Hotmart/Kiwify aparecem automaticamente aqui.">
                             <RefreshCw className="w-3 h-3 text-green-500 animate-spin-slow" />
                             <span className="text-[10px] text-green-400 font-bold uppercase">Auto-Sync On</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
                <Button onClick={() => setIsCheckinOpen(true)} className="flex-1 md:flex-none !py-2 !px-4 !text-xs whitespace-nowrap">
                    <BarChart3 className="w-4 h-4 mr-2" /> Meus Resultados
                </Button>
                {/* NEW INCOME BUTTON */}
                <Button 
                    onClick={() => setIsIncomeModalOpen(true)} 
                    className="flex-1 md:flex-none !py-2 !px-4 !text-xs whitespace-nowrap !bg-green-600 hover:!bg-green-500 text-white font-bold shadow-lg shadow-green-900/20 flex items-center justify-center gap-2"
                >
                    <DollarSign className="w-4 h-4" /> Registrar Venda
                </Button>
            </div>
        </div>

        {/* INTERNAL CAMPAIGNS BANNER */}
        {user && <CampaignBanner user={user} />}

        {/* NEXUS ACTION PLAN (STAGE 3) - Only if exists */}
        {student?.nexusActionPlan && student.nexusActionPlan.length > 0 && (
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-purple-900/20 border-l-4 border-purple-500 rounded-xl p-6 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none"></div>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                    <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Target className="w-5 h-5 text-purple-400" /> Plano de Ação Personalizado (Nexus AI)
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">A IA analisou seu perfil e sugeriu os próximos passos para acelerar seus resultados.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                    {student.nexusActionPlan.map(action => (
                        <div key={action.id} className="bg-gray-900/80 p-4 rounded-lg border border-gray-700 hover:border-purple-500/50 transition-colors">
                            <div className="flex justify-between items-center mb-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                    action.category === 'Social Media' ? 'bg-pink-500/20 text-pink-400' :
                                    action.category === 'Funil' ? 'bg-blue-500/20 text-blue-400' :
                                    action.category === 'Produto' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                }`}>{action.category}</span>
                                <span className="text-[10px] text-gray-500">{new Date(action.createdAt).toLocaleDateString()}</span>
                            </div>
                            <h4 className="text-white font-bold text-sm mb-1">{action.title}</h4>
                            <p className="text-xs text-gray-400 leading-relaxed">{action.description}</p>
                            <button className="mt-3 text-xs font-bold text-purple-400 hover:text-white flex items-center gap-1">
                                <CheckCircle className="w-3 h-3"/> Marcar como Feito
                            </button>
                        </div>
                    ))}
                </div>
            </motion.div>
        )}

        {/* Renewal Banner */}
        {isRenewPeriod && (
            <div className="bg-red-900/30 border border-red-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Clock className="w-6 h-6 text-red-400 animate-pulse" />
                    <div>
                        <p className="text-white font-bold text-sm">Acesso expira em {daysRemaining} dias</p>
                        <p className="text-red-200 text-xs">Renove agora por apenas R$97</p>
                    </div>
                </div>
                <Button onClick={onOpenRenewal} className="!bg-red-600 hover:!bg-red-500 !py-2 !px-4 !text-xs w-full sm:w-auto">
                    RENOVAR AGORA
                </Button>
            </div>
        )}

        {/* Launchpad Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            
            {/* CARD MESTRE IA – DASHBOARD DO ALUNO */}
            {user?.hasMestreIA ? (
            <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigateTo('mestre_ia')}
                className="relative bg-gradient-to-br from-brand-primary to-yellow-600 rounded-2xl p-6 cursor-pointer shadow-xl shadow-brand-primary/10 overflow-hidden col-span-2 md:col-span-2 row-span-2 flex flex-col justify-between border border-yellow-400/50 group"
            >
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/30 transition-all"></div>
                <Crown className="w-40 h-40 absolute -bottom-10 -right-10 text-black/5 rotate-12" />
                
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="bg-black/20 p-2 rounded-lg backdrop-blur-sm">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-black/60 font-bold text-xs uppercase tracking-wider">Novo</span>
                    </div>
                    <h3 className="text-3xl lg:text-4xl font-black text-black leading-tight">Mestre IA</h3>
                    <p className="text-black/80 font-medium text-sm mt-2 max-w-[80%]">Seu consultor 24h: crie posts, roteiros e estratégias em segundos.</p>
                </div>

                <div className="mt-6">
                    <div className="flex items-center justify-between bg-black/10 rounded-xl p-3 backdrop-blur-sm border border-black/5">
                        <span className="text-black font-bold text-sm">
                            {user.dailyMestreIALimit || 5} créditos hoje
                        </span>
                        <div className="bg-black text-brand-primary px-4 py-2 rounded-lg text-xs font-bold flex items-center group-hover:bg-gray-900 transition-colors">
                            ACESSAR <ArrowRight className="w-3 h-3 ml-1"/>
                        </div>
                    </div>
                </div>
            </motion.div>
            ) : (
            <motion.div
                whileHover={{ scale: 1.02 }}
                onClick={() => toast("Funcionalidade Premium: Upgrade em breve!", { icon: '🔒' })}
                className="bg-gray-900 border border-gray-700 rounded-2xl p-6 cursor-pointer text-center col-span-2 md:col-span-2 row-span-2 flex flex-col justify-center items-center relative overflow-hidden group"
            >
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
                <LockClosed className="w-12 h-12 text-gray-600 mb-4 group-hover:text-brand-primary transition-colors" />
                <h3 className="text-2xl font-black mb-1 text-white">Mestre IA</h3>
                <p className="text-gray-400 text-sm mb-4 max-w-xs">Desbloqueie o poder da Inteligência Artificial para escalar seu negócio.</p>
                
                <div className="bg-gray-800 rounded-xl p-3 w-full border border-gray-700">
                    <p className="text-brand-primary text-2xl font-black">R$ 197</p>
                    <p className="text-gray-500 text-[10px] uppercase tracking-wide">Vitalício + 50 créditos</p>
                </div>
                
                <button className="mt-4 bg-brand-primary text-black font-bold text-sm py-3 px-6 rounded-lg hover:bg-yellow-400 transition w-full">
                    DESBLOQUEAR
                </button>
            </motion.div>
            )}

            <GridButton 
                icon={<BookOpen className="w-6 h-6"/>} 
                label="Treinamento" 
                onClick={() => navigateTo('training')}
                color="text-blue-400"
            />
            <GridButton 
                icon={<Bot className="w-6 h-6"/>} 
                label="Coach IA" 
                onClick={() => navigateTo('coach')}
                color="text-indigo-400"
            />
            <GridButton 
                icon={<ShoppingBag className="w-6 h-6"/>} 
                label="Produtos" 
                onClick={() => navigateTo('products')}
                color="text-green-400"
            />
            <GridButton 
                icon={<BarChart3 className="w-6 h-6"/>} 
                label="Registrar Post" 
                onClick={() => setIsCheckinOpen(true)}
                color="text-yellow-400"
            />
            <GridButton 
                icon={<Users className="w-6 h-6"/>} 
                label="Comunidade" 
                onClick={() => navigateTo('community')}
                color="text-purple-400"
            />
            <GridButton 
                icon={<MessageSquare className="w-6 h-6"/>} 
                label="Suporte" 
                onClick={() => navigateTo('support')}
                color="text-pink-400"
            />
            <GridButton 
                icon={<Trophy className="w-6 h-6"/>} 
                label="Meu Nível" 
                onClick={() => setIsLevelModalOpen(true)}
                color="text-orange-400"
            />
             <GridButton 
                icon={<Star className="w-6 h-6"/>} 
                label="Bônus" 
                onClick={() => toast.success("Bônus liberados no módulo final!")}
                color="text-teal-400"
            />
             <GridButton 
                icon={<PlusCircle className="w-6 h-6"/>} 
                label="Novo Produto" 
                onClick={() => navigateTo('products')}
                color="text-gray-400"
            />
        </div>

        {/* Active Products List (Compact) */}
        <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-4">
            <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wider">Meus Produtos Ativos</h3>
            <div className="space-y-2">
                {student?.productStats?.length > 0 ? student.productStats.map(p => (
                    <div key={p.productId} className="flex items-center justify-between bg-gray-800 p-3 rounded-lg border border-gray-700/50">
                        <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${p.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                            <div>
                                <p className="text-sm font-bold text-white">{p.productName}</p>
                                <p className="text-xs text-gray-500">{p.totalPosts} posts registrados</p>
                            </div>
                        </div>
                        <button className="text-xs text-brand-primary hover:underline" onClick={() => navigateTo('products')}>Ver Link</button>
                    </div>
                )) : (
                    <p className="text-xs text-gray-500 text-center py-2">Nenhum produto ativo.</p>
                )}
            </div>
        </div>

        <DailyCheckinModal 
            isOpen={isCheckinOpen} 
            onClose={() => setIsCheckinOpen(false)} 
            onSubmit={handleDailySubmit} 
        />
        
        <IncomeReportModal 
            isOpen={isIncomeModalOpen} 
            onClose={() => setIsIncomeModalOpen(false)} 
            onSubmit={handleIncomeSubmit} 
        />
        
        {student && (
            <LevelDetailModal 
                isOpen={isLevelModalOpen}
                onClose={() => setIsLevelModalOpen(false)}
                student={student}
                onRegisterClick={() => {
                    setIsLevelModalOpen(false);
                    setIsCheckinOpen(true);
                }}
            />
        )}
    </div>
  );
};

export default DashboardPage;

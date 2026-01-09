
import React, { useState, useEffect } from 'react';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import { Wallet, CheckCircle, Clock, Ban, DollarSign, BarChart3, Filter, X as XIcon, Server, AlertTriangle } from '../../../components/Icons';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const AdminWithdrawalModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const available = 15420.00;
    const platformBalances = [
        { id: 'hotmart', name: 'Hotmart', value: 8500.00, icon: '🔥' },
        { id: 'kiwify', name: 'Kiwify', value: 4200.00, icon: '🥝' },
        { id: 'eduzz', name: 'Eduzz', value: 2720.00, icon: '🎓' }
    ];

    const handleConfirm = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setStep(2);
            toast.success("Saques processados com sucesso via API!");
        }, 2000);
    }

    const handleClose = () => {
        setStep(1);
        onClose();
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[150] p-4">
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gray-800 w-full max-w-md rounded-2xl border border-green-500/50 shadow-2xl overflow-hidden relative"
            >
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Wallet className="w-6 h-6 text-green-500"/> Realizar Saque
                    </h3>
                    <button onClick={handleClose}><XIcon className="w-5 h-5 text-gray-400 hover:text-white"/></button>
                </div>

                <div className="p-6">
                    {step === 1 ? (
                        <>
                            <div className="text-center mb-6">
                                <p className="text-gray-400 text-sm mb-1">Saldo Total Disponível</p>
                                <h2 className="text-3xl font-black text-white">R$ {available.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h2>
                            </div>

                            <div className="space-y-3 mb-6">
                                <p className="text-xs text-gray-500 uppercase font-bold">Detalhamento por Plataforma</p>
                                {platformBalances.map(p => (
                                    <div key={p.id} className="bg-gray-700/50 p-3 rounded-lg flex justify-between items-center border border-gray-600">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xl">{p.icon}</span>
                                            <span className="text-white font-bold text-sm">{p.name}</span>
                                        </div>
                                        <span className="text-green-400 font-mono font-bold">R$ {p.value.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-500/30 mb-6 flex gap-3">
                                <Server className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5"/>
                                <p className="text-xs text-blue-200">
                                    Ao confirmar, o sistema enviará requisições de saque via API para todas as plataformas conectadas.
                                </p>
                            </div>

                            <Button onClick={handleConfirm} isLoading={loading} className="w-full !py-3 font-bold !bg-green-600 hover:!bg-green-500 text-lg shadow-lg shadow-green-900/30">
                                CONFIRMAR SAQUE TOTAL
                            </Button>
                        </>
                    ) : (
                        <div className="text-center py-6">
                            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(34,197,94,0.4)]">
                                <CheckCircle className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Saque Solicitado!</h3>
                            <p className="text-gray-300 text-sm mb-6">
                                As ordens de pagamento foram enviadas com sucesso para Hotmart, Kiwify e Eduzz.
                            </p>
                            <Button onClick={handleClose} className="w-full">Voltar ao Painel</Button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

const FinancialView: React.FC = () => { 
    const PLATFORMS = ['Todos', 'Hotmart', 'Kirvano', 'Kiwify', 'Braip', 'Eduzz', 'Keoto']; 
    const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month'); 
    const [platform, setPlatform] = useState('Todos'); 
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);

    const [data, setData] = useState<any>({
         stats: { gross: 0, refunds: 0, net: 0, avgTicket: 0, refundRate: 0 }, 
         chartData: [], 
         transactions: [] 
    });

    const generateData = () => {
        const today = new Date(); 
        const availablePlatforms = ['Hotmart', 'Kirvano', 'Kiwify', 'Braip', 'Eduzz', 'Keoto']; 
        let generatedTransactions = []; 
        const iterations = period === 'day' ? 50 : period === 'week' ? 200 : 600; 
        for (let i = 0; i < iterations; i++) { 
            const isRefund = Math.random() > 0.92; 
            const platformIndex = Math.floor(Math.random() * availablePlatforms.length); 
            const txPlatform = availablePlatforms[platformIndex]; 
            const date = new Date(); 
            if (period === 'day') { 
                date.setHours(date.getHours() - Math.floor(Math.random() * 24)); 
                date.setMinutes(Math.floor(Math.random() * 60)); 
            } else if (period === 'week') { 
                date.setDate(date.getDate() - Math.floor(Math.random() * 7)); 
                date.setHours(Math.floor(Math.random() * 24)); 
            } else { 
                date.setDate(date.getDate() - Math.floor(Math.random() * 30)); 
            } 
            const baseAmount = Math.floor(Math.random() * 200) + 97; 
            generatedTransactions.push({ id: `tx-${i}`, dateObj: date, amount: baseAmount, type: isRefund ? 'refund' : 'sale', status: isRefund ? 'refunded' : 'approved', product: 'Mestre dos Negócios 50X', platform: txPlatform }); 
        } 
        const filteredTransactions = platform === 'Todos' ? generatedTransactions : generatedTransactions.filter(t => t.platform === platform); 
        const totalGross = filteredTransactions.filter(t => t.type === 'sale').reduce((acc, t) => acc + t.amount, 0); 
        const totalRefunds = filteredTransactions.filter(t => t.type === 'refund').reduce((acc, t) => acc + t.amount, 0); 
        const netRevenue = totalGross - totalRefunds; 
        const saleCount = filteredTransactions.filter(t => t.type === 'sale').length; 
        const avgTicket = saleCount > 0 ? totalGross / saleCount : 0; 
        const refundRate = totalGross > 0 ? (totalRefunds / totalGross) * 100 : 0; 
        let chart = []; 
        if (period === 'day') { 
            const hoursMap = new Array(24).fill(0); 
            filteredTransactions.filter(t => t.type === 'sale').forEach(t => { const h = t.dateObj.getHours(); hoursMap[h] += t.amount; }); 
            for(let i=0; i<24; i+=4) { const val = hoursMap.slice(i, i+4).reduce((a, b) => a+b, 0); chart.push({ label: `${i}h`, value: val, count: 0, isToday: true }); } 
        } else if (period === 'week') { 
            for(let i=6; i>=0; i--) { const d = new Date(); d.setDate(today.getDate() - i); const dateStr = d.toLocaleDateString(); const dayTotal = filteredTransactions .filter(t => t.type === 'sale' && t.dateObj.toLocaleDateString() === dateStr) .reduce((acc, t) => acc + t.amount, 0); chart.push({ label: d.toLocaleDateString('pt-BR', { weekday: 'short' }), value: dayTotal, isToday: i === 0 }); } 
        } else { 
            for(let i=4; i>=0; i--) { const start = new Date(); start.setDate(today.getDate() - (i * 7) - 6); const end = new Date(); end.setDate(today.getDate() - (i * 7)); const weekTotal = filteredTransactions.filter(t => t.type === 'sale' && t.dateObj >= start && t.dateObj <= end ).reduce((acc, t) => acc + t.amount, 0); chart.push({ label: `Sem ${5-i}`, value: weekTotal, isToday: i === 0 }); } 
        } 
        const transactionsList = filteredTransactions .sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime()) .slice(0, 8) .map(t => ({ ...t, date: t.dateObj.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit' }) })); 
        
        return { stats: { gross: totalGross, refunds: totalRefunds, net: netRevenue, avgTicket, refundRate }, chartData: chart, transactions: transactionsList }; 
    }

    useEffect(() => {
        setData(generateData());
        const interval = setInterval(() => { setData(generateData()); }, 60000); 
        return () => clearInterval(interval);
    }, [period, platform]);

    const { stats, chartData, transactions } = data;
    const maxChartValue = Math.max(...chartData.map((d: any) => d.value), 100); 

    const mockAvailable = 15420.00;
    const mockPending = 8250.00;
    const mockCanceled = 1120.00;

    return ( 
        <div className="space-y-6 animate-fade-in"> 
            {/* TOP INDICATORS SECTION */}
            <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                    <Wallet className="w-6 h-6 text-green-400"/> Gestão de Saques & Recebíveis
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* AVAILABLE CARD */}
                    <Card className="p-6 border-l-4 border-l-green-500 bg-gray-800 flex flex-col justify-between shadow-lg relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/10 rounded-full blur-xl -mr-10 -mt-10 group-hover:bg-green-500/20 transition-all"></div>
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Disponível para Saque</p>
                                <div className="p-2 bg-green-500/10 rounded-lg text-green-400 border border-green-500/20">
                                    <CheckCircle className="w-5 h-5"/>
                                </div>
                            </div>
                            <h3 className="text-3xl font-black text-white mb-1">R$ {mockAvailable.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h3>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500"/> Liberado nas plataformas</p>
                        </div>
                        <Button 
                            onClick={() => setIsWithdrawModalOpen(true)}
                            className="w-full mt-6 !bg-green-600 hover:!bg-green-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
                        >
                            <DollarSign className="w-4 h-4"/> REALIZAR SAQUE
                        </Button>
                    </Card>

                    {/* PENDING CARD */}
                    <Card className="p-6 border-l-4 border-l-yellow-500 bg-gray-800 flex flex-col justify-between shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-xl -mr-10 -mt-10"></div>
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Saldo Pendente</p>
                                <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-400 border border-yellow-500/20">
                                    <Clock className="w-5 h-5"/>
                                </div>
                            </div>
                            <h3 className="text-3xl font-black text-yellow-400 mb-1">R$ {mockPending.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h3>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3"/> Aguardando garantia (7-30 dias)</p>
                        </div>
                        <div className="mt-6 bg-yellow-500/10 p-3 rounded border border-yellow-500/20">
                            <p className="text-[10px] text-yellow-200">
                                <strong>Previsão:</strong> R$ 2.400 liberam em 3 dias.
                            </p>
                        </div>
                    </Card>

                    {/* CANCELED CARD */}
                    <Card className="p-6 border-l-4 border-l-red-500 bg-gray-800 flex flex-col justify-between shadow-lg relative overflow-hidden opacity-90 hover:opacity-100 transition-opacity">
                         <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-xl -mr-10 -mt-10"></div>
                         <div>
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Cancelado / Reembolsado</p>
                                <div className="p-2 bg-red-500/10 rounded-lg text-red-500 border border-red-500/20">
                                    <Ban className="w-5 h-5"/>
                                </div>
                            </div>
                            <h3 className="text-3xl font-black text-red-400 mb-1">R$ {mockCanceled.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h3>
                            <p className="text-[10px] text-gray-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-red-500"/> Chargeback ou Reembolso</p>
                        </div>
                        <div className="mt-6 bg-red-500/10 p-3 rounded border border-red-500/20">
                            <p className="text-[10px] text-red-200">
                                <strong>Taxa de Reembolso:</strong> 2.4% (Saudável)
                            </p>
                        </div>
                    </Card>
                </div>
            </div>

            {/* ORIGINAL CONTENT */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-700"> 
                <div> 
                    <h2 className="text-xl font-bold text-white flex items-center gap-2"> <BarChart3 className="w-6 h-6 text-blue-400"/> Relatório Financeiro Geral </h2> 
                    <p className="text-gray-400 text-sm">Visão consolidada de vendas e reembolsos.</p> 
                </div> 
                <div className="flex items-center gap-3"> 
                    <div className="flex items-center gap-2 bg-gray-800 p-1 rounded-lg border border-gray-700"> <Filter className="w-4 h-4 text-gray-400 ml-2" /> <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="bg-gray-800 text-white text-xs font-medium rounded px-2 py-1.5 outline-none border-none cursor-pointer focus:ring-0" > {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)} </select> </div> <div className="bg-gray-800 p-1 rounded-lg border border-gray-700 flex gap-1"> {['day', 'week', 'month'].map((p) => ( <button key={p} onClick={() => setPeriod(p as any)} className={`px-4 py-1.5 rounded text-xs font-bold transition-all capitalize ${ period === p ? 'bg-brand-primary text-black shadow' : 'text-gray-400 hover:text-white hover:bg-gray-700' }`} > {p === 'day' ? 'Hoje' : p === 'week' ? '7 Dias' : '30 Dias'} </button> ))} </div> 
                </div> 
            </div> 

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"> <Card className="p-5 border-l-4 border-l-blue-500 bg-gray-800"> <p className="text-gray-400 text-xs font-bold uppercase">Receita Bruta</p> <h3 className="text-2xl font-bold text-white mt-1">R$ {stats.gross.toLocaleString('pt-BR')}</h3> </Card> <Card className="p-5 border-l-4 border-l-red-500 bg-gray-800"> <div className="flex justify-between"> <p className="text-gray-400 text-xs font-bold uppercase">Reembolsos</p> <span className="text-xs text-red-400 font-bold">{stats.refundRate.toFixed(1)}%</span> </div> <h3 className="text-2xl font-bold text-white mt-1">R$ {stats.refunds.toLocaleString('pt-BR')}</h3> </Card> <Card className="p-5 border-l-4 border-l-green-500 bg-gray-800"> <p className="text-gray-400 text-xs font-bold uppercase">Receita Líquida</p> <h3 className="text-2xl font-bold text-green-400 mt-1">R$ {stats.net.toLocaleString('pt-BR')}</h3> </Card> <Card className="p-5 border-l-4 border-l-yellow-500 bg-gray-800"> <p className="text-gray-400 text-xs font-bold uppercase">Ticket Médio</p> <h3 className="text-2xl font-bold text-white mt-1">R$ {stats.avgTicket.toLocaleString('pt-BR', {maximumFractionDigits: 0})}</h3> </Card> </div> 
            
            <Card className="p-6 bg-gray-800 border-gray-700"> <div className="flex justify-between items-center mb-6"> <h3 className="font-bold text-white flex items-center gap-2"> <BarChart3 className="w-5 h-5 text-brand-primary"/> Evolução de Vendas {platform !== 'Todos' && <span className="text-xs bg-gray-700 px-2 py-0.5 rounded text-gray-300 border border-gray-600">{platform}</span>} </h3> </div> <div className="h-64 flex items-end gap-2"> {chartData.map((data: any, idx: any) => ( <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end"> <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded border border-gray-600 whitespace-nowrap z-10 pointer-events-none"> {data.label}: R$ {data.value.toLocaleString('pt-BR')} </div> <div className="w-full max-w-[40px] bg-gray-700/30 rounded-t overflow-hidden flex-1 flex items-end relative h-full"> <motion.div initial={{ height: 0 }} animate={{ height: `${maxChartValue > 0 ? (data.value / maxChartValue) * 100 : 0}%` }} transition={{ duration: 0.5, delay: idx * 0.05 }} className="w-full bg-brand-primary hover:bg-yellow-300 transition-colors" /> </div> <span className={`text-[10px] text-gray-500 mt-2 ${period === 'month' && idx % 3 !== 0 ? 'hidden md:block' : ''} ${period === 'day' && idx % 3 !== 0 ? 'hidden' : ''}`}> {data.label} </span> </div> ))} </div> </Card> 
            
            <Card className="overflow-hidden"> <div className="p-4 border-b border-gray-700 bg-gray-900/50"> <h3 className="font-bold text-white text-sm">Últimas Transações</h3> </div> <div className="overflow-x-auto"> <table className="w-full text-left text-sm"> <thead className="bg-gray-800 text-gray-400 text-xs uppercase"> <tr> <th className="px-6 py-3">Data</th> <th className="px-6 py-3">Produto</th> <th className="px-6 py-3">Plataforma</th> <th className="px-6 py-3">Tipo</th> <th className="px-6 py-3 text-right">Valor</th> </tr> </thead> <tbody className="divide-y divide-gray-700"> {transactions.map((tx: any) => ( <tr key={tx.id} className="hover:bg-gray-800/50 transition-colors"> <td className="px-6 py-3 text-gray-300">{tx.date}</td> <td className="px-6 py-3 text-white">{tx.product}</td> <td className="px-6 py-3"> <span className="text-xs text-gray-400 bg-gray-800 border border-gray-600 px-2 py-0.5 rounded">{tx.platform}</span> </td> <td className="px-6 py-3"> <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${ tx.type === 'sale' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400' }`}> {tx.type === 'sale' ? 'Venda Aprovada' : 'Reembolso'} </span> </td> <td className={`px-6 py-3 text-right font-bold ${tx.type === 'sale' ? 'text-green-400' : 'text-red-400'}`}> {tx.type === 'sale' ? '+' : '-'} R$ {tx.amount.toFixed(2)} </td> </tr> ))} {transactions.length === 0 && ( <tr> <td colSpan={5} className="p-8 text-center text-gray-500">Nenhuma transação encontrada para este filtro.</td> </tr> )} </tbody> </table> </div> </Card> 

            <AdminWithdrawalModal isOpen={isWithdrawModalOpen} onClose={() => setIsWithdrawModalOpen(false)} />
        </div> 
    ); 
};

export default FinancialView;

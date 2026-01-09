
import React, { useState, useEffect } from 'react';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { Wallet, PlusCircle, Users, Globe } from '../../../components/Icons';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { CommissionPayment } from '../../../types';
import { getCommissionPayments, getTeamRankings } from '../../../services/mockFirebase';
import { CommissionPaymentModal } from '../modals/AdminModals';
import RankingSection from '../../../components/RankingSection';

const CommissionsView: React.FC<{ user: any, permissions: any }> = ({ user, permissions }) => {
    const [payments, setPayments] = useState<CommissionPayment[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [filterManager, setFilterManager] = useState('');
    
    const [teamRevenue, setTeamRevenue] = useState(0);
    const [platformRevenue, setPlatformRevenue] = useState(0);

    const loadData = async () => {
        setLoading(true);
        const data = await getCommissionPayments();
        setPayments(data);
        
        const teamData = await getTeamRankings();
        const totalTeam = teamData.generalRanking.reduce((acc, curr) => acc + curr.revenueToday, 0);
        setTeamRevenue(totalTeam);
        setPlatformRevenue(totalTeam + 125000); 

        setLoading(false);
    };

    useEffect(() => { loadData(); }, []);

    const filteredPayments = filterManager ? payments.filter(p => p.managerName.toLowerCase().includes(filterManager.toLowerCase())) : payments;
    const totalPaid = filteredPayments.reduce((acc, p) => acc + p.amount, 0);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Wallet className="w-6 h-6 text-green-400"/> Gestão de Comissões
                    </h2>
                    <p className="text-gray-400 text-sm">Controle de pagamentos de comissões secundárias e auditoria.</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="!bg-green-600 hover:!bg-green-500">
                    <PlusCircle className="w-4 h-4 mr-2"/> Lançar Pagamento
                </Button>
            </div>

            {permissions?.viewFinance && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-5 border-l-4 border-l-blue-500 bg-gray-800">
                        <p className="text-gray-400 text-xs font-bold uppercase flex items-center gap-2">
                            <Users className="w-4 h-4"/> Faturamento Equipes (Recuperação)
                        </p>
                        <h3 className="text-3xl font-black text-blue-400 mt-2">R$ {teamRevenue.toLocaleString('pt-BR')}</h3>
                    </Card>
                    <Card className="p-5 border-l-4 border-l-purple-500 bg-gray-800">
                        <p className="text-gray-400 text-xs font-bold uppercase flex items-center gap-2">
                            <Globe className="w-4 h-4"/> Faturamento Total Plataforma
                        </p>
                        <h3 className="text-3xl font-black text-purple-400 mt-2">R$ {platformRevenue.toLocaleString('pt-BR')}</h3>
                    </Card>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 border-l-4 border-l-green-500 bg-gray-800">
                    <p className="text-gray-400 text-xs font-bold uppercase">Total Pago em Comissões (Histórico)</p>
                    <h3 className="text-2xl font-bold text-white mt-1">R$ {totalPaid.toLocaleString('pt-BR')}</h3>
                </Card>
                <Card className="p-4 border-l-4 border-l-yellow-500 bg-gray-800">
                    <p className="text-gray-400 text-xs font-bold uppercase">Pagamentos Realizados</p>
                    <h3 className="text-2xl font-bold text-white mt-1">{filteredPayments.length}</h3>
                </Card>
            </div>

            <div className="flex gap-4 bg-gray-800 p-4 rounded-xl border border-gray-700">
                <div className="flex-1">
                    <Input 
                        placeholder="Filtrar por nome do gerente..." 
                        value={filterManager} 
                        onChange={e => setFilterManager(e.target.value)} 
                        className="!bg-gray-900"
                    />
                </div>
            </div>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-800 text-gray-400 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-3">Data Pagto</th>
                                <th className="px-6 py-3">Gerente</th>
                                <th className="px-6 py-3">Período</th>
                                <th className="px-6 py-3">Resp. Lançamento</th>
                                <th className="px-6 py-3 text-right">Valor Pago</th>
                                <th className="px-6 py-3 text-center">Comp.</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {loading ? <tr><td colSpan={6} className="p-8 text-center"><LoadingSpinner/></td></tr> : 
                             filteredPayments.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-gray-500">Nenhum pagamento registrado.</td></tr> :
                             filteredPayments.map(p => (
                                <tr key={p.id} className="hover:bg-gray-700/30">
                                    <td className="px-6 py-3 text-gray-300">{new Date(p.paymentDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-3 text-white font-bold">{p.managerName}</td>
                                    <td className="px-6 py-3 text-gray-400">{p.period}</td>
                                    <td className="px-6 py-3 text-gray-400 text-xs">{p.responsibleName}</td>
                                    <td className="px-6 py-3 text-right font-bold text-green-400">R$ {p.amount.toLocaleString('pt-BR')}</td>
                                    <td className="px-6 py-3 text-center">
                                        <a href={p.proofUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-white text-xs underline font-bold bg-blue-900/30 px-2 py-1 rounded">Ver</a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <RankingSection title="Rankings de Comissões e Performance" className="mb-8" />

            {isModalOpen && <CommissionPaymentModal onClose={() => setIsModalOpen(false)} user={user} onSave={loadData} />}
        </div>
    );
};

export default CommissionsView;

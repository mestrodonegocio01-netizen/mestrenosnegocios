
import React, { useState, useEffect } from 'react';
import Card from '../../../components/Card';
import { ShieldCheck, Search } from '../../../components/Icons';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { ActivityLog } from '../../../types';
import { getAuditLogs } from '../../../services/mockFirebase';

const AuditView: React.FC = () => { 
    const [logs, setLogs] = useState<ActivityLog[]>([]); 
    const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]); 
    const [filter, setFilter] = useState<'all' | 'team' | 'sales' | 'students'>('all'); 
    const [search, setSearch] = useState(''); 
    const [loading, setLoading] = useState(true); 

    useEffect(() => { 
        getAuditLogs().then(data => { setLogs(data); setLoading(false); }); 
    }, []); 

    useEffect(() => { 
        let result = logs; 
        if (filter === 'team') { result = result.filter(l => ['super_admin', 'support', 'finance'].includes(l.userRole || '')); } 
        else if (filter === 'sales') { result = result.filter(l => l.userRole === 'sales_agent' || l.userRole === 'sales_manager'); } 
        else if (filter === 'students') { result = result.filter(l => l.userRole === 'student'); } 
        
        if (search) { 
            const lowerSearch = search.toLowerCase(); 
            result = result.filter(l => l.userName.toLowerCase().includes(lowerSearch) || l.action.toLowerCase().includes(lowerSearch) || l.target.toLowerCase().includes(lowerSearch) ); 
        } 
        setFilteredLogs(result); 
    }, [logs, filter, search]); 

    const getActionColor = (action: string) => { 
        switch(action) { 
            case 'LOGIN': return 'bg-blue-500/10 text-blue-400 border-blue-500/20'; 
            case 'BLOCK': return 'bg-red-500/10 text-red-400 border-red-500/20'; 
            case 'REFUND': return 'bg-orange-500/10 text-orange-400 border-orange-500/20'; 
            case 'APPROVE': return 'bg-green-500/10 text-green-400 border-green-500/20'; 
            case 'COMMISSION_PAID': return 'bg-purple-500/10 text-purple-400 border-purple-500/20'; 
            default: return 'bg-gray-700 text-gray-300 border-gray-600'; 
        } 
    }; 

    return ( 
        <div className="space-y-6"> 
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"> 
                <div> 
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2"> <ShieldCheck className="w-6 h-6 text-brand-primary"/> Registro de Auditoria </h2> 
                    <p className="text-gray-400 text-sm">Monitoramento de segurança e ações críticas.</p> 
                </div> 
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto"> 
                    <div className="relative flex-1"> 
                        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500"/> 
                        <input type="text" placeholder="Buscar logs..." className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-brand-primary outline-none" value={search} onChange={e => setSearch(e.target.value)} /> 
                    </div> 
                    <div className="flex bg-gray-800 p-1 rounded-lg border border-gray-700"> 
                        {[ {id: 'all', label: 'Todos'}, {id: 'team', label: 'Equipe'}, {id: 'sales', label: 'Vendedores'}, {id: 'students', label: 'Alunos'} ].map(f => ( 
                            <button key={f.id} onClick={() => setFilter(f.id as any)} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap ${ filter === f.id ? 'bg-brand-primary text-black shadow' : 'text-gray-400 hover:text-white hover:bg-gray-700' }`} > {f.label} </button> 
                        ))} 
                    </div> 
                </div> 
            </div> 
            <Card className="overflow-hidden"> 
                <div className="overflow-x-auto"> 
                    <table className="w-full text-left text-sm"> 
                        <thead className="bg-gray-800 text-gray-400 text-xs uppercase font-bold"> 
                            <tr> <th className="px-6 py-4">Ação</th> <th className="px-6 py-4">Usuário</th> <th className="px-6 py-4">Detalhes / Alvo</th> <th className="px-6 py-4 text-right">Data & IP</th> </tr> 
                        </thead> 
                        <tbody className="divide-y divide-gray-700"> 
                            {loading ? ( 
                                <tr><td colSpan={4} className="p-8 text-center"><LoadingSpinner/></td></tr> 
                            ) : filteredLogs.length === 0 ? ( 
                                <tr><td colSpan={4} className="p-8 text-center text-gray-500">Nenhum registro encontrado.</td></tr> 
                            ) : ( 
                                filteredLogs.map(log => ( 
                                    <tr key={log.id} className="hover:bg-gray-800/50 transition-colors"> 
                                        <td className="px-6 py-4"> <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${getActionColor(log.action)}`}> {log.action} </span> </td> 
                                        <td className="px-6 py-4"> <div className="flex items-center gap-3"> <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-white border border-gray-600"> {log.userName.charAt(0)} </div> <div> <p className="text-white font-medium text-xs">{log.userName}</p> <p className="text-[10px] text-gray-500 uppercase">{(log.userRole || '').replace('_', ' ')}</p> </div> </div> </td> 
                                        <td className="px-6 py-4 text-gray-300 text-xs font-mono"> {log.target} </td> 
                                        <td className="px-6 py-4 text-right"> <p className="text-gray-300 text-xs">{new Date(log.timestamp).toLocaleDateString()}</p> <p className="text-gray-500 text-[10px] font-mono">{log.ipAddress}</p> </td> 
                                    </tr> 
                                )) 
                            )} 
                        </tbody> 
                    </table> 
                </div> 
            </Card> 
        </div> 
    ); 
};

export default AuditView;

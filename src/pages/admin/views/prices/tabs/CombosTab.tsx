
import React, { useState, useEffect } from 'react';
import Card from '../../../../../components/Card';
import Button from '../../../../../components/Button';
import Input from '../../../../../components/Input';
import { PlusCircle, Trash } from '../../../../../components/Icons';
import { getCreditCombos, saveCreditCombo, deleteCreditCombo } from '../../../../../services/mockFirebase';
import { CreditCombo } from '../../../../../types';
import toast from 'react-hot-toast';

export const CombosTab: React.FC = () => {
    const [combos, setCombos] = useState<CreditCombo[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [currentCombo, setCurrentCombo] = useState<Partial<CreditCombo>>({});

    useEffect(() => { getCreditCombos().then(setCombos); }, []);

    const handleSave = async () => {
        if (!currentCombo.name || !currentCombo.credits || !currentCombo.price) return toast.error("Preencha todos os campos.");
        await saveCreditCombo(currentCombo as CreditCombo);
        setCombos(await getCreditCombos());
        setIsEditing(false);
        toast.success("Pacote salvo com sucesso!");
    };
    
    const handleDelete = async (id: string) => {
        if(confirm("Excluir este pacote?")) {
            await deleteCreditCombo(id);
            setCombos(await getCreditCombos());
            toast.success("Pacote removido.");
        }
    }

    return (
        <div className="animate-fade-in space-y-6">
             <div className="flex justify-between items-center">
                 <div>
                     <h3 className="text-lg font-bold text-white">Pacotes de Venda (Loja)</h3>
                     <p className="text-gray-400 text-sm">Defina os pacotes de créditos disponíveis para compra pelo aluno.</p>
                 </div>
                 <Button onClick={() => { setCurrentCombo({ name: '', credits: 100, price: 0, active: true, id: `combo-${Date.now()}`, salesCount: 0, targetRole: 'student' }); setIsEditing(true); }} className="!bg-green-600 hover:!bg-green-500 font-bold"><PlusCircle className="w-4 h-4 mr-2"/> Novo Combo</Button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {combos.map(combo => (
                     <Card key={combo.id} className="p-6 bg-gray-800 border-gray-700 relative overflow-hidden group hover:border-brand-primary/50 transition-colors">
                         <div className="relative z-10">
                             <div className="flex justify-between items-start">
                                 <h4 className="text-xl font-black text-white">{combo.name}</h4>
                                 {combo.active ? <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-bold uppercase">Ativo</span> : <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded font-bold uppercase">Inativo</span>}
                             </div>
                             <p className="text-3xl font-black text-brand-primary mt-4">{combo.credits} <span className="text-sm text-gray-500 font-normal">créditos</span></p>
                             <p className="text-xl font-bold text-white mt-1">R$ {combo.price.toFixed(2)}</p>
                             
                             <div className="mt-4 pt-4 border-t border-gray-700 flex gap-2">
                                 <Button variant="secondary" onClick={() => { setCurrentCombo(combo); setIsEditing(true); }} className="flex-1 !text-xs">Editar</Button>
                                 <button onClick={() => handleDelete(combo.id)} className="p-2 bg-gray-900 rounded text-red-400 hover:text-red-300 transition-colors"><Trash className="w-4 h-4"/></button>
                             </div>
                             <p className="text-[10px] text-gray-500 mt-2 text-center">{combo.salesCount} vendas realizadas</p>
                         </div>
                     </Card>
                 ))}
             </div>

             {isEditing && (
                 <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4">
                     <div className="bg-gray-800 w-full max-w-lg rounded-2xl border border-gray-700 p-6 shadow-2xl">
                         <div className="flex justify-between items-center mb-6">
                             <h3 className="text-xl font-bold text-white">Editar Pacote</h3>
                             <button onClick={() => setIsEditing(false)}><Trash className="w-5 h-5 text-gray-400 hover:text-white"/></button>
                         </div>
                         <div className="space-y-4">
                             <Input label="Nome do Pacote" value={currentCombo.name} onChange={e => setCurrentCombo({...currentCombo, name: e.target.value})} placeholder="Ex: Pack Iniciante" />
                             <div className="grid grid-cols-2 gap-4">
                                 <Input label="Qtd. Créditos" type="number" value={currentCombo.credits} onChange={e => setCurrentCombo({...currentCombo, credits: parseInt(e.target.value)})} />
                                 <Input label="Preço (R$)" type="number" value={currentCombo.price} onChange={e => setCurrentCombo({...currentCombo, price: parseFloat(e.target.value)})} />
                             </div>
                             <div>
                                 <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Público Alvo</label>
                                 <select 
                                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white text-sm outline-none"
                                    value={currentCombo.targetRole}
                                    onChange={e => setCurrentCombo({...currentCombo, targetRole: e.target.value as any})}
                                 >
                                     <option value="student">Alunos</option>
                                     <option value="influencer">Influencers</option>
                                     <option value="all">Todos</option>
                                 </select>
                             </div>
                             
                             <div className="bg-gray-900 p-3 rounded-lg border border-gray-600">
                                 <label className="flex items-center gap-2 cursor-pointer">
                                     <input type="checkbox" checked={currentCombo.active} onChange={e => setCurrentCombo({...currentCombo, active: e.target.checked})} className="rounded bg-gray-700 border-gray-500 text-brand-primary"/>
                                     <span className="text-white text-sm">Disponível para venda na loja</span>
                                 </label>
                             </div>

                             <div className="flex justify-end gap-3 pt-4">
                                 <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancelar</Button>
                                 <Button onClick={handleSave} className="!bg-green-600 hover:!bg-green-500">Salvar Pacote</Button>
                             </div>
                         </div>
                     </div>
                 </div>
             )}
        </div>
    );
};

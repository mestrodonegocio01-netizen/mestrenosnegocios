
import React, { useState } from 'react';
import Button from '../../../components/Button';
import { X as XIcon, TrendingUp, Eye, CheckCircle, AlertTriangle } from '../../../components/Icons';
import { LinkRequest, RefundRequest } from '../../../types';

export const EscalationModal: React.FC<{ onClose: () => void, onConfirm: (reason: string) => void }> = ({ onClose, onConfirm }) => {
    const [reason, setReason] = useState('');
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4">
            <div className="bg-gray-800 w-full max-w-md rounded-xl p-6 border border-orange-500/50 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-6 h-6 text-orange-500" /> Escalar Chamado
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><XIcon className="w-5 h-5"/></button>
                </div>
                <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded mb-4">
                    <p className="text-xs text-orange-200">Esta ação enviará o histórico e o motivo para o Painel do Admin.</p>
                </div>
                <textarea 
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:border-orange-500 outline-none h-32 resize-none"
                    placeholder="Descreva o motivo técnico ou financeiro..."
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                />
                <div className="flex gap-3 mt-4">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
                    <Button onClick={() => onConfirm(reason)} className="flex-1 !bg-orange-600 hover:!bg-orange-500" disabled={!reason.trim()}>ESCALAR</Button>
                </div>
            </div>
        </div>
    );
};

export const ApproveLinkModal: React.FC<{ request: LinkRequest, onClose: () => void, onApprove: (id: string, link: string) => void }> = ({ request, onClose, onApprove }) => {
    const [link, setLink] = useState('');
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 w-full max-w-md rounded-xl p-6 border border-gray-700 shadow-2xl">
                <h2 className="text-xl font-bold text-white mb-4">Aprovar Afiliação</h2>
                <div className="mb-4 bg-gray-900 p-3 rounded border border-gray-700">
                    <h4 className="text-blue-400 text-xs font-bold uppercase mb-2 flex items-center gap-1"><Eye className="w-3 h-3"/> Redes Sociais</h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar">
                        {Object.entries(request.socialLinks).filter(([_, val]) => val).map(([network, url]) => (
                            <a key={network} href={url as string} target="_blank" rel="noreferrer" className="block text-sm text-blue-400 hover:underline">
                                <span className="capitalize font-bold text-white">{network}:</span> {url as string}
                            </a>
                        ))}
                    </div>
                </div>
                <input className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-white mb-4 focus:border-blue-500 outline-none" placeholder="Link final gerado (Hotmart/Kiwify)..." value={link} onChange={e => setLink(e.target.value)} />
                <div className="flex gap-3">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
                    <Button onClick={() => onApprove(request.id, link)} className="flex-1" disabled={!link}>Aprovar</Button>
                </div>
            </div>
        </div>
    );
};

export const RefundTriageModal: React.FC<{ request: RefundRequest, onClose: () => void, onAction: (id: string, action: 'forward' | 'reject') => void }> = ({ request, onClose, onAction }) => {
    const purchaseDate = new Date(request.purchaseDate);
    const deadline = new Date(purchaseDate);
    deadline.setDate(deadline.getDate() + 7);
    const isWithinGuarantee = new Date() <= deadline;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
             <div className="bg-gray-800 w-full max-w-md rounded-xl p-6 border border-gray-700 shadow-2xl">
                 <h2 className="text-xl font-bold text-white mb-4">Triagem de Reembolso</h2>
                 <div className="bg-gray-900 p-4 rounded mb-4 text-sm space-y-2">
                    <p className="flex justify-between"><span className="text-gray-400">Solicitado em:</span><span className="text-white">{new Date(request.requestDate).toLocaleDateString()}</span></p>
                    <p className="flex justify-between"><span className="text-gray-400">Compra em:</span> <span className="text-white">{purchaseDate.toLocaleDateString()}</span></p>
                    <div className={`p-2 rounded text-center font-bold ${isWithinGuarantee ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                        {isWithinGuarantee ? 'DENTRO DA GARANTIA (7 DIAS)' : 'FORA DA GARANTIA'}
                    </div>
                 </div>
                 <div className="flex gap-3">
                     <Button variant="secondary" onClick={() => onAction(request.id, 'reject')} className="flex-1 !text-red-400">Rejeitar</Button>
                     <Button onClick={() => onAction(request.id, 'forward')} className="flex-1" disabled={!isWithinGuarantee}>Encaminhar Admin</Button>
                 </div>
                 <button onClick={onClose} className="w-full mt-3 text-xs text-gray-500 uppercase hover:text-white">Fechar</button>
             </div>
        </div>
    );
};

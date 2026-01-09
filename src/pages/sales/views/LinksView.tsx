
import React from 'react';
import { motion } from 'framer-motion';
import { AppProduct, SalesPerson } from '../../../types';
import { Link as LinkIcon, ShoppingBag, ClipboardCopy, ExternalLink, Globe, CheckCircle } from '../../../components/Icons';
import Card from '../../../components/Card';
import toast from 'react-hot-toast';

interface LinksViewProps {
    products: AppProduct[];
    salesPerson: SalesPerson;
}

export const LinksView: React.FC<LinksViewProps> = ({ products, salesPerson }) => {

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copiado!`);
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 h-full overflow-y-auto pb-20 custom-scrollbar pr-2">
            <div className="mb-6">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                    <LinkIcon className="w-7 h-7 text-blue-400"/> Meus Ativos de Venda
                </h2>
                <p className="text-gray-400 text-sm mt-1">
                    Links gerados automaticamente com seu ID de rastreamento.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.map(p => {
                    // Simulate Link Generation Logic
                    // In a real app, this would come from the backend or user.productAffiliateLinks
                    const affiliateId = salesPerson.uid;
                    const salesPageUrl = p.landingPage;
                    const checkoutUrl = p.baseAffiliateLink.includes('?') 
                        ? `${p.baseAffiliateLink}&ref=${affiliateId}` 
                        : `${p.baseAffiliateLink}?ref=${affiliateId}`;

                    return (
                        <Card key={p.id} className="bg-gray-900 border-gray-800 border-l-4 border-l-blue-600 hover:border-l-blue-400 transition-all group overflow-hidden relative">
                            {/* Header */}
                            <div className="p-6 pb-4 border-b border-gray-800">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center shrink-0 border border-gray-700 shadow-inner">
                                        <ShoppingBag className="w-6 h-6 text-brand-primary"/>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-black text-white uppercase tracking-tighter truncate" title={p.name}>{p.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest bg-gray-950 px-2 py-0.5 rounded border border-gray-800">
                                                Comissão: <span className="text-green-400">{(p.commission || 10)}%</span>
                                            </span>
                                            {p.status === 'active' && (
                                                <span className="text-[10px] text-blue-400 bg-blue-900/20 px-2 py-0.5 rounded border border-blue-900/50 font-bold uppercase flex items-center gap-1">
                                                    <CheckCircle className="w-3 h-3"/> Ativo
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="p-6 pt-4 space-y-4">
                                {/* Sales Page Section - Study/View */}
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                        <span className="text-[10px] text-blue-300 font-bold uppercase flex items-center gap-1">
                                            <Globe className="w-3 h-3"/> Página de Vendas (Para Estudo)
                                        </span>
                                    </div>
                                    <div className="bg-blue-900/10 p-3 rounded-xl border border-blue-500/20 flex items-center justify-between group/link">
                                        <code className="text-xs text-blue-200 truncate flex-1 font-mono mr-2">{salesPageUrl}</code>
                                        <div className="flex gap-2">
                                             <button 
                                                onClick={() => window.open(salesPageUrl, '_blank')} 
                                                className="text-blue-400 hover:text-white transition-colors bg-blue-500/10 p-1.5 rounded hover:bg-blue-500/30" 
                                                title="Abrir Página"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5"/>
                                            </button>
                                            <button 
                                                onClick={() => copyToClipboard(salesPageUrl, "Link da Página")} 
                                                className="text-blue-400 hover:text-white transition-colors bg-blue-500/10 p-1.5 rounded hover:bg-blue-500/30" 
                                                title="Copiar Link"
                                            >
                                                <ClipboardCopy className="w-3.5 h-3.5"/>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Checkout Link Section - Sell */}
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                        <span className="text-[10px] text-green-400 font-bold uppercase flex items-center gap-1">
                                            <LinkIcon className="w-3 h-3"/> Link de Checkout (Para Vender)
                                        </span>
                                    </div>
                                    <div className="bg-green-900/10 p-3 rounded-xl border border-green-500/20 flex items-center justify-between group/link">
                                        <code className="text-xs text-green-200 truncate flex-1 font-mono mr-2">{checkoutUrl}</code>
                                        <button 
                                            onClick={() => copyToClipboard(checkoutUrl, "Link de Checkout")} 
                                            className="text-green-400 hover:text-white transition-colors bg-green-500/10 p-1.5 rounded hover:bg-green-500/30" 
                                            title="Copiar Link de Venda"
                                        >
                                            <ClipboardCopy className="w-3.5 h-3.5"/>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="px-6 pb-4">
                                <p className="text-[9px] text-gray-600 text-center italic">
                                    * Este link de checkout contém seu ID de rastreamento ({salesPerson.uid.slice(0, 8)}...).
                                </p>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </motion.div>
    );
};

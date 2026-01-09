
import React, { useState, useEffect, useMemo } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { motion, AnimatePresence } from 'framer-motion';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { 
    ClipboardCopy, Pencil, Link as LinkIcon, Eye, CheckCircle, 
    Clock, X as XIcon, LockClosed, PlusCircle, ShoppingBag, Trophy, 
    DollarSign, BarChart3, Users, Zap, ShieldCheck, 
    Search, Trash, Activity,
    Brain, Target, Star, ArrowRight, Whatsapp, Wallet, TrendingUp, PieChart, ExternalLink,
    Info, Crown, AlertTriangle
} from '../components/Icons';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { AppProduct, CheckoutLink, ProductDNA } from '../types';
import { getAppProducts, saveAppProduct, updateProductDNA, calibrateAutonomousDNA, sendInviteViaWhatsAppInstance } from '../services/mockFirebase';
import { ProductWizardModal } from '../components/ProductWizardModal';
import { NexusOnboardingModal } from '../components/NexusOnboardingModal';
import { callMestreIA } from '../services/mestreIaService';

// --- HELPERS INTERNOS ---
const KpiCard: React.FC<{ label: string, value: string, icon: React.ReactNode, color: string, subValue?: string, onClick?: () => void }> = ({ label, value, icon, color, subValue, onClick }) => (
    <div onClick={onClick} className={`bg-gray-800 p-4 rounded-xl border border-gray-700 hover:border-${color.split('-')[1]}-500/50 transition-all shadow-lg cursor-pointer hover:scale-[1.02] group relative overflow-hidden`}>
        <div className={`absolute -right-6 -top-6 w-20 h-20 rounded-full ${color.replace('text-', 'bg-').replace('400', '500')}/10 blur-xl group-hover:blur-2xl transition-all`}></div>
        <div className="flex justify-between items-start mb-2 relative z-10">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{label}</p>
            <div className={`p-2 rounded-lg ${color} bg-opacity-20 border border-current border-opacity-10`}>{icon}</div>
        </div>
        <p className="text-2xl font-black text-white relative z-10">{value}</p>
        {subValue && <p className="text-[10px] text-gray-500 font-medium mt-1">{subValue}</p>}
    </div>
);

interface AppProductsViewProps {
    navigateTo?: (page: any) => void;
}

const AppProductsView: React.FC<AppProductsViewProps> = ({ navigateTo }) => { 
    const { user } = useAuth();
    const [products, setProducts] = useState<AppProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState<'list' | 'detail'>('list');
    const [selectedProduct, setSelectedProduct] = useState<AppProduct | null>(null);
    const [activeProductTab, setActiveProductTab] = useState<'active' | 'development'>('active');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal states - wizardOpen começa como false para garantir que a lista abra primeiro
    const [wizardOpen, setWizardOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [productToEdit, setProductToEdit] = useState<AppProduct | null>(null);
    const [nexusModalOpen, setNexusModalOpen] = useState(false);
    const [createdProductName, setCreatedProductName] = useState('');
    const [createdProduct, setCreatedProduct] = useState<AppProduct | null>(null);
    const [isAffiliateManagerOpen, setIsAffiliateManagerOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const prods = await getAppProducts();
        // Filtra produtos do usuário ou todos se admin
        if (user && user.role !== 'admin' && user.role !== 'super_admin') {
            setProducts(prods.filter(p => p.ownerId === user.uid));
        } else {
            setProducts(prods);
        }
        setLoading(false);
    };

    const handleEditProduct = (product: AppProduct) => {
        setProductToEdit(product);
        setIsEditMode(true);
        setWizardOpen(true);
    };

    // Fix: Added missing handleProductUpdate function to update local state after Nexus onboarding
    const handleProductUpdate = (updatedProduct: AppProduct) => {
        setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
        if (selectedProduct && selectedProduct.id === updatedProduct.id) {
            setSelectedProduct(updatedProduct);
        }
        if (createdProduct && createdProduct.id === updatedProduct.id) {
            setCreatedProduct(updatedProduct);
        }
    };

    const handleWizardSuccess = async (savedProduct?: AppProduct) => {
        await loadData();
        if (savedProduct && savedProduct.status === 'active') {
             setCreatedProductName(savedProduct.name);
             setCreatedProduct(savedProduct); 
             setNexusModalOpen(true);
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesTab = activeProductTab === 'active' ? p.status === 'active' : p.status === 'development';
            return matchesSearch && matchesTab;
        });
    }, [products, searchTerm, activeProductTab]);

    const stats_summary = useMemo(() => {
        const activeList = products.filter(p => p.status === 'active');
        return {
            active: activeList.length,
            sales: activeList.reduce((acc, p) => acc + (p.stats.totalSales || 0), 0),
            revenue: activeList.reduce((acc, p) => acc + (p.stats.revenue || 0), 0),
            afiliados: activeList.reduce((acc, p) => acc + (p.affiliates?.length || 0), 0)
        };
    }, [products]);

    if (loading) return <div className="flex justify-center p-20"><LoadingSpinner size="lg"/></div>;

    return ( 
        <div className="space-y-8 animate-fade-in">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <ShoppingBag className="w-8 h-8 text-brand-primary"/> Meus Produtos e Ativos
                    </h2>
                    <p className="text-gray-400 text-sm">Gerencie seus produtos, links e acompanhe o ROI em tempo real.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                     <Button onClick={() => setWizardOpen(true)} className="!bg-brand-primary text-black hover:!bg-yellow-400 font-bold flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/10">
                         <PlusCircle className="w-5 h-5"/> Lançar Novo Ativo
                     </Button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <KpiCard label="Ativos em Venda" value={stats_summary.active.toString()} icon={<ShoppingBag className="w-6 h-6 text-blue-400"/>} color="text-blue-500" />
                <KpiCard label="Vendas Totais" value={stats_summary.sales.toLocaleString()} icon={<BarChart3 className="w-6 h-6 text-green-400"/>} color="text-green-500" />
                <KpiCard label="Faturamento" value={`R$ ${stats_summary.revenue.toLocaleString()}`} icon={<DollarSign className="w-6 h-6 text-yellow-400"/>} color="text-yellow-500" />
                <KpiCard label="Afiliados" value={stats_summary.afiliados.toString()} icon={<Users className="w-6 h-6 text-purple-400"/>} color="text-purple-500" />
            </div>

            <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden min-h-[500px] shadow-xl">
                <div className="flex border-b border-gray-700 bg-gray-900/30">
                    <button onClick={() => setActiveProductTab('active')} className={`flex-1 py-4 text-sm font-bold border-b-2 transition-all ${activeProductTab === 'active' ? 'border-brand-primary text-white bg-gray-800/50' : 'border-transparent text-gray-500 hover:text-white'}`}>Ativos Disponíveis</button>
                    <button onClick={() => setActiveProductTab('development')} className={`flex-1 py-4 text-sm font-bold border-b-2 transition-all ${activeProductTab === 'development' ? 'border-brand-primary text-white bg-gray-800/50' : 'border-transparent text-gray-500 hover:text-white'}`}>Em Preparação</button>
                </div>
                
                <div className="p-4 bg-gray-800 border-b border-gray-700">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500"/>
                        <input className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:border-brand-primary outline-none transition-all" placeholder="Filtrar por nome do produto..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProducts.map(product => (
                            <Card key={product.id} className="p-4 hover:border-brand-primary/50 transition-all cursor-pointer group flex flex-col h-full" onClick={() => { setSelectedProduct(product); setView('detail'); }}>
                                <div className="relative h-40 bg-gray-900 rounded-xl mb-4 overflow-hidden border border-gray-700 flex items-center justify-center">
                                    {product.coverUrl ? <img src={product.coverUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt=""/> : <ShoppingBag className="w-12 h-12 text-gray-700"/>}
                                    <div className="absolute top-2 left-2"><span className="bg-black/60 backdrop-blur-md text-white text-[9px] px-2 py-0.5 rounded-full border border-white/10 font-bold uppercase">{product.category || 'Geral'}</span></div>
                                </div>
                                <h4 className="font-bold text-white text-lg line-clamp-1 mb-2">{product.name}</h4>
                                <div className="space-y-2 text-xs text-gray-400 mb-6 flex-1">
                                    <div className="flex justify-between"><span>Plataforma:</span> <span className="text-white font-medium">{product.platform}</span></div>
                                    <div className="flex justify-between"><span>Preço:</span> <span className="text-green-400 font-bold">R$ {product.price?.toFixed(2)}</span></div>
                                    <div className="flex justify-between border-t border-gray-700/50 pt-2"><span>Sua Comissão:</span> <span className="text-yellow-400 font-bold">{product.commission}%</span></div>
                                </div>
                                <div className="mt-auto pt-4 border-t border-gray-700 flex gap-2">
                                    <Button variant="secondary" className="flex-1 !py-1.5 !text-[10px]" onClick={(e) => { e.stopPropagation(); handleEditProduct(product); }}><Pencil className="w-3 h-3 mr-1"/> Editar</Button>
                                    <Button className="flex-1 !py-1.5 !text-[10px]" onClick={(e) => { e.stopPropagation(); setSelectedProduct(product); setView('detail'); }}>Inteligência</Button>
                                </div>
                            </Card>
                        ))}
                        {filteredProducts.length === 0 && <div className="col-span-full text-center py-20 text-gray-600"><ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-20"/><p>Nenhum produto encontrado.</p></div>}
                    </div>
                </div>
            </div>

            {/* Modais de Gerenciamento - Renderizados apenas quando necessários */}
            {wizardOpen && (
                <ProductWizardModal 
                    isOpen={wizardOpen} 
                    onClose={() => setWizardOpen(false)} 
                    onSuccess={handleWizardSuccess}
                    user={user}
                    initialProduct={productToEdit}
                    isEditMode={isEditMode}
                />
            )}

            {nexusModalOpen && (
                <NexusOnboardingModal 
                    isOpen={nexusModalOpen}
                    onClose={() => setNexusModalOpen(false)}
                    productName={createdProductName}
                    product={createdProduct}
                    onUpdate={handleProductUpdate}
                />
            )}
        </div> 
    );
};

export default AppProductsView;

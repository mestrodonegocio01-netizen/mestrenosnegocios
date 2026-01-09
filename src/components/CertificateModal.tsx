
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { X as XIcon, Download, Award, CheckCircle, Brain, RefreshCw, Coins, AlertTriangle } from './Icons';
import { Student, ToolCost } from '../types';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import { getToolCosts, incrementUsageCost } from '../services/mockFirebase';
import { useAuth } from '../hooks/useAuth';

interface CertificateModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student;
    courseTitle?: string; // Optional context
}

const CertificateModal: React.FC<CertificateModalProps> = ({ isOpen, onClose, student, courseTitle = "Multiplicador Digital 15X" }) => {
    const { refreshUser } = useAuth();
    const [isGenerating, setIsGenerating] = useState(false);
    const [step, setStep] = useState<'confirm' | 'view'>('view'); // Starts at view, but Generate button triggers confirm
    const [templateGenerated, setTemplateGenerated] = useState(false);
    const [cost, setCost] = useState(5);
    
    // Theme options
    const [theme, setTheme] = useState('classic');
    const [signature, setSignature] = useState(student.displayName || 'Instrutor');
    const [title, setTitle] = useState('Certificado de Conclusão');

    useEffect(() => {
        getToolCosts().then(tools => {
            const tool = tools.find(t => t.toolId === 'certificate_generation');
            if (tool) setCost(tool.costPerTask);
        });
        
        // Check if user already has a saved template (mock logic)
        // In real app, check DB.
        if (localStorage.getItem(`cert_template_${student.uid}`)) {
            setTemplateGenerated(true);
            setStep('view');
        }
    }, [student.uid]);

    if (!isOpen) return null;

    const handleConfirmGeneration = async () => {
        if ((student.creditBalance || 0) < cost) {
            toast.error(`Saldo insuficiente. Necessário ${cost} créditos.`);
            return;
        }

        setStep('view'); // Show loading in view or transition
        setIsGenerating(true);
        
        try {
            await new Promise(r => setTimeout(r, 2000)); // Simulate AI generation
            await incrementUsageCost(cost);
            await refreshUser();
            
            setTemplateGenerated(true);
            localStorage.setItem(`cert_template_${student.uid}`, 'true'); // Save state
            toast.success("Template exclusivo gerado com sucesso!", { icon: '🎨' });
        } catch (e) {
            toast.error("Erro ao gerar template.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownload = async () => {
        setIsGenerating(true);
        const element = document.getElementById('certificate-view');
        if (element) {
            try {
                const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('l', 'mm', 'a4');
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                pdf.save(`Certificado_${student.displayName?.replace(/\s+/g, '_')}.pdf`);
                toast.success("Download iniciado!");
            } catch (error) {
                toast.error("Erro ao gerar PDF.");
            }
        }
        setIsGenerating(false);
    };

    const getThemeStyles = () => {
        switch(theme) {
            case 'modern': return 'border-l-[20px] border-l-brand-primary bg-white';
            case 'tech': return 'border-4 border-gray-800 bg-gray-100 text-gray-900';
            default: return 'border-[12px] border-double border-yellow-600 bg-white';
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[70] p-4 overflow-y-auto">
            
            {/* CONFIRMATION POPUP */}
            {step === 'confirm' && (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-gray-800 w-full max-w-sm rounded-xl p-6 border border-brand-primary/50 shadow-2xl relative z-[80] text-center">
                    <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-primary/30">
                        <Coins className="w-8 h-8 text-brand-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Gerar Template AI</h3>
                    <p className="text-gray-400 text-sm mb-4">
                        A IA criará um design único para sua escola.
                        <br/>Isso consumirá <strong>{cost} créditos</strong> do seu saldo.
                    </p>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setStep('view')} className="flex-1">Cancelar</Button>
                        <Button onClick={handleConfirmGeneration} className="flex-1 !bg-brand-primary text-black font-bold">Confirmar</Button>
                    </div>
                </motion.div>
            )}

            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                className={`bg-gray-900 w-full max-w-5xl rounded-2xl border border-gray-700 relative shadow-2xl flex flex-col overflow-hidden ${step === 'confirm' ? 'blur-sm pointer-events-none' : ''}`}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"><XIcon className="w-6 h-6" /></button>

                <div className="p-8 flex flex-col items-center text-center">
                    <div className="flex items-center gap-2 mb-2">
                        <Award className="w-8 h-8 text-yellow-500" />
                        <h2 className="text-2xl font-bold text-white">Configuração do Certificado</h2>
                    </div>
                    <p className="text-gray-400 mb-6 text-sm">Personalize o documento que seus alunos receberão ao concluir.</p>

                    {/* Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl mb-6">
                         <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                             <label className="text-xs text-gray-500 font-bold uppercase block mb-1">Título</label>
                             <input className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white text-sm" value={title} onChange={e => setTitle(e.target.value)} />
                         </div>
                         <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                             <label className="text-xs text-gray-500 font-bold uppercase block mb-1">Assinatura</label>
                             <input className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white text-sm" value={signature} onChange={e => setSignature(e.target.value)} />
                         </div>
                         <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                             <label className="text-xs text-gray-500 font-bold uppercase block mb-1">Estilo</label>
                             <select className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white text-sm" value={theme} onChange={e => setTheme(e.target.value)}>
                                 <option value="classic">Clássico (Ouro)</option>
                                 <option value="modern">Moderno (Azul)</option>
                                 <option value="tech">Tech (Dark)</option>
                             </select>
                         </div>
                    </div>

                    {/* Status Badge */}
                    {templateGenerated ? (
                        <div className="mb-4 bg-green-500/10 text-green-400 px-4 py-1.5 rounded-full border border-green-500/30 flex items-center gap-2 text-xs font-bold uppercase">
                            <CheckCircle className="w-4 h-4"/> Template Salvo e Ativo
                        </div>
                    ) : (
                        <div className="mb-4 bg-yellow-500/10 text-yellow-400 px-4 py-1.5 rounded-full border border-yellow-500/30 flex items-center gap-2 text-xs font-bold uppercase">
                            <AlertTriangle className="w-4 h-4"/> Template não gerado
                        </div>
                    )}

                    {/* Certificate Preview */}
                    <div className="relative mb-6 w-full max-w-4xl mx-auto shadow-2xl overflow-hidden rounded-xl">
                        {isGenerating && (
                            <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center text-white">
                                <Brain className="w-12 h-12 text-purple-500 animate-pulse mb-3"/>
                                <p className="font-bold">Mestre IA criando design...</p>
                            </div>
                        )}
                        
                        <div id="certificate-view" className={`p-12 relative w-full aspect-[1.414/1] flex flex-col justify-between ${getThemeStyles()}`}>
                            {/* Watermark */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                                <Award className="w-[400px] h-[400px] text-black" />
                            </div>

                            <div className="relative z-10 h-full flex flex-col justify-between p-4">
                                <div className="text-center space-y-6">
                                    <div>
                                        <h1 className="text-4xl md:text-5xl font-serif font-bold uppercase tracking-wider mb-2">{title}</h1>
                                        <div className="h-1 w-24 bg-gray-300 mx-auto"></div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <p className="text-lg uppercase tracking-widest opacity-70">Certificamos que</p>
                                        <h2 className="text-3xl md:text-4xl font-bold border-b-2 border-gray-300 pb-2 inline-block px-8 min-w-[50%]">
                                            {student.displayName?.toUpperCase()}
                                        </h2>
                                    </div>
                                    
                                    <p className="text-lg max-w-xl mx-auto leading-relaxed">
                                        Concluiu com êxito o curso <strong className="text-xl">"{courseTitle}"</strong>, demonstrando dedicação e competência.
                                    </p>
                                </div>

                                <div className="flex justify-between items-end w-full pt-8 px-8">
                                    <div className="text-center">
                                        <p className="text-sm font-bold">{new Date().toLocaleDateString()}</p>
                                        <div className="h-px w-32 bg-gray-400 mt-1"></div>
                                        <p className="text-[10px] opacity-60 mt-1 uppercase tracking-wider">Data</p>
                                    </div>
                                    
                                    <div className="w-24 h-24 rounded-full border-4 border-double border-current opacity-30 flex items-center justify-center">
                                        <Award className="w-12 h-12" />
                                    </div>

                                    <div className="text-center">
                                        <p className="font-signature text-2xl transform -rotate-2 mb-[-5px]">{signature}</p>
                                        <div className="h-px w-40 bg-gray-400 mt-1"></div>
                                        <p className="text-[10px] opacity-60 mt-1 uppercase tracking-wider">Assinatura</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 w-full max-w-2xl">
                        {!templateGenerated ? (
                             <Button 
                                onClick={() => setStep('confirm')} 
                                className="flex-1 !py-3 !bg-purple-600 hover:!bg-purple-500 font-bold shadow-lg shadow-purple-900/20"
                            >
                                <Brain className="w-5 h-5 mr-2" /> GERAR TEMPLATE AGORA
                            </Button>
                        ) : (
                            <Button 
                                onClick={() => setStep('confirm')} 
                                variant="secondary"
                                className="flex-1 !py-3 border-dashed border-gray-600"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" /> Gerar Novo (Recriar)
                            </Button>
                        )}
                        
                        <Button 
                            onClick={handleDownload} 
                            disabled={!templateGenerated || isGenerating}
                            className="flex-1 !py-3 !bg-green-600 hover:!bg-green-500 font-bold"
                        >
                            {isGenerating ? 'Processando...' : <><Download className="w-5 h-5 mr-2" /> BAIXAR PDF PREVIEW</>}
                        </Button>
                    </div>
                </div>
            </motion.div>
            
            {/* Font Fix */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');
                .font-signature { font-family: 'Great Vibes', cursive; }
                .font-serif { font-family: 'Playfair Display', serif; }
            `}</style>
        </div>
    );
};

export default CertificateModal;


import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrainingModule, Course, CourseCategory, SchoolSettings, FinancialViability } from '../types';
import { 
    getTrainingModules, 
    updateTrainingData, 
    uploadFileToStorage, 
    getCourses, 
    saveCourse, 
    deleteCourse,
    consumeCredits
} from '../services/mockFirebase';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { 
    PlusCircle, Trash, BookOpen, ArrowLeft, HeartPulse, 
    Activity, Brain, X as XIcon, CloudUpload, Sparkles, 
    RefreshCw, Smartphone, List, Layers, Zap, CheckCircle, 
    Info, Target, DollarSign, Pencil, ShieldCheck, Camera, 
    Star, Crown, Film, Mic, FileText, Globe, Search, Palette, 
    Monitor, Megaphone, Link as LinkIcon, ChevronRight
} from '../components/Icons';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { 
    MASTER_SYSTEM_PROMPT, 
    PERSONAL_MASTER_PROTOCOL, 
    THERAPY_BEHAVIOR_PROMPT, 
    SLIMMING_MASTER_PROTOCOL 
} from '../services/prompts';
import { callMestreIA, generateCourseCoverImage } from '../services/mestreIaService';
import { useAuth } from '../hooks/useAuth';
import { SchoolSetupModal } from '../components/SchoolSetupModal';

// --- CONSTANTS & CONTEXTS (REPLICATED FROM STUDENT VIEW) ---

const CATEGORY_CONTEXT: Record<string, {
    titlePlaceholder: string;
    promisePlaceholder: string;
    aiNamingContext: string;
    contentHint: string;
    icon: any;
}> = {
    standard: {
        titlePlaceholder: "Ex: Método Mestre 50X",
        promisePlaceholder: "Ex: Vou tirar você do zero e te transformar em um empresário...",
        aiNamingContext: "marketing digital e negócios",
        contentHint: "Suba vídeos, PDFs ou links de aulas sobre negócios e vendas.",
        icon: BookOpen
    },
    personal_master: {
        titlePlaceholder: "Ex: Mentor IA: Estratégia de Carreira",
        promisePlaceholder: "Ex: Tenha acesso à minha metodologia de gestão 24h por dia...",
        aiNamingContext: "mentoria personalizada e clonagem de conhecimento",
        contentHint: "Suba áudios de consultorias, palestras ou PDFs com seu método.",
        icon: Brain
    },
    therapy_master: {
        titlePlaceholder: "Ex: Jornada da Reconstrução Emocional",
        promisePlaceholder: "Ex: Um protocolo científico seguro para superar crises...",
        aiNamingContext: "terapia, psicologia e bem-estar emocional",
        contentHint: "Suba materiais teóricos sobre a base clínica e exercícios.",
        icon: HeartPulse
    },
    slimming_master: {
        titlePlaceholder: "Ex: Protocolo Bio-Burn 30D",
        promisePlaceholder: "Ex: Reprograme seu metabolismo para queimar gordura...",
        aiNamingContext: "emagrecimento, bio-hacking e nutrição",
        contentHint: "Suba planos alimentares, tabelas nutricionais ou vídeos de treinos.",
        icon: Activity
    }
};

const CATEGORIES_LIST = [
    { 
        id: 'standard', 
        label: 'Curso Tradicional', 
        icon: BookOpen, 
        color: 'blue', 
        desc: 'Transforme conhecimento em escala passiva.',
        longDesc: 'O Modelo de Curso Tradicional é a espinha dorsal do mercado digital. Com ele, você estrutura uma jornada linear de aprendizado.'
    },
    { 
        id: 'personal_master', 
        label: 'Mestre Pessoal', 
        icon: Brain, 
        color: 'purple', 
        desc: 'Clone seu cérebro. Ofereça um mentor IA.',
        longDesc: 'O Mestre Pessoal é uma evolução tecnológica. Em vez de apenas vídeos, seu aluno ganha uma IA personalizada treinada com o SEU método.'
    },
    { 
        id: 'therapy_master', 
        label: 'Mestre da Terapia', 
        icon: HeartPulse, 
        color: 'pink', 
        desc: 'Jornadas de bem-estar científicas (TCC/ACT).',
        longDesc: 'O Mestre da Terapia foca na erradicação da dor e na vitalidade do aluno. É um protocolo clínico automatizado.'
    },
    { 
        id: 'slimming_master', 
        label: 'Mestre do Emagrecimento', 
        icon: Activity, 
        color: 'green', 
        desc: 'Dominando o nicho de saúde.',
        longDesc: 'O Mestre do Emagrecimento é uma máquina de transformar corpos. Use a IA para analisar o biotipo do aluno.'
    }
];

interface FileQueueItem {
    id: string;
    file: any;
    status: 'pending' | 'processing' | 'completed' | 'error';
    progress: number;
    type: 'audio' | 'video' | 'pdf' | 'doc' | 'image';
}

const NICHOS_BY_CATEGORY: Record<string, string[]> = {
    all: ["Marketing Digital", "Finanças", "Saúde", "Relacionamentos", "Desenvolvimento Pessoal", "Tecnologia", "Negócios", "Espiritualidade"],
    standard: ["Marketing Digital", "Finanças", "Saúde", "Relacionamentos", "Desenvolvimento Pessoal"],
    personal_master: ["Negócios", "Finanças", "Marketing", "Tecnologia", "Idiomas", "Nutrição", "Psicologia"],
    therapy_master: ["Saúde Mental", "Psicologia", "Bem-estar", "Autoconhecimento"],
    slimming_master: ["Saúde & Emagrecimento", "Fitness", "Nutrição", "Bio-hacking"]
};

// --- WIZARD COMPONENT ---

const CourseCreationWizard: React.FC<{ course: Course | null, onClose: () => void, onSave: () => void }> = ({ course, onClose, onSave }) => {
    const { user } = useAuth();
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
    const [isProcessing, setIsProcessing] = useState(false);
    const [nameSuggestions, setNameSuggestions] = useState<{name: string, reason: string}[]>([]);
    const [isSchoolSetupOpen, setIsSchoolSetupOpen] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const [selectedCategoryPreview, setSelectedCategoryPreview] = useState<any>(null);

    // File/Content State
    const [fileQueue, setFileQueue] = useState<FileQueueItem[]>([]);
    const [addedLinks, setAddedLinks] = useState<string[]>([]);
    const [resourceLink, setResourceLink] = useState('');

    const [data, setData] = useState<any>(course || {
        id: 'new-' + Date.now(),
        title: '',
        description: '',
        coverUrl: '',
        niche: '',
        transformation: '',
        instructor: 'Mestre dos Negócios',
        totalModules: 0,
        salesChannels: [],
        category: 'standard',
        knowledgeIdeas: '',
        schoolSubdomain: '',
        slug: '',
        aiConfig: { systemPrompt: MASTER_SYSTEM_PROMPT, specialty: '', voiceId: 'adam', welcomeMessage: 'Olá! Sou seu Mestre Pessoal.' },
        safetyConfig: { showEmergencyButton: true, triggerWarnings: true, therapyType: 'integrative' },
        financialViability: null
    });

    const currentContext = CATEGORY_CONTEXT[data.category] || CATEGORY_CONTEXT.standard;

    // --- AI ACTIONS ---

    const handleGenerateName = async () => {
        if (!data.niche || !data.transformation) return toast.error("Preencha o nicho e a transformação.");
        setIsProcessing(true);
        try {
            const res = await callMestreIA('course_naming_refiner', { 
                objective: data.niche, 
                transformation: data.transformation,
                name: data.title || '' 
            });
            let content = res.output;
            if (content.includes('```json')) content = content.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(content);
            setNameSuggestions(parsed.suggestions || []);
            toast.success("Sugestões geradas!");
        } catch (e) {
            toast.error("Erro ao gerar nomes.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleGenerateCover = async () => {
        if (!data.title || !data.transformation) return toast.error("Título e Transformação obrigatórios.");
        setIsProcessing(true);
        const tid = toast.loading("Nexus IA: Projetando design...");
        try {
            const imageUrl = await generateCourseCoverImage({
                title: data.title,
                niche: data.niche,
                category: data.category,
                transformation: data.transformation
            });
            setData({ ...data, coverUrl: imageUrl });
            toast.success("Capa Gerada!", { id: tid });
        } catch (e) {
            toast.error("Erro ao gerar imagem.", { id: tid });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleGeneratePromise = async () => {
        if (!data.transformation) return toast.error("Defina a transformação primeiro.");
        setIsProcessing(true);
        try {
            const res = await callMestreIA('promise_architect', { 
                promise: data.description,
                niche: data.niche,
                transformation: data.transformation
            });
            setData({...data, description: res.output});
            toast.success("Promessa Refinada!");
        } catch (e) {
            toast.error("Erro ao processar.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleGenerateSummary = async () => {
        setIsProcessing(true);
        try {
            const fileNames = fileQueue.map(f => f.file.name).join(', ');
            const links = addedLinks.join(', ');
            const res = await callMestreIA('method_architect', { 
                ideas: `${data.description}\n\nArquivos: ${fileNames}\nLinks: ${links}` 
            });
            setData({...data, knowledgeIdeas: res.output});
            toast.success("Estrutura gerada!");
        } catch (e) {
            toast.error("Erro ao gerar estrutura.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRunFinancialAnalysis = async () => {
        setIsProcessing(true);
        setTimeout(() => {
            const viability: FinancialViability = {
                suggestedTickets: [
                    { label: 'Low Ticket', value: 47.90, reasoning: 'Captura rápida.' },
                    { label: 'Padrão', value: 197.00, reasoning: 'Ideal.' },
                    { label: 'High Ticket', value: 997.00, reasoning: 'Mentoria.' }
                ],
                offerMarketingPackage: true,
                nexusVerdict: `PROJETO COM ALTA VIABILIDADE.\nAnalisamos ${data.niche} e sua estrutura suporta escala imediata.`
            };
            setData({ ...data, financialViability: viability });
            setIsProcessing(false);
            toast.success("Análise CFO Concluída!");
        }, 1500);
    };

    const handleFinalSave = async () => {
        setIsProcessing(true);
        try {
            await saveCourse({ ...data, isPublished: true });
            toast.success("TREINAMENTO 50X PUBLICADO COM SUCESSO!");
            onSave();
            onClose();
        } catch (e) {
            toast.error("Erro ao publicar.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []) as any[];
        const newItems: FileQueueItem[] = files.map(f => ({
            id: `file-${Date.now()}-${Math.random()}`,
            file: f, status: 'completed', progress: 100,
            type: f.type.startsWith('audio') ? 'audio' : f.type.startsWith('video') ? 'video' : 'pdf'
        }));
        setFileQueue([...fileQueue, ...newItems]);
    };

    return (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[100] p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-800 w-full max-w-5xl rounded-[3rem] border border-gray-700 shadow-2xl flex flex-col max-h-[95vh] relative overflow-hidden">
                
                {/* Header do Wizard */}
                <div className="p-8 border-b border-gray-700 bg-gray-900/50 flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">
                            <span>Painel Admin</span>
                            <span className="text-gray-700">/</span>
                            <span className="text-brand-primary">Passo {step} de 6</span>
                        </div>
                        <h3 className="text-xl font-black text-white uppercase">Orquestrador de Treinamento</h3>
                        <div className="flex gap-2 mt-2">
                            {[1, 2, 3, 4, 5, 6].map(s => (
                                <div key={s} className={`h-1 w-10 rounded-full transition-all duration-500 ${s <= step ? 'bg-brand-primary shadow-[0_0_10px_#FACC15]' : 'bg-gray-700'}`}></div>
                            ))}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors"><XIcon className="w-6 h-6"/></button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                    
                    {/* ETAPA 1: CATEGORIA */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                            {CATEGORIES_LIST.map(cat => (
                                <div 
                                    key={cat.id} 
                                    onClick={() => setSelectedCategoryPreview(cat)} 
                                    className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all flex flex-col gap-4 items-start bg-gray-900 border-gray-700 hover:border-brand-primary`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-2xl bg-gray-800 border border-gray-700 text-${cat.color}-400 shadow-inner`}><cat.icon className="w-7 h-7" /></div>
                                        <p className="text-sm font-black text-white uppercase tracking-tighter">{cat.label}</p>
                                    </div>
                                    <p className="text-[11px] text-gray-400 font-medium leading-relaxed">{cat.desc}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ETAPA 2: DADOS BÁSICOS */}
                    {step === 2 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
                            <div className="space-y-6">
                                <div className="space-y-1">
                                    <label className="text-xs font-black text-white uppercase tracking-widest block ml-1">Nicho*</label>
                                    <select className="w-full bg-gray-900 border border-gray-600 rounded-2xl p-4 text-white text-sm font-bold focus:border-brand-primary outline-none" value={data.niche} onChange={e => setData({...data, niche: e.target.value})}>
                                        <option value="">Selecione...</option>
                                        {NICHOS_BY_CATEGORY[data.category].map(n => <option key={n} value={n}>{n}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-black text-white uppercase tracking-widest block ml-1">Transformação Principal*</label>
                                    <textarea className="w-full bg-gray-900 border border-gray-600 rounded-2xl p-4 text-white text-sm h-24 outline-none focus:border-brand-primary" value={data.transformation} onChange={e => setData({...data, transformation: e.target.value})} placeholder="O que o aluno se torna?" />
                                </div>
                                <Input label="Nome Principal*" value={data.title} onChange={e => setData({...data, title: e.target.value})} placeholder={currentContext.titlePlaceholder} />
                                <Button onClick={handleGenerateName} isLoading={isProcessing} className="w-full !py-3 !text-[10px] font-black uppercase tracking-widest !bg-purple-600 border border-purple-400/30 shadow-xl">
                                    <Sparkles className="w-4 h-4 mr-2"/> Sugerir Nomes c/ IA
                                </Button>
                                {nameSuggestions.length > 0 && (
                                    <div className="grid gap-2 mt-4">
                                        {nameSuggestions.map((n, i) => (
                                            <button key={i} onClick={() => setData({...data, title: n.name})} className="text-left p-3 rounded-xl bg-gray-700 hover:bg-gray-600 text-xs border border-gray-600">
                                                <span className="font-bold text-white">{n.name}</span>
                                                <p className="text-[9px] text-gray-400 mt-1">{n.reason}</p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-6">
                                <label className="text-xs font-black text-white uppercase tracking-widest block ml-1">Capa do Treinamento</label>
                                <div className="bg-gray-900/50 p-6 rounded-[2rem] border-2 border-dashed border-gray-700 flex flex-col items-center justify-center text-center relative h-52 group overflow-hidden">
                                    {data.coverUrl ? <img src={data.coverUrl} className="w-full h-full object-cover rounded-2xl" /> : <Camera className="w-10 h-10 text-gray-600" />}
                                    <input type="file" className="hidden" id="admin-cover-up" onChange={e => { const f = e.target.files?.[0]; if(f) { const r = new FileReader(); r.onloadend = () => setData({...data, coverUrl: r.result as string}); r.readAsDataURL(f); } }} />
                                    <label htmlFor="admin-cover-up" className="absolute inset-0 cursor-pointer"></label>
                                </div>
                                <Button onClick={handleGenerateCover} isLoading={isProcessing} className="w-full !py-3 !text-[10px] font-black uppercase tracking-widest !bg-purple-600 border border-purple-400/30">
                                    <Camera className="w-4 h-4 mr-2"/> Gerar Capa com IA
                                </Button>
                                <Button onClick={() => setIsSchoolSetupOpen(true)} variant="secondary" className="w-full !text-xs font-bold border-gray-700">
                                    <Monitor className="w-4 h-4 mr-2"/> Configurar Escola White Label
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* ETAPA 3: PROMESSA */}
                    {step === 3 && (
                        <div className="space-y-6 animate-fade-in">
                            <h4 className="text-sm font-black text-white uppercase tracking-widest ml-1">Promessa Central do Treinamento</h4>
                            <textarea 
                                className="w-full bg-gray-900 border border-gray-700 rounded-[2rem] p-8 text-white text-lg h-52 outline-none focus:border-brand-primary"
                                value={data.description}
                                onChange={e => setData({...data, description: e.target.value})}
                                placeholder={currentContext.promisePlaceholder}
                            />
                            <Button onClick={handleGeneratePromise} isLoading={isProcessing} className="!bg-purple-600 hover:!bg-purple-500 font-black uppercase text-[10px] tracking-widest !py-3 px-6 shadow-xl">
                                <Zap className="w-4 h-4 mr-2"/> Otimizar Promessa com Nexus IA
                            </Button>
                        </div>
                    )}

                    {/* ETAPA 4: CONTEÚDO */}
                    {step === 4 && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
                            <div className="bg-gray-900 border border-gray-700 rounded-[2rem] p-6 space-y-6">
                                <h4 className="text-white font-bold mb-1 flex items-center gap-2 uppercase text-xs tracking-widest"><CloudUpload className="w-4 h-4 text-blue-400"/> Base de Conhecimento</h4>
                                <div className="space-y-3">
                                    {fileQueue.map(item => (
                                        <div key={item.id} className="flex justify-between items-center bg-black/40 p-3 rounded-xl border border-gray-700">
                                            <div className="flex items-center gap-3">
                                                <FileText className="w-4 h-4 text-white"/>
                                                <span className="text-xs text-white font-bold truncate w-40">{item.file.name}</span>
                                            </div>
                                            <button onClick={() => setFileQueue(fileQueue.filter(f => f.id !== item.id))} className="text-red-500"><Trash className="w-4 h-4"/></button>
                                        </div>
                                    ))}
                                    <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-700 rounded-2xl cursor-pointer hover:bg-blue-500/5 transition-all">
                                        <input type="file" className="hidden" multiple onChange={handleFileSelection} />
                                        <PlusCircle className="w-8 h-8 text-gray-600 mb-2"/>
                                        <span className="text-[10px] text-gray-500 font-black uppercase">Adicionar Materiais</span>
                                    </label>
                                </div>
                                <div className="flex gap-2">
                                    <input className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-xs text-white outline-none" placeholder="Link YouTube/Drive..." value={resourceLink} onChange={e => setResourceLink(e.target.value)} />
                                    <Button onClick={() => { if(resourceLink) { setAddedLinks([...addedLinks, resourceLink]); setResourceLink(''); } }} className="!py-2 !px-3"><LinkIcon className="w-4 h-4"/></Button>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <label className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2"><Pencil className="w-4 h-4 text-brand-primary"/> Grade Curricular Gerada</label>
                                <div className="bg-gray-950 border border-gray-700 rounded-[2rem] p-6 text-white text-sm h-[380px] overflow-y-auto custom-scrollbar">
                                    {data.knowledgeIdeas ? <div className="whitespace-pre-wrap">{data.knowledgeIdeas}</div> : <p className="text-gray-600 italic">Aguardando geração de estrutura...</p>}
                                </div>
                                <Button onClick={handleGenerateSummary} isLoading={isProcessing} className="w-full !bg-purple-600 font-black uppercase text-[10px] tracking-widest shadow-xl">
                                    <Brain className="w-4 h-4 mr-2"/> Gerar Resumo Estruturado (IA)
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* ETAPA 5: FINANCEIRO */}
                    {step === 5 && (
                        <div className="space-y-8 animate-fade-in">
                            <div className="bg-gray-900 border border-brand-primary/30 p-8 rounded-[3rem] relative overflow-hidden">
                                <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
                                    <div className="flex-1"> 
                                        <h4 className="text-brand-primary font-black uppercase text-xs tracking-[0.3em] mb-2">Nexus CFO</h4> 
                                        <h3 className="text-white text-3xl font-black leading-tight mb-4">Análise de Viabilidade</h3> 
                                        <p className="text-gray-400 text-sm max-w-md">O Nexus analisa custos de processamento e sugere o ticket ideal.</p> 
                                    </div>
                                    {!data.financialViability && <Button onClick={handleRunFinancialAnalysis} isLoading={isProcessing} className="!bg-brand-primary text-black font-black uppercase">Gerar Análise CFO</Button>}
                                </div>
                                {data.financialViability && (
                                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {data.financialViability.suggestedTickets.map((t: any, i: number) => (
                                            <div key={i} className="bg-gray-800 p-5 rounded-2xl border border-gray-700">
                                                <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">{t.label}</p>
                                                <p className="text-2xl font-black text-white">R$ {t.value.toFixed(2)}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ETAPA 6: PUBLICAÇÃO */}
                    {step === 6 && (
                        <div className="space-y-8 animate-fade-in text-center">
                            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/50"><ShieldCheck className="w-12 h-12 text-green-500" /></div>
                            <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Protocolo de Deploy Ativo</h2>
                            <p className="text-gray-400 text-sm max-w-lg mx-auto">Confirme que todos os ativos foram configurados corretamente conforme as regras da Mestre nos Negócios.</p>
                            <label className="flex items-center gap-4 p-6 bg-black/40 rounded-[2rem] border border-gray-700 cursor-pointer group hover:border-brand-primary max-w-xl mx-auto text-left">
                                <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="w-7 h-7 rounded-lg bg-gray-800 border-gray-600 text-brand-primary" />
                                <div className="flex-1"><span className="text-sm font-black text-white uppercase block mb-1">Autorizo a publicação em produção</span></div>
                            </label>
                        </div>
                    )}
                </div>

                {/* Footer do Wizard */}
                <div className="p-8 border-t border-gray-700 bg-gray-900 flex justify-between rounded-b-[3rem]">
                    <Button variant="secondary" onClick={() => { if(step > 1) setStep((step-1) as any); else onClose(); }} className="!bg-gray-900 border-gray-700 text-gray-500">Voltar</Button>
                    {step < 6 ? (
                        <Button onClick={() => setStep((step+1) as any)} disabled={step === 2 && !data.title} className="!px-12 !py-4 shadow-xl">Avançar Passo</Button>
                    ) : (
                        <Button onClick={handleFinalSave} isLoading={isProcessing} disabled={!accepted} className="!px-12 !py-4 !bg-green-600 font-black shadow-2xl">PUBLICAR CURSO</Button>
                    )}
                </div>
            </motion.div>

            {/* Category Preview Modal (Same as student) */}
            <AnimatePresence>
                {selectedCategoryPreview && (
                    <div className="fixed inset-0 bg-black/98 flex items-center justify-center z-[200] p-4 overflow-y-auto">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }} 
                            animate={{ scale: 1, opacity: 1, y: 0 }} 
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className={`bg-gray-800 w-full max-w-2xl rounded-[3rem] border-2 border-${selectedCategoryPreview.color}-500/50 shadow-[0_0_60px_rgba(0,0,0,1)] p-8 md:p-12 relative overflow-hidden`}
                        >
                            <div className={`absolute top-0 right-0 w-64 h-64 bg-${selectedCategoryPreview.color}-500/5 rounded-full blur-[100px] pointer-events-none`}></div>
                            <div className="relative z-10 text-center">
                                <div className={`w-24 h-24 bg-${selectedCategoryPreview.color}-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-${selectedCategoryPreview.color}-500/30`}>
                                    <selectedCategoryPreview.icon className={`w-12 h-12 text-${selectedCategoryPreview.color}-400`} />
                                </div>
                                <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">{selectedCategoryPreview.label}</h3>
                                <div className="bg-gray-900/50 rounded-[2rem] p-8 border border-gray-700 text-left mb-10">
                                    <p className="text-gray-300 text-base leading-relaxed whitespace-pre-wrap font-medium">{selectedCategoryPreview.longDesc}</p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Button variant="secondary" onClick={() => setSelectedCategoryPreview(null)} className="flex-1 !py-5 !bg-gray-700 border-gray-600 text-gray-300 uppercase font-black tracking-widest text-xs">Voltar</Button>
                                    <Button 
                                        onClick={() => { setData({...data, category: selectedCategoryPreview.id as any}); setSelectedCategoryPreview(null); setStep(2); }}
                                        className={`flex-1 !py-5 !bg-${selectedCategoryPreview.color}-600 hover:!bg-${selectedCategoryPreview.color}-500 text-white uppercase font-black tracking-widest text-xs shadow-2xl`}
                                    >
                                        Prosseguir com este Modelo
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            
            <SchoolSetupModal 
                isOpen={isSchoolSetupOpen} 
                onClose={() => setIsSchoolSetupOpen(false)} 
                onSuccess={(s) => { setData({...data, schoolSubdomain: s.subdomain}); setIsSchoolSetupOpen(false); }} 
            />
        </div>
    );
};

const AdminTrainingPage: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [viewMode, setViewMode] = useState<'courses' | 'modules'>('courses');
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [modules, setModules] = useState<TrainingModule[]>([]);
    const [loading, setLoading] = useState(true);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        const [c, m] = await Promise.all([getCourses(), getTrainingModules()]);
        setCourses(c);
        setModules(m);
        setLoading(false);
    };

    const handleManageCourse = (course: Course) => {
        setSelectedCourse(course);
        setViewMode('modules');
    };

    const handleDeleteCourse = async (id: string) => {
        if (confirm("Tem certeza?")) {
            await deleteCourse(id);
            loadData();
            toast.success("Curso removido.");
        }
    };

    const handleAddModule = () => {
        if (!selectedCourse) return;
        const newMod: TrainingModule = { id: `mod-${Date.now()}`, courseId: selectedCourse.id, title: "Novo Módulo", order: modules.length + 1, lessons: [] };
        const updated = [...modules, newMod];
        setModules(updated);
        updateTrainingData(updated);
    };

    if (loading) return <div className="flex justify-center p-20"><LoadingSpinner size="lg"/></div>;

    return (
        <div className="space-y-8 pb-20">
            {viewMode === 'courses' ? (
                <div className="animate-fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Gestão de Treinamentos 50X</h1>
                            <p className="text-gray-400 text-sm">Controle centralizado de cursos e IA Orquestradora.</p>
                        </div>
                        <Button onClick={() => { setEditingCourse(null); setIsWizardOpen(true); }} className="!bg-green-600 hover:!bg-green-500 font-bold shadow-lg">
                            <PlusCircle className="w-5 h-5 mr-2"/> Orquestrar Novo Curso
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map(course => (
                            <Card key={course.id} className="flex flex-col overflow-hidden group hover:border-brand-primary transition-colors p-0 rounded-[2rem] bg-gray-800 border-gray-700 shadow-xl">
                                <div className="h-44 bg-gray-900 flex items-center justify-center relative overflow-hidden">
                                    {course.coverUrl ? <img src={course.coverUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <BookOpen className="w-12 h-12 text-gray-700"/>}
                                    <div className="absolute top-2 right-2 flex gap-1">
                                        <span className="bg-black/60 backdrop-blur-md text-[10px] text-white px-2 py-1 rounded font-bold uppercase border border-white/20">
                                            {course.category?.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="font-bold text-white text-lg line-clamp-1">{course.title}</h3>
                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 min-h-[32px]">{course.transformation || 'Aguardando publicação...'}</p>
                                    <div className="mt-6 grid grid-cols-2 gap-2 pt-4 border-t border-gray-700">
                                        <Button variant="secondary" className="!text-[10px] font-black uppercase !py-2 !bg-gray-700 border-gray-600" onClick={() => handleManageCourse(course)}>Módulos</Button>
                                        <Button variant="secondary" className="!text-[10px] font-black uppercase !py-2 !bg-red-900/20 text-red-400 border-red-900/50" onClick={() => handleDeleteCourse(course.id)}>Excluir</Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="animate-fade-in">
                    <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => setViewMode('courses')} className="bg-gray-800 p-2 rounded-lg hover:bg-gray-700 text-gray-400 border border-gray-700">
                            <ArrowLeft className="w-6 h-6"/>
                        </button>
                        <div>
                            <h2 className="text-2xl font-bold text-white">{selectedCourse?.title}</h2>
                            <p className="text-xs text-gray-400">Gerenciamento de Grade e Aulas</p>
                        </div>
                    </div>
                    <Card className="p-6 bg-gray-800 border-gray-700 rounded-[2rem] shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-white font-bold flex items-center gap-2 text-lg uppercase tracking-tight"><List className="w-5 h-5 text-brand-primary"/> Módulos do Treinamento</h3>
                            <Button onClick={handleAddModule} className="!bg-brand-primary text-black font-bold uppercase text-xs">+ Novo Módulo</Button>
                        </div>
                        <div className="space-y-4">
                            {modules.filter(m => m.courseId === selectedCourse?.id).map(mod => (
                                <div key={mod.id} className="bg-gray-900 p-4 rounded-xl border border-gray-700 flex justify-between items-center group hover:border-brand-primary/50 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-gray-800 p-2 rounded-lg border border-gray-700"><Layers className="w-4 h-4 text-brand-primary"/></div>
                                        <span className="text-white font-bold text-sm uppercase tracking-tight">{mod.title}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="secondary" className="!py-1.5 !text-[10px] font-black uppercase border-gray-700">Aulas</Button>
                                        <button className="p-2 text-gray-600 hover:text-red-400 transition-colors"><Trash className="w-4 h-4"/></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
            {isWizardOpen && <CourseCreationWizard course={editingCourse} onClose={() => setIsWizardOpen(false)} onSave={loadData} />}
        </div>
    );
};

export default AdminTrainingPage;

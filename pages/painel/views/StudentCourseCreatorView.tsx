
import React, { useState, useEffect } from 'react';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { 
    PlusCircle, BookOpen, Brain, Settings, X as XIcon, Sparkles, 
    Zap, DollarSign, TrendingUp, Target, Pencil, 
    Activity, ShieldCheck, HeartPulse, Camera, RefreshCw, LockClosed,
    CheckCircle, Info, ChevronRight, ArrowLeft, CloudUpload, Trash, Layers,
    Smartphone, FileText, BarChart3, AlertTriangle, Coins, ShoppingBag, Phone, Mic, ShieldAlert,
    Layout, List, Gauge, Film, Clock, Rocket, Link as LinkIcon, Image, Youtube, Palette, Monitor, Megaphone
} from '../../../components/Icons';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { Course, CourseCategory, FinancialViability, SchoolSettings, StudentPage } from '../../../types';
import { useAuth } from '../../../hooks/useAuth';
import toast from 'react-hot-toast';
import { consumeCredits, getToolCosts, uploadFileToStorage, getCourses, saveCourse, deleteCourse } from '../../../services/mockFirebase';
import { callMestreIA, generateCourseCoverImage } from '../../../services/mestreIaService';
import { motion, AnimatePresence } from 'framer-motion';
import { SchoolSetupModal } from '../../../components/SchoolSetupModal';
import { AICreditGate } from '../../../components/AICreditGate';

const MotionDiv = motion.div as any;

const CATEGORY_CONTEXT: Record<string, {
    titlePlaceholder: string;
    promisePlaceholder: string;
    aiNamingContext: string;
    contentHint: string;
    icon: any;
}> = {
    standard: {
        titlePlaceholder: "Ex: Método Mestre 50X",
        promisePlaceholder: "Ex: Vou tirar você do zero e te transformar em um empresário que fatura R$ 10k/mês através de tráfego pago...",
        aiNamingContext: "marketing digital e negócios",
        contentHint: "Suba vídeos, PDFs ou links de aulas sobre negócios e vendas para que a IA estruture seu treinamento.",
        icon: BookOpen
    },
    personal_master: {
        titlePlaceholder: "Ex: Mentor IA: Estratégia de Carreira",
        promisePlaceholder: "Ex: Tenha acesso à minha metodologia de gestão 24h por dia para resolver qualquer crise na sua empresa em minutos...",
        aiNamingContext: "mentoria personalizada e clonagem de conhecimento",
        contentHint: "Suba áudios de consultorias, palestras ou PDFs com seu método de ensino exclusivo para clonar seu cérebro.",
        icon: Brain
    },
    therapy_master: {
        titlePlaceholder: "Ex: Jornada da Reconstrução Emocional",
        promisePlaceholder: "Ex: Um protocolo científico seguro para superar crises de ansiedade e recuperar o controle da sua vida em 21 dias...",
        aiNamingContext: "terapia, psicologia e bem-estar emocional",
        contentHint: "Suba materiais teóricos sobre a base clínica e exercícios de regulação emocional para configurar o protocolo clínico.",
        icon: HeartPulse
    },
    slimming_master: {
        titlePlaceholder: "Ex: Protocolo Bio-Burn 30D",
        promisePlaceholder: "Ex: Reprograme seu metabolismo para queimar gordura visceral de forma natural sem dietas restritivas...",
        aiNamingContext: "emagrecimento, bio-hacking e nutrição",
        contentHint: "Suba planos alimentares, tabelas nutricionais ou vídeos de treinos para que a IA gere planos adaptativos.",
        icon: Activity
    }
};

const CATEGORIES_LIST = [
    { 
        id: 'standard', 
        label: 'Curso Tradicional', 
        icon: BookOpen, 
        color: 'blue', 
        desc: 'Transforme conhecimento em escala passiva. O modelo ideal para quem deseja vender videoaulas e materiais em PDF com estrutura de módulos e quizzes automáticos.',
        longDesc: 'O Modelo de Curso Tradicional é a espinha dorsal do mercado digital. Com ele, você estrutura uma jornada linear de aprendizado.\n\nBenefícios estratégicos:\n• Ganhos Financeiros: Margem de lucro altíssima.\n• Status: Emissão de certificado oficial ao final da jornada.\n• Alívio: Conteúdo que responde às dúvidas sozinho.'
    },
    { 
        id: 'personal_master', 
        label: 'Mestre Pessoal', 
        icon: Brain, 
        color: 'purple', 
        desc: 'Clone seu cérebro. Ofereça um mentor IA que responde com seu tom de voz e guia o aluno individualmente 24 horas por dia.',
        longDesc: 'O Mestre Pessoal é uma evolução tecnológica. Em vez de apenas vídeos, seu aluno ganha uma IA personalizada treinada com o SEU método.\n\nBenefícios estratégicos:\n• Exclusividade: Mentor IA disponível 24h.\n• Escala: Atenda 10.000 alunos com qualidade 1-on-1.\n• Valor Percebido: Permite cobrar tickets mais altos.'
    },
    { 
        id: 'therapy_master', 
        label: 'Mestre da Terapia', 
        icon: HeartPulse, 
        color: 'pink', 
        desc: 'Jornadas de bem-estar científicas (TCC/ACT). IA focada em acolhimento e regulação emocional segura.',
        longDesc: 'O Mestre da Terapia foca na erradicação da dor e na vitalidade do aluno. É um protocolo clínico automatizado baseado em evidências (TCC/ACT).\n\nBenefícios estratégicos:\n• Segurança: Protocolos de triagem integrados.\n• Popularidade: Nicho de saúde mental em alta.\n• Fidelização: Assinaturas de longo prazo.'
    },
    { 
        id: 'slimming_master', 
        label: 'Mestre do Emagrecimento', 
        icon: Activity, 
        color: 'green', 
        desc: 'Dominando o nicho de saúde. Bio-scaneamento e dietas adaptativas automatizadas pela IA.',
        longDesc: 'O Mestre do Emagrecimento é uma máquina de transformar corpos. Use a IA para analisar o biotipo do aluno e gerar planos adaptativos em tempo real.\n\nBenefícios estratégicos:\n• Prova Social: Resultados rápidos geram depoimentos.\n• Status: Alunos vitrines do seu método.\n• Recorrência: Acompanhamento de metas.'
    }
];

const NICHOS_BY_CATEGORY: Record<string, string[]> = {
    all: [
        "Marketing Digital & Vendas", "Finanças & Investimentos", "Saúde & Emagrecimento",
        "Relacionamentos", "Desenvolvimento Pessoal", "Tecnologia & Programação",
        "Idiomas", "Gastronomia & Culinária", "Moda & Beleza", "Esportes & Fitness",
        "Artes & Design", "Negócios & Carreira", "Espiritualidade", "Outros"
    ],
    standard: [
        "Marketing Digital & Vendas", "Finanças & Investimentos", "Saúde & Emagrecimento",
        "Relacionamentos", "Desenvolvimento Pessoal", "Negócios & Carreira"
    ],
    personal_master: [
        "Negócios & Empreendedorismo", "Carreira & Recolocação", "Liderança & Gestão", 
        "Finanças & Investimentos", "Marketing & Branding", "Vendas & Negociação", 
        "Tecnologia & Programação", "Idiomas & Fluência", "Saúde & Fitness", 
        "Nutrição & Biohacking", "Relacionamentos & Social", "Psicologia & Mindset", 
        "Espiritualidade & Propósito", "Artes & Design", "Maternidade & Família", 
        "Esportes de Performance", "Consultoria Jurídica", "Estratégia Imobiliária"
    ],
    therapy_master: [
        "Saúde Mental", "Psicologia", "Bem-estar", "Gestão de Emoções", "Autoconhecimento"
    ],
    slimming_master: [
        "Saúde & Emagrecimento", "Fitness", "Nutrição", "Bio-hacking", "Alta Performance Física"
    ]
};

const getStudentCourses = (studentId: string): Course[] => {
    const saved = localStorage.getItem(`student_courses_${studentId}`);
    return saved ? JSON.parse(saved) : [];
};

const saveStudentCourses = (studentId: string, courses: Course[]) => {
    localStorage.setItem(`student_courses_${studentId}`, JSON.stringify(courses));
};

interface FileQueueItem {
    id: string;
    file: any;
    status: 'pending' | 'processing' | 'completed' | 'error';
    progress: number;
    type: 'audio' | 'video' | 'pdf' | 'doc' | 'image';
    error?: string;
}

const Hint: React.FC<{ title: string, text: string, type?: 'info' | 'warning' }> = ({ title, text, type = 'info' }) => (
    <div className={`${type === 'info' ? 'bg-blue-900/10 border-blue-500/20' : 'bg-red-900/10 border-red-500/20'} border p-4 rounded-2xl flex gap-3 items-start mb-4`}>
        {type === 'info' ? <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" /> : <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
        <div>
            <p className={`text-xs font-black uppercase tracking-widest mb-1 ${type === 'info' ? 'text-blue-400' : 'text-red-400'}`}>{title}</p>
            <p className="text-xs text-gray-400 leading-relaxed">{text}</p>
        </div>
    </div>
);

// --- MODULAR STEPS ---

const Step1Category: React.FC<{ 
    setSelectedCategoryPreview: (cat: any) => void 
}> = ({ setSelectedCategoryPreview }) => (
    <div className="space-y-8 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
    </div>
);

const Step2BasicDetails: React.FC<{
    data: any;
    setData: (d: any) => void;
    availableNichos: string[];
    context: any;
    triggerAITask: (id: string, cb: any) => void;
    handleGenerateName: () => void;
    handleGenerateCover: () => void;
    nameSuggestions: any[];
    selectName: (n: string) => void;
    onBack: () => void;
    onNext: () => void;
    toggleTherapyComponent: (c: string) => void;
    onOpenSchoolSetup: () => void;
}> = ({ data, setData, availableNichos, context, triggerAITask, handleGenerateName, handleGenerateCover, nameSuggestions, selectName, onBack, onNext, toggleTherapyComponent, onOpenSchoolSetup }) => (
    <div className="space-y-8 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <div className="space-y-1">
                    <label className="text-xs font-black text-white uppercase tracking-widest block ml-1">Nicho do Treinamento*</label>
                    <select 
                        className="w-full bg-gray-900 border border-gray-600 rounded-2xl p-4 text-white text-sm font-bold focus:border-brand-primary outline-none"
                        value={data.niche}
                        onChange={e => setData({...data, niche: e.target.value})}
                    >
                        <option value="">Selecione o nicho...</option>
                        {availableNichos.map((n: string) => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
                
                <div className="space-y-1">
                    <label className="text-xs font-black text-white uppercase tracking-widest block ml-1">Tema / Transformação Principal*</label>
                    <textarea 
                        className="w-full bg-gray-900 border border-gray-600 rounded-2xl p-4 text-white text-sm font-bold focus:border-brand-primary outline-none h-24 resize-none"
                        value={data.transformation}
                        onChange={e => setData({...data, transformation: e.target.value})}
                        placeholder='Ex: "conquista de independência financeira", "relacionamentos amorosos saudáveis", "perda de peso sem sofrimento"'
                    />
                    <p className="text-[10px] text-gray-500 px-1 font-medium">Descreva o resultado final que seu aluno vai alcançar. Isso guiará toda a criação da IA.</p>
                </div>

                <div className="space-y-4">
                    <Input 
                        label="Nome Principal do Curso*" 
                        value={data.title} 
                        onChange={e => {
                            const newTitle = e.target.value;
                            const slug = newTitle.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                            setData({...data, title: newTitle, slug: slug});
                        }} 
                        placeholder={context.titlePlaceholder} 
                    />
                    
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">Caminho (URL do Curso)</label>
                        <div className="flex items-center">
                            <span className="bg-gray-800 border border-r-0 border-gray-600 rounded-l-lg px-3 py-3 text-gray-400 text-xs font-mono">mestre.com/curso/</span>
                            <input 
                                className="flex-1 bg-gray-900 border border-gray-600 rounded-r-lg px-3 py-3 text-white text-sm outline-none focus:border-brand-primary"
                                value={data.slug || ''}
                                onChange={e => setData({...data, slug: e.target.value})}
                                placeholder="meu-curso-incrivel"
                            />
                        </div>
                        <p className="text-[9px] text-gray-500 mt-1">O link amigável que seus alunos usarão para acessar.</p>
                    </div>

                    <div className="mt-4">
                        <Button 
                            onClick={() => triggerAITask('course_naming_refiner', handleGenerateName)} 
                            className="!py-4 !text-xs !bg-purple-600 hover:!bg-purple-500 text-white border border-purple-400/30 font-black uppercase tracking-widest w-full shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:scale-105 transition-all"
                            disabled={!data.niche || !data.transformation}
                        >
                            <span className="flex items-center justify-center gap-2">
                                <Sparkles className="w-4 h-4" /> Gerar sugestões para {context.aiNamingContext} (IA)
                            </span>
                        </Button>
                    </div>

                    <AnimatePresence>
                        {nameSuggestions.length > 0 && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 space-y-3 bg-gray-900/50 p-4 rounded-[1.5rem] border border-purple-500/30">
                                {nameSuggestions.map((suggestion, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => selectName(suggestion.name)}
                                        className="w-full p-3 rounded-xl bg-gray-800 border border-gray-700 hover:border-brand-primary text-left transition-all group"
                                    >
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-bold text-white group-hover:text-brand-primary">{suggestion.name}</span>
                                            <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-brand-primary"/>
                                        </div>
                                        <p className="text-[10px] text-gray-500 mt-0.5 italic">{suggestion.reason}</p>
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            
            <div className="space-y-6">
                <div className="space-y-4">
                    <label className="text-sm font-black text-white uppercase tracking-widest block ml-1">Capa do Treinamento*</label>
                    <div className="bg-gray-900/50 p-6 rounded-[2rem] border-2 border-dashed border-gray-700 flex flex-col items-center justify-center text-center relative cursor-pointer h-52 group overflow-hidden" onClick={() => !data.coverUrl && document.getElementById('cover-up')?.click()}>
                        {data.coverUrl ? (
                            <div className="w-full h-full relative">
                                <img src={data.coverUrl} className="w-full h-full object-cover rounded-2xl shadow-2xl" alt="Capa" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <RefreshCw className="w-8 h-8 text-white animate-spin-slow" />
                                </div>
                            </div>
                        ) : (
                            <>
                                <Camera className="w-10 h-10 text-gray-600 mb-3 group-hover:text-brand-primary transition-colors"/>
                                <p className="text-[10px] text-gray-500 uppercase font-black">Upload ou Gerar c/ IA</p>
                            </>
                        )}
                        <input id="cover-up" type="file" className="hidden" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => setData({...data, coverUrl: reader.result as string}); reader.readAsDataURL(file); } }}/>
                    </div>

                    <Button 
                        onClick={() => triggerAITask('ai_cover_gen', handleGenerateCover)} 
                        className="w-full !py-4 !text-xs !bg-purple-600 hover:!bg-purple-500 text-white border border-purple-400/30 font-black uppercase tracking-widest shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:scale-105 transition-all"
                        disabled={!data.title || !data.niche || !data.transformation}
                    >
                        <span className="flex items-center justify-center gap-2">
                            <Sparkles className="w-4 h-4" /> GERAR CAPA COM IA (DESIGN 50X)
                        </span>
                    </Button>
                </div>
                
                <div className="bg-gray-800 p-6 rounded-[2rem] border border-gray-700">
                     <label className="text-sm font-black text-white uppercase tracking-widest block mb-4 flex items-center gap-2">
                         <Monitor className="w-4 h-4 text-blue-400"/> Identidade do Portal (White Label)
                     </label>
                     
                     {data.schoolSubdomain ? (
                         <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl mb-4">
                             <p className="text-xs text-blue-300 font-bold mb-1">Portal Vinculado:</p>
                             <p className="text-white font-mono text-sm">{data.schoolSubdomain}.mestre.com</p>
                             <p className="text-[10px] text-gray-400 mt-2">Os alunos deste curso verão a logo e as cores configuradas neste portal.</p>
                         </div>
                     ) : (
                         <p className="text-xs text-gray-500 mb-4">
                             Nenhum portal configurado. O curso usará o padrão Mestre 50X.
                         </p>
                     )}
                     
                     <Button 
                        onClick={onOpenSchoolSetup}
                        className="w-full !py-3 !text-xs !bg-gray-700 hover:!bg-gray-600 text-white border border-gray-600 font-bold"
                     >
                         <Palette className="w-4 h-4 mr-2"/> {data.schoolSubdomain ? 'Editar Escola/Portal' : 'Personalizar Escola do Aluno'}
                     </Button>
                </div>
            </div>
        </div>

        {data.category === 'therapy_master' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-pink-900/10 border border-pink-500/30 p-6 rounded-[2rem] space-y-6 mt-4">
                <div className="flex items-center gap-3 border-b border-pink-500/20 pb-4">
                    <HeartPulse className="w-6 h-6 text-pink-400"/>
                    <h4 className="text-lg font-black text-white uppercase tracking-tight">Protocolo Clínico Nexus</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-pink-300 uppercase tracking-widest">Base Teórica Principal</label>
                        <select 
                            className="w-full bg-gray-900 border border-gray-600 rounded-xl p-3 text-white text-sm outline-none focus:border-pink-500"
                            value={data.therapyConfig?.baseTeorica || 'TCC'}
                            onChange={e => setData({...data, therapyConfig: { ...data.therapyConfig, baseTeorica: e.target.value }})}
                        >
                            <option value="TCC">Terapia Cognitivo-Comportamental (TCC)</option>
                            <option value="ACT">Terapia de Aceitação e Compromisso (ACT)</option>
                            <option value="Mindfulness">Mindfulness & Compaixão</option>
                            <option value="Psicanalise">Psicanálise Integrativa</option>
                            <option value="Humanista">Abordagem Humanista</option>
                            <option value="Transpessoal">Psicologia Transpessoal</option>
                            <option value="Sistemica">Constelação Sistêmica</option>
                            <option value="Espiritualidade">Espiritualidade / Holística</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-pink-300 uppercase tracking-widest">Elementos do Protocolo</label>
                        <div className="flex flex-wrap gap-2">
                            {['Psicoeducação', 'Diário de Emoções', 'Meditação Guiada', 'Tarefas de Casa', 'Triagem de Risco'].map(elem => (
                                <button
                                    key={elem}
                                    type="button"
                                    onClick={() => toggleTherapyComponent(elem)}
                                    className={`text-[10px] px-3 py-1.5 rounded-lg border transition-all ${data.therapyConfig?.elementos?.includes(elem) ? 'bg-pink-600 text-white border-pink-500' : 'bg-gray-800 text-gray-400 border-gray-700'}`}
                                >
                                    {elem}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>
        )}

        <div className="flex justify-between pt-8 border-t border-gray-700">
            <Button variant="secondary" onClick={onBack} className="!bg-gray-900 border-gray-700 text-gray-500"><ArrowLeft className="w-4 h-4 mr-2"/> Voltar</Button>
            <Button onClick={onNext} disabled={!data.title || !data.niche || !data.transformation} className="!px-12 !py-4 shadow-xl">PRÓXIMA ETAPA</Button>
        </div>
    </div>
);

const Step3Promise: React.FC<{
    data: any;
    setData: (d: any) => void;
    context: any;
    triggerAITask: (id: string, cb: any) => void;
    handleGeneratePromise: () => void;
    onBack: () => void;
    onNext: () => void;
}> = ({ data, setData, context, triggerAITask, handleGeneratePromise, onBack, onNext }) => (
    <div className="space-y-8 animate-fade-in">
        <Hint title="Pilar do Desejo" text={`No nicho de ${data.niche}, a promessa deve focar na transformação real que seu aluno terá.`} />
        <div className="space-y-4">
            <label className="text-sm font-black text-white uppercase tracking-widest ml-1">Promessa Central do Treinamento*</label>
            <textarea 
                className="w-full bg-gray-900 border border-gray-700 rounded-[2rem] p-8 text-white text-lg h-52 outline-none focus:border-brand-primary shadow-inner"
                value={data.description}
                onChange={e => setData({...data, description: e.target.value})}
                placeholder={context.promisePlaceholder}
            />
            <Button 
                onClick={() => triggerAITask('promise_architect', handleGeneratePromise)} 
                className="!bg-purple-600 hover:!bg-purple-500 text-white font-black uppercase text-[10px] tracking-widest !py-3 px-6 shadow-[0_0_20px_rgba(168,85,247,0.4)]"
            >
                <Zap className="w-4 h-4 mr-2"/> OTIMIZAR PROMESSA COM NEXUS IA
            </Button>
        </div>
        <div className="flex justify-between pt-8 border-t border-gray-700">
            <Button variant="secondary" onClick={onBack} className="!bg-gray-900 border-gray-700 text-gray-500"><ArrowLeft className="w-4 h-4 mr-2"/> Voltar</Button>
            <Button onClick={onNext} disabled={!data.description} className="!px-12 !py-4 shadow-xl">PRÓXIMA ETAPA: CONTEÚDO</Button>
        </div>
    </div>
);

const Step4Content: React.FC<{
    data: any;
    setData: (d: any) => void;
    context: any;
    fileQueue: FileQueueItem[];
    setFileQueue: (q: any) => void;
    addedLinks: string[];
    setAddedLinks: (l: string[]) => void;
    resourceLink: string;
    setResourceLink: (s: string) => void;
    handleAddLink: () => void;
    handleFileSelection: (e: any) => void;
    triggerAITask: (id: string, cb: any) => void;
    handleGenerateSummary: () => void;
    isProcessingFiles: boolean;
    onBack: () => void;
    onNext: () => void;
    userId?: string;
}> = ({ data, setData, context, fileQueue, setFileQueue, addedLinks, setAddedLinks, resourceLink, setResourceLink, handleAddLink, handleFileSelection, triggerAITask, handleGenerateSummary, isProcessingFiles, onBack, onNext }) => {
    const dynamicCost = 5 + (fileQueue.length * 2) + (addedLinks.length * 1);
    const isStep4Valid = data.knowledgeIdeas && data.knowledgeIdeas.length > 50;
    
    return (
        <div className="space-y-8 animate-fade-in">
            <Hint title="Base de Conhecimento" text={context.contentHint} type="warning" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="bg-gray-900 border border-gray-700 rounded-[2rem] p-6">
                        <div className="mb-4">
                            <h4 className="text-white font-bold mb-1 flex items-center gap-2 uppercase text-xs tracking-widest"><CloudUpload className="w-4 h-4 text-blue-400"/> Upload de Materiais</h4>
                            <p className="text-[9px] text-gray-500 uppercase font-black tracking-tighter">Aceitos: PDFs, Documentos (Docx), Vídeos (MP4/MOV), Áudios (MP3/WAV) e Links de Referência</p>
                        </div>
                        <div className="space-y-3 mb-4">
                            {fileQueue.map((item, i) => (
                                <div key={item.id} className="flex justify-between items-center bg-black/40 p-3 rounded-xl border border-gray-700">
                                    <div className="flex items-center gap-3">
                                        {item.type === 'video' ? <Film className="w-4 h-4 text-green-400"/> : item.type === 'audio' ? <Mic className="w-4 h-4 text-blue-400"/> : <FileText className="w-4 h-4 text-white"/>}
                                        <span className="text-xs text-white font-bold truncate w-40">{item.file.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2"><span className="text-[10px] text-gray-400">{item.status}</span>{item.status === 'processing' && <span className="text-[10px] text-brand-primary">{item.progress}%</span>}<button onClick={() => setFileQueue((prev: any[]) => prev.filter(f => f.id !== item.id))} className="text-red-500"><Trash className="w-4 h-4"/></button></div>
                                </div>
                            ))}
                            <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-700 rounded-2xl cursor-pointer hover:bg-blue-500/5 transition-all group">
                                <input type="file" className="hidden" multiple accept="video/*,audio/*,image/*,.pdf,.doc,.docx" onChange={handleFileSelection} />
                                <PlusCircle className="w-8 h-8 text-gray-600 mb-2 group-hover:text-blue-500 transition-colors"/>
                                <span className="text-[10px] text-gray-500 font-black uppercase">Adicionar Arquivo (+2cr)</span>
                            </label>
                        </div>

                        <div className="pt-4 border-t border-gray-700">
                             <div className="flex gap-2">
                                <input 
                                    className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-xs text-white outline-none"
                                    placeholder="Cole links do YouTube, Drive ou Artigos..."
                                    value={resourceLink}
                                    onChange={e => setResourceLink(e.target.value)}
                                />
                                <Button onClick={handleAddLink} className="!py-2 !px-3 !bg-blue-600 hover:!bg-blue-500"><LinkIcon className="w-4 h-4"/></Button>
                             </div>
                             <p className="text-[9px] text-gray-500 mt-1 text-right">+1cr por link adicionado</p>
                             {addedLinks.length > 0 && (
                                 <div className="mt-3 space-y-1">
                                     {addedLinks.map((link, i) => (
                                         <div key={i} className="flex justify-between items-center text-[10px] text-blue-300 bg-blue-900/10 px-2 py-1 rounded">
                                             <span className="truncate max-w-[200px]">{link}</span>
                                             <button onClick={() => setAddedLinks(addedLinks.filter((_, idx) => idx !== i))} className="text-red-400"><XIcon className="w-3 h-3"/></button>
                                         </div>
                                     ))}
                                 </div>
                             )}
                        </div>
                    </div>
                </div>
                <div className="space-y-6">
                    <label className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 ml-1"><Pencil className="w-4 h-4 text-brand-primary"/> Estrutura Sugerida (IA)</label>
                    {data.knowledgeIdeas ? (
                        <div className="bg-gray-950 border border-brand-primary/50 rounded-[2rem] p-6 text-white text-sm h-[380px] overflow-y-auto custom-scrollbar relative group shadow-inner">
                            <div className="whitespace-pre-wrap font-sans leading-relaxed">{data.knowledgeIdeas}</div>
                        </div>
                    ) : (
                        <div className="h-[380px] flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-[2rem] bg-gray-900/30 p-8 text-center">
                            <Brain className="w-12 h-12 text-gray-700 mb-3 opacity-30"/>
                            <p className="text-gray-400 text-sm font-bold">O esqueleto do seu curso aparecerá aqui.</p>
                        </div>
                    )}
                    
                    <div className="bg-gray-800 p-3 rounded-xl border border-gray-700 text-center mb-2">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Custo Estimado da Geração</p>
                        <p className="text-xl font-black text-white">{dynamicCost} Créditos</p>
                    </div>

                    <button 
                        onClick={() => triggerAITask('method_architect', handleGenerateSummary)} 
                        className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black uppercase text-[10px] tracking-widest shadow-lg shadow-purple-900/30 flex items-center justify-center gap-2"
                    > 
                        <Sparkles className="w-4 h-4"/> GERAR RESUMO ESTRUTURADO (IA) 
                    </button>
                </div>
            </div>
            <div className="flex justify-between pt-8 border-t border-gray-700">
                <Button variant="secondary" onClick={onBack} className="!bg-gray-900 border-gray-700 text-gray-500">Voltar</Button>
                <Button onClick={onNext} disabled={isProcessingFiles || !isStep4Valid} className="!px-12 !py-4 shadow-xl">Avançar: Análise Financeira</Button>
            </div>
        </div>
    );
};

const Step5Financial: React.FC<{
    data: any; setData: (d: any) => void; triggerAITask: (id: string, cb: any) => void; handleRunFinancialAnalysis: () => void; onBack: () => void; onNext: () => void; isProcessing: boolean;
}> = ({ data, setData, triggerAITask, handleRunFinancialAnalysis, onBack, onNext, isProcessing }) => (
    <div className="space-y-8 animate-fade-in">
        <div className="bg-gray-900 border border-brand-primary/30 p-8 rounded-[3rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5"><DollarSign className="w-48 h-48 text-white"/></div>
            <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
                <div className="flex-1"> 
                    <h4 className="text-brand-primary font-black uppercase text-xs tracking-[0.3em] mb-2">Nexus Intelligence CFO</h4> 
                    <h3 className="text-white text-3xl font-black leading-tight mb-4">Viabilidade Econômica</h3> 
                    <p className="text-gray-400 text-sm max-w-md">O Nexus analisou o mercado, custos de API e infraestrutura para sugerir o preço ideal que garanta sua margem de lucro.</p> 
                </div>
                {!data.financialViability && ( 
                    <div className="w-full md:w-auto"> 
                        <Button onClick={() => triggerAITask('financial_analyzer', handleRunFinancialAnalysis)} isLoading={isProcessing} className="!bg-brand-primary hover:!bg-yellow-400 text-black font-black uppercase !py-4 !px-8 shadow-[0_0_30px_rgba(250,204,21,0.4)]" > 
                            GERAR ANÁLISE DE PREÇO (CFO)
                        </Button> 
                    </div> 
                )}
            </div>
            {data.financialViability && ( 
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-12 space-y-10 relative z-10"> 
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> 
                        <div className="bg-gray-800 p-6 rounded-[2rem] border border-gray-700 shadow-inner"> 
                            <h5 className="text-blue-400 font-bold uppercase text-[10px] tracking-widest mb-4 flex items-center gap-2"><Coins className="w-4 h-4"/> Estimativa de Custos Fixos</h5> 
                            <div className="space-y-3 text-sm"> 
                                <div className="flex justify-between items-center text-gray-400"><span>Processamento IA (Mensal)</span><span>~15 Créditos</span></div> 
                                <div className="flex justify-between items-center text-gray-400"><span>Hospedagem & CDN</span><span>Gratuito (Incluso)</span></div> 
                                <div className="flex justify-between items-center border-t border-gray-700 pt-3"><span className="text-white font-bold">Custo Operacional Est.</span><span className="text-brand-primary font-black">Baixo</span></div> 
                            </div> 
                        </div> 
                        <div className="bg-gray-800 p-6 rounded-[2rem] border border-gray-700 shadow-inner"> 
                            <h5 className="text-green-400 font-bold uppercase text-[10px] tracking-widest mb-4 flex items-center gap-2"><Rocket className="w-4 h-4"/> Estratégia de Escala</h5> 
                            <ul className="text-xs text-gray-300 space-y-2 leading-relaxed list-disc pl-4"> 
                                <li><strong>Preço Psicológico:</strong> Sugerimos usar finais .90 ou .00.</li>
                                <li><strong>Upsell:</strong> Adicione bônus no checkout para subir seu ticket médio em 30%.</li> 
                            </ul> 
                        </div> 
                    </div> 
                    <div className="space-y-2">
                         <h5 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Faixas de Preço Sugeridas (Nexus AI)</h5> 
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4"> 
                            {data.financialViability.suggestedTickets.map((ticket: any, idx: number) => ( 
                                <div key={idx} className="bg-gray-800 p-5 rounded-2xl border border-gray-700 hover:border-brand-primary transition-colors group"> 
                                    <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{ticket.label}</p> 
                                    <p className="text-2xl font-black text-white mb-2 group-hover:text-brand-primary">R$ {ticket.value.toFixed(2)}</p> 
                                    <p className="text-[9px] text-gray-500 leading-tight italic">"{ticket.reasoning}"</p>
                                </div> 
                            ))} 
                         </div> 
                    </div>
                    <div className="p-6 bg-blue-900/10 border border-blue-500/20 rounded-[2rem] text-sm text-blue-200 font-medium whitespace-pre-wrap flex gap-4 items-center">
                        <Brain className="w-8 h-8 text-blue-400 shrink-0"/>
                        <span>{data.financialViability.nexusVerdict}</span>
                    </div>
                </motion.div> 
            )}
        </div>
        <div className="flex justify-between pt-8 border-t border-gray-700">
            <Button variant="secondary" onClick={onBack} className="!bg-gray-900 border-gray-700 text-gray-500">Voltar</Button>
            <Button onClick={onNext} disabled={!data.financialViability} className="!px-12 !py-4 shadow-xl">Protocolo de Publicação →</Button>
        </div>
    </div>
);

const Step6Publish: React.FC<{
    data: any; handleFinalSave: () => void; accepted: boolean; setAccepted: (b: boolean) => void; onBack: () => void;
}> = ({ data, handleFinalSave, accepted, setAccepted, onBack }) => (
    <div className="space-y-8 animate-fade-in">
        <Card className="p-8 bg-gray-900 border border-brand-primary/30 rounded-[3rem] relative overflow-hidden">
             <div className="flex flex-col items-center text-center">
                 <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6 border border-green-500/50">
                    <ShieldCheck className="w-12 h-12 text-green-500" />
                 </div>
                 <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Protocolo Final de Deploy</h2>
                 <p className="text-gray-400 text-sm max-w-lg mb-8">Estamos prontos para orquestrar sua estrutura. Revise os termos finais antes de tornar seu treinamento público.</p>

                 <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-8">
                     <div className="bg-gray-800 p-4 rounded-2xl border border-gray-700 flex items-center gap-3">
                         <CheckCircle className="w-5 h-5 text-green-500"/>
                         <span className="text-xs text-gray-300">Grade Curricular Gerada</span>
                     </div>
                     <div className="bg-gray-800 p-4 rounded-2xl border border-gray-700 flex items-center gap-3">
                         <CheckCircle className="w-5 h-5 text-green-500"/>
                         <span className="text-xs text-gray-300">Capa de Alta Conversão Criada</span>
                     </div>
                     <div className="bg-gray-800 p-4 rounded-2xl border border-gray-700 flex items-center gap-3">
                         <CheckCircle className="w-5 h-5 text-green-500"/>
                         <span className="text-xs text-gray-300">Análise CFO Nexus Concluída</span>
                     </div>
                     <div className="bg-gray-800 p-4 rounded-2xl border border-gray-700 flex items-center gap-3">
                         <CheckCircle className="w-5 h-5 text-green-500"/>
                         <span className="text-xs text-gray-300">Público Alvo Mapeado</span>
                     </div>
                 </div>

                 <label className="flex items-center gap-4 p-6 bg-black/40 rounded-[2rem] border border-gray-700 cursor-pointer group transition-all hover:border-brand-primary w-full text-left">
                    <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="w-7 h-7 rounded-lg bg-gray-800 border-gray-600 text-brand-primary focus:ring-0 shadow-inner" />
                    <div className="flex-1">
                        <span className="text-sm font-black text-white group-hover:text-brand-primary uppercase tracking-tighter block mb-1">Eu declaro autoria total e autorizo a publicação</span>
                        <p className="text-[10px] text-gray-500 leading-tight">Ao clicar em publicar, o Mestre IA iniciará a orquestração do seu curso e portal de estudos White Label.</p>
                    </div>
                </label>
             </div>
        </Card>

        <div className="flex gap-4 pt-6"> 
            <Button variant="secondary" onClick={onBack} className="!bg-gray-900 border-gray-700 text-gray-500"><ArrowLeft className="w-4 h-4 mr-2"/> Voltar</Button> 
            <Button onClick={handleFinalSave} disabled={!accepted} className="flex-1 !py-6 !bg-green-600 font-black text-2xl shadow-[0_0_50px_rgba(22,163,74,0.4)] uppercase tracking-tighter hover:scale-[1.02] transition-transform">CRIAR CURSO E PORTAL AGORA</Button> 
        </div>
    </div>
);

// --- MAIN ORCHESTRATOR ---

interface StudentCourseCreatorViewProps {
    navigateTo: (page: StudentPage) => void;
}

export const StudentCourseCreatorView: React.FC<StudentCourseCreatorViewProps> = ({ navigateTo }) => {
    const { user, refreshUser } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
    
    const [isProcessing, setIsProcessing] = useState(false);
    const [isCreditGateOpen, setIsCreditGateOpen] = useState(false);
    const [pendingToolId, setPendingToolId] = useState('');
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
    const [pendingCost, setPendingCost] = useState(5); 
    
    const [accepted, setAccepted] = useState(false);
    const [selectedCategoryPreview, setSelectedCategoryPreview] = useState<any>(null);

    const [fileQueue, setFileQueue] = useState<FileQueueItem[]>([]);
    const [addedLinks, setAddedLinks] = useState<string[]>([]);
    const [resourceLink, setResourceLink] = useState('');
    const [isSchoolSetupOpen, setIsSchoolSetupOpen] = useState(false);
    
    const [nameSuggestions, setNameSuggestions] = useState<{name: string, reason: string}[]>([]);

    const [data, setData] = useState<any>({
        id: 'new-' + Date.now(), title: '', niche: '', transformation: '', description: '', category: 'standard', 
        totalModules: 0, coverUrl: '', isPublished: false, knowledgeIdeas: '',
        therapyConfig: { baseTeorica: 'TCC', elementos: [], isScientific: true, safetyConfirmed: false },
        financialViability: null,
        schoolSubdomain: '',
        slug: ''
    });

    useEffect(() => { if (user) setCourses(getStudentCourses(user.uid)); }, [user]);

    useEffect(() => {
        const processNextInQueue = async () => {
            const nextIdx = fileQueue.findIndex(i => i.status === 'pending');
            if (nextIdx === -1) return;
            const item = fileQueue[nextIdx];
            setFileQueue(prev => prev.map(f => f.id === item.id ? { ...f, status: 'processing', progress: 10 } : f));
            try {
                for (let p = 10; p <= 100; p += 10) {
                    await new Promise(r => setTimeout(r, 300));
                    setFileQueue(prev => prev.map(f => f.id === item.id ? { ...f, progress: p } : f));
                }
                setFileQueue(prev => prev.map(f => f.id === item.id ? { ...f, status: 'completed' } : f));
            } catch (err) {
                setFileQueue(prev => prev.map(f => f.id === item.id ? { ...f, status: 'error' } : f));
            }
        };
        if (fileQueue.filter(i => i.status === 'processing').length === 0) processNextInQueue();
    }, [fileQueue]);

    const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []) as any[];
        if (files.length === 0) return;
        const newItems: FileQueueItem[] = files.map(f => ({
            id: `file-${Date.now()}-${Math.random()}`,
            file: f, status: 'pending', progress: 0,
            type: f.type.startsWith('audio') ? 'audio' : f.type.startsWith('video') ? 'video' : f.type.startsWith('image') ? 'image' : 'pdf'
        }));
        setFileQueue(prev => [...prev, ...newItems]);
    };

    const handleAddLink = () => {
        if (!resourceLink.trim()) return toast.error("Insira uma URL válida.");
        if (!resourceLink.startsWith('http')) return toast.error("URL deve começar com http:// ou https://");
        setAddedLinks([...addedLinks, resourceLink]);
        setResourceLink('');
        toast.success("Link adicionado.");
    };

    const triggerAITask = (toolId: string, action: () => void) => {
        setPendingToolId(toolId);
        setPendingAction(() => action);
        
        if (toolId === 'method_architect') {
             const dynamicCost = 5 + (fileQueue.length * 2) + (addedLinks.length * 1);
             setPendingCost(dynamicCost);
        } else {
             setPendingCost(undefined as any); 
        }

        setIsCreditGateOpen(true);
    };

    const confirmAITask = async () => {
        setIsCreditGateOpen(false);
        if (pendingAction && user) {
            setIsProcessing(true);
            try {
                const cost = pendingCost || 5; 
                const result = await consumeCredits(user.uid, pendingToolId, cost, "Uso Criador de Cursos");
                
                if (result.success) {
                     await pendingAction();
                } else {
                    toast.error("Saldo insuficiente.");
                }
            } catch (e) {
                toast.error("Erro ao processar tarefa da IA.");
            } finally {
                setIsProcessing(false);
                setPendingAction(null);
                await refreshUser(); 
            }
        }
    };

    const handleGenerateName = async () => {
        if (!data.niche || !data.transformation) {
            toast.error("Preencha o Nicho e o Tema/Transformação Principal para gerar sugestões precisas.");
            return;
        }

        const res = await callMestreIA('course_naming_refiner', { 
            objective: data.niche, 
            transformation: data.transformation,
            name: data.title || '' 
        });
        
        try {
            let content = res.output;
            if (content.includes('```json')) content = content.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(content);
            setNameSuggestions(parsed.suggestions || []);
            toast.success("Encontrei 5 nomes poderosos!");
        } catch (e) {
            toast.error("Erro ao processar nomes sugeridos.");
        }
    };

    const selectName = (name: string) => {
        const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        setData({ ...data, title: name, slug: slug });
        setNameSuggestions([]);
        toast.success(`Nome selecionado: ${name}`);
    };

    const handleGenerateCover = async () => {
        if (!data.title || !data.transformation) {
            toast.error("O Nome do Curso e a Transformação são obrigatórios para criar o design.");
            return;
        }

        const tid = toast.loading("Nexus IA: Mapeando fundamentos visuais...");
        try {
            const imageUrl = await generateCourseCoverImage({
                title: data.title,
                niche: data.niche,
                category: data.category,
                transformation: data.transformation
            });
            setData({ ...data, coverUrl: imageUrl });
            toast.success("Capa Gerada com Design de Alta Performance!", { id: tid });
        } catch (e) {
            toast.error("Erro ao gerar imagem. Tente novamente.", { id: tid });
        }
    };

    const handleGeneratePromise = async () => {
        if (!data.transformation) {
            toast.error("Defina a transformação principal na Etapa 2 para otimizar a promessa.");
            return;
        }

        const res = await callMestreIA('promise_architect', { 
            promise: data.description,
            niche: data.niche,
            transformation: data.transformation
        });
        setData({...data, description: res.output});
        toast.success("Promessa Refinada pelo Nexus!");
    };

    const handleGenerateSummary = async () => {
        const fileNames = fileQueue.map(f => f.file.name).join(', ');
        const links = addedLinks.join(', ');
        const res = await callMestreIA('method_architect', { ideas: `${data.description}\n\nArquivos: ${fileNames}\nLinks: ${links}` });
        setData({...data, knowledgeIdeas: res.output});
        toast.success("Estrutura gerada!");
    };

    const handleRunFinancialAnalysis = async () => {
        setIsProcessing(true);
        setTimeout(() => {
            const isMarketingNiche = data.niche.toLowerCase().includes('marketing') || data.niche.toLowerCase().includes('vendas') || data.niche.toLowerCase().includes('dinheiro');
            
            const viability: FinancialViability = {
                suggestedTickets: [
                    { label: 'Low Ticket (Entrada)', value: 47.90, reasoning: 'Captura rápida de leads para este nicho.' },
                    { label: 'Ticket Padrão', value: 197.00, reasoning: 'Ponto ideal de conversão/lucro identificado pelo Nexus.' },
                    { label: 'High Ticket (Mentoria)', value: 997.00, reasoning: 'Ancoragem de valor para alunos premium.' }
                ],
                offerMarketingPackage: isMarketingNiche,
                nexusVerdict: `PROJETO COM ALTA VIABILIDADE.\n\nAnalisamos ${data.niche} e detectamos que promessas baseadas em "${data.transformation.substring(0, 30)}..." têm ticket médio de R$ 197,00. Sua estrutura suporta escala imediata.`
            };
            setData({ ...data, financialViability: viability });
            setIsProcessing(false);
            toast.success("Análise Econômica Concluída!");
        }, 2000);
    };

    const handleFinalSave = async () => {
        const current = getStudentCourses(user!.uid);
        const finalData = { ...data, isPublished: true };
        saveStudentCourses(user!.uid, [...current, finalData]);
        setCourses([...current, finalData]);
        setIsWizardOpen(false);
        toast.success("CURSO CRIADO E DISPONÍVEL NO PORTAL!");
    };

    const toggleTherapyComponent = (compId: string) => {
        const current = data.therapyConfig.elementos || [];
        const newElems = current.includes(compId)
            ? current.filter((id: string) => id !== compId)
            : [...current, compId];
        setData({ ...data, therapyConfig: { ...data.therapyConfig, elementos: newElems } });
    };

    const availableNichos = NICHOS_BY_CATEGORY[data.category] || NICHOS_BY_CATEGORY.all;
    const currentContext = CATEGORY_CONTEXT[data.category] || CATEGORY_CONTEXT.standard;

    const handleSchoolSuccess = (settings: SchoolSettings) => {
        setData({ ...data, schoolSubdomain: settings.subdomain });
        setIsSchoolSetupOpen(false);
        toast.success(`Portal ${settings.schoolName} vinculado ao curso!`);
    };

    return (
        <div className="space-y-6 pb-24">
            <div className="flex justify-between items-center bg-gray-800 p-6 rounded-[2rem] border border-gray-700 shadow-xl">
                <div>
                    <h2 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
                        <PlusCircle className="w-8 h-8 text-brand-primary" /> Criador de Cursos 50X
                    </h2>
                    <p className="text-gray-400 text-sm font-medium">Arquitetura de treinamento otimizada com Nexus IA.</p>
                </div>
                <Button onClick={() => { setData({ id: 'new-'+Date.now(), title: '', niche: '', transformation: '', description: '', category: 'standard', coverUrl: '', therapyConfig: { baseTeorica: 'TCC', elementos: [], isScientific: true, safetyConfirmed: false }, schoolSubdomain: '', slug: '' } as any); setStep(1); setIsWizardOpen(true); }} className="!bg-brand-primary text-black font-black uppercase text-xs tracking-widest shadow-lg shadow-yellow-500/10">CRIAR NOVO CURSO</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.length === 0 ? (
                    <div className="col-span-full py-24 text-center border-2 border-dashed border-gray-700 rounded-[3rem] bg-gray-800/30">
                        <BookOpen className="w-16 h-16 text-gray-700 mx-auto mb-4 opacity-30"/>
                        <p className="text-gray-500 uppercase font-black tracking-[0.2em]">Você ainda não criou cursos</p>
                        <Button onClick={() => setIsWizardOpen(true)} className="mt-6">Começar Agora</Button>
                    </div>
                ) : courses.map(course => (
                    <Card key={course.id} className="p-0 overflow-hidden border border-gray-700 hover:border-brand-primary/50 transition-all group">
                        <div className="h-44 bg-gray-900 relative">
                            {course.coverUrl && <img src={course.coverUrl} className="w-full h-full object-cover opacity-60" alt="Capa" />}
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
                            <div className="absolute bottom-4 left-5 pr-5">
                                <h3 className="font-black text-white text-lg uppercase leading-tight tracking-tighter">{course.title}</h3>
                                <p className="text-brand-primary text-[10px] font-bold uppercase mt-1">{course.niche || 'Geral'}</p>
                            </div>
                        </div>
                        <div className="p-5 flex justify-between items-center bg-gray-800">
                            <span className="text-[10px] text-gray-500 font-bold uppercase flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500"/> Nexus Ativo</span>
                            <div className="flex gap-2">
                                <Button variant="secondary" className="!py-1.5 !px-3 uppercase font-black text-[9px] border-gray-700">Editar</Button>
                                <Button className="!py-1.5 !px-3 uppercase font-black text-[9px]">Portal</Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <AnimatePresence>
                {isWizardOpen && (
                    <div className="fixed inset-0 bg-black/98 flex items-center justify-center z-[140] p-4 overflow-y-auto">
                        <MotionDiv initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-800 w-full max-w-5xl rounded-[3rem] border border-gray-700 shadow-2xl flex flex-col max-h-[95vh] relative overflow-hidden">
                            <div className="p-8 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                                <div>
                                    <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">
                                        <span>Painel do Aluno</span>
                                        <span className="text-gray-700">/</span>
                                        <span>Criar Curso</span>
                                        <span className="text-gray-700">/</span>
                                        <span className="text-brand-primary">Passo {step} de 6</span>
                                    </div>
                                    <h3 className="text-xl font-black text-white uppercase">Configurar Treinamento</h3>
                                    <div className="flex gap-2 mt-2">
                                        {[1, 2, 3, 4, 5, 6].map(s => <div key={s} className={`h-1 w-10 rounded-full transition-all duration-500 ${s <= step ? 'bg-brand-primary shadow-[0_0_10px_#FACC15]' : 'bg-gray-700'}`}></div>)}
                                    </div>
                                </div>
                                <button onClick={() => setIsWizardOpen(false)} className="bg-gray-700 p-2 rounded-full text-gray-400 hover:text-white transition-colors"><XIcon className="w-6 h-6"/></button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                                {step === 1 && <Step1Category setSelectedCategoryPreview={setSelectedCategoryPreview} />}
                                
                                {step === 2 && (
                                    <Step2BasicDetails 
                                        data={data} setData={setData} 
                                        availableNichos={availableNichos} 
                                        context={currentContext}
                                        triggerAITask={triggerAITask} 
                                        handleGenerateName={handleGenerateName}
                                        handleGenerateCover={handleGenerateCover}
                                        nameSuggestions={nameSuggestions}
                                        selectName={selectName}
                                        onBack={() => setStep(1)}
                                        onNext={() => setStep(3)}
                                        toggleTherapyComponent={toggleTherapyComponent}
                                        onOpenSchoolSetup={() => setIsSchoolSetupOpen(true)}
                                    />
                                )}

                                {step === 3 && (
                                    <Step3Promise 
                                        data={data} setData={setData} 
                                        context={currentContext}
                                        triggerAITask={triggerAITask}
                                        handleGeneratePromise={handleGeneratePromise}
                                        onBack={() => setStep(2)}
                                        onNext={() => setStep(4)}
                                    />
                                )}

                                {step === 4 && (
                                    <Step4Content 
                                        data={data} setData={setData}
                                        context={currentContext}
                                        fileQueue={fileQueue} setFileQueue={setFileQueue}
                                        addedLinks={addedLinks} setAddedLinks={setAddedLinks}
                                        resourceLink={resourceLink} setResourceLink={setResourceLink}
                                        handleAddLink={handleAddLink} handleFileSelection={handleFileSelection}
                                        triggerAITask={triggerAITask} handleGenerateSummary={handleGenerateSummary}
                                        isProcessingFiles={fileQueue.some(f => f.status === 'processing')}
                                        onBack={() => setStep(3)}
                                        onNext={() => setStep(5)}
                                        userId={user?.uid}
                                    />
                                )}

                                {step === 5 && (
                                    <Step5Financial 
                                        data={data} setData={setData}
                                        triggerAITask={triggerAITask} handleRunFinancialAnalysis={handleRunFinancialAnalysis}
                                        onBack={() => setStep(4)}
                                        onNext={() => setStep(6)}
                                        isProcessing={isProcessing}
                                    />
                                )}

                                {step === 6 && (
                                    <Step6Publish 
                                        data={data} 
                                        handleFinalSave={handleFinalSave}
                                        accepted={accepted}
                                        setAccepted={setAccepted}
                                        onBack={() => setStep(5)}
                                    />
                                )}
                            </div>
                        </MotionDiv>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {selectedCategoryPreview && (
                    <div className="fixed inset-0 bg-black/98 flex items-center justify-center z-[200] p-4 overflow-y-auto">
                        <MotionDiv 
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
                        </MotionDiv>
                    </div>
                )}
            </AnimatePresence>

            <AICreditGate 
                isOpen={isCreditGateOpen} 
                onClose={() => setIsCreditGateOpen(false)} 
                onConfirm={confirmAITask} 
                onOpenShop={() => { setIsCreditGateOpen(false); navigateTo('wallet'); }}
                toolId={pendingToolId}
                cost={pendingCost} 
                balance={(user as any)?.creditBalance || 0}
            />

            <SchoolSetupModal 
                isOpen={isSchoolSetupOpen}
                onClose={() => setIsSchoolSetupOpen(false)}
                onSuccess={handleSchoolSuccess}
            />
        </div>
    );
};

export default StudentCourseCreatorView;

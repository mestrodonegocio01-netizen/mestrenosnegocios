import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import Input from './Input';
import { X as XIcon, Brain, Activity, Target, ShieldCheck, BookOpen, Globe, Code, HeartPulse } from './Icons';
import { Student } from '../types';
import { updateStudent, generateStudentActionPlan } from '../services/mockFirebase';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

interface DynamicOnboardingModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student;
    niche: string; // The niche of the course triggering this
}

// Configuração dos campos por Nicho
const NICHE_FORM_CONFIG: Record<string, {
    title: string;
    icon: any;
    color: string;
    description: string;
    questions: { id: string; label: string; placeholder: string; type: 'text' | 'number' | 'select' | 'textarea'; options?: string[] }[];
}> = {
    'Terapia': {
        title: 'Ficha de Saúde & Contexto',
        icon: Activity,
        color: 'text-pink-500',
        description: 'Dados para adaptar o protocolo clínico à sua realidade.',
        questions: [
            { id: 'main_pain', label: 'Qual sua principal queixa hoje?', placeholder: 'Ansiedade, Insônia...', type: 'text' },
            { id: 'history', label: 'Histórico Médico/Medicamentos', placeholder: 'Toma algum remédio?', type: 'textarea' },
            { id: 'goal', label: 'O que é "cura" para você?', placeholder: 'Voltar a dormir bem...', type: 'textarea' }
        ]
    },
    'Bem-estar': {
        title: 'Perfil de Bem-estar',
        icon: HeartPulse,
        color: 'text-green-500',
        description: 'Para adaptar sua dieta e treino.',
        questions: [
            { id: 'goal', label: 'Objetivo Principal', placeholder: 'Ex: Perder peso', type: 'select', options: ['Perder Peso', 'Ganhar Massa', 'Saúde', 'Flexibilidade'] },
            { id: 'restrictions', label: 'Restrições Alimentares / Lesões', placeholder: 'Joelho, Vegano...', type: 'text' }
        ]
    },
    'Negócios': {
        title: 'Raio-X do Negócio',
        icon: Target,
        color: 'text-blue-500',
        description: 'Para definir se você precisa de Fundação ou Escala.',
        questions: [
            { id: 'revenue', label: 'Faturamento Mensal Atual', placeholder: 'Ex: 0 ou 5000', type: 'text' },
            { id: 'niche_specific', label: 'Seu Nicho de Mercado', placeholder: 'Ex: E-commerce, Info...', type: 'text' },
            { id: 'biggest_challenge', label: 'Maior Gargalo Hoje', placeholder: 'Não sei vender, Tráfego caro...', type: 'textarea' }
        ]
    },
    'Idiomas': {
        title: 'Nivelamento',
        icon: Globe,
        color: 'text-purple-500',
        description: 'Para definir seu ponto de partida.',
        questions: [
            { id: 'level', label: 'Como você se avalia?', placeholder: '', type: 'select', options: ['Zero Absoluto', 'Entendo mas travo', 'Avançado'] },
            { id: 'goal', label: 'Objetivo Principal', placeholder: 'Viagem, Trabalho...', type: 'text' },
            { id: 'time_available', label: 'Tempo Estudo/Dia', placeholder: 'Ex: 30 min', type: 'text' }
        ]
    },
    'Tecnologia': {
        title: 'Stack & Experiência',
        icon: Code,
        color: 'text-cyan-500',
        description: 'Adaptando os projetos práticos.',
        questions: [
            { id: 'role', label: 'Cargo Atual', placeholder: 'Iniciante, Junior...', type: 'text' },
            { id: 'stack', label: 'Tecnologias que conhece', placeholder: 'React, Node, Python...', type: 'textarea' },
            { id: 'os', label: 'Sistema Operacional', placeholder: '', type: 'select', options: ['Windows', 'Mac', 'Linux'] }
        ]
    },
    'Geral': {
        title: 'Boas-vindas',
        icon: BookOpen,
        color: 'text-yellow-500',
        description: 'Conhecendo você melhor.',
        questions: [
            { id: 'main_goal', label: 'Objetivo com o curso', placeholder: 'Aprender...', type: 'textarea' },
            { id: 'discovery', label: 'Como nos conheceu?', placeholder: 'Instagram...', type: 'text' }
        ]
    }
};

export const DynamicOnboardingModal: React.FC<DynamicOnboardingModalProps> = ({ isOpen, onClose, student, niche }) => {
    const { refreshUser } = useAuth();
    const [loading, setLoading] = useState(false);
    
    // Detect config based on Niche keyword match or default to 'Geral'
    const configKey = Object.keys(NICHE_FORM_CONFIG).find(key => niche.includes(key)) || 'Geral';
    const config = NICHE_FORM_CONFIG[configKey];
    const Icon = config.icon;

    const [answers, setAnswers] = useState<Record<string, string>>({});

    const handleAnswerChange = (id: string, value: string) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
    };

    const handleSave = async () => {
        const missing = config.questions.some(q => !answers[q.id]);
        if (missing) return toast.error("Por favor, preencha todos os campos.");

        setLoading(true);
        try {
            // 1. Salva as respostas
            await updateStudent(student.uid, { 
                onboarding: { 
                    filled: true, 
                    niche: configKey, 
                    answers: answers, 
                    updatedAt: new Date().toISOString() 
                } 
            });

            // 2. Gera o Plano de Ação (Nexus) imediatamente
            await generateStudentActionPlan(student.uid);

            await refreshUser();
            toast.success("Perfil analisado! O Nexus criou seu plano de ação.");
            onClose();
        } catch (error) {
            toast.error("Erro ao salvar.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[200] p-4 backdrop-blur-sm">
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className={`bg-gray-900 w-full max-w-lg rounded-2xl border border-gray-700 shadow-2xl p-0 overflow-hidden relative`}
            >
                <div className="p-6 bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <Icon className={`w-6 h-6 ${config.color}`}/> {config.title}
                        </h3>
                        <button onClick={onClose} className="text-gray-400 hover:text-white"><XIcon className="w-5 h-5"/></button>
                    </div>
                    <p className="text-sm text-gray-400">
                        {config.description} Personalizando para: <strong>{niche}</strong>
                    </p>
                </div>

                <div className="p-6 space-y-4">
                    {config.questions.map((q) => (
                        <div key={q.id}>
                            <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">{q.label}</label>
                            {q.type === 'textarea' ? (
                                <textarea 
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white text-sm focus:border-brand-primary outline-none h-20 resize-none"
                                    placeholder={q.placeholder}
                                    value={answers[q.id] || ''}
                                    onChange={e => handleAnswerChange(q.id, e.target.value)}
                                />
                            ) : q.type === 'select' ? (
                                <select 
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white text-sm focus:border-brand-primary outline-none"
                                    value={answers[q.id] || ''}
                                    onChange={e => handleAnswerChange(q.id, e.target.value)}
                                >
                                    <option value="" disabled>Selecione...</option>
                                    {q.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                            ) : (
                                <Input 
                                    value={answers[q.id] || ''} 
                                    onChange={e => handleAnswerChange(q.id, e.target.value)} 
                                    placeholder={q.placeholder}
                                    type={q.type}
                                    className="!bg-gray-800 border-gray-700 focus:!border-brand-primary"
                                />
                            )}
                        </div>
                    ))}
                    
                    <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700 flex items-start gap-2 mt-4">
                        <ShieldCheck className="w-4 h-4 text-gray-500 mt-0.5 shrink-0"/>
                        <p className="text-[10px] text-gray-500">
                            A IA analisará suas respostas para criar um roteiro de estudos (Plano de Ação) priorizando o que você precisa agora, sem pular etapas essenciais.
                        </p>
                    </div>

                    <div className="pt-4">
                        <Button onClick={handleSave} isLoading={loading} className="w-full !bg-brand-primary text-black font-bold">
                            GERAR MEU PLANO PERSONALIZADO
                        </Button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
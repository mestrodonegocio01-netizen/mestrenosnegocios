
import * as React from 'react';
import { useState, useEffect } from 'react';
import { TrainingModule, Course, CourseCategory } from '../types';
import { getTrainingModules, updateTrainingData, uploadFileToStorage, getCourses, saveCourse, deleteCourse } from '../services/mockFirebase';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
// Add missing imports: RefreshCw, Camera, Zap, ShieldCheck
import { PlusCircle, Trash, BookOpen, ArrowLeft, HeartPulse, Activity, Brain, X as XIcon, CloudUpload, RefreshCw, Camera, Zap, ShieldCheck } from '../components/Icons';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { MASTER_SYSTEM_PROMPT, PERSONAL_MASTER_PROTOCOL, THERAPY_BEHAVIOR_PROMPT, SLIMMING_MASTER_PROTOCOL } from '../services/prompts';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { motion } from 'framer-motion';

const CourseCreationWizard: React.FC<{ course: Course | null, onClose: () => void, onSave: () => void }> = ({ course, onClose, onSave }) => {
    const [step, setStep] = useState<'category' | 'details' | 'content'>('category');
    const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('standard');
    
    // Fix: Added missing required property 'transformation' and ensured default structure matches Course interface
    const [data, setData] = useState<Course>(course || {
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
        aiConfig: {
            systemPrompt: MASTER_SYSTEM_PROMPT,
            specialty: '',
            voiceId: 'adam', 
            welcomeMessage: 'Olá! Sou seu Mestre Pessoal. Vamos começar?'
        },
        safetyConfig: {
            showEmergencyButton: true,
            triggerWarnings: true,
            consentRequired: true,
            therapyType: 'integrative'
        }
    });

    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        if (course) {
            setSelectedCategory(course.category || 'standard');
            setStep('details');
        }
    }, [course]);

    const handleCategorySelect = (id: CourseCategory) => {
        setSelectedCategory(id);
        
        let promptToInject = MASTER_SYSTEM_PROMPT;
        if (id === 'personal_master') promptToInject = PERSONAL_MASTER_PROTOCOL;
        if (id === 'therapy_master') promptToInject = THERAPY_BEHAVIOR_PROMPT;
        if (id === 'slimming_master') promptToInject = SLIMMING_MASTER_PROTOCOL;

        setData(prev => ({
            ...prev,
            category: id,
            aiConfig: {
                ...prev.aiConfig!,
                systemPrompt: promptToInject
            }
        }));
        
        setStep('details');
    };

    const handleSave = async () => {
        if (!data.title) return toast.error("Título é obrigatório");
        
        if (selectedCategory !== 'standard') {
             const basePrompt = data.aiConfig?.systemPrompt || "";
             if (data.aiConfig?.specialty && !basePrompt.includes(data.aiConfig.specialty) && selectedCategory !== 'slimming_master') {
                 data.aiConfig.systemPrompt = `[ESPECIALIDADE: ${data.aiConfig.specialty}]\n\n${basePrompt}`;
             }
        }

        data.category = selectedCategory;
        
        await saveCourse(data);
        toast.success("Curso salvo com sucesso!");
        onSave();
        onClose();
    };

    const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploading(true);
        uploadFileToStorage(file, (p) => setUploadProgress(p)).then(url => {
            setData({ ...data, coverUrl: url });
            setIsUploading(false);
            toast.success("Capa enviada!");
        });
    };

    const CategoryCard = ({ id, title, icon, description }: { id: CourseCategory, title: string, icon: any, description: string }) => (
        <div 
            onClick={() => handleCategorySelect(id)}
            className={`p-6 rounded-xl border-2 cursor-pointer transition-all hover:scale-[1.02] flex flex-col gap-4 text-center ${selectedCategory === id ? 'border-brand-primary bg-brand-primary/10' : 'border-gray-700 bg-gray-800 hover:border-gray-500'}`}
        >
            <div className="mx-auto p-4 bg-gray-900 rounded-full border border-gray-600">
                {icon}
            </div>
            <div>
                <h4 className="font-bold text-white text-lg">{title}</h4>
                <p className="text-sm text-gray-400 mt-2">{description}</p>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[80] p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-gray-800 w-full max-w-4xl rounded-2xl border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900 rounded-t-2xl">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            {step === 'category' ? 'Selecione o Tipo de Treinamento' : 'Configurar Treinamento'}
                        </h3>
                        {step !== 'category' && <p className="text-xs text-brand-primary uppercase font-bold mt-1">{selectedCategory.replace('_', ' ').toUpperCase()}</p>}
                    </div>
                    <button onClick={onClose}><XIcon className="w-5 h-5 text-gray-400 hover:text-white"/></button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    {step === 'category' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <CategoryCard id="standard" title="Modelo Tradicional" icon={<BookOpen className="w-8 h-8 text-blue-400"/>} description="Aulas em vídeo, módulos, quizzes e materiais." />
                            <CategoryCard id="personal_master" title="Mestre Pessoal" icon={<Brain className="w-8 h-8 text-purple-400"/>} description="Mentoria IA interativa especialista." />
                            <CategoryCard id="therapy_master" title="Mestre da Terapia" icon={<HeartPulse className="w-8 h-8 text-pink-400"/>} description="Sessões de terapia guiada por IA." />
                            <CategoryCard id="slimming_master" title="Mestre do Emagrecimento" icon={<Activity className="w-8 h-8 text-emerald-400"/>} description="Especialista em dietas e bio-hacking." />
                        </div>
                    )}
                    {step === 'details' && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <Input label="Nome do Treinamento" value={data.title} onChange={e => setData({...data, title: e.target.value})} />
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                                        <textarea className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white text-sm h-32" value={data.description} onChange={e => setData({...data, description: e.target.value})} />
                                    </div>
                                    <Input label="Nicho" value={data.niche} onChange={e => setData({...data, niche: e.target.value})} placeholder="Ex: Finanças" />
                                    <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center">
                                        {data.coverUrl ? <img src={data.coverUrl} className="h-32 w-full object-cover rounded-lg" alt="Cover"/> : <div className="py-4"><CloudUpload className="w-8 h-8 text-gray-500 mx-auto mb-2"/><p className="text-xs text-gray-400">Upload Capa</p></div>}
                                        <input type="file" className="hidden" id="cover-upload" onChange={handleCoverUpload}/>
                                        <label htmlFor="cover-upload" className="block mt-2 text-xs text-brand-primary cursor-pointer hover:underline">Selecionar Arquivo</label>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    {selectedCategory === 'personal_master' && (
                                        <div className="bg-purple-900/20 border border-purple-500/30 p-5 rounded-xl">
                                            <h4 className="text-purple-400 font-bold mb-4 flex items-center gap-2"><Brain className="w-5 h-5"/> Mestre IA</h4>
                                            <Input label="Especialidade" value={data.aiConfig?.specialty} onChange={e => setData({...data, aiConfig: {...data.aiConfig!, specialty: e.target.value}})} className="mb-4" />
                                            <textarea className="w-full bg-gray-900 border border-purple-500/50 rounded-lg p-3 text-white text-xs font-mono h-40" value={data.aiConfig?.systemPrompt} onChange={e => setData({...data, aiConfig: {...data.aiConfig!, systemPrompt: e.target.value}})} />
                                        </div>
                                    )}
                                    {selectedCategory === 'therapy_master' && (
                                        <div className="bg-pink-900/20 border border-pink-500/30 p-5 rounded-xl space-y-4">
                                            <h4 className="text-pink-400 font-bold mb-4 flex items-center gap-2"><HeartPulse className="w-5 h-5"/> Ambiente Terapêutico</h4>
                                            <select className="w-full bg-gray-900 border border-gray-600 rounded-lg p-2 text-white text-sm" value={data.safetyConfig?.therapyType} onChange={e => setData({...data, safetyConfig: {...data.safetyConfig!, therapyType: e.target.value as any}})}>
                                                <option value="psychology">Psicologia</option>
                                                <option value="integrative">Integrativa</option>
                                            </select>
                                            <AudioVisualizer isActive={true} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-6 border-t border-gray-700 bg-gray-900 flex justify-between rounded-b-2xl">
                    {step === 'details' && <Button variant="secondary" onClick={() => setStep('category')}>Voltar</Button>}
                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
                        {step === 'details' && <Button onClick={handleSave} className="!bg-green-600 hover:!bg-green-500 font-bold">Salvar Curso</Button>}
                    </div>
                </div>
            </motion.div>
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
                        <h1 className="text-3xl font-bold text-white">Gestão de Treinamentos</h1>
                        <Button onClick={() => { setEditingCourse(null); setIsWizardOpen(true); }} className="!bg-green-600 hover:!bg-green-500 font-bold shadow-lg">
                            <PlusCircle className="w-5 h-5 mr-2"/> Novo Curso
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map(course => (
                            <Card key={course.id} className="flex flex-col overflow-hidden group hover:border-brand-primary transition-colors">
                                <div className="h-40 bg-gray-800 flex items-center justify-center">
                                    {course.coverUrl ? <img src={course.coverUrl} className="w-full h-full object-cover" /> : <BookOpen className="w-12 h-12 text-gray-600"/>}
                                </div>
                                <div className="p-4 flex flex-col flex-1 bg-gray-800">
                                    <h3 className="font-bold text-white text-lg">{course.title}</h3>
                                    <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                                        <Button variant="secondary" className="!text-xs" onClick={() => handleManageCourse(course)}>Gerenciar</Button>
                                        <Button variant="secondary" className="!text-xs !bg-red-900/30 text-red-400 border-red-900" onClick={() => handleDeleteCourse(course.id)}>Excluir</Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="animate-fade-in">
                    <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => setViewMode('courses')} className="bg-gray-800 p-2 rounded-lg hover:bg-gray-700 text-gray-400">
                            <ArrowLeft className="w-6 h-6"/>
                        </button>
                        <h2 className="text-2xl font-bold text-white">{selectedCourse?.title}</h2>
                    </div>
                    <Card className="p-6 bg-gray-800">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-white font-bold">Módulos</h3>
                            <Button onClick={handleAddModule}>+ Novo Módulo</Button>
                        </div>
                        <div className="space-y-4">
                            {modules.filter(m => m.courseId === selectedCourse?.id).map(mod => (
                                <div key={mod.id} className="bg-gray-900 p-4 rounded-lg border border-gray-700 flex justify-between items-center">
                                    <span className="text-white font-bold">{mod.title}</span>
                                    <Button variant="secondary" className="!py-1 !text-xs">Editar</Button>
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

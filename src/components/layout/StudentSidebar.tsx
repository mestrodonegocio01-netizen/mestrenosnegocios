
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, BookOpen, DollarSign, Sparkles, Bot, ShoppingBag, 
  Rocket, ChevronDown, Megaphone, Link as LinkIcon, Filter, 
  Mail, Users, User, MessageSquare, Brain, PlusCircle
} from '../Icons';
import { StudentPage } from '../../types';
import { NavItem } from '../common/NavItem';

interface StudentSidebarProps {
  activePage: StudentPage;
  navigateTo: (page: StudentPage) => void;
  supportBadge: number;
  isImpersonating: boolean;
}

export const StudentSidebar: React.FC<StudentSidebarProps> = ({ 
  activePage, 
  navigateTo, 
  supportBadge,
  isImpersonating
}) => {
  const [isSalesCycleOpen, setIsSalesCycleOpen] = useState(false);

  return (
    <nav className={`fixed bottom-0 left-0 w-full md:relative md:w-20 lg:w-64 bg-gray-900/50 backdrop-blur-sm border-t md:border-t-0 md:border-r border-gray-700 flex md:flex-col justify-around md:justify-start md:py-8 md:px-2 lg:px-4 z-50 overflow-x-auto md:overflow-x-visible ${isImpersonating ? 'pt-14' : ''}`}>
        <div className="hidden md:flex items-center gap-3 mb-12 px-2 lg:px-4">
             <div className="w-10 h-10 bg-gradient-to-br from-brand-primary to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-primary/20">
                <Brain className="w-6 h-6 text-black" />
             </div>
            <h1 className="text-sm font-black text-white hidden lg:block uppercase leading-tight">Mestre nos<br/>Negócios</h1>
        </div>
        <NavItem icon={<Home className="w-5 h-5"/>} label="Início" isActive={activePage === 'dashboard'} onClick={() => navigateTo('dashboard')} />
        <NavItem icon={<BookOpen className="w-5 h-5"/>} label="Treinamento" isActive={activePage === 'training'} onClick={() => navigateTo('training')} />
        <NavItem icon={<DollarSign className="w-5 h-5"/>} label="Financeiro" isActive={activePage === 'financial'} onClick={() => navigateTo('financial')} />
        
        {/* Novo Menu Criar Curso */}
        <NavItem 
            icon={<PlusCircle className="w-5 h-5"/>} 
            label="Criar Curso" 
            isActive={activePage === 'create_course'} 
            onClick={() => navigateTo('create_course')} 
            iconColor="text-indigo-400"
        />

        <NavItem icon={<Sparkles className="w-5 h-5"/>} label="Mestre IA" isActive={activePage === 'mestre_ia'} onClick={() => navigateTo('mestre_ia')} />
        <NavItem icon={<Bot className="w-5 h-5"/>} label="Coach IA" isActive={activePage === 'coach'} onClick={() => navigateTo('coach')} />
        <NavItem icon={<ShoppingBag className="w-5 h-5"/>} label="Produtos" isActive={activePage === 'products'} onClick={() => navigateTo('products')} />

        {/* Automação Folder */}
        <div className="w-full relative group hidden md:block">
            <button 
                onClick={() => setIsSalesCycleOpen(!isSalesCycleOpen)}
                className={`flex flex-col md:flex-row items-center justify-center lg:justify-start lg:pl-4 p-2 my-1 md:my-0.5 rounded-lg transition-all duration-300 w-16 h-16 md:w-full md:h-auto relative ${isSalesCycleOpen ? 'bg-gray-800 text-white' : 'hover:bg-gray-700/50 text-gray-400 hover:text-white'}`}
            >
                <div className={`w-5 h-5 mb-1 md:mb-0 md:mr-0 lg:mr-3 ${isSalesCycleOpen ? 'text-brand-primary' : 'text-brand-primary'} relative`}>
                    <Rocket className="w-5 h-5" />
                </div>
                <div className="flex md:hidden lg:flex items-center justify-between flex-1 w-full md:w-auto">
                    <span className="text-[10px] md:hidden lg:inline-block lg:text-sm font-medium">Automação</span>
                    <ChevronDown className={`w-3 h-3 hidden lg:block transition-transform duration-300 ${isSalesCycleOpen ? 'rotate-180' : ''}`} />
                </div>
            </button>
            
            <AnimatePresence>
                {isSalesCycleOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-gray-800/30 rounded-lg md:ml-2 lg:ml-4 border-l-2 border-gray-700 flex flex-col items-center md:items-stretch"
                    >
                        <NavItem icon={<Megaphone className="w-4 h-4"/>} label="Marketing" isActive={activePage === 'marketing'} onClick={() => navigateTo('marketing')} />
                        <NavItem icon={<LinkIcon className="w-4 h-4"/>} label="Integrações" isActive={activePage === 'integrations'} onClick={() => navigateTo('integrations')} />
                        <NavItem icon={<Filter className="w-4 h-4"/>} label="Funil & PGS" isActive={activePage === 'funnels'} onClick={() => navigateTo('funnels')} />
                        <NavItem icon={<Mail className="w-4 h-4"/>} label="E-mail Mkt" isActive={activePage === 'email_marketing'} onClick={() => navigateTo('email_marketing')} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        <NavItem icon={<Users className="w-5 h-5"/>} label="Comunidade" isActive={activePage === 'community'} onClick={() => navigateTo('community')} />
        <NavItem icon={<User className="w-5 h-5"/>} label="Perfil" isActive={activePage === 'profile'} onClick={() => navigateTo('profile')} />
        <NavItem 
            icon={<MessageSquare className="w-5 h-5"/>} 
            label="Suporte" 
            isActive={activePage === 'support'} 
            onClick={() => navigateTo('support')} 
            badge={supportBadge > 0 ? supportBadge : undefined}
        />
        
    </nav>
  );
};

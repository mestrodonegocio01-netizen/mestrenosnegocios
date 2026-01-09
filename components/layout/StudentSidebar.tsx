import React from 'react';
import { 
  Home, BookOpen, DollarSign, Sparkles, ShoppingBag, 
  Megaphone, Link as LinkIcon, Filter, 
  Mail, Users, User, MessageSquare, Brain, Wallet, Activity, PlusCircle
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
  return (
    <nav className={`fixed bottom-0 left-0 w-full md:relative md:w-20 lg:w-64 bg-gray-900/50 backdrop-blur-md border-t md:border-t-0 md:border-r border-gray-700 flex md:flex-col justify-around md:justify-start md:py-8 md:px-2 lg:px-4 z-50 overflow-x-auto no-scrollbar ${isImpersonating ? 'pt-14' : ''}`}>
        <div className="hidden md:flex items-center gap-3 mb-12 px-2 lg:px-4 flex-shrink-0">
             <div className="w-10 h-10 bg-gradient-to-br from-brand-primary to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-primary/20">
                <Brain className="w-6 h-6 text-black" />
             </div>
            <h1 className="text-sm font-black text-white hidden lg:block uppercase leading-tight">Mestre nos<br/>Negócios</h1>
        </div>

        <div className="flex md:flex-col items-center md:items-stretch w-full min-w-max md:min-w-0 pr-4 md:pr-0">
            <NavItem icon={<Home className="w-5 h-5"/>} label="Início" isActive={activePage === 'dashboard'} onClick={() => navigateTo('dashboard')} iconColor="text-yellow-400" />
            <NavItem icon={<Wallet className="w-5 h-5"/>} label="Carteira" isActive={activePage === 'wallet' || activePage === 'recharge'} onClick={() => navigateTo('wallet')} iconColor="text-yellow-500" />
            <NavItem icon={<ShoppingBag className="w-5 h-5"/>} label="Produtos" isActive={activePage === 'products'} onClick={() => navigateTo('products')} iconColor="text-green-500" />
            <NavItem icon={<DollarSign className="w-5 h-5"/>} label="Financeiro" isActive={activePage === 'financial'} onClick={() => navigateTo('financial')} iconColor="text-emerald-400" />
            <NavItem icon={<PlusCircle className="w-5 h-5"/>} label="Criar Curso" isActive={activePage === 'create_course'} onClick={() => navigateTo('create_course')} iconColor="text-indigo-400" />
            
            <div className="h-px bg-gray-800 my-2 hidden lg:block opacity-50"></div>
            
            <NavItem icon={<BookOpen className="w-5 h-5"/>} label="Treinamento" isActive={activePage === 'training'} onClick={() => navigateTo('training')} iconColor="text-blue-400" />
            <NavItem icon={<Activity className="w-5 h-5"/>} label="Resultados" isActive={activePage === 'my_results'} onClick={() => navigateTo('my_results')} iconColor="text-orange-400" />
            <NavItem icon={<Sparkles className="w-5 h-5"/>} label="Mestre IA" isActive={activePage === 'mestre_ia'} onClick={() => navigateTo('mestre_ia')} iconColor="text-purple-400" />
            
            <div className="h-px bg-gray-800 my-2 hidden lg:block opacity-50"></div>
            
            <NavItem icon={<Megaphone className="w-5 h-5"/>} label="Marketing" isActive={activePage === 'marketing'} onClick={() => navigateTo('marketing')} iconColor="text-red-500" />
            <NavItem icon={<LinkIcon className="w-5 h-5"/>} label="Integrações" isActive={activePage === 'integrations'} onClick={() => navigateTo('integrations')} iconColor="text-cyan-400" />
            <NavItem icon={<Filter className="w-5 h-5"/>} label="Funil & PGS" isActive={activePage === 'funnels'} onClick={() => navigateTo('funnels')} iconColor="text-orange-500" />
            <NavItem icon={<Mail className="w-5 h-5"/>} label="E-mail Mkt" isActive={activePage === 'email_marketing'} onClick={() => navigateTo('email_marketing')} iconColor="text-yellow-400" />
            
            <div className="h-px bg-gray-800 my-2 hidden lg:block opacity-50"></div>

            <NavItem icon={<Users className="w-5 h-5"/>} label="Comunidade" isActive={activePage === 'community'} onClick={() => navigateTo('community')} iconColor="text-purple-500" />
            <NavItem 
                icon={<MessageSquare className="w-5 h-5"/>} 
                label="Suporte" 
                isActive={activePage === 'support'} 
                onClick={() => navigateTo('support')} 
                badge={supportBadge > 0 ? supportBadge : undefined}
                iconColor="text-emerald-400"
            />
            <NavItem icon={<User className="w-5 h-5"/>} label="Perfil" isActive={activePage === 'profile'} onClick={() => navigateTo('profile')} iconColor="text-gray-400" />
        </div>
    </nav>
  );
};
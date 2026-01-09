
import React, { useState, useEffect } from 'react';
import Card from '../../../components/Card';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { Settings } from '../../../components/Icons';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { SystemSettings } from '../../../types';
import { getSystemSettings, saveSystemSettings } from '../../../services/mockFirebase';
import toast from 'react-hot-toast';

const SystemSettingsView: React.FC = () => {
    const [settings, setSettings] = useState<SystemSettings>({ purchaseLink: '', forgotPasswordLink: '', supportLink: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getSystemSettings().then(s => {
            setSettings(s);
            setLoading(false);
        });
    }, []);

    const handleSave = async () => {
        setLoading(true);
        await saveSystemSettings(settings);
        toast.success("Configurações atualizadas!");
        setLoading(false);
    };

    if (loading) return <div className="flex justify-center p-10"><LoadingSpinner/></div>;

    return (
        <Card className="p-6 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Settings className="w-6 h-6 text-brand-primary"/> Configurações do Sistema
            </h2>
            <div className="space-y-6">
                <div>
                    <h3 className="text-sm font-bold text-white mb-2">Links Externos</h3>
                    <div className="space-y-4">
                        <Input 
                            label="Link de Compra (Página de Vendas)" 
                            value={settings.purchaseLink}
                            onChange={e => setSettings({...settings, purchaseLink: e.target.value})}
                            placeholder="https://..."
                        />
                        <div>
                            <Input 
                                label="Link 'Esqueceu a Senha' (Opcional)" 
                                value={settings.forgotPasswordLink}
                                onChange={e => setSettings({...settings, forgotPasswordLink: e.target.value})}
                                placeholder="Deixe vazio para usar a página interna de recuperação"
                            />
                            <p className="text-xs text-gray-500 mt-1">Se preenchido, redireciona o usuário para este link (ex: WhatsApp do suporte). Se vazio, abre o formulário de e-mail.</p>
                        </div>
                        <Input 
                            label="Link de Suporte Geral" 
                            value={settings.supportLink}
                            onChange={e => setSettings({...settings, supportLink: e.target.value})}
                            placeholder="https://wa.me/..."
                        />
                    </div>
                </div>
                <div className="pt-4 border-t border-gray-700 flex justify-end">
                    <Button onClick={handleSave} isLoading={loading}>Salvar Alterações</Button>
                </div>
            </div>
        </Card>
    );
};

export default SystemSettingsView;


import { 
    User, Student, SalesPerson, SupportAgent, Influencer, TeamUser,
    AppProduct, TrainingModule, Course, CreditCombo, ToolCost,
    LinkRequest, RefundRequest, SupportTicket, ChatMessage,
    TreasureItem, NexusAction, NexusAnalysisResult, NexusDailyReport, 
    ToolOptimizationReport, SystemSettings, UsageLimit,
    VerificationRequest, LevelUpRequest, LoginAttemptLog,
    CommissionPayment, SalesScript, ActivityLog, Lead, WhatsAppMessage,
    SystemButtonConfig, SystemVideoConfig, ServiceEmailConfig,
    ProductDNA, CoProducerInfo, SchoolSettings,
    SocialApiIntegration,
    NexusTrendAlert,
    NexusSystemOptimization,
    NexusPlanAnalysis,
    PlanTierConfig,
    CoursePlan,
    WalletBucket,
    WalletTransaction,
    ProductStats,
    ProductPlan,
    CheckoutLink,
    InternalCampaign,
    ChatChannel,
    FinanceRequest // Imported
} from '../types';
import { toast } from 'react-hot-toast';

// --- HELPERS ---
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const loadJSON = <T>(key: string, def: T): T => {
    try {
        const item = localStorage.getItem(key);
        if (!item || item === "undefined") return def;
        const parsed = JSON.parse(item);
        return parsed === null ? def : parsed;
    } catch {
        return def;
    }
};

export const saveJSON = (key: string, data: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error("Storage Error", e);
    }
};

// ... (Existing Initial Data and Shared State - Keeping unchanged for brevity)
const initialStudents: Student[] = [
    {
        uid: 'student-test-01',
        email: 'aluno@teste.com',
        displayName: 'Aluno Teste',
        photoURL: '',
        purchaseDate: new Date().toISOString(),
        purchaseValue: 997,
        cpf: '000.000.000-01',
        dailyPosts: 0,
        completedLessons: [],
        purchasedCourses: ['course-main'],
        quizScores: {},
        productStats: [],
        gamification: { level: 'Iniciante', currentSlots: 3, totalVerifiedPosts: 0 },
        financial: { status: 'approved', paymentMethod: 'credit_card', transactionId: 'tx-test-01', refundRequested: false },
        role: 'student',
        hasMestreIA: true,
        dailyMestreIALimit: 50,
        password: '123456',
        nexusActionPlan: [],
        incomeHistory: [],
        creditBalance: 50,
        walletBuckets: [],
        walletTransactions: [
            { id: 'tx-1', type: 'usage', amount: -5, toolId: 'copy_generator', description: 'Geração de Copy', timestamp: Date.now() - 100000, pocketUsed: 'global', balanceSnapshot: 55 },
            { id: 'tx-2', type: 'bonus', amount: 10, toolId: 'bonus', description: 'Bônus Inicial', timestamp: Date.now() - 500000, pocketUsed: 'global', balanceSnapshot: 60 }
        ],
        firstLogin: new Date().toISOString(),
        lastLoginIp: '127.0.0.1',
        deviceInfo: 'Desktop (Chrome)'
    } as any
];

// ... (Other initial data arrays: Sales, Support, Influencer, Team)
const initialSalesTeam: SalesPerson[] = [
    {
        uid: 'sales-1',
        email: 'pedro@comercial.15x.br',
        displayName: 'Pedro Vendas',
        photoURL: '',
        role: 'sales_agent',
        status: 'online',
        registrationCompleted: true,
        dailyGoal: 10,
        salesToday: 3,
        revenueToday: 1500,
        leadsAttended: 15,
        averageResponseTime: 120,
        commissions: [],
        phone: '11999999999',
        password: '123456',
        productAffiliateLinks: {},
        unreadCount: 2
    } as any
];

const initialSupportAgents: SupportAgent[] = [
    {
        uid: 'support-1',
        email: 'suporte@15x.br',
        displayName: 'Ana Suporte',
        photoURL: '',
        role: 'support_agent',
        status: 'online',
        ticketsResolved: 120,
        npsScore: 4.8,
        activeTickets: 5,
        permissions: {
            approveLinks: true,
            chatSupport: true,
            viewFinance: true,
            sendNotifications: true,
            blockStudents: false,
            manageTeam: false,
            viewSensitiveData: false,
            recoverAccess: true
        },
        password: '123456',
        unreadCount: 1
    } as any
];

const initialInfluencers: Influencer[] = [
    {
        uid: 'inf-test-01',
        displayName: 'Influencer Teste',
        email: 'influencer@teste.com',
        cpf: '000.000.000-00',
        phone: '11999999999',
        photoURL: '',
        slug: 'influencer-teste',
        status: 'active',
        totalEarnings: 12450.00,
        availableBalance: 3200.00,
        products: [],
        bankData: {
            bankName: 'Nubank',
            accountType: 'corrente',
            agency: '0001',
            accountNumber: '12345-6',
            holderName: 'Influencer Teste',
            holderCpf: '000.000.000-00',
            pixKey: 'influencer@teste.com',
            pixKeyType: 'email'
        }
    } as any
];

const initialTeamUsers: TeamUser[] = [
    { 
        id: 'team-0', 
        name: 'Mestre Admin', 
        email: 'mestrodonegocio01@gmail.com',
        role: 'super_admin', 
        lastLogin: Date.now(), 
        status: 'active',
        permissions: { approveLinks: true, chatSupport: true, viewFinance: true, sendNotifications: true, blockStudents: true, manageTeam: true, viewSensitiveData: true, recoverAccess: true },
        password: '123456'
    } as any,
    { 
        id: 'team-ana', 
        name: 'Ana Mestre', 
        email: 'ana@mestredosnegocios.com',
        role: 'super_admin', 
        lastLogin: Date.now(), 
        status: 'active',
        permissions: { approveLinks: true, chatSupport: true, viewFinance: true, sendNotifications: true, blockStudents: true, manageTeam: true, viewSensitiveData: true, recoverAccess: true },
        password: '123456'
    } as any
];

// Added mock data for leads
const initialLeads: Lead[] = [
    {
        id: 'lead-1',
        name: 'Carlos Santos',
        phone: '5511988887777',
        productInterest: 'Mestre do Tráfego',
        status: 'new',
        assignedTo: null,
        lastInteraction: Date.now() - 3600000,
        createdAt: Date.now() - 86400000,
        messages: [],
        tags: ['PROD_TRAFEGO'],
        unreadCount: 1
    }
];

// --- SHARED STATE ---
const initialPaymentRouting = {
    active: true,
    pixGateway: 'InfinitePay',
    cardGateway: 'Stripe',
    customGateway: 'Stripe',
    boletoGateway: 'Asaas',
    internationalGateway: 'Stripe'
};

export const mockPaymentRouting = loadJSON('mockPaymentRouting', initialPaymentRouting);
export const mockStudents: Student[] = loadJSON('mockStudents', initialStudents);
export const mockSalesTeam: SalesPerson[] = loadJSON('mockSalesTeam', initialSalesTeam);
export const mockSupportAgents: SupportAgent[] = loadJSON('mockSupportAgents', initialSupportAgents);
export const mockInfluencers: Influencer[] = loadJSON('mockInfluencers', initialInfluencers);
export const mockTeamUsers: TeamUser[] = loadJSON('mockTeamUsers', initialTeamUsers);
export const mockLeads: Lead[] = loadJSON('mockLeads', initialLeads);
export const mockSupportTickets: SupportTicket[] = loadJSON('mockSupportTickets', []);
export const mockAppProducts: AppProduct[] = loadJSON('mockAppProducts', []);
export const mockSystemSettings: SystemSettings = loadJSON('mockSystemSettings', { 
    purchaseLink: 'https://mestredosnegocios.com.br/oferta', 
    forgotPasswordLink: '', 
    supportLink: '', 
    mestreIAMaintenance: false 
});
export const mockUsageLimit: UsageLimit = loadJSON('usage_limits', { monthly_limit: 1000, current_usage: 0, emergency_stop: false, last_reset: new Date().toISOString() });


// --- NEW SECURITY & FINANCE FUNCTIONS ---

/**
 * Masks sensitive user data for support agent view.
 */
export const maskUserData = (user: Student): Partial<Student> => {
    const masked = { ...user };
    
    // Mask Email (e.g. j***@gmail.com)
    if (masked.email) {
        const parts = masked.email.split('@');
        if (parts.length === 2) {
            masked.email = `${parts[0].substring(0, 1)}***@${parts[1]}`;
        }
    }
    
    // Mask CPF (e.g. ***.***.123-**)
    if (masked.cpf) {
        masked.cpf = `***.***.${masked.cpf.slice(-5)}`;
    }
    
    // Mask Phone
    if (masked.phone) {
        masked.phone = `(XX) XXXXX-${masked.phone.slice(-4)}`;
    }
    
    return masked;
};

/**
 * Creates a request to add credits, escalating to Finance/Admin.
 */
export const createFinanceRequest = async (
    studentId: string, 
    studentName: string, 
    requester: SupportAgent, 
    amount: number, 
    reason: string
) => {
    await delay(500);
    const requests = loadJSON<FinanceRequest[]>('mockFinanceRequests', []);
    
    const newRequest: FinanceRequest = {
        id: `fin-req-${Date.now()}`,
        studentId,
        studentName,
        requesterId: requester.uid,
        requesterName: requester.displayName || 'Support',
        amount,
        reason,
        status: 'pending',
        createdAt: Date.now(),
        type: 'credit_addition'
    };
    
    requests.push(newRequest);
    saveJSON('mockFinanceRequests', requests);
    
    // In a real system, this would trigger a notification to the finance team
    console.log(`[Finance] New credit request from ${requester.displayName} for ${studentName}: ${amount} credits. Reason: ${reason}`);
    return newRequest;
};

/**
 * Retrieves the full wallet history for a student (Read-only for support)
 */
export const getStudentWalletHistory = async (studentId: string) => {
    await delay(300);
    const student = mockStudents.find(s => s.uid === studentId);
    if (!student) return [];
    
    return (student.walletTransactions || []).sort((a, b) => b.timestamp - a.timestamp);
};


// --- EXPORTED FUNCTIONS (EXISTING) ---

// INTEGRATION HELPERS
export const getAdminIntegrations = async (type: string) => {
    await delay(200);
    return loadJSON<any[]>(`mockIntegrations_${type}`, []);
};

export const saveAdminIntegration = async (type: string, data: any) => {
    const list = loadJSON<any[]>(`mockIntegrations_${type}`, []);
    const idx = list.findIndex(x => x.id === data.id);
    if (idx !== -1) list[idx] = data;
    else list.push(data);
    saveJSON(`mockIntegrations_${type}`, list);
};

export const deleteAdminIntegration = async (type: string, id: any) => {
    const list = loadJSON<any[]>(`mockIntegrations_${type}`, []);
    saveJSON(`mockIntegrations_${type}`, list.filter(x => x.id !== id));
};

// Added routing helpers for CheckoutLinksTab
export const getPaymentRouting = async () => {
    await delay(200);
    return loadJSON('mockPaymentRouting', initialPaymentRouting);
};

export const savePaymentRouting = async (config: any) => {
    const current = loadJSON('mockPaymentRouting', initialPaymentRouting);
    const updated = { ...current, ...config };
    saveJSON('mockPaymentRouting', updated);
    return updated;
};

// Auth & Users
export const getStudents = async () => mockStudents;
export const getSalesTeam = async () => mockSalesTeam;
export const getInfluencers = async () => mockInfluencers;
export const getTeamUsers = async () => mockTeamUsers;
export const getLeads = async () => mockLeads;

// Agregado de staff para o chat interno (Admins + Suporte + Vendas)
export const getAllStaff = async () => {
    const staff = [
        ...mockTeamUsers.map(u => ({ id: u.id, name: u.name, email: u.email, role: 'Admin', photoURL: u.photoURL, status: 'online', unreadCount: u.unreadCount || 0 })),
        ...mockSupportAgents.map(u => ({ id: u.uid, name: u.displayName, email: u.email, role: 'Suporte', photoURL: u.photoURL, status: 'online', unreadCount: u.unreadCount || 0 })),
        ...mockSalesTeam.map(u => ({ id: u.uid, name: u.displayName, email: u.email, role: 'Comercial', photoURL: u.photoURL, status: 'online', unreadCount: u.unreadCount || 0 }))
    ];
    return staff;
};

// Nova função para buscar parceiros pendentes de triagem humana
export const getPendingPartnerRequests = async () => {
    await delay(300);
    return mockInfluencers.filter(i => i.status === 'pending');
};

// Nova função para atualizar o status do parceiro
export const updatePartnerRequestStatus = async (uid: string, status: 'active' | 'blocked') => {
    await delay(500);
    const idx = mockInfluencers.findIndex(i => i.uid === uid);
    if (idx !== -1) {
        mockInfluencers[idx].status = status;
        saveJSON('mockInfluencers', mockInfluencers);
        return true;
    }
    return false;
};

// New Function to get ALL users for God Mode search
export const getAllUsersFlat = async () => {
    await delay(300);
    const students = mockStudents.map(s => ({...s, type: 'Aluno', role: 'student'}));
    const sales = mockSalesTeam.map(s => ({...s, type: 'Vendedor', role: 'sales_agent'}));
    const influencers = mockInfluencers.map(i => ({...i, type: 'Influencer', role: 'influencer'}));
    const support = mockSupportAgents.map(a => ({...a, type: 'Suporte', role: 'support_agent'}));
    
    return [...students, ...sales, ...influencers, ...support];
};

export const signOut = async () => { await delay(300); };
export const signInWithGoogle = async () => mockStudents[0];

export const createAccountAfterPurchase = async (details: any) => {
    const newStudent = { ...initialStudents[0], uid: `student-${Date.now()}`, ...details };
    mockStudents.push(newStudent);
    saveJSON('mockStudents', mockStudents);
    return newStudent;
};

export const supportSignIn = async (email: string, pass: string) => mockSupportAgents.find(a => a.email === email);
export const salesSignIn = async (email: string, pass: string) => mockSalesTeam.find(s => s.email === email);
export const influencerSignIn = async (email: string, pass: string) => {
    await delay(500);
    const inf = mockInfluencers.find(i => i.email === email);
    if (inf && inf.status === 'pending') throw new Error('STATUS_PENDING');
    return inf;
};

export const updateStudent = async (uid: string, data: Partial<Student>) => {
    const idx = mockStudents.findIndex(s => s.uid === uid);
    if (idx !== -1) {
        mockStudents[idx] = { ...mockStudents[idx], ...data };
        saveJSON('mockStudents', mockStudents);
    }
};

export const updateSalesPerson = async (id: string, data: any) => {
    const idx = mockSalesTeam.findIndex(s => s.uid === id);
    if (idx !== -1) {
        mockSalesTeam[idx] = { ...mockSalesTeam[idx], ...data };
        saveJSON('mockSalesTeam', mockSalesTeam);
    }
};

export const updateInfluencer = async (id: string, data: any) => {
    const idx = mockInfluencers.findIndex(i => i.uid === id);
    if (idx !== -1) {
        mockInfluencers[idx] = { ...mockInfluencers[idx], ...data };
        saveJSON('mockInfluencers', mockInfluencers);
    }
};

export const updateTeamUser = async (id: string, data: Partial<TeamUser>) => {
    const idx = mockTeamUsers.findIndex(u => u.id === id);
    if (idx !== -1) {
        mockTeamUsers[idx] = { ...mockTeamUsers[idx], ...data };
        saveJSON('mockTeamUsers', mockTeamUsers);
    }
};

export const createTeamUser = async (user: any) => {
    const newUser = { ...user, id: `team-${Date.now()}` };
    mockTeamUsers.push(newUser);
    saveJSON('mockTeamUsers', mockTeamUsers);
    return newUser;
};

export const createSalesPerson = async (data: any) => {
    // Mock impl
};

export const inviteSalesPerson = async (data: any) => {};
export const inviteTeamMember = async (data: any) => {};

export const updateSupportAgent = async (id: string, data: any) => {
    const idx = mockSupportAgents.findIndex(a => a.uid === id);
    if (idx !== -1) {
        mockSupportAgents[idx] = { ...mockSupportAgents[idx], ...data };
        saveJSON('mockSupportAgents', mockSupportAgents);
    }
};

// Influencer creation (Added)
export const createInfluencerRequest = async (data: any) => {
    const influencers = await getInfluencers();
    if (influencers.some(i => i.email === data.email)) throw new Error("Email já cadastrado");
    
    const newInfluencer = {
        uid: `inf-${Date.now()}`,
        ...data,
        status: 'pending',
        totalEarnings: 0,
        availableBalance: 0,
        products: [],
        role: 'influencer'
    };
    influencers.push(newInfluencer);
    saveJSON('mockInfluencers', influencers);
    return newInfluencer;
};


export const trackPageVisit = (page: string) => { console.log(`Visited: ${page}`); };

export const getSystemSettings = async (): Promise<SystemSettings> => loadJSON('mockSystemSettings', { purchaseLink: '', forgotPasswordLink: '', supportLink: '', mestreIAMaintenance: false });
export const saveSystemSettings = async (settings: SystemSettings) => saveJSON('mockSystemSettings', settings);

export const submitDailyProductStats = async (uid: string, product: string, count: number) => {
    const student = mockStudents.find(s => s.uid === uid);
    if (student) {
        let stats = student.productStats.find(p => p.productName === product);
        if (!stats) {
            stats = { productId: `p-${Date.now()}`, productName: product, totalPosts: 0, lastCheckIn: '', status: 'active', history: [] };
            student.productStats.push(stats);
        }
        stats.totalPosts += count;
        stats.lastCheckIn = new Date().toISOString();
        saveJSON('mockStudents', mockStudents);
    }
};

export const submitFinancialResult = async (uid: string, amount: number, source: string, validationType: string, description: string) => {
    const student = mockStudents.find(s => s.uid === uid);
    if (student) {
        if (!student.incomeHistory) student.incomeHistory = [];
        student.incomeHistory.push({
            id: `inc-${Date.now()}`,
            amount,
            date: new Date().toISOString(),
            source,
            validationType,
            description
        } as any);
        saveJSON('mockStudents', mockStudents);
    }
};

// Courses & Modules
export const getCourses = async () => loadJSON<Course[]>('mockCourses', []);
export const getCoursesByIds = async (ids: string[]) => {
    const all = await getCourses();
    return all.filter(c => ids.includes(c.id));
};
export const saveCourse = async (c: Course) => {
    const list = await getCourses();
    const idx = list.findIndex(x => x.id === c.id);
    if (idx !== -1) list[idx] = c;
    else list.push(c);
    saveJSON('mockCourses', list);
};
export const deleteCourse = async (id: string) => {
    const list = await getCourses();
    saveJSON('mockCourses', list.filter(c => c.id !== id));
};

export const getTrainingModules = async () => loadJSON<TrainingModule[]>('mockModules', []);
export const updateTrainingData = async (m: TrainingModule[]) => saveJSON('mockModules', m);
export const saveLessonProgress = async (studentId: string, lessonId: string, score?: number) => {
    const s = mockStudents.find(x => x.uid === studentId);
    if (s) {
        if (!s.completedLessons.includes(lessonId)) s.completedLessons.push(lessonId);
        if (score !== undefined) s.quizScores[lessonId] = score;
        saveJSON('mockStudents', mockStudents);
    }
};

// Products & DNA
export const getAppProducts = async () => loadJSON<AppProduct[]>('mockAppProducts', []);
export const saveAppProduct = async (p: AppProduct) => {
    const list = await getAppProducts();
    const idx = list.findIndex(x => x.id === p.id);
    if (idx !== -1) list[idx] = p;
    else list.push(p);
    saveJSON('mockAppProducts', list);
};
export const createProduct = async (p: any) => {
    const list = await getAppProducts();
    list.push({ ...p, id: `p-${Date.now()}` });
    saveJSON('mockAppProducts', list);
};
export const updateProductDNA = async (id: string, dna: ProductDNA) => {
    const list = await getAppProducts();
    const p = list.find(x => x.id === id);
    if (p) {
        p.dna = dna;
        saveJSON('mockAppProducts', list);
    }
};
export const calibrateAutonomousDNA = async (id: string) => { await delay(1000); };
export const generateProductDNA = async (name: string, desc: string): Promise<ProductDNA> => ({
    sevenGoldenQuestions: { moneyGainOrSave: '', timeSaved: '', tasksEliminated: '', painEliminated: '', statusAndEnvy: '', socialPopularity: '', healthAndVibrancy: '' },
    idealPersona: { ageRange: '', gender: '', mainPain: '', mainDesire: '', incomeLevel: '' },
    alignmentScore: 80, lastRefinement: '', learningInsights: []
});

// Chat & Channels (Comunidade)
const initialChannels: ChatChannel[] = [
    { id: 'general', name: 'Geral', description: 'Chat Geral do Ecossistema', icon: '🌍', unreadCount: 0 },
    { id: 'news', name: 'Avisos Importantes', description: 'Canal de comunicados oficiais', icon: '📢', isLocked: true, unreadCount: 1 },
    { id: 'results', name: 'Resultados 50X', description: 'Compartilhe seus ganhos aqui', icon: '💰', unreadCount: 0 }
];

export const getChannels = async () => loadJSON<ChatChannel[]>('mockChatChannels', initialChannels);

export const listenToMessages = (channelId: string, cb: (msgs: ChatMessage[]) => void) => {
    const allMessages = loadJSON<Record<string, ChatMessage[]>>('mockChatMessages', {});
    const roomMessages = allMessages[channelId] || [];
    cb(roomMessages);
    
    const interval = setInterval(() => {
        const updatedMessages = loadJSON<Record<string, ChatMessage[]>>('mockChatMessages', {});
        cb(updatedMessages[channelId] || []);
    }, 2000);

    return () => clearInterval(interval);
};

export const markChannelAsRead = (channelId: string) => {
    const channels = loadJSON<ChatChannel[]>('mockChatChannels', initialChannels);
    const idx = channels.findIndex(c => c.id === channelId);
    if (idx !== -1) {
        channels[idx].unreadCount = 0;
        saveJSON('mockChatChannels', channels);
    }
};

export const sendMessage = async (text: string, user: User, channelId: string) => {
    const allMessages = loadJSON<Record<string, ChatMessage[]>>('mockChatMessages', {});
    if (!allMessages[channelId]) allMessages[channelId] = [];
    
    const msg: ChatMessage = {
        id: `cmsg-${Date.now()}`,
        channelId,
        text,
        createdAt: Date.now(),
        user: {
            uid: user.uid,
            name: user.displayName || 'Usuário',
            avatar: user.photoURL || `https://i.pravatar.cc/150?u=${user.email}`,
            role: user.role
        }
    };
    
    allMessages[channelId].push(msg);
    saveJSON('mockChatMessages', allMessages);
};

// Support
export const getSupportTickets = async () => loadJSON<SupportTicket[]>('mockSupportTickets', []);
export const listenToSupportMessages = (uid: string, cb: any) => {
    getSupportTickets().then(tickets => {
        const ticket = tickets.find(t => t.studentId === uid && t.status !== 'resolved');
        cb({ messages: ticket?.messages || [], status: ticket?.status || 'open', nps: ticket?.nps });
    });
    return () => {};
};
export const listenToAllSupportThreads = (cb: (tickets: SupportTicket[]) => void) => {
    getSupportTickets().then(cb);
    return () => {};
};
export const sendSupportMessage = async (text: string, user: User, role: string, url?: string, type?: any) => {
    const tickets = await getSupportTickets();
    let ticket = tickets.find(t => t.studentId === user.uid && t.status !== 'resolved');
    if (!ticket) {
        ticket = { id: `t-${Date.now()}`, studentId: user.uid, studentName: user.displayName || 'Aluno', subject: 'Suporte', status: 'open', priority: 'low', createdAt: Date.now(), lastMessageAt: Date.now(), messages: [] };
        tickets.push(ticket);
    }
    ticket.messages.push({ id: `m-${Date.now()}`, text, user: { uid: user.uid, name: user.displayName || 'User', avatar: user.photoURL || '', role: role as any }, createdAt: Date.now(), channelId: ticket.id, attachmentUrl: url, messageType: type });
    ticket.unreadCount = (ticket.unreadCount || 0) + 1;
    saveJSON('mockSupportTickets', tickets);
};
// Updated signature for sendTicketMessage to support 5 arguments
export const sendTicketMessage = async (ticketId: string, text: string, user: any, url?: string, type?: 'text' | 'image' | 'file') => {
    const tickets = await getSupportTickets();
    const ticket = tickets.find(t => t.id === ticketId);
    if (ticket) {
        ticket.messages.push({
            id: `m-${Date.now()}`,
            text,
            user: { uid: user.uid, name: user.displayName, avatar: user.photoURL, role: user.role },
            createdAt: Date.now(),
            channelId: ticket.id,
            attachmentUrl: url,
            messageType: type
        });
        ticket.lastMessageAt = Date.now();
        if (ticket.status === 'open') {
             ticket.status = 'in_progress';
        }
        saveJSON('mockSupportTickets', tickets);
    }
};
export const startNewSupportSession = async (uid: string) => {
    const tickets = loadJSON<SupportTicket[]>('mockSupportTickets', []);
    tickets.filter(t => t.studentId === uid).forEach(t => t.status = 'resolved');
    saveJSON('mockSupportTickets', tickets);
};
export const rateSupportThread = async (uid: string, s: number, c: string) => {
    const tickets = loadJSON<SupportTicket[]>('mockSupportTickets', []);
    const ticket = tickets.find(t => t.studentId === uid && t.status === 'resolved' && !t.nps);
    if (ticket) {
        ticket.nps = { score: s, comment: c, date: Date.now() };
        saveJSON('mockSupportTickets', tickets);
    }
};
export const getSupportHistory = async (uid: string) => {
    const tickets = loadJSON<SupportTicket[]>('mockSupportTickets', []);
    return tickets.filter(t => t.studentId === uid).map(t => ({
        id: t.id, date: t.createdAt, summary: t.subject, status: t.status === 'resolved' ? 'Resolvido' : 'Em Aberto', pendingRating: t.status === 'resolved' && !t.nps
    }));
};
export const getSessionMessages = async (id: string) => {
    const tickets = loadJSON<SupportTicket[]>('mockSupportTickets', []);
    return tickets.find(t => t.id === id)?.messages || [];
};
export const confirmTicketClosure = async (uid: string, c: boolean) => {
    const tickets = loadJSON<SupportTicket[]>('mockSupportTickets', []);
    const ticket = tickets.find(t => t.studentId === uid && t.status === 'pending_closure');
    if (ticket) {
        ticket.status = c ? 'resolved' : 'in_progress';
        saveJSON('mockSupportTickets', tickets);
    }
};
export const resolveTicket = async (id: string) => {
    const tickets = await getSupportTickets();
    const t = tickets.find(x => x.id === id);
    if (t) { t.status = 'resolved'; saveJSON('mockSupportTickets', tickets); }
};

export const markTicketAsRead = async (id: string) => {
    const tickets = await getSupportTickets();
    const t = tickets.find(x => x.id === id);
    if (t) { t.unreadCount = 0; saveJSON('mockSupportTickets', tickets); }
};

export const createEscalationRequest = async (data: any) => {};
export const markTicketAsReadOnSupport = (id: string) => {};
export const resolveTicketOnSupport = async (id: string) => {};


// Uploads
export const uploadFileToStorage = async (file: File, onProgress?: (p: number) => void): Promise<string> => {
    await delay(1000);
    if (onProgress) onProgress(100);
    return URL.createObjectURL(file);
};

// Requests (Links, Refunds, Verification)
export const getLinkRequests = async () => loadJSON<LinkRequest[]>('mockLinkRequests', []);
export const updateLinkRequest = async (id: string, data: any) => {
    const reqs = await getLinkRequests();
    const idx = reqs.findIndex(r => r.id === id);
    if (idx !== -1) { reqs[idx] = { ...reqs[idx], ...data }; saveJSON('mockLinkRequests', reqs); }
};
export const approveLinkRequestAndEnableProduct = async (id: string, link: string) => updateLinkRequest(id, { status: 'approved', affiliateLink: link });

export const getRefundRequests = async () => loadJSON<RefundRequest[]>('mockRefundRequests', []);
export const createRefundRequest = async (user: User) => {
    const reqs = await getRefundRequests();
    reqs.push({ id: `ref-${Date.now()}`, studentId: user.uid, studentName: user.displayName || '', studentEmail: user.email || '', purchaseDate: new Date().toISOString(), requestDate: Date.now(), amount: 0, reason: 'Solicitado', status: 'pending_support' });
    saveJSON('mockRefundRequests', reqs);
};
export const updateRefundRequest = async (id: string, data: any) => {
    const reqs = await getRefundRequests();
    const idx = reqs.findIndex(r => r.id === id);
    if (idx !== -1) { reqs[idx] = { ...reqs[idx], ...data }; saveJSON('mockRefundRequests', reqs); }
};

export const getVerificationQueue = async () => loadJSON<VerificationRequest[]>('mockVerificationRequests', []);
export const verifyProductStats = async (id: string, ok: boolean) => {};

export const getLevelUpQueue = async () => loadJSON<LevelUpRequest[]>('mockLevelUpRequests', []);
export const approveLevelUp = async (id: string, ok: boolean) => {};

// Logs
export const getAuditLogs = async () => loadJSON<ActivityLog[]>('mockAuditLogs', []);
export const getAuditLogsOnly = async () => [];
export const getUserLoginHistory = async (uid: string): Promise<LoginAttemptLog[]> => [];
export const performRecoveryAction = async (uid: string, actions: string[], admin: string) => {};
export const sendPasswordResetEmail = async (email: string) => true;


// Commissions & Payments
export const getCommissionPayments = async () => loadJSON<CommissionPayment[]>('mockCommissionPayments', []);
export const createCommissionPayment = async (data: any) => {
    const list = await getCommissionPayments();
    list.push({ ...data, id: `pay-${Date.now()}` });
    saveJSON('mockCommissionPayments', list);
};
export const getTeamRankings = async () => ({ generalRanking: [], teamRanking: [], internalRankings: {} });

/**
 * IMPLEMENTAÇÃO DO CHAT INTERNO (TEAM CHAT)
 * Sincroniza mensagens entre staff (Suporte, Admin, Vendas) via localStorage
 */
export const listenToTeamChat = (u1: string, u2: string, cb: any) => {
    const roomKey = [u1, u2].sort().join('_');
    const update = () => {
        const chats = loadJSON<Record<string, ChatMessage[]>>('mockTeamChats', {});
        cb(chats[roomKey] || []);
    };
    
    update();
    const interval = setInterval(update, 2000); // Polling simplificado para o mock
    return () => clearInterval(interval);
};

export const markTeamChatAsRead = (meUid: string, contactUid: string) => {
    // Para simplificar o mock, zeramos no objeto de usuário se existisse um contador por contato
    // Aqui apenas simulamos zerar o contador global do staff
    const staffAll = [...mockTeamUsers, ...mockSupportAgents, ...mockSalesTeam];
    const userIdx = staffAll.findIndex(u => (u as any).id === meUid || (u as any).uid === meUid);
    if (userIdx !== -1) {
        (staffAll[userIdx] as any).unreadCount = 0;
        // Salva conforme o tipo
    }
};

export const sendTeamMessage = async (text: string, user: User, targetId: string, url?: string, type?: string) => {
    const chats = loadJSON<Record<string, ChatMessage[]>>('mockTeamChats', {});
    const roomKey = [user.uid, targetId].sort().join('_');
    
    if (!chats[roomKey]) chats[roomKey] = [];
    
    const msg: ChatMessage = {
        id: `tmsg-${Date.now()}`,
        channelId: roomKey,
        text,
        createdAt: Date.now(),
        user: {
            uid: user.uid,
            name: user.displayName || 'Staff',
            avatar: user.photoURL || '',
            role: user.role
        },
        attachmentUrl: url,
        messageType: (type as any) || 'text'
    };
    
    chats[roomKey].push(msg);
    saveJSON('mockTeamChats', chats);

    // Incrementar unreadCount do alvo (simulado)
};

// Leads
export const markLeadAsRead = (leadId: string) => {
    const leads = loadJSON<Lead[]>('mockLeads', initialLeads);
    const idx = leads.findIndex(l => l.id === leadId);
    if (idx !== -1) {
        leads[idx].unreadCount = 0;
        saveJSON('mockLeads', leads);
    }
};

export const claimLead = async (lid: string, uid: string) => {
    const leads = loadJSON<Lead[]>('mockLeads', initialLeads);
    const idx = leads.findIndex(l => l.id === lid);
    if (idx !== -1) {
        leads[idx].assignedTo = uid;
        leads[idx].status = 'in_progress';
        saveJSON('mockLeads', leads);
    }
};

export const getWhatsAppChat = async () => [];
export const sendEvolutionMessage = async (phone: string, msg: string) => {};
export const getAutomaticCheckoutLinkForLead = (lead: any, user: any) => '';

// Treasure Chest
export const addToTreasureChest = async (item: any) => {
    const chest = loadJSON<TreasureItem[]>('mockTreasureChest', []);
    chest.push({ ...item, id: `tr-${Date.now()}`, createdAt: Date.now() });
    saveJSON('mockTreasureChest', chest);
};
export const getTreasureChest = async () => loadJSON<TreasureItem[]>('mockTreasureChest', []);

// Prompts & Config
export const getCustomPrompts = async () => loadJSON('mockCustomPrompts', {});
export const saveCustomPrompt = async (id: string, prompt: string) => {
    const prompts = loadJSON<any>('mockCustomPrompts', {});
    prompts[id] = prompt;
    saveJSON('mockCustomPrompts', prompts);
};

// Usage & Credits
export const getUsageLimit = async () => mockUsageLimit; // Uses shared object
export const updateUsageLimit = async (l: number) => { 
    mockUsageLimit.monthly_limit = l; 
    saveJSON('usage_limits', mockUsageLimit); 
};
export const toggleEmergencyStop = async (s: boolean) => { 
    mockUsageLimit.emergency_stop = s; 
    saveJSON('usage_limits', mockUsageLimit); 
};
export const resetCurrentUsage = async () => { 
    mockUsageLimit.current_usage = 0; 
    saveJSON('usage_limits', mockUsageLimit); 
};
export const incrementUsageCost = async (c: number) => { 
    mockUsageLimit.current_usage += c; 
    saveJSON('usage_limits', mockUsageLimit); 
};
export const checkAiAvailability = async () => {
    const u = await getUsageLimit();
    if (u.emergency_stop || u.current_usage >= u.monthly_limit) throw new Error("AI Unavailable");
};

export const consumeCredits = async (userId: string, toolId: string, amount: number, narrative: string): Promise<{ success: boolean, message: string }> => {
    await delay(500);
    const students = loadJSON<Student[]>('mockStudents', []);
    const idx = students.findIndex(s => s.uid === userId);
    
    // Check Influencers too if not student
    if (idx === -1) {
         const influencers = loadJSON<Influencer[]>('mockInfluencers', []);
         const infIdx = influencers.findIndex(i => i.uid === userId);
         if (infIdx !== -1) {
             return { success: true, message: "OK" };
         }
         // Allow admins to bypass
         const admins = loadJSON<TeamUser[]>('mockTeamUsers', []);
         if (admins.find(a => a.id === userId)) return { success: true, message: "Admin Bypass" };
         
         return { success: false, message: "Usuário não encontrado." };
    }

    const student = students[idx];
    if (!student.walletBuckets) student.walletBuckets = [];
    if (!student.walletTransactions) student.walletTransactions = [];

    // Prioridade 1: Bolso Especializado
    const bucketIdx = student.walletBuckets.findIndex(b => b.toolId === toolId);
    let pocketUsed: 'specialized' | 'global' = 'global';

    if (bucketIdx !== -1 && student.walletBuckets[bucketIdx].balance >= amount) {
        student.walletBuckets[bucketIdx].balance -= amount;
        pocketUsed = 'specialized';
    } 
    // Prioridade 2: Saldo Global
    else if ((student.creditBalance || 0) >= amount) {
        student.creditBalance = (student.creditBalance || 0) - amount;
        pocketUsed = 'global';
    } 
    else {
        return { success: false, message: "Saldo insuficiente." };
    }

    // Registrar Transação
    const tx: WalletTransaction = {
        id: `tx-${Date.now()}`,
        type: 'usage',
        amount: -amount,
        toolId,
        description: narrative,
        timestamp: Date.now(),
        pocketUsed,
        balanceSnapshot: student.creditBalance || 0
    };

    student.walletTransactions.unshift(tx);
    saveJSON('mockStudents', students);
    
    // Incrementa custo real pro admin monitorar
    const tools = await getToolCosts();
    const tool = tools.find(t => t.toolId === toolId);
    if (tool) incrementUsageCost(tool.realCostEstimate);

    return { success: true, message: "Consumo processado." };
};

// Utils & Helpers
export const getProductSmtpConfig = async (product: string) => {
    const smtps = await getAdminIntegrations('smtp');
    return smtps.find((s: any) => s.product === product);
};

export const registerAffiliateViaInvite = async (data: any) => {
    const list = await getInfluencers();
    list.push({ ...initialInfluencers[0], ...data, uid: `inf-${Date.now()}`, status: 'active' });
    saveJSON('mockInfluencers', list);
};

export const getActiveCampaignsForUser = async (u: User) => {
    const camps = await getAllCampaigns();
    return camps.filter(c => c.status === 'active');
};
export const generateNexusAutoCampaign = async (u: User) => null;
export const getAllCampaigns = async () => loadJSON<InternalCampaign[]>('mockCampaigns', []);
export const saveCampaign = async (c: InternalCampaign) => {
    const list = await getAllCampaigns();
    const idx = list.findIndex(x => x.id === c.id);
    if (idx !== -1) list[idx] = c;
    else list.push(c);
    saveJSON('mockCampaigns', list);
};
export const deleteCampaign = async (id: string) => {
    const list = await getAllCampaigns();
    saveJSON('mockCampaigns', list.filter(c => c.id !== id));
};

export const getSalesScripts = async () => loadJSON<SalesScript[]>('mockSalesScripts', []);
export const updateSalesScript = async (id: string, data: any) => {};
export const createSalesScript = async (data: any) => {};
export const deleteSalesScript = async (id: string) => {};
export const getFormattedScript = (content: string, product: string, name: string) => content.replace('[Nome]', name).replace('[Produto]', product);

export const getEvolutionSettings = async () => loadJSON('mockEvolution', { status: 'disconnected', apiUrl: '', apiKey: '', instanceName: '' });
export const saveEvolutionSettings = async (s: any) => saveJSON('mockEvolution', s);
export const connectEvolutionInstance = async (n: string) => 'mock-qr-code';
export const logoutEvolutionInstance = async (n: string) => ({ status: 'disconnected' });

export const getAvailableAffiliationProducts = async (user: any) => mockAppProducts;
export const requestAffiliation = async (user: any, product: any) => {};
export const inviteCoProducer = async (info: CoProducerInfo, product: string) => {};

export const getSystemButtons = async () => loadJSON<SystemButtonConfig[]>('mockSystemButtons', []);
export const saveSystemButton = async (b: any) => {};
export const deleteSystemButton = async (id: string) => {};

export const getSystemVideos = async () => loadJSON<SystemVideoConfig[]>('mockSystemVideos', []);
export const saveSystemVideo = async (v: any) => {};
export const deleteSystemVideo = async (id: string) => {};

export const getToolCosts = async () => loadJSON<ToolCost[]>('mockToolCosts', []);
export const saveToolCost = async (t: ToolCost) => {
    const list = await getToolCosts();
    const idx = list.findIndex(x => x.toolId === t.toolId);
    if (idx !== -1) list[idx] = t;
    else list.push(t);
    saveJSON('mockToolCosts', list);
};

export const getCreditCombos = async () => loadJSON<CreditCombo[]>('mockCreditCombos', []);
export const saveCreditCombo = async (c: CreditCombo) => {
    const list = await getCreditCombos();
    const idx = list.findIndex(x => x.id === c.id);
    if (idx !== -1) list[idx] = c;
    else list.push(c);
    saveJSON('mockCreditCombos', list);
};
export const deleteCreditCombo = async (id: string) => {
    const list = await getCreditCombos();
    saveJSON('mockCreditCombos', list.filter(x => x.id !== id));
};

export const purchaseCombo = async (uid: string, combo: CreditCombo) => {
    await consumeCredits(uid, 'store', -combo.credits, `Compra: ${combo.name}`);
};

export const saveSchoolSettings = async (s: SchoolSettings) => saveJSON('mockSchoolSettings', [s]);
export const getSchoolBySubdomain = async (sub: string) => loadJSON<SchoolSettings[]>('mockSchoolSettings', []).find(s => s.subdomain === sub);

export const updateUserProducerData = async (uid: string, data: any) => {
    // Try update student
    const student = mockStudents.find(s => s.uid === uid);
    if (student) {
        student.producerData = data;
        saveJSON('mockStudents', mockStudents);
        return;
    }
    // Try update influencer
    const influencer = mockInfluencers.find(i => i.uid === uid);
    if (influencer) {
        influencer.producerData = data;
        saveJSON('mockInfluencers', mockInfluencers);
        return;
    }
    // Try update sales
    const sales = mockSalesTeam.find(s => s.uid === uid);
    if (sales) {
        (sales as any).producerData = data; 
        saveJSON('mockSalesTeam', mockSalesTeam);
    }
};

export const sendInviteViaWhatsAppInstance = async (phone: string, name: string, product: string, link: string) => {};

export const getServiceEmailConfigs = async () => loadJSON<ServiceEmailConfig[]>('mockServiceEmailConfigs', []);
export const saveServiceEmailConfigs = async (c: any) => saveJSON('mockServiceEmailConfigs', c);

export const getCoursePlan = async (id: string) => loadJSON<CoursePlan | null>(`coursePlan_${id}`, null);
export const saveCoursePlan = async (p: CoursePlan) => saveJSON(`coursePlan_${p.courseId}`, p);
export const calculateNexusPlanCost = async (t: any): Promise<NexusPlanAnalysis> => ({ tier: '', estimatedInfrastructureCost: 0, recommendedPriceMin: 0, recommendedPriceOptimal: 0, margin: 0, advice: '' });

// Added Nexus Mocks
export const runNexusDataCollection = async (cb: (msg: string) => void): Promise<NexusAnalysisResult> => {
    cb("Conectando ao Data Warehouse...");
    await delay(500);
    cb("Analisando padrões de comportamento...");
    await delay(500);
    cb("Calculando LTV e Churn...");
    await delay(500);
    cb("Gerando insights...");
    
    return {
        totalAnalyzed: 15420,
        highRiskCount: 142,
        highPerformanceCount: 890,
        avgROI: 14.5,
        timestamp: new Date().toISOString(),
        dataSources: ['Hotmart', 'ActiveCampaign', 'Tracking Pixel'],
        details: []
    };
};

export const searchStudents = async (term: string) => {
    await delay(300);
    const termLower = term.toLowerCase();
    return mockStudents.filter(s => 
        s.displayName?.toLowerCase().includes(termLower) || 
        s.email?.toLowerCase().includes(termLower) ||
        s.cpf?.includes(term)
    );
};

export const getStudentsPaginated = async (limitCount: number, startAfterId?: string) => {
    await delay(300);
    let startIdx = 0;
    if (startAfterId) {
        const foundIdx = mockStudents.findIndex(s => s.uid === startAfterId);
        if (foundIdx !== -1) startIdx = foundIdx + 1;
    }
    const students = mockStudents.slice(startIdx, startIdx + limitCount);
    return {
        students,
        lastId: students.length > 0 ? students[students.length - 1].uid : undefined
    };
};

export const generateStudentActionPlan = async (uid: string) => {
    await delay(800);
    return [
        { id: `act-${Date.now()}-1`, category: 'Social Media', title: 'Postar 3 Stories', description: 'Fale sobre sua rotina hoje.', priority: 'Alta', status: 'pending', createdAt: Date.now() },
        { id: `act-${Date.now()}-2`, category: 'Funil', title: 'Configurar Bio', description: 'Adicione o link do produto na bio.', priority: 'Média', status: 'pending', createdAt: Date.now() }
    ] as NexusAction[];
};

export const runToolAnalysis = async (): Promise<ToolOptimizationReport> => {
    await delay(1500);
    return {
        timestamp: new Date().toISOString(),
        scannedToolsCount: 15,
        systemImprovements: [
            { id: 'imp1', toolName: 'Gerador de Copy', priority: 'medium', description: 'Latência alta detectada.', affectedStudents: 45, recommendedAction: 'Otimizar Cache' }
        ],
        studentRecommendations: [
            { id: 'rec1', studentId: 'st1', currentToolId: 'basic_copy', suggestedToolId: 'viral_copy', reason: 'Melhor performance para nicho de emagrecimento' }
        ]
    } as any;
};

export const generateNexusDailyReport = async (): Promise<NexusDailyReport> => {
    await delay(1000);
    return {
        id: `rep-${Date.now()}`,
        date: new Date().toISOString(),
        totalUsage: 4520,
        avgSatisfaction: 4.8,
        criticalAlerts: 2,
        topTools: ['Copy Generator', 'Video Maker', 'Viral Radar'],
        learningProgress: 12,
        generatedSuggestions: 450
    };
};

export const runNexusFeedbackLoop = async () => {
    await delay(1000);
    return {
        alerts: [
            { id: 'al1', severity: 'high', category: 'performance_drop', message: 'Queda de 15% na taxa de conversão da Landing Page A.', timestamp: Date.now(), recommendedAutoAction: 'Reverter para versão anterior' }
        ] as NexusTrendAlert[],
        optimizations: [
             { id: 'opt1', targetModule: 'Funil', changeType: 'ab_test_winner', description: 'Variação B venceu com 95% de confiança.', confidenceScore: 95, status: 'proposed' }
        ] as NexusSystemOptimization[]
    };
};
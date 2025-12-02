import {Child, Class, Collection, Message, Parent, Payment, PendingApproval, Transaction, Withdrawal} from '../types';

const STORAGE_KEYS = {
    CURRENT_PARENT: 'schoolmoney_current_parent',
    PARENTS: 'schoolmoney_parents',
    CHILDREN: 'schoolmoney_children',
    CLASSES: 'schoolmoney_classes',
    COLLECTIONS: 'schoolmoney_collections',
    PAYMENTS: 'schoolmoney_payments',
    PENDING_APPROVALS: 'schoolmoney_pending_approvals',
    TRANSACTIONS: 'schoolmoney_transactions',
    WITHDRAWALS: 'schoolmoney_withdrawals',
    MESSAGES: 'schoolmoney_messages',
};

// Helper functions for localStorage
export const storage = {
    getCurrentParent: (): Parent | null => {
        const data = localStorage.getItem(STORAGE_KEYS.CURRENT_PARENT);
        return data ? JSON.parse(data) : null;
    },

    setCurrentParent: (parent: Parent | null) => {
        if (parent) {
            localStorage.setItem(STORAGE_KEYS.CURRENT_PARENT, JSON.stringify(parent));
        } else {
            localStorage.removeItem(STORAGE_KEYS.CURRENT_PARENT);
        }
    },

    getParents: (): Parent[] => {
        const data = localStorage.getItem(STORAGE_KEYS.PARENTS);
        return data ? JSON.parse(data) : [];
    },

    addParent: (parent: Parent) => {
        const parents = storage.getParents();
        parents.push(parent);
        localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(parents));
    },

    updateParent: (parentId: string, updates: Partial<Parent>) => {
        const parents = storage.getParents();
        const index = parents.findIndex(p => p.id === parentId);
        if (index !== -1) {
            parents[index] = {...parents[index], ...updates};
            localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(parents));

            // Update current parent if it's the same
            const currentParent = storage.getCurrentParent();
            if (currentParent && currentParent.id === parentId) {
                storage.setCurrentParent(parents[index]);
            }
        }
    },

    deleteParent: (parentId: string) => {
        const parents = storage.getParents();
        const pChildren = storage.getChildren().filter((c) => c.parentId == parentId)
        const classes = storage.getClasses().filter((t) => t.treasurerId == parentId)
        const collections = storage.getCollections().filter((c) => classes.forEach((cls) => cls.treasurerId == parentId))


        pChildren.forEach((c) => storage.deleteChild(c.id));
        const filtered = parents.filter(p => p.id !== parentId);
        localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(filtered));
    },

    getChildren: (): Child[] => {
        const data = localStorage.getItem(STORAGE_KEYS.CHILDREN);
        return data ? JSON.parse(data) : [];
    },

    addChild: (child: Child) => {
        const children = storage.getChildren();
        children.push(child);
        localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(children));
    },

    updateChild: (childId: string, updates: Partial<Child>) => {
        const children = storage.getChildren();
        const index = children.findIndex(c => c.id === childId);
        if (index !== -1) {
            children[index] = {...children[index], ...updates};
            localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(children));
        }
    },

    deleteChild: (childId: string) => {
        const children = storage.getChildren();
        const filtered = children.filter(c => c.id !== childId);
        localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(filtered));
    },

    getClasses: (): Class[] => {
        const data = localStorage.getItem(STORAGE_KEYS.CLASSES);
        return data ? JSON.parse(data) : [];
    },

    getClassNameById: (classId?: string) => {
        if (!classId) return null;
        return storage.getClasses().find(c => c.id === classId).name;
    },

    addClass: (classData: Class) => {
        const classes = storage.getClasses();
        classes.push(classData);
        localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
    },

    deleteClass: (classId: string) => {
        const children = storage.getChildren();
        const classes = storage.getClasses();
        children.filter(c => c.classId == classId).forEach((c) => {
            c.approved = false;
            c.classId = "";
        });

        const filtered = classes.filter(c => c.id !== classId)
        localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(filtered));
        localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(children));
    },

    updateClass: (classId: string, updates: Partial<Class>) => {
        const classes = storage.getClasses();
        const index = classes.findIndex(c => c.id === classId);
        if (index !== -1) {
            classes[index] = {...classes[index], ...updates};
            localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
        }
    },

    getCollections: (): Collection[] => {
        const data = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
        return data ? JSON.parse(data) : [];
    },

    addCollection: (collection: Collection) => {
        const collections = storage.getCollections();
        collections.push(collection);
        localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
    },

    updateCollection: (collectionId: string, updates: Partial<Collection>) => {
        const collections = storage.getCollections();
        const index = collections.findIndex(c => c.id === collectionId);
        if (index !== -1) {
            collections[index] = {...collections[index], ...updates};
            localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
        }
    },

    deleteCollection: (collectionId: string) => {
        const collections = storage.getCollections();
        const filtered = collections.filter(c => c.id !== collectionId);
        localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(filtered));
    },

    getPayments: (): Payment[] => {
        const data = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
        return data ? JSON.parse(data) : [];
    },

    addPayment: (payment: Payment) => {
        const payments = storage.getPayments();
        payments.push(payment);
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
    },

    getPendingApprovals: (): PendingApproval[] => {
        const data = localStorage.getItem(STORAGE_KEYS.PENDING_APPROVALS);
        return data ? JSON.parse(data) : [];
    },

    addPendingApproval: (approval: PendingApproval) => {
        const approvals = storage.getPendingApprovals();
        approvals.push(approval);
        localStorage.setItem(STORAGE_KEYS.PENDING_APPROVALS, JSON.stringify(approvals));
    },

    removePendingApproval: (approvalId: string) => {
        const approvals = storage.getPendingApprovals();
        const filtered = approvals.filter(a => a.id !== approvalId);
        localStorage.setItem(STORAGE_KEYS.PENDING_APPROVALS, JSON.stringify(filtered));
    },

    getTransactions: (): Transaction[] => {
        const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
        return data ? JSON.parse(data) : [];
    },

    addTransaction: (transaction: Transaction) => {
        const transactions = storage.getTransactions();
        transactions.push(transaction);
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    },

    getWithdrawals: (): Withdrawal[] => {
        const data = localStorage.getItem(STORAGE_KEYS.WITHDRAWALS);
        return data ? JSON.parse(data) : [];
    },

    addWithdrawal: (withdrawal: Withdrawal) => {
        const withdrawals = storage.getWithdrawals();
        withdrawals.push(withdrawal);
        localStorage.setItem(STORAGE_KEYS.WITHDRAWALS, JSON.stringify(withdrawals));
    },

    getMessages: (): Message[] => {
        const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
        return data ? JSON.parse(data) : [];
    },

    addMessage: (message: Message) => {
        const messages = storage.getMessages();
        messages.push(message);
        localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    },

    markMessageAsRead: (messageId: string) => {
        const messages = storage.getMessages();
        const index = messages.findIndex(m => m.id === messageId);
        if (index !== -1) {
            messages[index].read = true;
            localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
        }
    },
};

// Utility functions
export const generateId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const generateClassCode = () => {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
};

export const generateIBAN = () => {
    const countryCode = 'PL';
    const checkDigits = Math.floor(Math.random() * 90 + 10);
    const accountNumber = Array.from({length: 24}, () =>
        Math.floor(Math.random() * 10)
    ).join('');
    return `${countryCode}${checkDigits}${accountNumber}`;
};

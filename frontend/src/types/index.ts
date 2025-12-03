export interface Parent {
    id: string;
    name: string;
    email: string;
    balance: number;
    isAdmin?: boolean;
    isBlocked?: boolean;
    createdAt: string;
    dateOfBirth: string;
    phone: string;
}

export interface Child {
    id: string;
    parentId: string;
    name: string;
    avatar: string;
    dateOfBirth?: string;
    classId?: string;
    approved?: boolean;
    createdAt: string;
}

export interface Class {
    id: string;
    name: string;
    code: string;
    treasurerId: string;
    isBlocked?: boolean;
    createdAt: string;
}

export interface Collection {
    id: string;
    classId: string;
    name: string;
    description: string;
    amountPerChild: number;
    iban: string;
    image?: string;
    dueDate?: string;
    createdAt: string;
    active: boolean;
    isBlocked?: boolean;
}

export interface Payment {
    id: string;
    collectionId: string;
    childId?: string;
    description?: string;
    paidByParentId: string;
    amount: number;
    createdAt: string;
}

export interface PendingApproval {
    id: string;
    childId: string;
    classId: string;
    requestedAt: string;
}

export interface Transaction {
    id: string;
    parentId: string;
    type: 'deposit' | 'withdraw' | 'payment' | 'refund' | 'collection_withdraw';
    amount: number;
    description: string;
    collectionId?: string;
    createdAt: string;
}

export interface Withdrawal {
    madeByParentId: string;
    createdAt: string;
    amount: number;
    description: string;
    id: string;
    childId?: string;
    collectionId: string;
}

export interface Message {
    id: string;
    fromParentId: string;
    toParentId: string;
    content: string;
    createdAt: string;
    read: boolean;
}

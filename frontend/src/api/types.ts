export interface Parent {
    id: string;
    password: string;
    name: string;
    avatar?: string;
    email: string;
    balance: number;
    isAdmin: boolean;
    isBlocked: boolean;
    createdAt: string;
    dateOfBirth?: string;
    phone?: string;
}

export type CollectionAttachment = {
    id: string;
    collectionId: string;
    filename: string;
    url: string;
    contentType?: string;
    size: number;
    createdAt?: string;
    uploadedByParentId: string;
};

export interface Child {
    id: string;
    parentId: string;
    name: string;
    avatar?: string;
    dateOfBirth?: string;
    classId?: string;
    approved?: boolean;
    createdAt: string;
}

export interface ClassRoom {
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
    image?: string | null;
    dueDate: string;
    createdAt: string;
    active: boolean;
    isBlocked?: boolean;
}

export interface Message {
    id: string;
    fromParentId: string;
    toParentId: string;
    content: string;
    createdAt: string;
    read: boolean;
}

export interface Payment {
    id: string;
    collectionId: string;
    childId?: string;
    description?: string;
    paidByParentId: string;
    madeByParentId: string;
    amount: number;
    createdAt: string;
}

export interface PendingApproval {
    id: string;
    childId: string;
    classId: string;
    requestedAt: string;
}

export interface AuthResponse {
    token: string;
    parentId: string;
    admin: boolean;
}

import {apiFetch, apiUpload, setAccessToken} from './client';
import type { CollectionAttachment } from "./types";
import type {
    AuthResponse,
    Parent,
    Child,
    ClassRoom,
    Collection,
    Message,
    Payment,
    PendingApproval,
} from './types';

// --- AUTH ---

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    phone?: string;
    dateOfBirth?: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

export async function login(req: LoginRequest): Promise<{ parent: Parent; token: string }> {
    const auth = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(req),
    });
    setAccessToken(auth.token);
    const parent = await apiFetch<Parent>('/auth/me');
    return { parent, token: auth.token };
}

export async function register(req: RegisterRequest): Promise<{ parent: Parent; token: string }> {
    const auth = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(req),
    });
    setAccessToken(auth.token);
    const parent = await apiFetch<Parent>('/auth/me');
    return { parent, token: auth.token };
}

export async function changePassword(data: ChangePasswordRequest) {
    return apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export async function logout() {
    await apiFetch('/auth/logout', { method: 'POST' });
}

// --- PARENT ---

export interface UpdateParentRequest {
    name?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    avatar?: string;
}

export async function updateParentProfile(data: UpdateParentRequest): Promise<Parent> {
    return apiFetch<Parent>("/api/parent/me", {
        method: "PUT",
        body: JSON.stringify(data),
    });
}

// --- ADMIN ---

export async function adminGetParents(): Promise<Parent[]> {
    return apiFetch<Parent[]>('/api/admin/parents');
}

export async function adminBlockParent(id: string, block: boolean) {
    return apiFetch<Parent>(`/api/admin/parents/${id}/block?block=${block}`, {
        method: 'PATCH',
    });
}

export async function adminDeleteParent(id: string) {
    return apiFetch<void>(`/api/admin/parents/${id}`, {
        method: 'DELETE',
    });
}

export async function adminGetClasses(): Promise<ClassRoom[]> {
    return apiFetch<ClassRoom[]>('/api/admin/classes');
}

export async function adminBlockClass(id: string, block: boolean) {
    return apiFetch<ClassRoom>(`/api/admin/classes/${id}/block?block=${block}`, {
        method: 'PATCH',
    });
}

export async function adminDeleteClass(id: string) {
    return apiFetch<void>(`/api/admin/classes/${id}`, {
        method: 'DELETE',
    });
}

export async function adminGetCollections(): Promise<Collection[]> {
    return apiFetch<Collection[]>('/api/admin/collections');
}

export async function adminBlockCollection(id: string, block: boolean) {
    return apiFetch<Collection>(`/api/admin/collections/${id}/block?block=${block}`, {
        method: 'PATCH',
    });
}

export async function adminDeleteCollection(id: string) {
    return apiFetch<void>(`/api/admin/collections/${id}`, {
        method: 'DELETE',
    });
}

// Children for a given parent (admin widzi wszystkie, pobierz po kolei)
export async function getChildrenByParent(parentId: string): Promise<Child[]> {
    return apiFetch<Child[]>(`/api/children?parentId=${parentId}`);
}

// --- CHILDREN ---

export async function getMyChildren(parentId: string): Promise<Child[]> {
    return apiFetch<Child[]>(`/api/children?parentId=${parentId}`);
}

export async function getChildById(id: string): Promise<Child> {
    return apiFetch<Child>(`/api/children/${id}`);
}

export async function createChild(child: Partial<Child>): Promise<Child> {
    return apiFetch<Child>('/api/children', {
        method: 'POST',
        body: JSON.stringify(child),
    });
}

export async function updateChild(id: string, patch: Partial<Child>): Promise<Child> {
    return apiFetch<Child>(`/api/children/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
    });
}

export async function deleteChild(id: string) {
    return apiFetch<void>(`/api/children/${id}`, { method: 'DELETE' });
}

export async function joinClass(childId: string, classCode: string) {
    return apiFetch<void>(`/api/children/${childId}/join-class?classCode=${encodeURIComponent(classCode)}`, {
        method: 'POST',
    });
}

export async function withdrawFromClass(childId: string) {
    return apiFetch<void>(`/api/children/${childId}/withdraw`, {
        method: 'POST',
    });
}

export async function cancelJoin(childId: string) {
    return apiFetch<void>(`/api/children/${childId}/cancel-join`, {
        method: 'POST',
    });
}

export async function kickFromClass(childId: string) {
    return apiFetch<void>(`/api/children/${childId}/kick`, {
        method: 'POST',
    });
}

// --- CLASSES ---

export async function getClasses(params?: { treasurerId?: string; onlyActive?: boolean }) {
    const q = new URLSearchParams();
    if (params?.treasurerId) q.set('treasurerId', params.treasurerId);
    if (params?.onlyActive) q.set('onlyActive', 'true');
    const query = q.toString();
    return apiFetch<ClassRoom[]>(`/api/classes${query ? `?${query}` : ''}`);
}

export async function createClassRoom(name: string, treasurerId: string) {
    return apiFetch("/api/classes", {
        method: "POST",
        body: JSON.stringify({ name, treasurerId }),
    });
}

export async function deleteClassRoom(id: string) {
    return apiFetch<void>(`/api/classes/${id}`, { method: 'DELETE' });
}

export async function getStudentsForClass(classId: string): Promise<Child[]> {
    return apiFetch<Child[]>(`/api/classes/${classId}/students`);
}

export async function getPendingApprovalsForTreasurer(treasurerId: string) {
    return apiFetch<PendingApproval[]>(`/api/classes/treasurer/${treasurerId}/approvals`);
}

export async function approveChildRequest(approvalId: string) {
    return apiFetch<void>(`/api/classes/approvals/${approvalId}/approve`, { method: 'POST' });
}

export async function rejectChildRequest(approvalId: string) {
    return apiFetch<void>(`/api/classes/approvals/${approvalId}/reject`, { method: 'POST' });
}

// --- COLLECTIONS ---

export async function getCollectionsByClassIds(classIds: string[]): Promise<Collection[]> {
    const params = new URLSearchParams();
    classIds.forEach(id => params.append('classIds', id));
    return apiFetch<Collection[]>(`/api/collections?${params.toString()}`);
}

export async function createCollection(c: Partial<Collection>) {
    return apiFetch<Collection>('/api/collections', {
        method: 'POST',
        body: JSON.stringify(c),
    });
}

export async function updateCollection(id: string, patch: Partial<Collection>) {
    return apiFetch<Collection>(`/api/collections/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
    });
}

export async function closeCollection(id: string) {
    return apiFetch<void>(`/api/collections/${id}/close`, { method: 'POST' });
}

export async function uploadCollectionImage(id: string, base64: string) {
    return apiFetch<void>(`/api/collections/${id}/image`, {
        method: 'POST',
        body: base64,
        headers: { "Content-Type": "text/plain" }
    });
}

// --- COLLECTION ATTACHMENTS ---

export async function getCollectionAttachments(collectionId: string) {
    return apiFetch<CollectionAttachment[]>(`/api/collections/${collectionId}/attachments`);
}

export async function uploadCollectionAttachment(collectionId: string, file: File) {
    const form = new FormData();
    form.append("file", file);
    return apiUpload<CollectionAttachment>(`/api/collections/${collectionId}/attachments`, form);
}

export const deleteCollectionAttachment = (collectionId: string, attachmentId: string) =>
    apiFetch<void>(`/api/collections/${collectionId}/attachments/${attachmentId}`, {
        method: "DELETE",
    });


// --- PAYMENTS / WITHDRAWALS ---

export interface CreatePaymentRequest {
    collectionId: string;
    amount: number;
    childId?: string;
    description?: string;
}

export async function createPayment(data: CreatePaymentRequest): Promise<Payment> {
    return apiFetch<Payment>('/api/payments', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export interface CreateWithdrawalRequest {
    collectionId: string;
    amount: number;
    childId?: string;
    description?: string;
}

export async function createWithdrawal(data: CreateWithdrawalRequest): Promise<Payment> {
    return apiFetch<Payment>('/api/withdrawals', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function withdrawBalance(parentId: string, iban: string, amount: number) {
    console.log("API withdrawBalance:", parentId, iban, amount);
    return Promise.resolve();
}


export async function getWithdrawalsForCollection(collectionId: string) {
    return apiFetch<Payment[]>(`/api/withdrawals/${collectionId}`);
}


export async function getPaymentsForCollection(collectionId: string) {
    return apiFetch<Payment[]>(`/api/payments/${collectionId}`);
}

// --- MESSAGES ---

export async function getMessagesForParent(parentId: string) {
    return apiFetch<Message[]>(`/api/messages?parentId=${parentId}`);
}

export async function sendMessage(message: Omit<Message, 'id' | 'createdAt' | 'read'>) {
    return apiFetch<Message>('/api/messages', {
        method: 'POST',
        body: JSON.stringify(message),
    });
}

export async function markMessageAsRead(id: string) {
    return apiFetch<void>(`/api/messages/${id}/read`, { method: 'PATCH' });
}

export async function getAllParents(): Promise<Parent[]> {
    return apiFetch<Parent[]>('/api/admin/parents');
}


export const deleteCollectionM = async (id: string): Promise<void> => {
    await apiFetch(`/api/collections/${id}`, {
        method: 'DELETE',
    });
};
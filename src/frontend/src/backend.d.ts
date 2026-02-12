import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Lead {
    id: bigint;
    status: LeadStatus;
    createdAt: bigint;
    fullName: string;
    email?: string;
    loanType: LoanType;
    message?: string;
    phone: string;
    amount?: bigint;
}
export interface UserProfile {
    name: string;
}
export enum LeadStatus {
    new_ = "new",
    closed = "closed",
    contacted = "contacted"
}
export enum LoanType {
    emergency = "emergency",
    debtConsolidation = "debtConsolidation",
    personal = "personal",
    business = "business"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createLead(fullName: string, phone: string, email: string | null, loanType: LoanType, amount: bigint | null, message: string | null): Promise<bigint>;
    deleteLead(id: bigint): Promise<void>;
    getAllLeads(): Promise<Array<Lead>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getLeadById(id: bigint): Promise<Lead | null>;
    getLeadsByDateRange(startTimestamp: bigint, endTimestamp: bigint): Promise<Array<Lead>>;
    getLeadsByStatus(status: LeadStatus): Promise<Array<Lead>>;
    getLeadsCount(): Promise<bigint>;
    getPaginatedLeads(page: bigint, pageSize: bigint): Promise<Array<Lead>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchLeads(searchQuery: string, searchBy: string): Promise<Array<Lead>>;
    updateLeadStatus(id: bigint, newStatus: LeadStatus): Promise<void>;
}

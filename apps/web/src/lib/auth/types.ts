export type UserRole = "admin" | "professor" | "student";
export type UserStatus = "pending" | "active" | "suspended";

export interface SafeUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    roles: UserRole[];
    status: UserStatus;
    createdAt: string;
    updatedAt: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    user: SafeUser;
}

export interface RefreshResponse {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

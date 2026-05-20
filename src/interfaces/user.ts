export interface UserRow{
    id: string;
    name:string;
    email:string;
    password:string;
    role:string;
    is_active:boolean;
    created_at:Date;
    updated_at:Date
}

export interface CreateUserDTO{
    name:string;
    email:string;
    password:string;
    role?:string
}

export interface UserResponse {
    id: string;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
    created_at: Date;
}

export interface UserFilter {
    role?: string;
    isActive?: boolean;
    createdAfter?: Date;
    createdBefore?: Date;
}
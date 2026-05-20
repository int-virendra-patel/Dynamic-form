export interface FormRow{
    id:string;
    title:string;
    description:string | null;
    created_by:string;
    is_active:string;
    created_at:Date;
    updated_at:Date;
}

export interface CreateFormDTO{
    title:string;
    description:string | null;
}

export interface UpdateFormDTO{
    title:string;
    description:string | null;
}

export interface FromResponse{
    id:string;
    title:string;
    description:string | null;
    created_by:string;
    is_active:string;
    created_at:Date;
    updated_at:Date;
}

export interface FormFilter{
    created_by:string;
    is_active?:string;
    createdAfter:string;
    createdBefore:string;
}

export interface PaginatedFormResponse{
    forms:FromResponse[];
    total:number;
    page:number;
    limit:number;
    totalPages:number
}


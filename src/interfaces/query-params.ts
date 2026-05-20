export interface QueryParams {
    page: number;
    limit: number;
    search?: string;
    sortBy: string;
    sortOrder: "ASC" | "DESC";
    filter?: Record<string, any>;
}

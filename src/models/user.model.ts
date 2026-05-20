import { Database, TransactionClient } from "../config";
import { UserRow, CreateUserDTO, UserResponse } from "../interfaces";

export class User{
    static table = "users";

    static async register(
        userData : CreateUserDTO,
        transaction?: TransactionClient
    ): Promise<UserRow> {
        const fields = ["name", "email", "password", "role"];
        const values = fields.map((f) => (userData as unknown as Record<string, unknown>)[f] ?? null);
        const placeholder = fields.map((_,i) => `$${i+1}`).join(", ");  
        
        const query = `INSERT INTO ${this.table}(${fields.join(", ")})
                        VALUES(${placeholder}) RETURNING *
                    `;
        const result = await Database.query<UserRow>(query, values, transaction);
        return result.rows[0];
    }

    static async findByEmail(email: string): Promise<UserRow | null> {
        const query = `SELECT * FROM ${this.table} WHERE email = $1`;
        const result = await Database.query<UserRow>(query, [email]);
        return result.rows[0] || null
    }

    static async findOne(where: Partial<UserRow>): Promise<UserRow | null> {
    const keys = Object.keys(where);
    if (!keys.length) throw new Error("No where clause provided");
    const conditions = keys.map((k, i) => `${k} = $${i + 1}`).join(" AND ");
    const values = keys.map((k) => (where as any)[k]);
    const query = `SELECT * FROM ${this.table} WHERE ${conditions} LIMIT 1`;
    const result = await Database.query<UserRow>(query, values);
    return result.rows[0] || null;
  }

  static async findById(id: string): Promise<UserRow | null> {
    const query = `SELECT * FROM ${this.table} WHERE id = $1`;
    const result = await Database.query<UserRow>(query, [id]);
    return result.rows[0] || null;
  }
}
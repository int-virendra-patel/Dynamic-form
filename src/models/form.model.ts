import { Database, TransactionClient } from "../config";
import {
  FormRow,
  CreateFormDTO,
  QueryParams
} from "../interfaces";

export class Form {
  static table = "forms";

  static async create(
    formData: CreateFormDTO,
    createdBy: string,
    transaction: TransactionClient,
  ): Promise<FormRow> {

    const fields = ["title", "description", "created_by"];
    const values = [
      formData.title,
      formData.description ?? null,
      createdBy
    ];
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(", ");
    const query = `INSERT INTO ${this.table} (${fields.join(
      ", "
    )}) VALUES (${placeholders}) RETURNING *`;

    const result = await Database.query<FormRow>(
      query,
      values,
      transaction
    );
    return result.rows[0];
  }

  static async findById(id: string): Promise<FormRow | null> {
    const query = `SELECT * FROM ${this.table} WHERE id = $1`;
    const result = await Database.query<FormRow>(query, [id]);
    return result.rows[0] || null;
  }


  static async findOne(
    where: Partial<FormRow> & { "created_by.id"?: string }
  ): Promise<FormRow | null> {
    const keys = Object.keys(where);
    if (!keys.length) throw new Error("No where clause provided");
    // const conditions = keys.map((k, i) => `${k} = $${i + 1}`).join(" AND ");
    const conditions = keys
      .map((k, i) => {
        if (k === "created_by.id") {
          return `created_by->>'id' = $${i + 1}`;
        }
        return `${k} = $${i + 1}`;
      })
      .join(" AND ");
    const values = keys.map(
      (k) => (where as unknown as Record<string, unknown>)[k]
    );
    const query = `SELECT * FROM ${this.table} WHERE ${conditions} LIMIT 1`;
    const result = await Database.query<FormRow>(query, values);
    return result.rows[0] || null;
  }

  static async find({
    where = {},
    queryParams = {
      page: 1,
      limit: 10,
      sortBy: "created_at",
      sortOrder: "DESC",
    },
    searchableFields = [],
    selectFields = ["*"],
  }: {
    where?: Partial<FormRow>;
    queryParams?: Partial<QueryParams>;
    searchableFields?: string[];
    selectFields?: string[];
  } = {}): Promise<{ data: FormRow[]; totalCount: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = "created_at",
      sortOrder = "DESC",
      filter = {},
    } = queryParams;
    const offset = (page - 1) * limit;

    // Modify selectFields to include feeder name if not already present
    let fieldsToSelect = selectFields.join(", ")

    let query = `SELECT ${fieldsToSelect} FROM ${this.table}`;
    let countQuery = `SELECT COUNT(*) FROM ${this.table}`;

    const queryParamsList: (string | number | Date | boolean | unknown)[] = [];
    const countParams: (string | number | Date | boolean | unknown)[] = [];
    let paramIndex = 1;

    // Build WHERE clause
    const conditions: string[] = [];

    // Handle basic where conditions
    const whereKeys = Object.keys(where);
    if (whereKeys.length) {
      // conditions.push(...whereKeys.map((k, i) => `${k} = $${paramIndex + i}`));
      conditions.push(
        ...whereKeys.map((k, i) => {
          if (k === "created_by.id") {
            return `forms.created_by->>'id' = $${paramIndex + i}`;
          }
          return `forms.${k} = $${paramIndex + i}`;
        })
      );
      queryParamsList.push(
        ...whereKeys.map(
          (k) => (where as unknown as Record<string, unknown>)[k]
        )
      );
      countParams.push(
        ...whereKeys.map(
          (k) => (where as unknown as Record<string, unknown>)[k]
        )
      );
      paramIndex += whereKeys.length;
    } else {
      conditions.push("1=1");
    }

    // Handle search (ILIKE)
    if (search && searchableFields.length) {
      const searchClause = searchableFields
        .map((field) => `forms.${field} ILIKE $${paramIndex++}`)
        .join(" OR ");
      conditions.push(`(${searchClause})`);
      searchableFields.forEach(() => {
        queryParamsList.push(`%${search}%`);
        countParams.push(`%${search}%`);
      });
    }

    // Combine conditions
    if (conditions.length) {
      query += ` WHERE ${conditions.join(" AND ")}`;
      countQuery += ` WHERE ${conditions.join(" AND ")}`;
    }

    // Add sorting and pagination
    query += ` ORDER BY forms.${sortBy} ${sortOrder} LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    queryParamsList.push(limit, offset);

    try {
      const [dataResult, countResult] = await Promise.all([
        Database.query<FormRow>(query, queryParamsList),
        Database.query<{ count: string }>(countQuery, countParams),
      ]);

      return {
        data: dataResult.rows,
        totalCount: parseInt(countResult.rows[0].count, 10),
      };
    } catch (error: any) {
      throw new Error(`Database query failed: ${error.message}`);
    }
  }


  static async updateById(
    id: string,
    update: Partial<FormRow>,
    transaction?: TransactionClient
  ): Promise<FormRow | null> {
    const keys = Object.keys(update);
    if (!keys.length) throw new Error("No update fields provided");
    const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(", ");
    const values = [
      id,
      ...keys.map((k) => (update as unknown as Record<string, unknown>)[k]),
    ];
    const query = `UPDATE ${this.table} SET ${setClause} WHERE id = $1 RETURNING *`;
    const result = await Database.query<FormRow>(
      query,
      values,
      transaction
    );
    return result.rows[0] || null;
  }

  static async deleteByIds(ids: string[], transaction?: TransactionClient): Promise<{ id: string }[]> {
    const deletePlaceholders = ids.map((_, index) => `$${index + 1}`).join(", ");
    const deleteInClause = `IN (${deletePlaceholders})`;

    const query = `DELETE FROM ${this.table} WHERE id ${deleteInClause} RETURNING id;`;
    const result = await Database.query(query, [...ids], transaction);
    return result.rows;
  }

}

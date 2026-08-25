import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
	connectionString: process.env.DATABASE_URL,
	max:10,
	idleTimeoutMillis: 30_000,
});

pool.on("error", (err) => {
	console.error("Unexpected idle client error", err);
});

/**
 * Run a parameterised SQL query
 * @parm {string} text SQL with $1, $2, ... placeholders
 * @parm {Array} params values for those placeholders
 */
export function query(text, params) {
	return pool.query(text, params);
};

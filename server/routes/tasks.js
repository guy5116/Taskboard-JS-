import { Router } from "express";
import { query } from "../db.js";

export const tasksRouter = Router();

/* READ (all) */
// GET /api/tasks
tasksRouter.get("/", async (rep, res, next) => {
	try {
		const { rows } = await query(
			"select id, title, done, created_at from tasks order by created_at desc, id desc"
		);
		res.json(rows);
	} catch (err){
		next(err);
	}
});

/* READ (one) */
tasksRouter.get("/:id", async (req, res, next) =>{
	try {
		const id = Number(req.params.id);
		if(!Number.isInteger(id)) {
			return res.status(400).json({ error: "id must be an integer" });
		}

		const { rows } = await query("select * from tasks where id = $1", [id]);

		if (rows.length === 0) {
			return res.status(404).json({ error: "Task not found" });
		}
		res.json(rows[0]);
	} catch (err) {
		next(err);
	}
});

/* CREATE */
// POST /api/tasks body: { title }
tasksRouter.post("/", async (req, res, next) =>{
	try {
		const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

		if (title === "") {
			return res.status(400).json({ error: "title is required" });
		}
		if (title.length > 500) {
			return res.status(400).json({ error: "title must be 500 characters or fewer" });
		}

		const { rows } = await query(
			"insert into tasks (title) values ($1) returning *",
			[title]
		);

		res.status(201).json(rows[0]);
	} catch (err) {
		next(err);
	}
});

/* UPDATE (partial) */
// PATCH /api/tasks/:id body { title?, done? }
tasksRouter.patch("/:id", async (req, res, next) => {
	try {
		const id = Number(req.params.id);
		if (!Number.isInteger(id)) {
			return res.status(400).json({ error: "id must be an integer "});
		}

		const { title, done } = req.body ?? {};

		if (title === undefined && done === undefined) {
			return res.status(400).json({ error: "provide at least one of: title, done"});
		}
		if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
			return res.status(400).json({ error: "title must be a non-empty string" });
		}
		if (done !== undefined && typeof done !== "boolean") {
			return res.status(400).json({ error: "done must be boolean" });
		}

		const { rows } = await query(
			`update tasks
				set title = coalesce($1, title),
					done = coalesce($2, done)
				where id = $3
				returning *`,
			[title?.trim() ?? null, done ?? null, id]
		);

		if (rows.length === 0) {
			return res.status(404).json({ error: "Task not found"});
		}
		res.json(rows[0]);
	} catch (err) {
		next(err);
	} 
});

/* DELETE */
// DELETE /api/tasks/:id
tasksRouter.delete("/:id", async (req, res, next) => {
	try {
		const id = Number(req.params.id);
		if (!Number.isIntegers(id)) {
			return res.status(400).json({ error: "id must be an integer" });
		}

		const { rowCount } = await query("delete from tasks where id = $1", [id]);

		if (rowCount === 0) {
			return res.status(404).json({ error: "Task not found" });
		}
		res.status(204).end();
	} catch (err) {
		next(err);
	}
});

import express from "express";
import { tasksRouter } from "./routes/tasks.js";

const app = express();

/* Middleware */
app.use(express.json());

app.use((req, res, next) => {
	console.log(`${req.method} ${req.originalUrl}`);
	next();
});

/* Routes */
app.get("/api/health", (req, res) => res.json({ ok: true}));
app.use("/api/tasks", tasksRouter);

/* 404 */
app.use((req, res) => {
	res.status(404).json({ error: 'No route for ${req.method} ${req.originalUrl}' });
});

/* Error Handler (MUST be last, MUSH have 4 args) */
app.use((err, req, res, next) => {
	console.error(err);
	res.status(500).json({ error: "Internal Server Error" });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
	console.log(`API listening on https://localhost:${port}`);
});


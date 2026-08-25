const BASE = "/api/tasks";

async function request(url, options = {}) {
	const res = await fetch(url, {
		headers: { "Content-Type": "application/json" },
		...options,
	});

	if (!res.ok) {
		const body = await res.json().catch(() => null);
		throw new Error(body?.error ?? `Request failed (${res.status})`);
		
	}

	if (res.status === 204) return null;
	return res.json();
}

export const listTasks	= ()			=> request(BASE);
export const createTask	= (title)		=> request(BASE, {
	method: "POST",
	body: JSON.stringify({ title }),
});
export const updateTask	= (id, changes) => request(`${BASE}/${id}`, {
	method: "PATCH",
	body: JSON.stringify(changes),
});
export const deleteTask	= (id)			=> request(`${BASE}/${id}`, {
	method: "DELETE",
});

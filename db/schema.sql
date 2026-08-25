create table if not exists tasks (
	id bigint generated always as identity primary key,
	title text not null check (length(trim(title)) > 0),
	done boolean not null default false,
	created_at timestamptz not null default now()
);

create index if not exists tasks_created_at_idx on tasks (created_at desc);

-- Expressbestelling (nog niet zichtbaar voor klanten; zie EXPRESS_ENABLED).
alter table orders add column if not exists express boolean not null default false;

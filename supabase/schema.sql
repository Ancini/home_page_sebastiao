-- ==========================================================
-- CCM Sebastião Paraná — estrutura do banco no Supabase
-- Cole tudo no SQL Editor do projeto e clique em "Run".
-- Pode rodar mais de uma vez sem problema.
-- ==========================================================

create table if not exists public.usuarios (
    id          bigint generated always as identity primary key,
    usuario     text        not null unique,
    senha_hash  text        not null,
    criado_em   timestamptz not null default now()
);

create table if not exists public.noticias (
    id             bigint generated always as identity primary key,
    titulo         text        not null check (char_length(titulo) <= 150),
    resumo         text        not null check (char_length(resumo) <= 300),
    conteudo       text        not null,
    imagem         text,
    destaque       boolean     not null default false,
    publicado_em   date        not null default current_date,
    criado_em      timestamptz not null default now(),
    atualizado_em  timestamptz not null default now()
);

create index if not exists noticias_publicado_em_idx on public.noticias (publicado_em desc, id desc);

-- RLS ligado e SEM políticas: ninguém acessa pelas chaves públicas.
-- Só o servidor do site (com a chave secreta / service_role) lê e grava.
alter table public.usuarios enable row level security;
alter table public.noticias enable row level security;

-- Bucket público para as imagens das notícias (até 5 MB, só imagens)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('noticias', 'noticias', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
   set public = excluded.public,
       file_size_limit = excluded.file_size_limit,
       allowed_mime_types = excluded.allowed_mime_types;

-- Voor welk land de pasfoto is gemaakt (eisen in lib/countries.ts). Los van het verzendland van de bestelling.
alter table photos add column if not exists document_country text not null default 'NL'
  check (document_country in ('NL', 'IT', 'ES', 'AT', 'DK', 'PL', 'HR'));

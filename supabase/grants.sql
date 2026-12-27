-- Uma linha. Rode isto no SQL Editor e confira se o resultado é Success.
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

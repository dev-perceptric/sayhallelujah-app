-- Five free questions a day instead of three. Leaves the number alone if it was already changed in Studio.
alter table app_private.ask_settings alter column free_daily set default 5;
update app_private.ask_settings set free_daily = 5 where free_daily = 3;

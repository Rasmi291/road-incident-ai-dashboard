CREATE DATABASE road_incidents_db;

CREATE USER road_app WITH PASSWORD 'change_this_password';

GRANT ALL PRIVILEGES ON DATABASE road_incidents_db TO road_app;

\connect road_incidents_db

GRANT ALL ON SCHEMA public TO road_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL ON TABLES TO road_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL ON SEQUENCES TO road_app;

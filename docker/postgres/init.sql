-- Teşvik360 PostgreSQL Initialization Script

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS tesvik360;

-- Create user if not exists
DO
$do$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_catalog.pg_roles
      WHERE  rolname = 'tesvik360_user') THEN

      CREATE ROLE tesvik360_user LOGIN PASSWORD 'tesvik360_password';
   END IF;
END
$do$;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE tesvik360 TO tesvik360_user;

-- Connect to tesvik360 database
\c tesvik360;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto extension for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum types
CREATE TYPE user_role AS ENUM ('ADMIN', 'COMPANY', 'CONSULTANT');
CREATE TYPE application_status AS ENUM ('DRAFT', 'REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED');
CREATE TYPE document_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE message_type AS ENUM ('TEXT', 'FILE');
CREATE TYPE question_status AS ENUM ('OPEN', 'ANSWERED');
CREATE TYPE credit_transaction_type AS ENUM ('PURCHASE', 'USAGE', 'REFUND');

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO tesvik360_user;
GRANT ALL ON ALL TABLES IN SCHEMA public TO tesvik360_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO tesvik360_user;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO tesvik360_user;

-- Set default privileges
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO tesvik360_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO tesvik360_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO tesvik360_user;

COMMIT;
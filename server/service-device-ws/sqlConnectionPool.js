import mysql from 'mysql2/promise';
import {existsSync} from 'node:fs';

const envPath = new URL('./.env', import.meta.url);
if (existsSync(envPath))
  process.loadEnvFile(envPath);

export const sqlConnectionPool = await mysql.createPool({
  host: process.env.SQL_HOST,
  port: Number(process.env.SQL_PORT),
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  ssl:{
    //when i no longer use docker
    rejectUnauthorized: false
  }
});

export const honeycombDBConnectionPool = await mysql.createPool({
  host: process.env.SQL_HOST,
  port: Number(process.env.SQL_PORT),
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.SQL_DATABASE,
});

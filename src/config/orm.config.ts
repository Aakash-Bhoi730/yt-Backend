import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { config } from 'dotenv';
config();

const ormConfig = (): TypeOrmModuleOptions => ({
  type: process.env.DB_TYPE as 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/../entities/*{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false,
  cache: false,
  logging: false,
  poolSize: parseInt(process.env.DB_POOL_SIZE, 10),
  extra: {
    enableKeepAlive: true,
    waitForConnections: true,
  },
});

export default ormConfig;

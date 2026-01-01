import 'dotenv/config';

const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGO_URI ?? '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? '',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
};

export default env;

if (!env.mongoUri) {
  throw new Error('MONGO_URI is missing in .env');
}
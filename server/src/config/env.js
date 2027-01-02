import dotenv from 'dotenv'
dotenv.config()

export const env = {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV,
    mongoUri: process.env.MONGODB_URI,
    clientUrl: process.env.CLIENT_URL,
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
    jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshTokenDays: Number(process.env.REFRESH_TOKEN_DAYS) || 7,
}
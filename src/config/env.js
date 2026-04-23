import "dotenv/config";

export const ENV = {
  PORT: Number(process.env.PORT || 3000),
  SESSION_SECRET: process.env.SESSION_SECRET || "dev_secret"
};

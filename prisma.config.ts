import { defineConfig } from "@prisma/config";
import * as dotenv from "dotenv";

// 1. Force-load the .env file from the root directory
dotenv.config();

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Tell the CLI to use the Direct URL to bypass the connection pooler
    url: process.env.DIRECT_URL,
  },
});

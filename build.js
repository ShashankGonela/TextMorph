// build.js - Generates config.js from .env for Gemini API
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const configContent = `export const API_KEY = "${process.env.GEMINI_API_KEY}";\nexport const MODEL = "${process.env.GEMINI_MODEL || "gemini-2.5-flash"}";\n`;

fs.writeFileSync("./config.js", configContent);
console.log("✅ config.js generated successfully");

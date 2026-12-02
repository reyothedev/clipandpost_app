/**
 * Base URL for ClipAndPost Express Backend API
 * Defaults to http://localhost:5000 in development
 * In production on Vercel, set NEXT_PUBLIC_API_URL to https://api.clipandpost.online
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default API_BASE_URL;

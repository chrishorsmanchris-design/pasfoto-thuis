import "server-only";
import createMollieClient from "@mollie/api-client";

export function mollie() {
  const apiKey = process.env.MOLLIE_API_KEY;
  if (!apiKey) throw new Error("MOLLIE_API_KEY ontbreekt");
  return createMollieClient({ apiKey });
}

export const baseUrl = () => process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

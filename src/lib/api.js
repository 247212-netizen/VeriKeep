import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { connectDB } from "./mongodb";

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const ok = (data, status = 200) => NextResponse.json({ success: true, data }, { status });

export const fail = (status, message, errors) =>
  NextResponse.json({ success: false, message, ...(errors ? { errors } : {}) }, { status });

/**
 * Wraps a route handler: connects to the DB and converts thrown errors into
 * the consistent `{ success: false, message }` response shape without leaking stack traces.
 */
export function handler(fn) {
  return async (req, ctx) => {
    try {
      await connectDB();
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) return fail(err.status, err.message, err.errors);
      if (err instanceof ZodError) {
        return fail(422, "Please check the highlighted fields.", z.flattenError(err).fieldErrors);
      }
      if (err?.name === "CastError") return fail(404, "Record not found.");
      if (err?.code === 11000) return fail(409, "A record with these details already exists.");
      console.error("[api]", err);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body.");
  }
}

import { authorizeRoom } from "../../../../src/server/auth.js";
import { errorResponse, jsonResponse, readJson } from "../../../../src/server/errors.js";
import { joinRoom } from "../../../../src/server/room-service.js";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await readJson(request);
    if (typeof body.roomCode !== "string" || typeof body.name !== "string") {
      return jsonResponse({ error: "roomCode and name are required." }, 400);
    }
    if (body.favoriteMemory !== undefined && typeof body.favoriteMemory !== "string") {
      return jsonResponse({ error: "favoriteMemory must be text." }, 400);
    }
    const code = authorizeRoom(body.roomCode);
    return jsonResponse(await joinRoom(code, body.name, body.favoriteMemory ?? ""), 201);
  } catch (error) {
    return errorResponse(error);
  }
}

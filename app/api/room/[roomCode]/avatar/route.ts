import { authorizeRoom } from "../../../../../src/server/auth.js";
import { errorResponse, jsonResponse, readJson } from "../../../../../src/server/errors.js";
import { updatePlayerAvatar } from "../../../../../src/server/room-service.js";

export async function POST(request: Request, context: { params: Promise<{ roomCode: string }> }): Promise<Response> {
  try {
    const { roomCode } = await context.params;
    const code = authorizeRoom(roomCode);
    const playerToken = request.headers.get("x-player-token");
    if (!playerToken) return jsonResponse({ error: "Join the room before choosing an avatar." }, 401);
    const body = await readJson(request);
    if (typeof body.avatarUrl !== "string") return jsonResponse({ error: "avatarUrl is required." }, 400);
    await updatePlayerAvatar(code, playerToken, body.avatarUrl);
    return jsonResponse({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}

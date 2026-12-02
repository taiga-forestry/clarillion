import { authorizeRoom } from "../../../../../src/server/auth.js";
import { errorResponse, jsonResponse } from "../../../../../src/server/errors.js";
import { leaveRoom } from "../../../../../src/server/room-service.js";

export async function POST(request: Request, context: { params: Promise<{ roomCode: string }> }): Promise<Response> {
  try {
    const { roomCode } = await context.params;
    const code = authorizeRoom(roomCode);
    const playerToken = request.headers.get("x-player-token");
    if (!playerToken) return jsonResponse({ error: "Join the room before leaving." }, 401);
    await leaveRoom(code, playerToken);
    return jsonResponse({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}

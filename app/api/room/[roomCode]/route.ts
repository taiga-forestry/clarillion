import { authorizeRoom } from "../../../../src/server/auth.js";
import { errorResponse, jsonResponse } from "../../../../src/server/errors.js";
import { getRoomSnapshot } from "../../../../src/server/room-service.js";

export async function GET(request: Request, context: { params: Promise<{ roomCode: string }> }): Promise<Response> {
  try {
    const { roomCode } = await context.params;
    const code = authorizeRoom(roomCode);
    const playerToken = request.headers.get("x-player-token") ?? undefined;
    return jsonResponse(await getRoomSnapshot(code, playerToken));
  } catch (error) {
    return errorResponse(error);
  }
}

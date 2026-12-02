import { authorizeRoom, requireHost } from "../../../../../src/server/auth.js";
import { errorResponse, jsonResponse } from "../../../../../src/server/errors.js";
import { resetGame } from "../../../../../src/server/room-service.js";

export async function POST(request: Request, context: { params: Promise<{ roomCode: string }> }): Promise<Response> {
  try {
    requireHost(request);
    const { roomCode } = await context.params;
    const code = authorizeRoom(roomCode);
    const deletedKeys = await resetGame(code);
    return jsonResponse({ success: true, deletedKeys });
  } catch (error) {
    return errorResponse(error);
  }
}

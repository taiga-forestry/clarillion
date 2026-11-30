import { authorizeRoom, requireHost } from "../../../../../src/server/auth.js";
import { errorResponse, jsonResponse } from "../../../../../src/server/errors.js";
import { advanceGame } from "../../../../../src/server/room-service.js";

export async function POST(request: Request, context: { params: Promise<{ roomCode: string }> }): Promise<Response> {
  try {
    requireHost(request);
    const { roomCode } = await context.params;
    return jsonResponse({ room: await advanceGame(authorizeRoom(roomCode)) });
  } catch (error) {
    return errorResponse(error);
  }
}

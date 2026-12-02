import { authorizeRoom } from "../../../../../src/server/auth.js";
import { errorResponse, jsonResponse, readJson } from "../../../../../src/server/errors.js";
import { submitPlayerAnswer } from "../../../../../src/server/room-service.js";

export async function POST(request: Request, context: { params: Promise<{ roomCode: string }> }): Promise<Response> {
  try {
    const { roomCode } = await context.params;
    const code = authorizeRoom(roomCode);
    const body = await readJson(request);
    const playerToken = request.headers.get("x-player-token");
    if (!playerToken) return jsonResponse({ error: "Join the room before answering." }, 401);
    if (typeof body.questionIndex !== "number" || typeof body.answer !== "string") {
      return jsonResponse({ error: "questionIndex and answer are required." }, 400);
    }
    if (body.answer.length > 200) return jsonResponse({ error: "Answer must be 200 characters or fewer." }, 400);
    return jsonResponse(await submitPlayerAnswer(code, playerToken, body.questionIndex, body.answer));
  } catch (error) {
    return errorResponse(error);
  }
}

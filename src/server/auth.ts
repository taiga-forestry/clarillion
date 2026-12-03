import { ApiError } from "./errors.js";

function configuredRoomCode(): string {
  const code = process.env.GAME_ROOM_CODE?.trim().toLocaleUpperCase("en-US");
  if (!code || !/^[A-Z0-9]{4,16}$/.test(code)) {
    throw new ApiError(500, "Set GAME_ROOM_CODE to 4–16 letters or numbers.");
  }
  return code;
}

export function authorizeRoom(requestedCode: string): string {
  const configured = configuredRoomCode();
  if (requestedCode.trim().toLocaleUpperCase("en-US") !== configured) throw new ApiError(404, "Room not found.");
  return configured;
}

export function requireHost(request: Request): void {
  const expected = process.env.HOST_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!supplied || supplied !== expected) throw new ApiError(401, "Host authorization required.");
}


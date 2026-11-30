# Krillion Lite backend

Small Vercel/Next.js backend for one host-led game room. The question set is
hard-coded in `src/game/questions.ts`; answers and room state live in Upstash
Redis. Clients poll the room snapshot, so no separate realtime service is
needed for the first version.

## Local setup

1. Copy `.env.example` to `.env.local` and set `GAME_ROOM_CODE` and a random
   `HOST_TOKEN` of at least 24 characters.
2. Create a Redis database through the Upstash integration in Vercel, or from
   the Upstash dashboard. Put `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN` in `.env.local`.
3. Add prompts and accepted answers in `src/game/questions.ts`.
4. Run `npm run dev`.

`TURN_DURATION_MS` defaults to 25 seconds. `ROOM_TTL_SECONDS` defaults to 24
hours. The room code is the only player join gate; the host uses the bearer
token in `HOST_TOKEN` for host actions.

## API

- `POST /api/room/join` — JSON `{ "roomCode": "...", "name": "..." }`;
  returns a player ID for the client to keep and send as `x-player-id`.
- `GET /api/room/:roomCode` — current room snapshot. Send `x-player-id` to get
  that player's submission status.
- `POST /api/room/:roomCode/start` — host only; starts the first question.
- `POST /api/room/:roomCode/answer` — JSON `{ "questionIndex": 0,
  "answer": "..." }` with `x-player-id`. For multiple choice, `answer` is the
  choice ID.
- `POST /api/room/:roomCode/advance` — host only; closes an active question,
  then starts the next question on the following call. After the final results,
  it marks the room finished.
- `GET /api/health` — process health check.

Every room response includes the server timestamp and shared deadline. During
an active question the answer key and other players' answers are withheld. The
snapshot changes to `results` when the deadline passes, or when the host closes
the turn.

## Current scoring rule

For free-response questions, the configured rarity value is currently awarded
as points. Multiple-choice correctness is recorded, with zero points until its
scoring rule is chosen. Change `src/game/scoring.ts` when that rule is decided.

## Checks

- `npm test` — pure game logic tests using Node's built-in test runner.
- `npm run typecheck` — TypeScript check.
- `npm run build` — production Next.js build.

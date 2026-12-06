# Clarillion backend

Small Vercel/Next.js backend for one host-led game room. The question set is
hard-coded in `src/game/questions.ts`; room, player, score, and answer data live
in Supabase Postgres. Clients poll the room snapshot, so no separate realtime
service is needed for the first version.

Rejected free-response attempts are retained in `game_answer_attempts`,
including unrecognized answers and ambiguous matches. Accepted answers and
their scores are stored in `game_submissions`. Attempt logs are private
server-side data and are not returned in player snapshots.

## Local setup

1. Copy `.env.example` to `.env.local` and set `GAME_ROOM_CODE`, a random
   `HOST_TOKEN` of at least 24 characters, `SUPABASE_URL`, and
   `SUPABASE_SECRET_KEY`.
2. In the Supabase dashboard, open **SQL Editor**, paste and run the migrations
   in `supabase/migrations/` in timestamp order to create the tables and
   database functions.
3. Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` to the Vercel project's
   environment variables. Keep the secret key server-only; never use a
   `NEXT_PUBLIC_` prefix for it.
4. Replace the demo prompts and accepted answers in `src/game/questions.ts`
   with your game set.
5. Run `npm run dev`.

Free-response questions run for 25 seconds; multiple-choice questions run for
15 seconds. The room code is the only player join gate; the host uses the
bearer token in `HOST_TOKEN` for host actions.
The host reset button deletes the room and its associated players and answers.

## API

- `POST /api/room/join` — JSON `{ "roomCode": "...", "name": "...", "favoriteMemory": "..." }`;
  returns a public player profile and a private player token for the client to
  keep and send as `x-player-token`.
- `GET /api/room/:roomCode` — current room snapshot. Send `x-player-token` to get
  that player's submission status.
- `POST /api/room/:roomCode/start` — host only; starts the first question.
- `POST /api/room/:roomCode/answer` — JSON `{ "questionIndex": 0,
  "answer": "..." }` with `x-player-token`. For multiple choice, `answer` is the
  choice ID.
- `POST /api/room/:roomCode/advance` — host only; closes an active question,
  then starts the next question on the following call. After the final results,
  it marks the room finished.
- `GET /api/health` — process health check.

## Test UI

- `/` — player join form, question answering, timer, results, and leaderboard.
- `/host` — host token entry, room status, start/end/advance controls, and
  round answers. The token is kept in the current browser tab's session storage.

Every room response includes the server timestamp and shared deadline. During
an active question the answer key and other players' answers are withheld. The
snapshot changes to `results` when the deadline passes, or when the host closes
the turn.

## Current scoring rule

For free-response questions, each answer's configured tag awards its fixed
point value: Common +60, Rare +100, Deep Cut +150, or Clarillion +230.
Correct multiple-choice answers earn 20–100 points, scaled linearly by the
fraction of the question time remaining; incorrect answers earn zero points.

## Checks

- `npm test` — pure game logic tests using Node's built-in test runner.
- `npm run typecheck` — TypeScript check.
- `npm run build` — production Next.js build.

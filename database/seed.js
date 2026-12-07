import { resetDatabase } from './db';

const DEMO_PLAYERS = [
  { name: 'Brandon E.', skill: 5.1 },
  { name: 'Lucas A.', skill: 4.7 },
  { name: 'Marv H.', skill: 4.8 },
  { name: 'Nate K.', skill: 4.0 },
  { name: 'Nate G.', skill: 4.3 },
  { name: 'Paul B.', skill: 5.3 },
];

const DEMO_ROUNDS = [
  { date: '2026-09-01', course: 'Mayville Golf Course', holes: 9 },
  { date: '2026-09-10', course: 'Lawsonia Golf Course', holes: 9 },
  { date: '2026-09-14', course: 'DeerTrak Golf Course', holes: 9 },
  { date: '2026-09-15', course: 'Mayville Golf Course', holes: 9 },
  { date: '2026-09-22', course: 'Kettle Hills Golf Course', holes: 18 },
  { date: '2026-09-27', course: 'DeerTrak Golf Course', holes: 18 },
  { date: '2026-10-04', course: 'Mayville Golf Course', holes: 9 },
  { date: '2026-10-08', course: 'DeerTrak Golf Course', holes: 9 },
  { date: '2026-10-15', course: 'Horicon Hills Golf Course', holes: 9 },
  { date: '2026-10-18', course: 'Kettle Hills Golf Course', holes: 18 },
  { date: '2026-10-24', course: 'Lawsonia Golf Course', holes: 9 },
  { date: '2026-10-26', course: 'DeerTrak Golf Course', holes: 9 },
  { date: '2026-10-28', course: 'Mayville Golf Course', holes: 18 },
];

function randomStrokes(skill) {
  const strokes = Math.round(skill + Math.random() * 2 - 1);
  return Math.max(2, strokes);
}

function pickPlayers(players) {
  return players.filter((player, index) => index === 0 || Math.random() < 0.5);
}

export async function seedDemoData(db) {
  await resetDatabase(db);

  await db.withTransactionAsync(async () => {
    const players = [];
    for (const demoPlayer of DEMO_PLAYERS) {
      const result = await db.runAsync('INSERT INTO players (name) VALUES (?)', demoPlayer.name);
      players.push({ id: result.lastInsertRowId, skill: demoPlayer.skill });
    }

    for (const demoRound of DEMO_ROUNDS) {
      const result = await db.runAsync(
        'INSERT INTO rounds (date, course, holes) VALUES (?, ?, ?)',
        `${demoRound.date}T18:00:00.000Z`, demoRound.course, demoRound.holes
      );
      const roundId = result.lastInsertRowId;

      for (const player of pickPlayers(players)) {
        for (let hole = 1; hole <= demoRound.holes; hole++) {
          await db.runAsync(
            'INSERT INTO scores (round_id, player_id, hole, strokes) VALUES (?, ?, ?, ?)',
            roundId, player.id, hole, randomStrokes(player.skill)
          );
        }
      }
    }
  });
}

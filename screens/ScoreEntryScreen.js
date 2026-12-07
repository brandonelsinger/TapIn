import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { colors } from '../theme/colors';

function makeEmptyScores(players, holes) {
  const emptyScores = {};
  for (const player of players) {
    emptyScores[player.id] = new Array(holes).fill(0);
  }
  return emptyScores;
}

export default function ScoreEntryScreen({ route, navigation }) {
  const { course, holes, players } = route.params;
  const db = useSQLiteContext();
  const [hole, setHole] = useState(1);
  const [scores, setScores] = useState(makeEmptyScores(players, holes));

  const isLastHole = hole === holes;
  const holeComplete = players.every((player) => scores[player.id][hole - 1] > 0);

  function changeStrokes(playerId, amount) {
    const playerScores = [...scores[playerId]];
    const newValue = playerScores[hole - 1] + amount;
    if (newValue < 0) return;

    playerScores[hole - 1] = newValue;
    setScores({ ...scores, [playerId]: playerScores });
  }

  function getTotal(playerId) {
    let total = 0;
    for (const strokes of scores[playerId]) {
      total += strokes;
    }
    return total;
  }

  function previousHole() {
    setHole(hole - 1);
  }

  function nextHole() {
    if (isLastHole) {
      saveRound();
    } else {
      setHole(hole + 1);
    }
  }

  async function saveRound() {
    const date = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        'INSERT INTO rounds (date, course, holes) VALUES (?, ?, ?)',
        date, course, holes
      );
      const roundId = result.lastInsertRowId;

      for (const player of players) {
        for (let i = 0; i < holes; i++) {
          await db.runAsync(
            'INSERT INTO scores (round_id, player_id, hole, strokes) VALUES (?, ?, ?, ?)',
            roundId, player.id, i + 1, scores[player.id][i]
          );
        }
      }
    });

    Alert.alert('Round saved!', `${course} has been added to your saved rounds.`);
    navigation.popToTop();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.course}>{course}</Text>
      <Text style={styles.holeText}>Hole {hole} of {holes}</Text>

      <ScrollView style={styles.list}>
        {players.map((player) => (
          <View key={player.id} style={styles.playerRow}>
            <View>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.totalText}>Total: {getTotal(player.id)}</Text>
            </View>

            <View style={styles.counter}>
              <Pressable onPress={() => changeStrokes(player.id, -1)}>
                <Ionicons name="remove-circle" size={44} color={colors.primary} />
              </Pressable>
              <Text style={styles.strokes}>{scores[player.id][hole - 1]}</Text>
              <Pressable onPress={() => changeStrokes(player.id, 1)}>
                <Ionicons name="add-circle" size={44} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.navRow}>
        <Pressable
          style={[styles.navButton, hole === 1 && styles.navButtonDisabled]}
          onPress={previousHole}
          disabled={hole === 1}
        >
          <Text style={styles.navButtonText}>Previous</Text>
        </Pressable>
        <Pressable
          style={[styles.navButton, !holeComplete && styles.navButtonDisabled]}
          onPress={nextHole}
          disabled={!holeComplete}
        >
          <Text style={styles.navButtonText}>
            {isLastHole ? 'Finish Round' : 'Next Hole'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  course: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primary,
    textAlign: 'center',
  },
  holeText: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 12,
  },
  list: {
    flex: 1,
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  playerName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalText: {
    color: colors.inactive,
    marginTop: 4,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  strokes: {
    fontSize: 28,
    fontWeight: 'bold',
    width: 50,
    textAlign: 'center',
  },
  navRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  navButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  navButtonDisabled: {
    backgroundColor: colors.inactive,
  },
  navButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

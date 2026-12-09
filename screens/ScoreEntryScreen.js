import { useRef, useState } from "react";
import { AccessibilityInfo, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { usePreventRemove } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../theme/colors";
import { selectFeedback, successFeedback, tapFeedback, warningFeedback } from "../utils/haptics";
import { i18n } from '../localization/i18n';

function makeEmptyScores(players, holes) {
  const emptyScores = {};
  for (const player of players) {
    emptyScores[player.id] = new Array(holes).fill(0);
  }
  return emptyScores;
}

export default function ScoreEntryScreen({ route, navigation }) {
  const { course, holes, players, roundId, existingScores } = route.params;
  const isEditing = roundId !== undefined;
  const db = useSQLiteContext();
  const [hole, setHole] = useState(1);
  const [scores, setScores] = useState(isEditing ? existingScores : makeEmptyScores(players, holes));
  const isSaved = useRef(false);

  usePreventRemove(true, ({ data }) => {
    if (isSaved.current) {
      navigation.dispatch(data.action);
      return;
    }

    warningFeedback();
    Alert.alert(
      i18n.t('scoreEntry.leaveTitle'),
      i18n.t('scoreEntry.leaveMessage'),
      [
        { text: i18n.t('scoreEntry.stay'), style: 'cancel' },
        { text: i18n.t('scoreEntry.leave'), style: 'destructive', onPress: () => navigation.dispatch(data.action) },
      ]
    );
  });

  const isLastHole = hole === holes;
  const holeComplete = players.every((player) => scores[player.id][hole - 1] > 0);
  const allHolesComplete = players.every((player) => scores[player.id].every((strokes) => strokes > 0));

  let nextLabel = i18n.t('scoreEntry.nextHole');
  if (isLastHole) {
    nextLabel = isEditing ? i18n.t('scoreEntry.saveChanges') : i18n.t('scoreEntry.finishRound');
  }

  function changeStrokes(playerId, amount) {
    const playerScores = [...scores[playerId]];
    const newValue = playerScores[hole - 1] + amount;
    if (newValue < 0) {
      warningFeedback();
      return;
    }

    tapFeedback();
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
    const newHole = hole - 1;
    selectFeedback();
    setHole(newHole);
    AccessibilityInfo.announceForAccessibility(
      i18n.t('scoreEntry.holeOf', { hole: newHole, holes: holes })
    );
  }

  function nextHole() {
    if (!isLastHole) {
      const newHole = hole + 1;
      selectFeedback();
      setHole(newHole);
      AccessibilityInfo.announceForAccessibility(
        i18n.t('scoreEntry.holeOf', { hole: newHole, holes: holes })
      );
    } else if (isEditing) {
      updateRound();
    } else {
      confirmFinish();
    }
  }

  function confirmFinish() {
    selectFeedback();
    Alert.alert(
      i18n.t('scoreEntry.finishTitle'),
      i18n.t('scoreEntry.finishMessage', { course: course }),
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        { text: i18n.t('scoreEntry.finish'), onPress: saveRound },
      ]
    );
  }

  async function saveRound() {
    const date = new Date().toISOString();
    let newRoundId;

    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        "INSERT INTO rounds (date, course, holes) VALUES (?, ?, ?)",
        date,
        course,
        holes,
      );
      newRoundId = result.lastInsertRowId;

      for (const player of players) {
        for (let i = 0; i < holes; i++) {
          await db.runAsync(
            "INSERT INTO scores (round_id, player_id, hole, strokes) VALUES (?, ?, ?, ?)",
            newRoundId,
            player.id,
            i + 1,
            scores[player.id][i],
          );
        }
      }
    });

    isSaved.current = true;
    successFeedback();
    navigation.popToTop();
    navigation.navigate('Saved Rounds', {
      screen: 'Round Details',
      params: { round: { id: newRoundId, date: date, course: course, holes: holes } },
      initial: false,
    });
  }

  async function updateRound() {
    await db.withTransactionAsync(async () => {
      for (const player of players) {
        for (let i = 0; i < holes; i++) {
          await db.runAsync(
            "UPDATE scores SET strokes = ? WHERE round_id = ? AND player_id = ? AND hole = ?",
            scores[player.id][i],
            roundId,
            player.id,
            i + 1,
          );
        }
      }
    });

    isSaved.current = true;
    successFeedback();
    Alert.alert(
      i18n.t('scoreEntry.updatedTitle'),
      i18n.t('scoreEntry.updatedMessage', { course: course })
    );
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.course}>{course}</Text>
      <Text style={styles.holeText} accessibilityRole="header">
        {i18n.t('scoreEntry.holeOf', { hole: hole, holes: holes })}
      </Text>

      <ScrollView style={styles.list}>
        {players.map((player) => (
          <View key={player.id} style={styles.playerRow}>
            <View>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.totalText}>
                {i18n.t('scoreEntry.total', { total: getTotal(player.id) })}
              </Text>
            </View>

            <View style={styles.counter}>
              <Pressable
                onPress={() => changeStrokes(player.id, -1)}
                accessibilityRole="button"
                accessibilityLabel={i18n.t('scoreEntry.removeStroke', { name: player.name })}
              >
                <Ionicons name="remove-circle" size={44} color={colors.primary} />
              </Pressable>
              <Text
                style={styles.strokes}
                accessibilityLabel={i18n.t('scoreEntry.strokesOnHole', {
                  name: player.name,
                  count: scores[player.id][hole - 1],
                })}
              >
                {scores[player.id][hole - 1]}
              </Text>
              <Pressable
                onPress={() => changeStrokes(player.id, 1)}
                accessibilityRole="button"
                accessibilityLabel={i18n.t('scoreEntry.addStroke', { name: player.name })}
              >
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
          accessibilityRole="button"
          accessibilityState={{ disabled: hole === 1 }}
        >
          <Text style={styles.navButtonText}>{i18n.t('scoreEntry.previous')}</Text>
        </Pressable>
        <Pressable
          style={[styles.navButton, !holeComplete && styles.navButtonDisabled]}
          onPress={nextHole}
          disabled={!holeComplete}
          accessibilityRole="button"
          accessibilityState={{ disabled: !holeComplete }}
        >
          <Text style={styles.navButtonText}>{nextLabel}</Text>
        </Pressable>
      </View>

      {isEditing && !isLastHole && (
        <Pressable
          style={[styles.saveButton, !allHolesComplete && styles.navButtonDisabled]}
          onPress={updateRound}
          disabled={!allHolesComplete}
          accessibilityRole="button"
          accessibilityState={{ disabled: !allHolesComplete }}
        >
          <Text style={styles.navButtonText}>{i18n.t('scoreEntry.saveChanges')}</Text>
        </Pressable>
      )}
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
    fontWeight: "bold",
    color: colors.primary,
    textAlign: "center",
  },
  holeText: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 12,
  },
  list: {
    flex: 1,
  },
  playerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
  },
  playerName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  totalText: {
    color: colors.inactive,
    marginTop: 4,
  },
  counter: {
    flexDirection: "row",
    alignItems: "center",
  },
  strokes: {
    fontSize: 28,
    fontWeight: "bold",
    width: 50,
    textAlign: "center",
  },
  navRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  navButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginHorizontal: 4,
  },
  navButtonDisabled: {
    backgroundColor: colors.inactive,
  },
  navButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    marginHorizontal: 4,
  },
});

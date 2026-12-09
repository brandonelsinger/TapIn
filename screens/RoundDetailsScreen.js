import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { colors } from '../theme/colors';
import { warningFeedback } from '../utils/haptics';
import { i18n } from '../localization/i18n';
import { formatDate } from '../localization/format';
import { Ionicons } from '@expo/vector-icons';

export default function RoundDetailsScreen({ route, navigation }) {
  const { round } = route.params;
  const db = useSQLiteContext();
  const [players, setPlayers] = useState([]);
  const [holeScores, setHoleScores] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadDetails();
    }, [])
  );

  async function loadDetails() {
    const playerRows = await db.getAllAsync(
      `SELECT players.id, players.name, SUM(scores.strokes) AS total
       FROM scores
       JOIN players ON players.id = scores.player_id
       WHERE scores.round_id = ?
       GROUP BY players.id
       ORDER BY total`,
      round.id
    );
    const scoreRows = await db.getAllAsync(
      'SELECT player_id, hole, strokes FROM scores WHERE round_id = ? ORDER BY hole',
      round.id
    );
    setPlayers(playerRows);
    setHoleScores(scoreRows);
  }

  function describeHoles(playerId) {
    return holeScores
      .filter((score) => score.player_id === playerId)
      .map((score) => i18n.t('roundDetails.holeScore', { hole: score.hole, strokes: score.strokes }))
      .join('. ');
  }

  function editRound() {
    const existingScores = {};
    for (const player of players) {
      existingScores[player.id] = holeScores
        .filter((score) => score.player_id === player.id)
        .map((score) => score.strokes);
    }

    navigation.navigate('Edit Round', {
      roundId: round.id,
      course: round.course,
      holes: round.holes,
      players: players,
      existingScores: existingScores,
    });
  }

  function confirmDelete() {
    warningFeedback();
    Alert.alert(
      i18n.t('roundDetails.deleteTitle'),
      i18n.t('roundDetails.deleteMessage', { course: round.course }),
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        { text: i18n.t('roundDetails.delete'), style: 'destructive', onPress: deleteRound },
      ]
    );
  }

  async function deleteRound() {
    await db.runAsync('DELETE FROM rounds WHERE id = ?', round.id);
    navigation.goBack();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.course} accessibilityRole="header">{round.course}</Text>
      <Text style={styles.subtitle}>
        {formatDate(round.date)} · {i18n.t('common.holesCount', { count: round.holes })}
      </Text>

      {players.map((player) => (
        <View key={player.id} style={styles.playerCard}>
          <View style={styles.playerHeader}>
            <View style={styles.nameRow}>
              {players.length > 1 && player.total === players[0].total && (
                <Ionicons
                  name="trophy"
                  size={20}
                  color={colors.gold}
                  style={styles.trophy}
                  accessibilityLabel={i18n.t('roundDetails.winner')}
                />
              )}
              <Text style={styles.playerName}>{player.name}</Text>
            </View>
            <Text style={styles.playerTotal}>{player.total}</Text>
          </View>

          <View
            style={styles.holeGrid}
            accessible={true}
            accessibilityLabel={describeHoles(player.id)}
          >
            {holeScores
              .filter((score) => score.player_id === player.id)
              .map((score) => (
                <View key={score.hole} style={styles.holeBox}>
                  <Text style={styles.holeNumber}>{score.hole}</Text>
                  <Text style={styles.holeStrokes}>{score.strokes}</Text>
                </View>
              ))}
          </View>
        </View>
      ))}

      <Pressable style={styles.editButton} onPress={editRound} accessibilityRole="button">
        <Text style={styles.buttonText}>{i18n.t('roundDetails.editRound')}</Text>
      </Pressable>

      <Pressable style={styles.deleteButton} onPress={confirmDelete} accessibilityRole="button">
        <Text style={styles.buttonText}>{i18n.t('roundDetails.deleteRound')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  course: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primary,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: colors.inactive,
    marginTop: 4,
    marginBottom: 16,
  },
  playerCard: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  playerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  playerName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  playerTotal: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.primary,
  },
  holeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  holeBox: {
    width: "11.11%",
    alignItems: "center",
    paddingVertical: 6,
    borderWidth: 0.5,
    borderColor: colors.inactive,
  },
  holeNumber: {
    fontSize: 11,
    color: colors.inactive,
  },
  holeStrokes: {
    fontSize: 16,
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: colors.danger,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  editButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  trophy: {
    marginRight: 6,
  },
});

import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../theme/colors";
import { tapFeedback, warningFeedback } from "../utils/haptics";

export default function PlayersScreen() {
  const db = useSQLiteContext();
  const [name, setName] = useState("");
  const [players, setPlayers] = useState([]);
  const [roundTotals, setRoundTotals] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadPlayers();
    }, []),
  );

  async function loadPlayers() {
    const playerRows = await db.getAllAsync("SELECT * FROM players ORDER BY name");
    const totalRows = await db.getAllAsync(
      `SELECT scores.player_id, rounds.holes, SUM(scores.strokes) AS total
       FROM scores
       JOIN rounds ON rounds.id = scores.round_id
       GROUP BY scores.round_id, scores.player_id`,
    );
    setPlayers(playerRows);
    setRoundTotals(totalRows);
  }

  function getBest(playerId, holes) {
    let best = null;
    for (const row of roundTotals) {
      if (row.player_id === playerId && row.holes === holes) {
        if (best === null || row.total < best) {
          best = row.total;
        }
      }
    }
    return best === null ? "–" : best;
  }

  function describeBest(playerId, holes) {
    const best = getBest(playerId, holes);
    return best === "–" ? "none yet" : best;
  }

  async function addPlayer() {
    const trimmed = name.trim();
    if (trimmed === "") return;

    await db.runAsync("INSERT INTO players (name) VALUES (?)", trimmed);
    tapFeedback();
    setName("");
    loadPlayers();
  }

  function confirmRemove(player) {
    warningFeedback();
    Alert.alert("Remove Player", `Remove ${player.name}? Their scores will also be removed from saved rounds.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => removePlayer(player.id) },
    ]);
  }

  async function removePlayer(id) {
    await db.runAsync("DELETE FROM players WHERE id = ?", id);
    loadPlayers();
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Player name"
          value={name}
          onChangeText={setName}
          onSubmitEditing={addPlayer}
          accessibilityLabel="New player name"
        />
        <Pressable
          style={styles.addButton}
          onPress={addPlayer}
          accessibilityRole="button"
          accessibilityLabel="Add player">
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <View style={styles.headerRow}>
        <Text style={[styles.headerText, styles.nameColumn]}>NAME</Text>
        <Text style={[styles.headerText, styles.scoreColumn]}>BEST 9</Text>
        <Text style={[styles.headerText, styles.scoreColumn]}>BEST 18</Text>
      </View>

      <FlatList
        data={players}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <Pressable
            style={[styles.playerRow, index % 2 === 1 && styles.playerRowStriped]}
            onLongPress={() => confirmRemove(item)}
            accessibilityLabel={`${item.name}. Best 9: ${describeBest(item.id, 9)}. Best 18: ${describeBest(item.id, 18)}.`}
            accessibilityHint="Press and hold to remove this player">
            <Text style={[styles.playerName, styles.nameColumn]}>{item.name}</Text>
            <Text style={[styles.scoreText, styles.scoreColumn]}>{getBest(item.id, 9)}</Text>
            <Text style={[styles.scoreText, styles.scoreColumn]}>{getBest(item.id, 18)}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No players yet. Add one above!</Text>}
      />

      <Text style={styles.hint}>Press and hold a player to remove them.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  inputRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: colors.white,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: "center",
    marginLeft: 8,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: colors.primary,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  headerText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 13,
  },
  nameColumn: {
    flex: 1,
  },
  scoreColumn: {
    width: 70,
    textAlign: "center",
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  playerRowStriped: {
    backgroundColor: colors.stripe,
  },
  playerName: {
    fontSize: 17,
  },
  scoreText: {
    fontSize: 17,
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: colors.inactive,
    marginTop: 32,
  },
  hint: {
    textAlign: "center",
    color: colors.inactive,
    fontSize: 12,
    marginTop: 8,
  },
});

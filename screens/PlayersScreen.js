import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../theme/colors";
import { selectFeedback, tapFeedback, warningFeedback } from "../utils/haptics";
import { i18n } from '../localization/i18n';

export default function PlayersScreen() {
  const db = useSQLiteContext();
  const [name, setName] = useState("");
  const [players, setPlayers] = useState([]);
  const [roundTotals, setRoundTotals] = useState([]);
  const [editingId, setEditingId] = useState(null);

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
    return best === '–' ? i18n.t('players.noneYet') : best;
  }

  function startEditing(player) {
    selectFeedback();
    setEditingId(player.id);
    setName(player.name);
  }

  function cancelEditing() {
    setEditingId(null);
    setName("");
  }

  async function savePlayer() {
    const trimmed = name.trim();
    if (trimmed === "") return;

    const duplicate = players.find(
      (player) => player.name.toLowerCase() === trimmed.toLowerCase() && player.id !== editingId
    );
    if (duplicate) {
      warningFeedback();
      Alert.alert(
        i18n.t('players.duplicateTitle'),
        i18n.t('players.duplicateMessage', { name: duplicate.name })
      );
      return;
    }

    if (editingId === null) {
      await db.runAsync("INSERT INTO players (name) VALUES (?)", trimmed);
    } else {
      await db.runAsync("UPDATE players SET name = ? WHERE id = ?", trimmed, editingId);
    }

    tapFeedback();
    cancelEditing();
    loadPlayers();
  }

  function confirmRemove(player) {
    warningFeedback();
    Alert.alert(
      i18n.t('players.removeTitle'),
      i18n.t('players.removeMessage', { name: player.name }),
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        { text: i18n.t('players.remove'), style: 'destructive', onPress: () => removePlayer(player.id) },
      ]
    );
  }

  async function removePlayer(id) {
    await db.runAsync("DELETE FROM players WHERE id = ?", id);
    cancelEditing();
    loadPlayers();
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={i18n.t('players.placeholder')}
          value={name}
          onChangeText={setName}
          onSubmitEditing={savePlayer}
          accessibilityLabel={i18n.t('players.inputLabel')}
        />
        {editingId !== null && (
          <Pressable
            style={styles.cancelButton}
            onPress={cancelEditing}
            accessibilityRole="button"
            accessibilityLabel={i18n.t('common.cancel')}
            hitSlop={8}
          >
            <Ionicons name="close-circle" size={28} color={colors.inactive} />
          </Pressable>
        )}
        <Pressable
          style={styles.addButton}
          onPress={savePlayer}
          accessibilityRole="button"
          accessibilityLabel={editingId === null ? i18n.t('players.addLabel') : i18n.t('common.save')}
        >
          <Text style={styles.addButtonText}>
            {editingId === null ? i18n.t('players.add') : i18n.t('common.save')}
          </Text>
        </Pressable>
      </View>

      <View style={styles.headerRow}>
        <Text style={[styles.headerText, styles.nameColumn]}>{i18n.t('players.headerName')}</Text>
        <Text style={[styles.headerText, styles.scoreColumn]}>{i18n.t('players.best9')}</Text>
        <Text style={[styles.headerText, styles.scoreColumn]}>{i18n.t('players.best18')}</Text>
      </View>

      <FlatList
        data={players}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <Pressable
            style={[styles.playerRow, index % 2 === 1 && styles.playerRowStriped]}
            onPress={() => startEditing(item)}
            onLongPress={() => confirmRemove(item)}
            accessibilityRole="button"
            accessibilityLabel={i18n.t('players.rowLabel', {
              name: item.name,
              best9: describeBest(item.id, 9),
              best18: describeBest(item.id, 18),
            })}
            accessibilityHint={i18n.t('players.rowHint')}
          >
            <Text style={[styles.playerName, styles.nameColumn]}>{item.name}</Text>
            <Text style={[styles.scoreText, styles.scoreColumn]}>{getBest(item.id, 9)}</Text>
            <Text style={[styles.scoreText, styles.scoreColumn]}>{getBest(item.id, 18)}</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{i18n.t('players.empty')}</Text>
        }
      />

      <Text style={styles.hint}>{i18n.t('players.hint')}</Text>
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
  cancelButton: {
    justifyContent: "center",
    marginLeft: 8,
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

import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { colors } from '../theme/colors';

export default function PlayersScreen() {
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    loadPlayers();
  }, []);

  async function loadPlayers() {
    const rows = await db.getAllAsync('SELECT * FROM players ORDER BY name');
    setPlayers(rows);
  }

  async function addPlayer() {
    const trimmed = name.trim();
    if (trimmed === '') return;

    await db.runAsync('INSERT INTO players (name) VALUES (?)', trimmed);
    setName('');
    loadPlayers();
  }

  async function removePlayer(id) {
    await db.runAsync('DELETE FROM players WHERE id = ?', id);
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
        />
        <Pressable style={styles.addButton} onPress={addPlayer}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={players}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable style={styles.playerRow} onPress={() => removePlayer(item.id)}>
            <Text style={styles.playerName}>{item.name}</Text>
            <Text style={styles.removeHint}>Tap to remove</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No players yet. Add one above!</Text>
        }
      />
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
    flexDirection: 'row',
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
    justifyContent: 'center',
    marginLeft: 8,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  playerRow: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playerName: {
    fontSize: 18,
  },
  removeHint: {
    color: colors.inactive,
    fontSize: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.inactive,
    marginTop: 32,
  },
});

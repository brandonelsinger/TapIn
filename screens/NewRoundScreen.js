import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { colors } from '../theme/colors';
import { selectFeedback } from '../utils/haptics';
import { i18n } from '../localization/i18n';

export default function NewRoundScreen({ navigation }) {
  const db = useSQLiteContext();
  const [course, setCourse] = useState('');
  const [holes, setHoles] = useState(18);
  const [players, setPlayers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    loadPlayers();
  }, []);

  async function loadPlayers() {
    const rows = await db.getAllAsync('SELECT * FROM players ORDER BY name');
    setPlayers(rows);
  }

  function togglePlayer(id) {
    selectFeedback();
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  function chooseHoles(number) {
    selectFeedback();
    setHoles(number);
  }

  const canStart = course.trim() !== '' && selectedIds.length > 0;

  function startRound() {
    const roundPlayers = players.filter((player) => selectedIds.includes(player.id));
    navigation.navigate('Score Entry', {
      course: course.trim(),
      holes: holes,
      players: roundPlayers,
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{i18n.t('newRound.course')}</Text>
      <TextInput
        style={styles.input}
        placeholder={i18n.t('newRound.coursePlaceholder')}
        value={course}
        onChangeText={setCourse}
        accessibilityLabel={i18n.t('newRound.coursePlaceholder')}
      />

      <Text style={styles.label}>{i18n.t('newRound.holes')}</Text>
      <View style={styles.holesRow}>
        <Pressable
          style={[styles.holesButton, holes === 9 && styles.holesButtonSelected]}
          onPress={() => chooseHoles(9)}
          accessibilityRole="radio"
          accessibilityLabel={i18n.t('common.holesCount', { count: 9 })}
          accessibilityState={{ selected: holes === 9 }}
        >
          <Text style={[styles.holesText, holes === 9 && styles.holesTextSelected]}>9</Text>
        </Pressable>
        <Pressable
          style={[styles.holesButton, holes === 18 && styles.holesButtonSelected]}
          onPress={() => chooseHoles(18)}
          accessibilityRole="radio"
          accessibilityLabel={i18n.t('common.holesCount', { count: 18 })}
          accessibilityState={{ selected: holes === 18 }}
        >
          <Text style={[styles.holesText, holes === 18 && styles.holesTextSelected]}>18</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>{i18n.t('newRound.players')}</Text>
      <FlatList
        style={styles.list}
        data={players}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <Pressable
              style={styles.playerRow}
              onPress={() => togglePlayer(item.id)}
              accessibilityRole="checkbox"
              accessibilityLabel={item.name}
              accessibilityState={{ checked: isSelected }}
            >
              <Ionicons
                name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                size={26}
                color={isSelected ? colors.primary : colors.inactive}
              />
              <Text style={styles.playerName}>{item.name}</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{i18n.t('newRound.empty')}</Text>
        }
      />

      <Pressable
        style={[styles.startButton, !canStart && styles.startButtonDisabled]}
        onPress={startRound}
        disabled={!canStart}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canStart }}
        accessibilityHint={i18n.t('newRound.startHint')}
      >
        <Text style={styles.startButtonText}>{i18n.t('newRound.startRound')}</Text>
      </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  holesRow: {
    flexDirection: "row",
  },
  holesButton: {
    flex: 1,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginRight: 8,
    backgroundColor: colors.white,
  },
  holesButtonSelected: {
    backgroundColor: colors.primary,
  },
  holesText: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: "bold",
  },
  holesTextSelected: {
    color: colors.white,
  },
  list: {
    flex: 1,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  playerName: {
    fontSize: 18,
    marginLeft: 12,
  },
  emptyText: {
    textAlign: "center",
    color: colors.inactive,
    marginTop: 24,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  startButtonDisabled: {
    backgroundColor: colors.inactive,
  },
  startButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
});

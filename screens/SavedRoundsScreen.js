import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { colors } from '../theme/colors';
import { i18n } from '../localization/i18n';
import { formatDate } from '../localization/format';

export default function SavedRoundsScreen({ navigation }) {
  const db = useSQLiteContext();
  const [rounds, setRounds] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadRounds();
    }, [])
  );

  async function loadRounds() {
    const rows = await db.getAllAsync(
      `SELECT rounds.*, COUNT(DISTINCT scores.player_id) AS playerCount
       FROM rounds
       LEFT JOIN scores ON scores.round_id = rounds.id
       GROUP BY rounds.id
       ORDER BY rounds.date DESC`
    );
    setRounds(rows);
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={rounds}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
            style={styles.roundRow}
            onPress={() => navigation.navigate('Round Details', { round: item })}
            accessibilityRole="button"
            accessibilityLabel={`${item.course}, ${formatDate(item.date)},
              ${i18n.t('common.holesCount', { count: item.holes })},
              ${i18n.t('common.playersCount', { count: item.playerCount })}`}
            accessibilityHint={i18n.t('savedRounds.openHint')}
          >
            <View style={styles.roundInfo}>
              <Text style={styles.course}>{item.course}</Text>
              <Text style={styles.date}>{formatDate(item.date)}</Text>
            </View>
            <View style={[styles.holesBadge, styles.playersBadge]}>
              <Text style={styles.holesBadgeText}>{i18n.t('common.playersCount', { count: item.playerCount })}</Text>
            </View>
            <View style={styles.holesBadge}>
              <Text style={styles.holesBadgeText}>{i18n.t('common.holesCount', { count: item.holes })}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.inactive} />
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{i18n.t('savedRounds.empty')}</Text>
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
  roundRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  roundInfo: {
    flex: 1,
  },
  course: {
    fontSize: 18,
    fontWeight: "bold",
  },
  date: {
    color: colors.inactive,
    marginTop: 4,
  },
  holesBadge: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8,
  },
  holesBadgeText: {
    color: colors.white,
    fontWeight: "bold",
  },
  playersBadge: {
    backgroundColor: colors.accent,
  },
  emptyText: {
    textAlign: "center",
    color: colors.inactive,
    marginTop: 32,
  },
});

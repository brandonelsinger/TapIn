import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../theme/colors";
import { resetDatabase } from "../database/db";
import { clearProfileName, getProfileName, saveProfileName } from "../database/profile";
import { successFeedback, warningFeedback } from "../utils/haptics";
import { i18n } from '../localization/i18n';
import { formatDecimal } from '../localization/format';
import { seedDemoData } from '../database/seed';

export default function AccountScreen() {
  const db = useSQLiteContext();
  const [profileName, setProfileName] = useState("");
  const [draftName, setDraftName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({ players: 0, rounds: 0, average: null });

  useFocusEffect(
    useCallback(() => {
      loadAccount();
    }, []),
  );

  async function loadAccount() {
    const savedName = await getProfileName();
    setProfileName(savedName || "");

    const playerCount = await db.getFirstAsync("SELECT COUNT(*) AS count FROM players");
    const roundCount = await db.getFirstAsync("SELECT COUNT(*) AS count FROM rounds");
    const averageRow = await db.getFirstAsync('SELECT AVG(strokes) AS average FROM scores');
    setStats({
      players: playerCount.count,
      rounds: roundCount.count,
      average: averageRow.average,
    });
  }

  function startEditing() {
    setDraftName(profileName);
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
  }

  async function saveName() {
    const trimmed = draftName.trim();
    if (trimmed === "") return;

    await saveProfileName(trimmed);
    successFeedback();
    setProfileName(trimmed);
    setIsEditing(false);
  }

  function confirmLoadDemo() {
    Alert.alert(
      'Load Demo Data',
      'This replaces all players and saved rounds with sample data.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Load', onPress: loadDemo },
      ]
    );
  }

  async function loadDemo() {
    await seedDemoData(db);
    successFeedback();
    loadAccount();
    Alert.alert('Demo data loaded', 'Check the Players and Saved Rounds tabs!');
  }

  function confirmReset() {
    warningFeedback();
    Alert.alert(
      i18n.t('account.resetApp'),
      i18n.t('account.resetMessage'),
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        { text: i18n.t('account.reset'), style: 'destructive', onPress: resetApp },
      ]
    );
  }

  async function resetApp() {
    await resetDatabase(db);
    await clearProfileName();
    setIsEditing(false);
    loadAccount();
    Alert.alert(i18n.t('account.resetDoneTitle'), i18n.t('account.resetDoneMessage'));
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>{i18n.t('account.name')}</Text>

        {isEditing ? (
          <View>
            <TextInput
              style={styles.input}
              value={draftName}
              onChangeText={setDraftName}
              placeholder={i18n.t('account.namePlaceholder')}
              autoFocus
              onSubmitEditing={saveName}
              accessibilityLabel={i18n.t('account.namePlaceholder')}
            />
            <View style={styles.editRow}>
              <Pressable
                style={[styles.smallButton, styles.cancelButton]}
                onPress={cancelEditing}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>{i18n.t('common.cancel')}</Text>
              </Pressable>
              <Pressable
                style={styles.smallButton}
                onPress={saveName}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>{i18n.t('common.save')}</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.nameRow}>
            <Text style={styles.nameText}>{profileName || i18n.t('account.notSet')}</Text>
            <Pressable
              onPress={startEditing}
              accessibilityRole="button"
              accessibilityLabel={i18n.t('account.editName')}
              hitSlop={12}
            >
              <Ionicons name="create-outline" size={26} color={colors.primary} />
            </Pressable>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>{i18n.t('account.stats')}</Text>
        <Text style={styles.statText}>{i18n.t('account.playersStat', { count: stats.players })}</Text>
        <Text style={styles.statText}>{i18n.t('account.roundsStat', { count: stats.rounds })}</Text>
        <Text style={styles.statText}>
          {i18n.t('account.averageStat', {
            average: stats.average === null ? '–' : formatDecimal(stats.average),
          })}
        </Text>
      </View>

      {__DEV__ && (
        <Pressable
          style={styles.demoButton}
          onPress={confirmLoadDemo}
          accessibilityRole="button"
        >
          <Text style={styles.demoButtonText}>Load Demo Data</Text>
        </Pressable>
      )}

      <Pressable
        style={styles.resetButton}
        onPress={confirmReset}
        accessibilityRole="button"
        accessibilityHint={i18n.t('account.resetHint')}
      >
        <Text style={styles.buttonText}>{i18n.t('account.resetApp')}</Text>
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
  card: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "bold",
    color: colors.inactive,
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nameText: {
    fontSize: 20,
  },
  input: {
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 18,
  },
  editRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
  },
  smallButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: colors.white,
    borderColor: colors.inactive,
    borderWidth: 1,
  },
  cancelButtonText: {
    color: colors.inactive,
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  statText: {
    fontSize: 17,
    marginBottom: 4,
  },
  resetButton: {
    backgroundColor: colors.danger,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: "auto",
  },
  demoButton: {
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  demoButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

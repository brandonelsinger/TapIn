import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import { colors } from "../theme/colors";
import { resetDatabase } from "../database/db";
import { clearProfileName, getProfileName, saveProfileName } from "../database/profile";
import { successFeedback, warningFeedback } from "../utils/haptics";

export default function AccountScreen() {
  const db = useSQLiteContext();
  const [profileName, setProfileName] = useState("");
  const [draftName, setDraftName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({ players: 0, rounds: 0 });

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
    setStats({ players: playerCount.count, rounds: roundCount.count });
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

  function confirmReset() {
    warningFeedback();
    Alert.alert(
      "Reset App",
      `This will permanently delete all players, saved rounds, and your profile name. This can't be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetApp },
      ],
    );
  }

  async function resetApp() {
    await resetDatabase(db);
    await clearProfileName();
    setIsEditing(false);
    loadAccount();
    Alert.alert("App reset", "TapIn is back to a fresh start.");
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>

        {isEditing ? (
          <View>
            <TextInput
              style={styles.input}
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Your name"
              autoFocus
              onSubmitEditing={saveName}
              accessibilityLabel="Your name"
            />
            <View style={styles.editRow}>
              <Pressable
                style={[styles.smallButton, styles.cancelButton]}
                onPress={cancelEditing}
                accessibilityRole="button">
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.smallButton} onPress={saveName} accessibilityRole="button">
                <Text style={styles.buttonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.nameRow}>
            <Text style={styles.nameText}>{profileName || "Not set"}</Text>
            <Pressable onPress={startEditing} accessibilityRole="button" accessibilityLabel="Edit name" hitSlop={12}>
              <Ionicons name="create-outline" size={26} color={colors.primary} />
            </Pressable>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Your TapIn Stats</Text>
        <Text style={styles.statText}>Players: {stats.players}</Text>
        <Text style={styles.statText}>Saved rounds: {stats.rounds}</Text>
      </View>

      <Pressable
        style={styles.resetButton}
        onPress={confirmReset}
        accessibilityRole="button"
        accessibilityHint="Deletes all players, saved rounds, and your name">
        <Text style={styles.buttonText}>Reset App</Text>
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
});

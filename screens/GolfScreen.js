import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { colors } from "../theme/colors";
import { getProfileName } from "../database/profile";
import { i18n } from '../localization/i18n';

export default function GolfScreen({ navigation }) {
  const [profileName, setProfileName] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadName();
    }, []),
  );

  async function loadName() {
    const savedName = await getProfileName();
    setProfileName(savedName || "");
  }

  const firstName = profileName.split(" ")[0];

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">TapIn</Text>
      <Text style={styles.subtitle}>{i18n.t('golf.subtitle')}</Text>
      <Text style={styles.welcome}>
        {firstName
          ? i18n.t('golf.welcome', { name: firstName })
          : i18n.t('golf.welcomeNoName')}
      </Text>

      <Pressable
        style={styles.startButton}
        onPress={() => navigation.navigate('New Round')}
        accessibilityRole="button"
      >
        <Text style={styles.startButtonText}>{i18n.t('golf.startNewRound')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  title: {
    fontSize: 40,
    fontWeight: "bold",
    color: colors.primary,
  },
  subtitle: {
    fontSize: 24,
    color: colors.primary,
    marginBottom: 48,
  },
  welcome: {
    fontSize: 22,
    marginBottom: 48,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 18,
    paddingHorizontal: 40,
  },
  startButtonText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: "bold",
  },
});

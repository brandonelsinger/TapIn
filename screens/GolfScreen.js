import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export default function GolfScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>TapIn</Text>
      <Text style={styles.subtitle}>Score Tracker</Text>
      <Text style={styles.welcome}>Welcome!</Text>

      <Pressable
        style={styles.startButton}
        onPress={() => navigation.navigate('New Round')}
      >
        <Text style={styles.startButtonText}>Start New Round</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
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
    fontWeight: 'bold',
  },
});

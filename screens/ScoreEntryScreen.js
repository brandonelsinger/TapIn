import { StyleSheet, Text, View } from 'react-native';

export default function ScoreEntryScreen({ route }) {
  const { course, holes, players } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{course}</Text>
      <Text>{holes} holes</Text>
      {players.map((player) => (
        <Text key={player.id}>{player.name}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

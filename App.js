import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './theme/colors';
import { SQLiteProvider } from 'expo-sqlite';
import { setupDatabase } from './database/db';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import NewRoundScreen from './screens/NewRoundScreen';
import ScoreEntryScreen from './screens/ScoreEntryScreen';
import RoundDetailsScreen from './screens/RoundDetailsScreen';

import GolfScreen from './screens/GolfScreen';
import PlayersScreen from './screens/PlayersScreen';
import SavedRoundsScreen from './screens/SavedRoundsScreen';
import AccountScreen from './screens/AccountScreen';

const Tab = createBottomTabNavigator();

const Stack = createNativeStackNavigator();

function GolfStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
      }}
    >
      <Stack.Screen name="Golf Home" component={GolfScreen} options={{ title: 'Golf' }} />
      <Stack.Screen name="New Round" component={NewRoundScreen} />
      <Stack.Screen name="Score Entry" component={ScoreEntryScreen} />
    </Stack.Navigator>
  );
}

function SavedRoundsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
      }}
    >
      <Stack.Screen
        name="Saved Rounds List"
        component={SavedRoundsScreen}
        options={{ title: 'Saved Rounds' }}
      />
      <Stack.Screen name="Round Details" component={RoundDetailsScreen} />
      <Stack.Screen name="Edit Round" component={ScoreEntryScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SQLiteProvider databaseName="tapin.db" onInit={setupDatabase}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: colors.white,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.inactive,
            tabBarIcon: ({ color, size }) => {
              let iconName;
              if (route.name === 'Golf') {
                iconName = 'golf';
              } else if (route.name === 'Players') {
                iconName = 'people';
              } else if (route.name === 'Saved Rounds') {
                iconName = 'albums';
              } else if (route.name === 'Account') {
                iconName = 'person-circle';
              }
              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Golf" component={GolfStack} options={{ headerShown: false }} />
          <Tab.Screen name="Players" component={PlayersScreen} />
          <Tab.Screen name="Saved Rounds" component={SavedRoundsStack} options={{ headerShown: false }} />
          <Tab.Screen name="Account" component={AccountScreen} />
        </Tab.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
    </SQLiteProvider>
  );
}

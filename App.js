import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import GolfScreen from './screens/GolfScreen';
import PlayersScreen from './screens/PlayersScreen';
import SavedRoundsScreen from './screens/SavedRoundsScreen';
import AccountScreen from './screens/AccountScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Golf" component={GolfScreen} />
        <Tab.Screen name="Players" component={PlayersScreen} />
        <Tab.Screen name="Saved Rounds" component={SavedRoundsScreen} />
        <Tab.Screen name="Account" component={AccountScreen} />
      </Tab.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}

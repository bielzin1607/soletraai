import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import MenuScreen          from './src/screens/MenuScreen';
import SetupScreen         from './src/screens/SetupScreen';
import GameScreen          from './src/screens/GameScreen';
import MathGameScreen      from './src/screens/MathGameScreen';
import TriviaGameScreen    from './src/screens/TriviaGameScreen';
import HangmanScreen       from './src/screens/HangmanScreen';
import ResultsScreen       from './src/screens/ResultsScreen';
import AchievementsScreen  from './src/screens/AchievementsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0f0f1a" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Menu"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0f0f1a' },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="Menu"       component={MenuScreen}       />
          <Stack.Screen name="Setup"      component={SetupScreen}      />
          <Stack.Screen name="Game"       component={GameScreen}       />
          <Stack.Screen name="MathGame"   component={MathGameScreen}   />
          <Stack.Screen name="TriviaGame" component={TriviaGameScreen} />
          <Stack.Screen name="Hangman"      component={HangmanScreen}      />
          <Stack.Screen name="Results"      component={ResultsScreen}      />
          <Stack.Screen name="Achievements" component={AchievementsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

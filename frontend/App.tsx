// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';

import { RootStackParamList } from './navigation/types';

import Login from './auth/screens/Login';
import Signup from './auth/screens/Signup';
import Forget_password from './auth/screens/Forget_password';
import Home from './screens/Home';
import Profile from './screens/Profile';
import History from './screens/History';
import Dashboard from './screens/Dashboard';
import GereCompte from './screens/GereCompte';
import GerePhoto from './screens/GerePhoto';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" id={undefined}>
        {/* Écrans d’authentification */}
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="Signup"
          component={Signup}
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="ForgetPassword"
          component={Forget_password}
          options={{ headerShown: false, gestureEnabled: false }}
        />

        {/* Écrans principaux */}
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="Profile"
          component={Profile}
          options={{ title: 'Profil' }}
        />
        <Stack.Screen
          name="Dashboard"
          component={Dashboard}
          options={{ title: 'Tableau de bord' }}
        />
        <Stack.Screen
          name="History"
          component={History}
          options={{ title: 'Historique' }}
        />
        <Stack.Screen
          name="GereCompte"
          component={GereCompte}
          options={{ title: 'Gérer les comptes' }}
        />
        <Stack.Screen
          name="GerePhoto"
          component={GerePhoto}
          options={{ title: 'Gérer les photos' }}
        />
      </Stack.Navigator>

      {/* Toast global */}
      <Toast />
    </NavigationContainer>
  );
}

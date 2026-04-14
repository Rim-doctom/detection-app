// src/screens/Signup.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import config from '../../config/config';
import { RootStackParamList } from '../../navigation/types';
import styles from '../styles/SignupStyle';  // ← import du style

type SignupNavProp = NativeStackNavigationProp<RootStackParamList, 'Signup'>;

const Signup: React.FC = () => {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation<SignupNavProp>();
  const { API_NODE } = config;

  const handleSignup = async () => {
    if (!nom || !prenom || !email || !password) {
      Toast.show({
        type: 'error',
        position: 'top',
        text1: 'Erreur',
        text2: 'Veuillez remplir tous les champs.',
      });
      return;
    }

    try {
      const res = await fetch(`${API_NODE}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, prenom, email, password }),
      });
      const data = await res.json();

      if (res.status === 201) {
        navigation.navigate('Login', {
          toastMessage: 'Inscription réussie ! Vérifiez votre boîte mail.',
          toastType: 'success',
        });
      } else {
        Toast.show({
          type: 'error',
          position: 'top',
          text1: 'Erreur',
          text2: data.message || 'Une erreur est survenue.',
        });
      }
    } catch {
      Toast.show({
        type: 'error',
        position: 'top',
        text1: 'Erreur serveur',
        text2: 'Veuillez réessayer plus tard.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Créer un compte</Text>

      <TextInput
        placeholder="Nom"
        style={styles.input}
        value={nom}
        onChangeText={setNom}
      />
      <TextInput
        placeholder="Prénom"
        style={styles.input}
        value={prenom}
        onChangeText={setPrenom}
      />
      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Mot de passe"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>S'inscrire</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.loginText}>Déjà un compte ? Se connecter</Text>
      </TouchableOpacity>

      <Toast />
    </View>
  );
};

export default Signup;

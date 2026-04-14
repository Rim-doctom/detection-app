// src/screens/ForgetPassword.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Ionicons';
import config from '../../config/config';
import { RootStackParamList } from '../../navigation/types';
import styles from '../styles/ForgetPasswordStyle';  // ← nouveau import

type ForgetNavProp = NativeStackNavigationProp<RootStackParamList, 'ForgetPassword'>;

const ForgetPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const navigation = useNavigation<ForgetNavProp>();
  const { API_NODE } = config;

  const handleResetPassword = async () => {
    if (!email) {
      return Toast.show({
        type: 'error',
        position: 'top',
        text1: 'Erreur',
        text2: 'Veuillez entrer un email.',
      });
    }

    const pattern = /^[\w.-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!pattern.test(email)) {
      return Toast.show({
        type: 'error',
        position: 'top',
        text1: 'Email invalide',
        text2: 'Veuillez entrer une adresse correcte.',
      });
    }

    try {
      const res = await axios.post(`${API_NODE}/send_forget_password`, { email });
      if (res.status === 200) {
        navigation.navigate('Login', {
          toastMessage: 'Un email de réinitialisation a été envoyé.',
          toastType: 'success',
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
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TouchableOpacity style={styles.button} onPress={handleResetPassword}>
        <Text style={styles.buttonText}>Envoyer le lien</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backToLoginContainer}
        onPress={() => navigation.navigate('Login')}
      >
        <Icon name="arrow-back" size={20} color="#007AFF" />
        <Text style={styles.backToLogin}>Retour à la connexion</Text>
      </TouchableOpacity>

      <Toast />
    </View>
  );
};

export default ForgetPassword;

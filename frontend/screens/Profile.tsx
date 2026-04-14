// src/screens/Profile.js
import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import styles from '../style/Profile';

const Profile = ({ route, navigation }) => {
  const { user } = route.params || {};

  useEffect(() => {
    if (!user) {
      navigation.replace('Login');
    }
  }, [user]);

  const handleLogout = () => {
    navigation.replace('Login');
  };

  const userId = user?.id_user ?? 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* En-tête */}


      {/* Carte de profil */}
      <View style={styles.card}>
        <Text style={styles.label}>Nom</Text>
        <Text style={styles.value}>{user?.nom}</Text>

        <Text style={styles.label}>Prénom</Text>
        <Text style={styles.value}>{user?.prenom}</Text>

        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email}</Text>

        {/* Bouton déconnexion */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        {/* Boutons admin */}
        {user?.role === 'admin' && (
          <View style={styles.adminButtonsContainer}>
            <TouchableOpacity
              style={styles.adminButton}
              onPress={() => navigation.navigate('GereCompte', { user })}
            >
              <Text style={styles.adminButtonText}>Gérer Comptes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.adminButton}
              onPress={() => navigation.navigate('GerePhoto', { user })}
            >
              <Text style={styles.adminButtonText}>Gérer  Photos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.adminButton}
              onPress={() => navigation.navigate('Dashboard', { user })}
            >
              <Text style={styles.adminButtonText}>Aller au Dashboard</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Profile;

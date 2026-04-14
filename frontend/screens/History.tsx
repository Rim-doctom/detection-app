// src/screens/History.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  ToastAndroid,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import config from '../config/config';
import styles from '../style/History';

const { API_NODE } = config;

export type Photo = {
  id_photo: number;
  filename: string;
  url: string;
  prediction: string;
  confidence: number;
  gps_name: string;
  gps_coordinates: string;
  created_at: string;
};

export default function History({ route, navigation }) {
  const { user } = route.params;
  console.log('History – user:', user);
  const userId = user?.id_user; // Assurez-vous que id_user est défini
  const role = user?.role;
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUri, setSelectedUri] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      fetchPhotos();
    }
  }, [userId]);

  const fetchPhotos = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_NODE}/photos?id_user=${userId}`);
      const data = await res.json();
      const rawList = Array.isArray(data)
        ? data
        : Array.isArray(data.photos)
          ? data.photos
          : [];
      // Normalize to Photo[]
      const list: Photo[] = rawList.map((p: any) => ({
        id_photo: p.id_photo ?? p.id ?? 0,
        filename: p.filename,
        url: p.url,
        prediction: p.prediction,
        confidence: p.confidence,
        gps_name: p.gps_name,
        gps_coordinates: p.gps_coordinates,
        created_at: p.created_at
      }));
      setPhotos(list);
    } catch (err) {
      console.error('Erreur fetchPhotos:', err);
      Alert.alert('Erreur', "Impossible de charger l’historique");
    } finally {
      setLoading(false);
    }
  };

  const openFullscreen = (uri: string) => {
    setSelectedUri(uri);
    setModalVisible(true);
  };

  const closeFullscreen = () => {
    setModalVisible(false);
    setSelectedUri(null);
  };

  const handleDelete = async (id_photo: number) => {
    setLoading(true);
    try {
      console.log('DELETE', id_photo);
      const res = await fetch(`${API_NODE}/photos/${id_photo}`, { method: 'DELETE' });
      console.log('DELETE', id_photo, '→ status', res.status);
      if (!res.ok) throw new Error(`Status ${res.status}`);
      setPhotos(curr => curr.filter(p => p.id_photo !== id_photo));
      if (Platform.OS === 'android') {
        ToastAndroid.show('Photo supprimée', ToastAndroid.SHORT);
      } else {
        Alert.alert('', 'Photo supprimée');
      }
    } catch (err) {
      console.error('Erreur delete:', err);
      Alert.alert('Erreur', 'Suppression échouée');
    } finally {
      setLoading(false);
    }
  };

  // Demande de confirmation avant suppression
  const confirmDelete = (id_photo: number) => {
    Alert.alert(
      'Confirmation',
      'Voulez-vous vraiment supprimer cette photo ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => handleDelete(id_photo),
        },
      ],
      { cancelable: true }
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0f0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {role === 'user' && (
        <TouchableOpacity
          style={styles.dashboardButton}
          onPress={() => navigation.navigate('Dashboard', { user })}
        >
          <Text style={styles.dashboardButtonText}>Aller au Dashboard</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={photos}
        keyExtractor={item => item.id_photo.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => openFullscreen(item.url)}
            onLongPress={() => confirmDelete(item.id_photo)}
          >
            <View style={styles.card}>
              <Image source={{ uri: item.url }} style={styles.thumb} />
              <View style={styles.info}>
                <Text style={styles.filename}>{item.filename}</Text>
                <Text style={styles.flags}>Prédiction : {item.prediction}</Text>
                <Text style={styles.flags}>
                  Confiance : {(item.confidence * 100).toFixed(1)}%
                </Text>
                <Text style={styles.date}>
                  {new Date(item.created_at).toLocaleString()}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeFullscreen}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.closeIcon} onPress={closeFullscreen}>
            <Ionicons name="close-circle" size={36} color="#fff" />
          </TouchableOpacity>
          {selectedUri && (
            <Image
              source={{ uri: selectedUri }}
              style={styles.fullscreenImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

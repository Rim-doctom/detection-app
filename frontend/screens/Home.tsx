// src/screens/Home.tsx
import React, { useState, useRef, useEffect } from 'react';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import {
  View,
  Text,
  Image,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  ToastAndroid,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import config from '../config/config';
import styles from '../style/Home';

const { API_NODE, API_FASTAPI } = config;
const allowedClasses = ['glass', 'metal', 'plastic', 'trash'];

export default function Home() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user } = route.params;
  const USER_ID = user?.id_user;
  const userrole = user?.role || 'user';

  const [facing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);

  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const [gpsName, setGpsName] = useState<string | null>(null);
  const [gpsCoords, setGpsCoords] = useState<string | null>(null);

  // ---------- Vérification du statut bloqué ----------
  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkBlocked = async () => {
      try {
        const res = await fetch(`${API_NODE}/users/${USER_ID}`);
        if (res.ok) {
          const data = await res.json();
          if (data.blocked) {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login', params: { toastMessage: 'Votre compte est bloqué.' } }],
            });
          }
        }
      } catch (e) {
        console.warn("Erreur vérification blocage :", e);
      }
    };

    checkBlocked();
    interval = setInterval(checkBlocked, 10000);

    return () => clearInterval(interval);
  }, [USER_ID, navigation]);
  // ---------------------------------------------------

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>
          Nous avons besoin de votre permission pour accéder à la caméra
        </Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.text}>Accorder</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getLocationData = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    const location = await Location.getCurrentPositionAsync({});
    const coords = `${location.coords.latitude}, ${location.coords.longitude}`;
    const place = await Location.reverseGeocodeAsync(location.coords);
    const name = place[0]?.city ?? place[0]?.region ?? 'Inconnu';

    setGpsName(name);
    setGpsCoords(coords);
  };

  const sendForDetection = async (uri: string) => {
    setPrediction(null);
    setConfidence(null);

    const filename = uri.split('/').pop()!;
    const ext = filename.split('.').pop();
    const type = ext ? `image/${ext}` : 'image/jpeg';
    const form = new FormData();
    form.append('file', { uri, name: filename, type } as any);

    const res = await fetch(`${API_FASTAPI}/predict/`, { method: 'POST', body: form });
    const data = await res.json();
    setPrediction(data.prediction);
    setConfidence(data.confidence);
  };

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
    setPreviewUri(photo.uri);
    setLoading(true);
    try {
      await getLocationData();
      await sendForDetection(photo.uri);
    } catch {
      Alert.alert('Erreur', 'Impossible de traiter l’image');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'Accès à la galerie nécessaire');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    const uri = (result as any).assets?.[0]?.uri ?? (result as any).uri;
    if (!uri) return;
    setPreviewUri(uri);
    setLoading(true);
    try {
      await getLocationData();
      await sendForDetection(uri);
    } catch {
      Alert.alert('Erreur', 'Envoi au serveur échoué');
    } finally {
      setLoading(false);
    }
  };

  const uploadResult = async () => {
    if (!previewUri) {
      Alert.alert('Erreur', "Pas d'image à enregistrer");
      return;
    }
    setLoading(true);
    try {
      const filename = previewUri.split('/').pop()!;
      const ext = filename.split('.').pop();
      const type = ext ? `image/${ext}` : 'image/jpeg';
      const form = new FormData();
      form.append('file', { uri: previewUri, name: filename, type } as any);
      form.append('id_user', USER_ID.toString());
      form.append('prediction', prediction!);
      form.append('confidence', confidence?.toString() ?? '');
      form.append('gps_name', gpsName ?? '');
      form.append('gps_coordinates', gpsCoords ?? '');

      const res = await fetch(`${API_NODE}/uploads`, { method: 'POST', body: form });
      if (!res.ok) throw new Error();

      if (Platform.OS === 'android') {
        ToastAndroid.show('✅ Photo enregistrée', ToastAndroid.SHORT);
      } else {
        Alert.alert('', '✅ Photo enregistrée');
      }
    } catch {
      Alert.alert('Erreur', "Enregistrement échoué");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreviewUri(null);
    setPrediction(null);
    setConfidence(null);
  };

  const renderResult = () => {
    if (!prediction) return null;
    if (allowedClasses.includes(prediction)) {
      return (
        <View style={styles.resultOverlay}>
          <Text style={styles.resultText}>✅ {prediction.toUpperCase()}</Text>
          {confidence !== null && (
            <Text style={styles.resultText}>
              Confiance : {(confidence * 100).toFixed(1)}%
            </Text>
          )}
        </View>
      );
    }
    return (
      <View style={styles.resultOverlay}>
        <Text style={styles.resultText}>❌ Aucun objet utile détecté</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {!previewUri && (
        <>
          <TouchableOpacity
            style={styles.leftIcon}
            onPress={() => navigation.navigate('History', { user: user })}
          >
            <Ionicons name="time-outline" size={32} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={() => navigation.navigate('Profile', { user })}
          >
            <Ionicons name="person-circle-outline" size={36} color="#fff" />
          </TouchableOpacity>
        </>
      )}

      {previewUri ? (
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: previewUri }}
            style={styles.fullscreenImage}
            resizeMode="contain"
          />
          {renderResult()}

          <View style={styles.previewButtons}>
            <TouchableOpacity style={styles.backButton} onPress={reset}>
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={uploadResult}>
              <Text style={styles.text}>💾 Enregistrer</Text>
            </TouchableOpacity>
          </View>

          {loading && <ActivityIndicator size="large" style={styles.loadingOverlay} />}
        </View>
      ) : (
        <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" />
            </View>
          )}
          <TouchableOpacity style={styles.galleryButton} onPress={pickImage}>
            <Text style={styles.text}>🖼️</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.captureButtonCentered} onPress={handleCapture}>
            <Text style={styles.text}>📸</Text>
          </TouchableOpacity>
        </CameraView>
      )}
    </View>
  );
}

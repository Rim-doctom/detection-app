import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    Image,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    Alert,
    ToastAndroid,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import config from '../config/config';
import styles from '../style/GerePhoto';  // <-- ici on importe la feuille de style séparée

const { API_NODE } = config;

export type Photo = {
    prenom: string;
    id_photo: number;
    filename: string;
    url: string;
    prediction: string;
    confidence: number;
    gps_name: string;
    gps_coordinates: string;
    created_at: string;
    nom: string;
};

export default function GerePhoto() {
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedUri, setSelectedUri] = useState<string | null>(null);

    const [searchText, setSearchText] = useState('');
    const [filtersVisible, setFiltersVisible] = useState(false);
    const [filterPrediction, setFilterPrediction] = useState<
        'all' | 'glass' | 'metal' | 'plastic' | 'trash'
    >('all');

    const loadPhotos = () => {
        setLoading(true);
        fetch(`${API_NODE}/photos/all`)
            .then(res => res.json())
            .then((data: Photo[]) => setPhotos(data))
            .catch(() => Alert.alert('Erreur', 'Impossible de charger les photos'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadPhotos();
    }, []);

    const openFullscreen = (uri: string) => {
        setSelectedUri(uri);
        setModalVisible(true);
    };
    const closeFullscreen = () => {
        setModalVisible(false);
        setSelectedUri(null);
    };

    const confirmDelete = (id_photo: number) => {
        Alert.alert(
            'Confirmation',
            'Voulez-vous vraiment supprimer cette photo ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await fetch(`${API_NODE}/photos/${id_photo}`, { method: 'DELETE' });
                            if (!res.ok) throw new Error();
                            setPhotos(prev => prev.filter(p => p.id_photo !== id_photo));
                            if (Platform.OS === 'android') {
                                ToastAndroid.show('Photo supprimée', ToastAndroid.SHORT);
                            } else {
                                Alert.alert('', 'Photo supprimée');
                            }
                        } catch {
                            Alert.alert('Erreur', 'Suppression échouée');
                        }
                    },
                },
            ],
            { cancelable: true }
        );
    };

    const getFilteredPhotos = () => {
        const searchLower = searchText.toLowerCase();
        return photos.filter(photo => {
            const userFullName = (photo.nom + ' ' + photo.prenom).toLowerCase();
            const position = (photo.gps_name || '').toLowerCase();

            if (!userFullName.includes(searchLower) && !position.includes(searchLower)) {
                return false;
            }

            if (filterPrediction !== 'all' && photo.prediction !== filterPrediction) {
                return false;
            }

            return true;
        });
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!photos.length) {
        return (
            <View style={styles.centered}>
                <Text style={styles.emptyText}>Aucune photo.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Barre recherche + bouton filtre */}
            <View style={styles.barre}>
                <TextInput
                    placeholder="Recherche par position, nom ou prénom"
                    value={searchText}
                    onChangeText={setSearchText}
                    style={styles.searchInput}
                />
                <TouchableOpacity onPress={() => setFiltersVisible(!filtersVisible)}>
                    <Ionicons name="funnel-outline" size={28} color={filtersVisible ? 'blue' : 'black'} />
                </TouchableOpacity>
            </View>

            {filtersVisible && (
                <View style={styles.filtersContainer}>
                    {['all', 'glass', 'metal', 'plastic', 'trash'].map(pred => (
                        <TouchableOpacity
                            key={pred}
                            onPress={() => setFilterPrediction(pred as any)}
                            style={[
                                styles.filterButton,
                                filterPrediction === pred && styles.filterButtonActive,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    filterPrediction === pred && styles.filterTextActive,
                                ]}
                            >
                                {pred === 'all' ? 'Tous' : pred}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            <FlatList
                data={getFilteredPhotos()}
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
                                <Text style={styles.flags}>Position : {item.gps_name} </Text>
                                <Text style={styles.flags}>
                                    Prédiction : {item.prediction} ({(item.confidence * 100).toFixed(1)}%)
                                </Text>
                                <Text style={styles.flags}>
                                    Utilisateur : {item.nom} {item.prenom}
                                </Text>
                                <Text style={styles.date}>{new Date(item.created_at).toLocaleString()}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
            />

            <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={closeFullscreen}>
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={styles.closeIcon} onPress={closeFullscreen}>
                        <Ionicons name="close-circle" size={36} color="#000" />
                    </TouchableOpacity>
                    {selectedUri && <Image source={{ uri: selectedUri }} style={styles.fullscreenImage} resizeMode="contain" />}
                </View>
            </Modal>
        </View>
    );
}

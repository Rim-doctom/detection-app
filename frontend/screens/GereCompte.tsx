// src/screens/GereCompte.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ScrollView,
  Platform,
  ToastAndroid,
  Switch,
  Button,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import config from '../config/config';
import styles from '../style/GereCompte';
import { Ionicons } from '@expo/vector-icons';
const { API_NODE } = config;

type User = {
  id_user: number;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  confirm: boolean;
  blocked: boolean;
};

const GereCompte = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newNom, setNewNom] = useState('');
  const [newPrenom, setNewPrenom] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'user' | 'admin'>('user');

  const [searchText, setSearchText] = useState('');
  const [filterBlocked, setFilterBlocked] = useState<'all' | 'blocked' | 'notBlocked'>('all');
  const [filterConfirmed, setFilterConfirmed] = useState<'all' | 'confirmed' | 'notConfirmed'>('all');
  const [filtersVisible, setFiltersVisible] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    fetch(`${API_NODE}/users`)
      .then(res => res.json())
      .then((data: any) => {
        setUsers(Array.isArray(data) ? data : data.users ?? []);
      })
      .catch(err => {
        console.error('fetchUsers error:', err);
        Alert.alert('Erreur', 'Impossible de charger les utilisateurs');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- Edit handlers (unchanged) ---
  const toggleBlock = async (id_user: number, blocked: boolean) => {
    try {
      const res = await fetch(`${API_NODE}/users/${id_user}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocked }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur serveur');
      fetchUsers();
      const msg = blocked ? 'Utilisateur bloqué' : 'Utilisateur débloqué';
      Platform.OS === 'android'
        ? ToastAndroid.show(msg, ToastAndroid.SHORT)
        : Alert.alert('Succès', msg);
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    }
  };

  const confirmBlock = (user: User) => {
    const action = user.blocked ? 'débloquer' : 'bloquer';
    Alert.alert(
      'Confirmer',
      `Voulez-vous ${action} ${user.prenom} ${user.nom} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Oui',
          onPress: () => toggleBlock(user.id_user, !user.blocked),
        },
      ],
      { cancelable: true }
    );
  };

  const handleDelete = (id_user: number) => {
    Alert.alert(
      'Confirmer la suppression',
      'Supprimer cet utilisateur ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await fetch(`${API_NODE}/users/${id_user}`, {
                method: 'DELETE',
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.message || 'Erreur inconnue');
              fetchUsers();
              Platform.OS === 'android'
                ? ToastAndroid.show('Utilisateur supprimé', ToastAndroid.SHORT)
                : Alert.alert('Succès', 'Utilisateur supprimé');
            } catch (err: any) {
              Alert.alert('Erreur', err.message);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleEdit = (user: User) => {
    setSelectedUser({ ...user });
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedUser) return;
    try {
      const res = await fetch(
        `${API_NODE}/users/${selectedUser.id_user}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(selectedUser),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Échec de la mise à jour');
      setEditModalVisible(false);
      fetchUsers();
      const successMsg = data.message || 'Utilisateur mis à jour';
      Platform.OS === 'android'
        ? ToastAndroid.show(successMsg, ToastAndroid.SHORT)
        : Alert.alert('Succès', successMsg);
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    }
  };

  const handleChangeEdit = (field: keyof User, value: any) => {
    if (selectedUser) {
      setSelectedUser({ ...selectedUser, [field]: value });
    }
  };

  // --- Add handlers ---
  const handleAdd = async () => {
    try {
      const res = await fetch(`${API_NODE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: newNom,
          prenom: newPrenom,
          email: newEmail,
          password: newPassword,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur lors de l'ajout");
      // reset form
      setNewNom('');
      setNewPrenom('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('user');
      setAddModalVisible(false);
      fetchUsers();
      const successMsg = data.message || 'Utilisateur ajouté';
      Platform.OS === 'android'
        ? ToastAndroid.show(successMsg, ToastAndroid.SHORT)
        : Alert.alert('Succès', successMsg);
    } catch (err: any) {
      Alert.alert('Erreur', err.message);
    }
  };
  const getFilteredUsers = () => {
    return users.filter(user => {
      // filtre recherche nom ou prénom (insensible à la casse)
      const fullName = (user.nom + ' ' + user.prenom).toLowerCase();
      if (!fullName.includes(searchText.toLowerCase())) {
        return false;
      }
      // filtre bloqué
      if (filterBlocked === 'blocked' && !user.blocked) return false;
      if (filterBlocked === 'notBlocked' && user.blocked) return false;
      // filtre confirmé
      if (filterConfirmed === 'confirmed' && !user.confirm) return false;
      if (filterConfirmed === 'notConfirmed' && user.confirm) return false;

      return true;
    });
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Espace Admin</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setAddModalVisible(true)}
        >
          <Ionicons name="add-circle-outline" size={28} />
        </TouchableOpacity>
      </View>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Rechercher par nom ou prénom"
          value={searchText}
          onChangeText={setSearchText}
          style={styles.searchInput}
        />

        <TouchableOpacity onPress={() => setFiltersVisible(!filtersVisible)} style={styles.filterToggleBtn}>
          <Ionicons name="funnel-outline" size={28} color={filtersVisible ? 'blue' : 'black'} />
        </TouchableOpacity>
      </View>

      {filtersVisible && (
        <>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Bloqué :</Text>
            <TouchableOpacity onPress={() => setFilterBlocked('all')}>
              <Text style={[styles.filterOptionText, filterBlocked === 'all' ? styles.filterOptionSelected : styles.filterOptionUnselected]}>Tous</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFilterBlocked('blocked')}>
              <Text style={[styles.filterOptionText, filterBlocked === 'blocked' ? styles.filterOptionSelected : styles.filterOptionUnselected]}>Oui</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFilterBlocked('notBlocked')}>
              <Text style={[styles.filterOptionText, filterBlocked === 'notBlocked' ? styles.filterOptionSelected : styles.filterOptionUnselected]}>Non</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Confirmé :</Text>
            <TouchableOpacity onPress={() => setFilterConfirmed('all')}>
              <Text style={[styles.filterOptionText, filterConfirmed === 'all' ? styles.filterOptionSelected : styles.filterOptionUnselected]}>Tous</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFilterConfirmed('confirmed')}>
              <Text style={[styles.filterOptionText, filterConfirmed === 'confirmed' ? styles.filterOptionSelected : styles.filterOptionUnselected]}>Oui</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFilterConfirmed('notConfirmed')}>
              <Text style={[styles.filterOptionText, filterConfirmed === 'notConfirmed' ? styles.filterOptionSelected : styles.filterOptionUnselected]}>Non</Text>
            </TouchableOpacity>
          </View>
        </>
      )}



      {loading ? (
        <View style={styles.centered}>
          <Text>Chargement...</Text>
        </View>
      ) : (
        <FlatList
          data={getFilteredUsers()}
          keyExtractor={item => item.id_user.toString()}
          renderItem={({ item }) => (
            <View style={[styles.userItem, item.blocked ? styles.blockedUser : styles.normalUser]}>
              <Text style={styles.userText}>
                👤 {item.prenom} {item.nom}
              </Text>
              <Text style={styles.userText}>📧 {item.email}</Text>
              <Text style={styles.userText}>
                🎯 {item.role} – {item.confirm ? '✅ Confirmé' : '❌ Non confirmé'}
              </Text>

              <TouchableOpacity
                style={item.blocked ? styles.unblockBtn : styles.blockBtn}
                onPress={() => confirmBlock(item)}
              >
                <Text style={styles.blockBtnText}>
                  {item.blocked ? 'Débloquer' : 'Bloquer'}
                </Text>
              </TouchableOpacity>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => handleEdit(item)}
                >
                  <Text style={styles.editText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(item.id_user)}
                >
                  <Text style={styles.deleteText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />

      )}

      {/* Edit User Modal */}
      <Modal visible={editModalVisible} animationType="slide">
        <ScrollView contentContainerStyle={styles.modalContainer}>
          <Text style={styles.modalTitle}>Modifier l’utilisateur</Text>

          <TextInput
            style={styles.input}
            placeholder="Nom"
            value={selectedUser?.nom || ''}
            onChangeText={v => handleChangeEdit('nom', v)}
          />
          <TextInput
            style={styles.input}
            placeholder="Prénom"
            value={selectedUser?.prenom || ''}
            onChangeText={v => handleChangeEdit('prenom', v)}
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={selectedUser?.email || ''}
            onChangeText={v => handleChangeEdit('email', v)}
          />

          <Text style={styles.label}>Rôle</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedUser?.role}
              onValueChange={v => handleChangeEdit('role', v)}
            >
              <Picker.Item label="User" value="user" />
              <Picker.Item label="Admin" value="admin" />
            </Picker>
          </View>

          <View style={styles.checkboxContainer}>
            <Text style={styles.checkboxLabel}>Compte confirmé</Text>
            <Switch
              value={selectedUser?.confirm ?? false}
              onValueChange={val => handleChangeEdit('confirm', val)}
            />
          </View>

          <View style={styles.buttonRow}>
            <Button title="Enregistrer" onPress={handleSaveEdit} />
            <Button
              title="Annuler"
              color="gray"
              onPress={() => setEditModalVisible(false)}
            />
          </View>
        </ScrollView>
      </Modal>

      {/* Add User Modal */}
      <Modal visible={addModalVisible} animationType="slide">
        <ScrollView contentContainerStyle={styles.modalContainer}>
          <Text style={styles.modalTitle}>Ajouter un utilisateur</Text>

          <TextInput
            style={styles.input}
            placeholder="Nom"
            value={newNom}
            onChangeText={setNewNom}
          />
          <TextInput
            style={styles.input}
            placeholder="Prénom"
            value={newPrenom}
            onChangeText={setNewPrenom}
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={newEmail}
            onChangeText={setNewEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Mot de passe"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <Text style={styles.label}>Rôle</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={newRole}
              onValueChange={v => setNewRole(v)}
            >
              <Picker.Item label="User" value="user" />
              <Picker.Item label="Admin" value="admin" />
            </Picker>
          </View>

          <View style={styles.buttonRow}>
            <Button title="Ajouter" onPress={handleAdd} />
            <Button
              title="Annuler"
              color="gray"
              onPress={() => setAddModalVisible(false)}
            />
          </View>
        </ScrollView>
      </Modal>
    </View>
  );
};

export default GereCompte;

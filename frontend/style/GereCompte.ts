import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',  // titre à gauche, bouton à droite
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  addBtn: {
    padding: 4,           // réduit un peu la zone cliquable
    // vous pouvez aussi jouer sur marginRight si besoin
  },


  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userItem: {
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  userText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 3,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  editBtn: {
    backgroundColor: '#007bff',
    padding: 8,
    borderRadius: 5,
    marginRight: 10,
  },
  editText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  deleteBtn: {
    backgroundColor: '#dc3545',
    padding: 8,
    borderRadius: 5,
  },
  deleteText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalContainer: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    minHeight: '100%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  label: {
    marginBottom: 5,
    fontSize: 16,
    fontWeight: 'bold',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 15,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  checkboxLabel: {
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  // Boutons Bloquer et Débloquer
  blockBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#dc3545', // rouge
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  unblockBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#6c757d', // gris
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  blockBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  blockedUser: {
    backgroundColor: '#ffe6e6', // rouge clair / rose clair (flow)
    borderColor: '#ff4d4d',     // bordure rouge
  },

  normalUser: {
    backgroundColor: '#f9f9f9', // gris clair (déjà existant)
    borderColor: '#ddd',
  },
  // Styles pour la barre de recherche + bouton filtre
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 8,
    marginRight: 8,
  },

  filterToggleBtn: {
    padding: 4,
  },

  // Styles pour les lignes de filtres (bloqué, confirmé)
  filterRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  filterLabel: {
    marginRight: 8,
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },

  filterOptionText: {
    marginRight: 10,
    fontSize: 14,
  },

  filterOptionSelected: {
    color: 'blue',
    fontWeight: 'bold',
  },

  filterOptionUnselected: {
    color: 'black',
  },

});

export default styles;

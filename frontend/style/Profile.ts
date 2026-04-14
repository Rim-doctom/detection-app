// src/style/Profile.js
import { StyleSheet } from 'react-native';

const PRIMARY = '#4A90E2';
const SECONDARY = '#ffffff';
const TEXT = '#333';
const CARD_BG = '#fff';
const SHADOW = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 6,
  elevation: 8,
};

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
  },
  header: {
    backgroundColor: PRIMARY,
    paddingVertical: 20,
    alignItems: 'center',
    ...SHADOW,
  },
  headerTitle: {
    color: SECONDARY,
    fontSize: 22,
    fontWeight: '700',
  },
  card: {
    margin: 20,       // garde 20px sur les côtés et en bas
    marginTop: 110,    // augmente l'espace au-dessus à 40px
    padding: 20,
    backgroundColor: CARD_BG,
    borderRadius: 12,
    ...SHADOW,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginTop: 15,
  },
  value: {
    fontSize: 16,
    color: TEXT,
    marginTop: 4,
  },
  logoutButton: {
    marginTop: 30,
    backgroundColor: '#E94E77',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: SECONDARY,
    fontSize: 16,
    fontWeight: '600',
  },
  adminButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 25,
  },
  adminButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    backgroundColor: PRIMARY,
    borderRadius: 8,
    alignItems: 'center',
  },
  adminButtonText: {
    color: SECONDARY,
    fontSize: 14,
    fontWeight: '600',
  },
});

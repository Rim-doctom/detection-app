import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  emptyText: { color: '#fff', fontSize: 18 },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: '#111',
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumb: {
    width: SCREEN_W * 0.3,
    height: SCREEN_W * 0.3,
  },
  info: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
  },
  filename: {
    color: '#fff',
    fontWeight: 'bold',
  },
  flags: {
    color: '#fff',
  },
  date: {
    color: '#888',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: SCREEN_W,
    height: SCREEN_H,
  },
  closeIcon: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
  },
  dashboardButton: {
    backgroundColor: '#007bff',
    padding: 10,
    borderRadius: 8,
    alignSelf: 'center',
    marginVertical: 10,
  },
  dashboardButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
});

export default styles;

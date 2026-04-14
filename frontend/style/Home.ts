import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  message: { color: '#fff', textAlign: 'center', marginBottom: 12 },
  button: { backgroundColor: '#00000080', padding: 12, borderRadius: 8 },
  text: { fontSize: 18, color: '#fff' },
  leftIcon: { position: 'absolute', top: 40, left: 20, zIndex: 10 },
  rightIcon: { position: 'absolute', top: 40, right: 20, zIndex: 10 },
  camera: { flex: 1, justifyContent: 'flex-end' },
  galleryButton: {
    position: 'absolute', bottom: 32, left: 16,
    backgroundColor: '#00000080', padding: 12, borderRadius: 30,
  },
  captureButtonCentered: {
    position: 'absolute', bottom: 32, alignSelf: 'center',
    backgroundColor: '#00000080', padding: 16, borderRadius: 40,
  },
  previewContainer: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  fullscreenImage: { width: SCREEN_W, height: SCREEN_H },
  previewButtons: {
    position: 'absolute', top: 40, left: 20, right: 20,
    flexDirection: 'row', justifyContent: 'space-between',
  },
  backButton: { backgroundColor: '#00000080', padding: 10, borderRadius: 25 },
  backIcon: { fontSize: 24, color: '#fff' },
  saveButton: { backgroundColor: '#00000080', padding: 10, borderRadius: 25 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  resultText: { fontSize: 20, color: '#0f0', textAlign: 'center' },

  popup: {
    position: 'absolute', top: 50, left: 20, right: 20,
    backgroundColor: '#333', padding: 12, borderRadius: 8,
    alignItems: 'center', zIndex: 999,
  },
  popupText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  resultOverlay: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 24,
  },
});

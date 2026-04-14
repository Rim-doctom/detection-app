import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    emptyText: { color: '#444', fontSize: 18 },
    list: { padding: 16 },
    card: {
        flexDirection: 'row',
        marginBottom: 12,
        backgroundColor: '#fff',
        borderRadius: 8,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    thumb: {
        width: SCREEN_W * 0.22,
        height: SCREEN_W * 0.31,
    },
    info: {
        flex: 1,
        padding: 8,
        justifyContent: 'space-between',
    },
    filename: {
        color: '#222',
        fontWeight: 'bold',
        fontSize: 16,
    },
    flags: {
        color: '#555',
        fontSize: 14,
    },
    date: {
        color: '#888',
        fontSize: 12,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.95)',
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
    barre: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
        marginTop: 16,
    },
    searchInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 8,
        marginRight: 8,
    },
    filtersContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    filterButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: '#eee',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    filterButtonActive: {
        backgroundColor: '#007bff',
        borderColor: '#007bff',
    },
    filterText: {
        color: '#333',
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    filterTextActive: {
        color: '#fff',
    },
});

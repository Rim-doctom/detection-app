import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f2f5',
    },
    scroll: {
        alignItems: 'center',
        paddingVertical: 30,
        paddingHorizontal: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#222',
        alignSelf: 'flex-start',
        marginBottom: 20,
    },
    chartWrapper: {
        backgroundColor: '#fff',
        width: '100%',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
        marginBottom: 30,
    },
    chartAndLegend: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    legend: {
        marginLeft: 20,
        justifyContent: 'center',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    icon: {
        marginRight: 8,
    },
    colorDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        marginRight: 8,
    },
    legendText: {
        fontSize: 14,
        color: '#333',
    },
});

import { Pressable, Text, StyleSheet } from 'react-native';

export default function Buton({
    baslik,
    onPress,
    renk = '#145C50',
    disabled = false,
}) {
    return (
        <Pressable
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.buton,
                { backgroundColor: renk },
                { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
            ]}
        >
            <Text style={styles.yazi}>{baslik}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    buton: {
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginVertical: 5,
    },
    yazi: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
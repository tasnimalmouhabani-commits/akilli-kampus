import { useState, useCallback } from 'react';

import {
    View,
    Text,
    TextInput,
    Image,
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Alert,
} from 'react-native';

import {
    useRouter,
    useFocusEffect,
} from 'expo-router';

import { bildirimleriGetir } from '../utils/storage';

const KATEGORILER = [
    'Tümü',
    'Altyapı',
    'Elektrik',
    'İnternet',
    'Temizlik',
    'Donanım',
    'Diğer',
];

export default function Bildirimler() {
    const router = useRouter();

    const [bildirimler, setBildirimler] = useState([]);
    const [filtre, setFiltre] = useState('Tümü');
    const [arama, setArama] = useState('');

    useFocusEffect(
        useCallback(() => {
            let aktif = true;

            bildirimleriGetir()
                .then(veri => {
                    if (aktif) setBildirimler(veri);
                })
                .catch(() => {
                    if (aktif) Alert.alert('Kayıtlar okunamadı.');
                });

            return () => {
                aktif = false;
            };
        }, [])
    );

    const filtreliListe = bildirimler.filter(item => {

        const kategoriUygun =
            filtre === 'Tümü' ||
            item.kategori === filtre;

        const aranan =
            arama.trim().toLocaleLowerCase('tr-TR');

        const metinUygun =
            item.baslik.toLocaleLowerCase('tr-TR')
                .includes(aranan) ||
            item.aciklama.toLocaleLowerCase('tr-TR')
                .includes(aranan);

        return kategoriUygun && metinUygun;
    });

    function kartOlustur({ item }) {
        return (
            <Pressable
                style={styles.kart}
                onPress={() =>
                    router.push({
                        pathname: '/bildirim/[id]',
                        params: { id: item.id },
                    })
                }
            >

                <Image
                    source={{ uri: item.fotograf }}
                    style={styles.fotograf}
                />

                <View style={styles.kartIcerik}>

                    <Text style={styles.baslik}>
                        {item.baslik}
                    </Text>

                    <Text style={styles.kategoriYazi}>
                        {item.kategori}
                    </Text>

                    <Text numberOfLines={2}>
                        {item.aciklama}
                    </Text>

                    <Text style={styles.tarih}>
                        {new Date(item.tarih)
                            .toLocaleString('tr-TR')}
                    </Text>

                    <Text style={styles.durum}>
                        ● {item.durum}
                    </Text>

                </View>
            </Pressable>
        );
    }

    return (
        <View style={styles.container}>

            <TextInput
                style={styles.arama}
                value={arama}
                onChangeText={setArama}
                placeholder="Bildirim ara..."
            />

            <View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filtreler}
                >

                    {KATEGORILER.map(item => (
                        <Pressable
                            key={item}
                            onPress={() => setFiltre(item)}
                            style={[
                                styles.filtre,
                                filtre === item && styles.secili,
                            ]}
                        >

                            <Text style={{
                                color: filtre === item
                                    ? '#FFFFFF'
                                    : '#334155',
                            }}>
                                {item}
                            </Text>

                        </Pressable>
                    ))}

                </ScrollView>
            </View>

            <Text style={styles.sonuc}>
                {filtreliListe.length} bildirim bulundu.
            </Text>

            <FlatList
                data={filtreliListe}
                renderItem={kartOlustur}
                keyExtractor={item => item.id}
                contentContainerStyle={{
                    paddingBottom: 30,
                }}
                ListEmptyComponent={
                    <View style={styles.bos}>
                        <Text style={{ fontSize: 45 }}>📋</Text>
                        <Text>
                            Gösterilecek bildirim bulunamadı.
                        </Text>
                    </View>
                }
            />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 12,
    },
    arama: {
        padding: 14,
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#CBD5E1',
    },
    filtreler: {
        gap: 8,
    },
    filtre: {
        paddingVertical: 9,
        paddingHorizontal: 15,
        backgroundColor: '#E2E8F0',
        borderRadius: 20,
    },
    secili: {
        backgroundColor: '#145C50',
    },
    sonuc: {
        color: '#64748B',
    },
    kart: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 15,
    },
    fotograf: {
        width: '100%',
        height: 170,
    },
    kartIcerik: {
        padding: 15,
        gap: 6,
    },
    baslik: {
        fontSize: 19,
        fontWeight: 'bold',
    },
    kategoriYazi: {
        color: '#145C50',
        fontWeight: 'bold',
    },
    tarih: {
        fontSize: 12,
        color: '#64748B',
    },
    durum: {
        color: '#B7791F',
        fontWeight: 'bold',
    },
    bos: {
        alignItems: 'center',
        paddingTop: 70,
        gap: 15,
    },
});
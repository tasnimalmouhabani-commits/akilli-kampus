import { useState, useCallback } from 'react';

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';

import {
    useRouter,
    useFocusEffect,
} from 'expo-router';

import Buton from '../components/Buton';
import { bildirimleriGetir } from '../utils/storage';

export default function AnaSayfa() {
    const router = useRouter();

    const [bildirimler, setBildirimler] = useState([]);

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

    const bekleyenSayisi = bildirimler.filter(
        item => item.durum === 'Beklemede'
    ).length;

    return (
        <ScrollView contentContainerStyle={styles.container}>

            <View style={styles.banner}>
                <Text style={styles.emoji}>🎓</Text>

                <Text style={styles.baslik}>
                    Akıllı Kampüs
                </Text>

                <Text style={styles.altBaslik}>
                    Daha iyi bir kampüs için sorunları bildir.
                </Text>
            </View>

            <View style={styles.istatistikler}>

                <View style={styles.kart}>
                    <Text style={styles.sayi}>
                        {bildirimler.length}
                    </Text>
                    <Text>Toplam Bildirim</Text>
                </View>

                <View style={styles.kart}>
                    <Text style={styles.sayi}>
                        {bekleyenSayisi}
                    </Text>
                    <Text>Bekleyen</Text>
                </View>

            </View>

            <Buton
                baslik="📷 Yeni Bildirim Oluştur"
                onPress={() => router.push('/yeni-bildirim')}
            />

            <Buton
                baslik="📋 Bildirimlerim"
                renk="#334155"
                onPress={() => router.push('/bildirimler')}
            />

            <View style={styles.bilgi}>
                <Text style={styles.bilgiBaslik}>
                    Nasıl kullanılır?
                </Text>

                <Text>1. Kampüsteki sorunu fotoğrafla.</Text>
                <Text>2. Sorunun açıklamasını yaz.</Text>
                <Text>3. Cihazın konumunu al.</Text>
                <Text>4. Bildirimini kaydet.</Text>
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        gap: 15,
        paddingBottom: 40,
    },
    banner: {
        backgroundColor: '#145C50',
        padding: 25,
        borderRadius: 18,
    },
    emoji: {
        fontSize: 40,
    },
    baslik: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    altBaslik: {
        color: '#DDEFEA',
        marginTop: 10,
        fontSize: 15,
    },
    istatistikler: {
        flexDirection: 'row',
        gap: 12,
    },
    kart: {
        flex: 1,
        padding: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        alignItems: 'center',
    },
    sayi: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#145C50',
    },
    bilgi: {
        padding: 20,
        gap: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
    },
    bilgiBaslik: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
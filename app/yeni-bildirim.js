import { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    Image,
    ScrollView,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';

import { useRouter } from 'expo-router';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';

import Buton from '../components/Buton';

import {
    fotografKaydet,
    bildirimKaydet,
} from '../utils/storage';

const KATEGORILER = [
    'Altyapı',
    'Elektrik',
    'İnternet',
    'Temizlik',
    'Donanım',
    'Diğer',
];

export default function YeniBildirim() {
    const router = useRouter();

    const [baslik, setBaslik] = useState('');
    const [aciklama, setAciklama] = useState('');
    const [kategori, setKategori] = useState('Altyapı');
    const [fotograf, setFotograf] = useState(null);
    const [konum, setKonum] = useState(null);
    const [adres, setAdres] = useState('');
    const [konumYukleniyor, setKonumYukleniyor] =
        useState(false);
    const [kaydediliyor, setKaydediliyor] =
        useState(false);

    // 1. Kamera ile fotoğraf çekme

    async function fotografCek() {
        try {
            const izin =
                await ImagePicker.requestCameraPermissionsAsync();

            if (!izin.granted) {
                Alert.alert(
                    'İzin gerekli',
                    'Kamera erişimine izin vermelisiniz.'
                );
                return;
            }

            const sonuc = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.6,
            });

            if (!sonuc.canceled) {
                setFotograf(sonuc.assets[0].uri);
            }

        } catch (hata) {
            Alert.alert('Hata', 'Kamera açılamadı.');
        }
    }

    // 2. Galeriden fotoğraf seçme

    async function galeridenSec() {
        try {
            const sonuc =
                await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ['images'],
                    allowsEditing: true,
                    quality: 0.6,
                });

            if (!sonuc.canceled) {
                setFotograf(sonuc.assets[0].uri);
            }

        } catch (hata) {
            Alert.alert('Hata', 'Galeri açılamadı.');
        }
    }

    // 3. Mevcut konumu alma

    async function konumAl() {
        setKonumYukleniyor(true);

        try {
            const izin =
                await Location.requestForegroundPermissionsAsync();

            if (!izin.granted) {
                Alert.alert(
                    'İzin gerekli',
                    'Konum erişimine izin vermelisiniz.'
                );
                return;
            }

            const servisAcik =
                await Location.hasServicesEnabledAsync();

            if (!servisAcik) {
                Alert.alert(
                    'Konum kapalı',
                    'Cihazın konum servisini açınız.'
                );
                return;
            }

            const sonuc =
                await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });

            const koordinatlar = {
                latitude: sonuc.coords.latitude,
                longitude: sonuc.coords.longitude,
            };

            setKonum(koordinatlar);
            setAdres('');

            // Koordinatları adres bilgisine dönüştür

            try {
                const adresler =
                    await Location.reverseGeocodeAsync(
                        koordinatlar
                    );

                if (adresler.length > 0) {
                    const a = adresler[0];

                    const adresMetni = [
                        a.street,
                        a.district,
                        a.city || a.subregion,
                        a.region,
                        a.country,
                    ]
                        .filter(Boolean)
                        .join(', ');

                    setAdres(adresMetni);
                }

            } catch (hata) {
                setAdres('Adres bilgisi alınamadı.');
            }

        } catch (hata) {
            Alert.alert('Hata', 'Konum alınamadı.');

        } finally {
            setKonumYukleniyor(false);
        }
    }

    // 4. Bildirimi kaydetme

    async function kaydet() {
        if (kaydediliyor) return;

        if (!baslik.trim() || !aciklama.trim()) {
            Alert.alert(
                'Eksik bilgi',
                'Başlık ve açıklama giriniz.'
            );
            return;
        }

        if (!fotograf) {
            Alert.alert(
                'Eksik bilgi',
                'Fotoğraf ekleyiniz.'
            );
            return;
        }

        if (!konum) {
            Alert.alert(
                'Eksik bilgi',
                'Konum bilgisi alınız.'
            );
            return;
        }

        setKaydediliyor(true);

        try {
            const id = Date.now().toString();

            const kaliciFotograf =
                await fotografKaydet(fotograf, id);

            const yeniBildirim = {
                id: id,
                baslik: baslik.trim(),
                aciklama: aciklama.trim(),
                kategori: kategori,
                fotograf: kaliciFotograf,
                konum: konum,
                adres: adres,
                tarih: new Date().toISOString(),
                durum: 'Beklemede',
            };

            await bildirimKaydet(yeniBildirim);

            // Titreşim ile geri bildirim

            try {
                await Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Success
                );
            } catch (hata) {
                console.log('Haptics kullanılamadı.');
            }

            Alert.alert(
                'Başarılı',
                'Bildiriminiz kaydedildi.',
                [
                    {
                        text: 'Tamam',
                        onPress: () =>
                            router.replace('/bildirimler'),
                    },
                ]
            );

        } catch (hata) {
            Alert.alert(
                'Hata',
                'Bildirim kaydedilemedi.'
            );

        } finally {
            setKaydediliyor(false);
        }
    }

    // 5. Sayfanın arayüzü

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            <Text style={styles.etiket}>
                Sorunun fotoğrafı
            </Text>

            {fotograf ? (
                <Image
                    source={{ uri: fotograf }}
                    style={styles.fotograf}
                />
            ) : (
                <View style={styles.fotografBos}>
                    <Text style={{ fontSize: 45 }}>📷</Text>
                    <Text>Henüz fotoğraf eklenmedi.</Text>
                </View>
            )}

            <View style={styles.satir}>

                <View style={{ flex: 1 }}>
                    <Buton
                        baslik="Kamera"
                        onPress={fotografCek}
                        disabled={kaydediliyor}
                    />
                </View>

                <View style={{ flex: 1 }}>
                    <Buton
                        baslik="Galeri"
                        renk="#475569"
                        onPress={galeridenSec}
                        disabled={kaydediliyor}
                    />
                </View>

            </View>

            <Text style={styles.etiket}>
                Sorun başlığı
            </Text>

            <TextInput
                style={styles.input}
                placeholder="Örn: Kaldırım arızası"
                value={baslik}
                onChangeText={setBaslik}
            />

            <Text style={styles.etiket}>
                Sorun kategorisi
            </Text>

            <View style={styles.kategoriler}>

                {KATEGORILER.map(item => (
                    <Pressable
                        key={item}
                        onPress={() => setKategori(item)}
                        style={[
                            styles.kategori,
                            kategori === item &&
                                styles.seciliKategori,
                        ]}
                    >
                        <Text
                            style={{
                                color: kategori === item
                                    ? '#FFFFFF'
                                    : '#334155',
                            }}
                        >
                            {item}
                        </Text>
                    </Pressable>
                ))}

            </View>

            <Text style={styles.etiket}>
                Açıklama
            </Text>

            <TextInput
                style={[styles.input, styles.aciklama]}
                placeholder="Sorunu ayrıntılı olarak açıklayınız."
                value={aciklama}
                onChangeText={setAciklama}
                multiline
            />

            <Text style={styles.etiket}>
                Konum bilgisi
            </Text>

            <Buton
                baslik={
                    konumYukleniyor
                        ? 'Konum alınıyor...'
                        : '📍 Mevcut Konumumu Al'
                }
                onPress={konumAl}
                disabled={konumYukleniyor || kaydediliyor}
            />

            {konumYukleniyor && (
                <ActivityIndicator
                    size="large"
                    color="#145C50"
                />
            )}

            {konum && (
                <View style={styles.konumKart}>

                    <Text style={styles.konumBaslik}>
                        ✓ Konum alındı
                    </Text>

                    <Text>
                        Enlem: {konum.latitude.toFixed(6)}
                    </Text>

                    <Text>
                        Boylam: {konum.longitude.toFixed(6)}
                    </Text>

                    <Text>
                        Adres: {adres || 'Adres bulunamadı.'}
                    </Text>

                </View>
            )}

            <Buton
                baslik={
                    kaydediliyor
                        ? 'Kaydediliyor...'
                        : 'Bildirimi Kaydet'
                }
                onPress={kaydet}
                disabled={kaydediliyor || konumYukleniyor}
            />

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        gap: 10,
        paddingBottom: 40,
    },
    etiket: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#334155',
        marginTop: 5,
    },
    fotograf: {
        width: '100%',
        height: 210,
        borderRadius: 12,
    },
    fotografBos: {
        height: 180,
        borderRadius: 12,
        backgroundColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    satir: {
        flexDirection: 'row',
        gap: 10,
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
    },
    aciklama: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    kategoriler: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    kategori: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#E2E8F0',
        borderRadius: 20,
    },
    seciliKategori: {
        backgroundColor: '#145C50',
    },
    konumKart: {
        padding: 15,
        backgroundColor: '#DCEFE7',
        borderRadius: 10,
        gap: 6,
    },
    konumBaslik: {
        fontWeight: 'bold',
        color: '#145C50',
    },
});
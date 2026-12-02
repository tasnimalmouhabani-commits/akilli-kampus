import { Stack } from 'expo-router';

export default function RootLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: '#145C50',
                },
                headerTintColor: '#FFFFFF',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
                contentStyle: {
                    backgroundColor: '#F1F5F9',
                },
            }}
        >
            <Stack.Screen
                name="index"
                options={{ title: 'Akıllı Kampüs' }}
            />

            <Stack.Screen
                name="yeni-bildirim"
                options={{ title: 'Yeni Bildirim' }}
            />

            <Stack.Screen
                name="bildirimler"
                options={{ title: 'Bildirimlerim' }}
            />

            <Stack.Screen
                name="bildirim/[id]"
                options={{ title: 'Bildirim Detayı' }}
            />
        </Stack>
    );
}
// app/_layout.jsx
import { Stack } from 'expo-router';
import { UserProvider } from '../context/UserContext';
import '../global.css';

export default function RootLayout() {
  return (
    <UserProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(protected)" />
      </Stack>
    </UserProvider>
  );
}
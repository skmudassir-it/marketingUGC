import React from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Linking from 'expo-linking';
import { Home, List, User } from 'lucide-react-native';

import { useAuthStore } from '../store/useAuthStore';
import { HomeScreen } from '../screens/HomeScreen';
import { ExampleListScreen } from '../screens/ExampleListScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { useTheme } from '../hooks/useTheme';
import { SplashScreen } from '../screens/SplashScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const prefix = Linking.createURL('/');

const linking: LinkingOptions<any> = {
    prefixes: [prefix],
    config: {
        screens: {
            Main: {
                screens: {
                    Home: 'home',
                    List: 'list',
                },
            },
            Auth: {
                screens: {
                    Login: 'login',
                },
            },
        },
    },
};

const MainTabNavigator = () => {
    const { colors, isDark } = useTheme();
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.background,
                    borderTopColor: isDark ? '#333' : '#eee',
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: 'gray',
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="List"
                component={ExampleListScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <List color={color} size={size} />,
                }}
            />
        </Tab.Navigator>
    );
};

const AuthStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
    );
};

export const RootNavigator = () => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const [showSplash, setShowSplash] = React.useState(true);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            setShowSplash(false);
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    if (showSplash) {
        return <SplashScreen />;
    }

    return (
        <NavigationContainer linking={linking}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {isAuthenticated ? (
                    <Stack.Screen name="Main" component={MainTabNavigator} />
                ) : (
                    <Stack.Screen name="Auth" component={AuthStack} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

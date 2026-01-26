import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useTheme } from '../hooks/useTheme';

interface Post {
    id: number;
    title: string;
    body: string;
}

const fetchPosts = async () => {
    const { data } = await axios.get('https://jsonplaceholder.typicode.com/posts');
    return data as Post[];
};

export const ExampleListScreen = () => {
    const { colors, isDark } = useTheme();
    const { data, isLoading, error } = useQuery({ queryKey: ['posts'], queryFn: fetchPosts });

    if (isLoading) {
        return (
            <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View className="flex-1 justify-center items-center">
                <Text style={{ color: colors.text }}>Error loading data</Text>
            </View>
        );
    }

    return (
        <View className="flex-1" style={{ backgroundColor: colors.background }}>
            <FlashList
                data={data}
                // @ts-ignore
                estimatedItemSize={100}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <Text className="text-lg font-bold mb-1" style={{ color: colors.text }}>
                            {item.title}
                        </Text>
                        <Text className="text-gray-600 dark:text-gray-400">
                            {item.body.substring(0, 100)}...
                        </Text>
                    </View>
                )}
            />
        </View>
    );
};

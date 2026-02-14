import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, ScrollView, Platform, Dimensions } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import axios from 'axios';
import '../../global.css';
import { API_URL } from '../../constants/Config';
import { FontAwesome5 } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function Login() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        if (!identifier || !password) {
            Alert.alert('Error', 'Please enter email/phone and password');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(`${API_URL}/auth/login`, { identifier, password });
            const { token, user } = response.data;

            await signIn(token, user);
            router.replace('/(tabs)');
        } catch (error: any) {
            console.error(error);
            Alert.alert('Login Failed', error.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient
            colors={['#1E293B', '#0F172A']}
            style={{ flex: 1 }}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="items-center mb-10">
                        <View className="w-20 h-20 bg-emerald-500 rounded-3xl items-center justify-center shadow-lg shadow-emerald-500/50">
                            <FontAwesome5 name="parking" size={40} color="white" />
                        </View>
                        <Text className="text-3xl font-bold mt-6 text-white text-center">Smart Parking</Text>
                        <Text className="text-slate-400 mt-2 text-center text-lg">Find your spot in seconds</Text>
                    </View>

                    <View
                        className="bg-slate-800/50 rounded-3xl p-6 border border-slate-700 shadow-xl"
                        style={{ overflow: 'hidden' }}
                    >
                        <Text className="text-white text-xl font-semibold mb-6">Welcome Back</Text>

                        <View className="mb-5">
                            <Text className="text-slate-400 mb-2 ml-1 text-sm font-medium">Email or Phone</Text>
                            <View className="flex-row items-center bg-slate-900/50 rounded-2xl border border-slate-700 px-4 py-1">
                                <FontAwesome5 name="user" size={16} color="#94A3B8" />
                                <TextInput
                                    className="flex-1 p-3 text-white text-base"
                                    placeholder="Enter details"
                                    placeholderTextColor="#64748B"
                                    keyboardType="email-address"
                                    value={identifier}
                                    onChangeText={setIdentifier}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View className="mb-8">
                            <Text className="text-slate-400 mb-2 ml-1 text-sm font-medium">Password</Text>
                            <View className="flex-row items-center bg-slate-900/50 rounded-2xl border border-slate-700 px-4 py-1">
                                <FontAwesome5 name="lock" size={16} color="#94A3B8" />
                                <TextInput
                                    className="flex-1 p-3 text-white text-base"
                                    placeholder="Enter password"
                                    placeholderTextColor="#64748B"
                                    secureTextEntry
                                    value={password}
                                    onChangeText={setPassword}
                                    autoCapitalize="none"
                                />
                            </View>
                            <TouchableOpacity className="mt-2 items-end">
                                <Text className="text-emerald-400 text-sm font-medium">Forgot Password?</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            <LinearGradient
                                colors={['#10B981', '#059669']}
                                className={`rounded-2xl p-4 items-center shadow-lg shadow-emerald-500/30 ${loading ? 'opacity-70' : ''}`}
                            >
                                <Text className="text-white font-bold text-lg">
                                    {loading ? 'Logging in...' : 'Sign In'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <View className="flex-row justify-center mt-8">
                            <Text className="text-slate-400">Don't have an account? </Text>
                            <Link href="/register" asChild>
                                <TouchableOpacity>
                                    <Text className="text-emerald-400 font-bold">Register Now</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

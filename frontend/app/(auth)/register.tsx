import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import '../../global.css';
import { API_URL } from '../../constants/Config';
import { FontAwesome5 } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async () => {
        if (!name || !phone || !password) {
            Alert.alert('Error', 'Please fill in all required fields (Name, Phone, Password)');
            return;
        }

        setLoading(true);
        try {
            await axios.post(`${API_URL}/auth/register`, {
                name,
                email,
                phone_number: phone,
                password
            });
            Alert.alert('Success', 'Account created successfully! Please login.');
            router.replace('/(auth)/login');
        } catch (error: any) {
            console.error(error);
            Alert.alert('Registration Failed', error.response?.data?.error || 'Something went wrong');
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
                    contentContainerStyle={{ flexGrow: 1, padding: 24 }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="items-center mt-8 mb-10">
                        <View className="w-16 h-16 bg-emerald-500 rounded-2xl items-center justify-center shadow-lg shadow-emerald-500/50">
                            <FontAwesome5 name="user-plus" size={30} color="white" />
                        </View>
                        <Text className="text-3xl font-bold mt-4 text-white text-center">Create Account</Text>
                        <Text className="text-slate-400 mt-2 text-center text-base">Join the Smart Parking community</Text>
                    </View>

                    <View className="bg-slate-800/50 rounded-3xl p-6 border border-slate-700 shadow-xl">
                        <View className="mb-4">
                            <Text className="text-slate-400 mb-2 ml-1 text-sm font-medium">Full Name *</Text>
                            <View className="flex-row items-center bg-slate-900/50 rounded-2xl border border-slate-700 px-4 py-1">
                                <FontAwesome5 name="user" size={16} color="#94A3B8" />
                                <TextInput
                                    className="flex-1 p-3 text-white text-base"
                                    placeholder="Enter your name"
                                    placeholderTextColor="#64748B"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

                        <View className="mb-4">
                            <Text className="text-slate-400 mb-2 ml-1 text-sm font-medium">Email Address</Text>
                            <View className="flex-row items-center bg-slate-900/50 rounded-2xl border border-slate-700 px-4 py-1">
                                <FontAwesome5 name="envelope" size={16} color="#94A3B8" />
                                <TextInput
                                    className="flex-1 p-3 text-white text-base"
                                    placeholder="Enter email (optional)"
                                    placeholderTextColor="#64748B"
                                    keyboardType="email-address"
                                    value={email}
                                    onChangeText={setEmail}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View className="mb-4">
                            <Text className="text-slate-400 mb-2 ml-1 text-sm font-medium">Phone Number *</Text>
                            <View className="flex-row items-center bg-slate-900/50 rounded-2xl border border-slate-700 px-4 py-1">
                                <FontAwesome5 name="phone" size={16} color="#94A3B8" />
                                <TextInput
                                    className="flex-1 p-3 text-white text-base"
                                    placeholder="Enter phone number"
                                    placeholderTextColor="#64748B"
                                    keyboardType="phone-pad"
                                    value={phone}
                                    onChangeText={setPhone}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View className="mb-8">
                            <Text className="text-slate-400 mb-2 ml-1 text-sm font-medium">Password *</Text>
                            <View className="flex-row items-center bg-slate-900/50 rounded-2xl border border-slate-700 px-4 py-1">
                                <FontAwesome5 name="lock" size={16} color="#94A3B8" />
                                <TextInput
                                    className="flex-1 p-3 text-white text-base"
                                    placeholder="Create password"
                                    placeholderTextColor="#64748B"
                                    secureTextEntry
                                    value={password}
                                    onChangeText={setPassword}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            <LinearGradient
                                colors={['#10B981', '#059669']}
                                className={`rounded-2xl p-4 items-center shadow-lg shadow-emerald-500/30 ${loading ? 'opacity-70' : ''}`}
                            >
                                <Text className="text-white font-bold text-lg">
                                    {loading ? 'Creating Account...' : 'Register'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <View className="flex-row justify-center mt-8">
                            <Text className="text-slate-400">Already have an account? </Text>
                            <Link href="/login" asChild>
                                <TouchableOpacity>
                                    <Text className="text-emerald-400 font-bold">Sign In</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

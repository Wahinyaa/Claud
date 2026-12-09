
import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  surface: '#FFFFFF',
  teal: '#5B47E0',
  muted: '#A19DB2',
  border: '#ECE9F3',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.teal,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarHideOnKeyboard: false,
        tabBarStyle: {
          display: 'flex',
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 12,
          marginHorizontal: 14,
          backgroundColor: COLORS.surface,
          borderTopWidth: 0,
          borderRadius: 24,
          height: 64,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 12,
          shadowColor: '#2B1F86',
          shadowOpacity: 0.12,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="readiness"
        options={{
          title: 'Readiness',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="trending-up-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

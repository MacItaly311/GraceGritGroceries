
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import FloatingTabBar from '@/components/FloatingTabBar';
import { colors } from '@/styles/commonStyles';

export default function TabLayout() {
  if (Platform.OS === 'ios') {
    return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
        }}
      >
        <Tabs.Screen
          name="(home)"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => <></>,
          }}
        />
        <Tabs.Screen
          name="pantry"
          options={{
            title: 'Pantry',
            tabBarIcon: ({ color }) => <></>,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => <></>,
          }}
        />
      </Tabs>
    );
  }

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
        }}
        tabBar={() => (
          <FloatingTabBar
            tabs={[
              {
                route: '/(tabs)/(home)',
                label: 'Home',
                icon: 'house.fill',
              },
              {
                route: '/(tabs)/pantry',
                label: 'Pantry',
                icon: 'archivebox.fill',
              },
              {
                route: '/(tabs)/profile',
                label: 'Profile',
                icon: 'person.fill',
              },
            ]}
          />
        )}
      >
        <Tabs.Screen name="(home)" />
        <Tabs.Screen name="pantry" />
        <Tabs.Screen name="profile" />
      </Tabs>
    </>
  );
}

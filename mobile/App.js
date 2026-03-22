import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import DashboardScreen from './src/screens/DashboardScreen';
import LiveViewScreen from './src/screens/LiveViewScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const tabConfig = {
  Dashboard: { icon: 'grid', iconFocused: 'grid' },
  'Live View': { icon: 'videocam-outline', iconFocused: 'videocam' },
  Insights: { icon: 'bar-chart-outline', iconFocused: 'bar-chart' },
  Alerts: { icon: 'notifications-outline', iconFocused: 'notifications' },
  Settings: { icon: 'settings-outline', iconFocused: 'settings' },
};

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
            const config = tabConfig[route.name];
            return (
              <Ionicons
                name={focused ? config.iconFocused : config.icon}
                size={22}
                color={color}
              />
            );
          },
          tabBarActiveTintColor: '#1a9fff',
          tabBarInactiveTintColor: '#5a6374',
          tabBarStyle: {
            backgroundColor: '#141929',
            borderTopColor: '#252b3d',
            borderTopWidth: 1,
            height: 85,
            paddingTop: 8,
            paddingBottom: 28,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
          },
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Live View" component={LiveViewScreen} />
        <Tab.Screen name="Insights" component={InsightsScreen} />
        <Tab.Screen name="Alerts" component={AlertsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

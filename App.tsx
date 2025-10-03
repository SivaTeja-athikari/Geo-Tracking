import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DashboardScreen } from './src/screens/DashboardScreen';
import DataScreen from './src/screens/DataScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';

const Tab = createBottomTabNavigator();

const App = () => {
  return (
    <>
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#1F2937',
            paddingBottom: 6,
            height: 64,
            borderTopColor: '#374151',
          },
          tabBarActiveTintColor: '#60A5FA',
          tabBarInactiveTintColor: '#9CA3AF',
          tabBarIcon: ({ color, size }) => {
            let iconName = '';
            if (route.name === 'Dashboard') iconName = 'crosshairs-gps';
            else if (route.name === 'Data') iconName = 'database';
            else if (route.name === 'Settings') iconName = 'cog-outline';
            return <Icon name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Data" component={DataScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
     <Toast />
    </>
  );
};

export default App;

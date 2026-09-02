import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from '@expo/vector-icons/MaterialIcons';

import { useAuthStore } from '../store/authStore';
import { colors } from '../utils/colors';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AssignmentsScreen from '../screens/AssignmentsScreen';
import DistributionScreen from '../screens/DistributionScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MyDrugsScreen from '../screens/MyDrugsScreen';
import AssignmentDetailScreen from '../screens/AssignmentDetailScreen';
import DistributionForm from '../screens/DistributionForm';
import AddBeneficiaryScreen from '../screens/AddBeneficiaryScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName = '';
                    if (route.name === 'Dashboard') iconName = 'dashboard';
                    else if (route.name === 'Assignments') iconName = 'assignment';
                    else if (route.name === 'MyDrugs') iconName = 'medication';
                    else if (route.name === 'Distribution') iconName = 'local-shipping';
                    else if (route.name === 'Profile') iconName = 'person';
                    return <Icon name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.gray,
                headerStyle: {
                    backgroundColor: colors.primary,
                },
                headerTintColor: colors.white,
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            })}
        >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="MyDrugs" component={MyDrugsScreen} options={{ title: 'My Drugs' }} />
            <Tab.Screen name="Assignments" component={AssignmentsScreen} />
            <Tab.Screen name="Distribution" component={DistributionScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

// Stack navigator that wraps the tab navigator and extra screens
const MainStackNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.primary,
                },
                headerTintColor: colors.white,
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />
            <Stack.Screen name="AssignmentDetail" component={AssignmentDetailScreen} options={{ title: 'Assignment Details' }} />
            <Stack.Screen name="DistributionForm" component={DistributionForm} options={{ title: 'Record Distribution' }} />
            <Stack.Screen name="AddBeneficiary" component={AddBeneficiaryScreen} options={{ title: 'Add Beneficiary' }} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Change Password' }} />
        </Stack.Navigator>
    );
};

export const AppNavigator = () => {
    const { isAuthenticated, isLoading } = useAuthStore();

    if (isLoading) {
        return null;
    }

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {!isAuthenticated ? (
                <Stack.Screen name="Login" component={LoginScreen} />
            ) : (
                <Stack.Screen name="Main" component={MainStackNavigator} />
            )}
        </Stack.Navigator>
    );
};
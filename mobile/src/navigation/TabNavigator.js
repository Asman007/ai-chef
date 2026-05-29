import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { COLORS } from '../theme';
import DashboardScreen from '../screens/DashboardScreen';
import ScannerScreen from '../screens/ScannerScreen';
import InventoryScreen from '../screens/InventoryScreen';
import RecipeScreen from '../screens/RecipeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Home, ScanEye, Refrigerator, Utensils, User } from 'lucide-react-native';

const Tab = createBottomTabNavigator();

export default function TabNavigator({ inventory, setInventory, geminiApiKey, setGeminiApiKey, handleImportItems, userProfile, setUserProfile, scanHistory, showToast }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.accentEmerald,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: '#0b0f19',
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: 6,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        }
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} />,
        }}
      >
        {(props) => (
          <DashboardScreen 
            {...props} 
            inventory={inventory} 
            userProfile={userProfile} 
            scanHistory={scanHistory} 
            showToast={showToast}
          />
        )}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Scan" 
        options={{
          tabBarLabel: 'Scan',
          tabBarIcon: ({ color, size }) => <ScanEye size={size - 2} color={color} />,
        }}
      >
        {(props) => (
          <ScannerScreen 
            {...props} 
            onImportItems={handleImportItems} 
            geminiApiKey={geminiApiKey} 
            showToast={showToast}
          />
        )}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Fridge" 
        options={{
          tabBarLabel: 'Fridge',
          tabBarIcon: ({ color, size }) => <Refrigerator size={size - 2} color={color} />,
        }}
      >
        {(props) => (
          <InventoryScreen 
            {...props} 
            inventory={inventory} 
            setInventory={setInventory} 
            showToast={showToast}
          />
        )}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Recipes" 
        options={{
          tabBarLabel: 'Chef',
          tabBarIcon: ({ color, size }) => <Utensils size={size - 2} color={color} />,
        }}
      >
        {(props) => (
          <RecipeScreen 
            {...props} 
            inventory={inventory} 
            geminiApiKey={geminiApiKey} 
            userProfile={userProfile} 
            showToast={showToast}
          />
        )}
      </Tab.Screen>

      <Tab.Screen 
        name="Profile" 
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size - 2} color={color} />,
        }}
      >
        {(props) => (
          <ProfileScreen 
            {...props} 
            userProfile={userProfile} 
            setUserProfile={setUserProfile} 
            showToast={showToast}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

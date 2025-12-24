import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Menu } from './src/screens/Menu';
import { Cart } from './src/screens/Cart';
import { Profile } from './src/screens/Profile';
import { Orders } from './src/screens/Orders';

const Tab = createBottomTabNavigator();
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#FF6B00',
            tabBarInactiveTintColor: '#999',
          }}
        >
          <Tab.Screen 
            name="Menu" 
            component={Menu}
            options={{ title: 'Меню' }}
          />
          <Tab.Screen 
            name="Orders" 
            component={Orders}
            options={{ title: 'Заказы' }}
          />
          <Tab.Screen 
            name="Cart" 
            component={Cart}
            options={{ title: 'Корзина' }}
          />
          <Tab.Screen 
            name="Profile" 
            component={Profile}
            options={{ title: 'Профиль' }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}

import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Orders } from './src/screens/Orders';
import { OrderDetails } from './src/screens/OrderDetails';

const Stack = createStackNavigator();
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="Orders">
          <Stack.Screen 
            name="Orders" 
            component={Orders}
            options={{ title: 'Заказы на доставку' }}
          />
          <Stack.Screen 
            name="OrderDetails" 
            component={OrderDetails}
            options={{ title: 'Детали заказа' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}

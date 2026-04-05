import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import HomeScreen from './app/index';
import ScannerScreen from './app/scanner';
import ItemDetailScreen from './app/item/ItemDetailScreen';
import AddItemScreen from './app/item/AddItemScreen';
import EditItemScreen from './app/item/EditItemScreen';

export type RootStackParamList = {
  Home: undefined;
  Scanner: undefined;
  ItemDetail: { code: string };
  AddItem: undefined;
  EditItem: { code: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={({ navigation }) => ({
            title: 'Inventory',
            headerRight: () => (
              <TouchableOpacity onPress={() => navigation.navigate('AddItem')}>
                <Text style={styles.addButton}>+ Add</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen
          name="Scanner"
          component={ScannerScreen}
          options={{ title: 'Scan Item' }}
        />
        <Stack.Screen
          name="ItemDetail"
          component={ItemDetailScreen}
          options={({ route }) => ({ title: route.params.code })}
        />
        <Stack.Screen
          name="AddItem"
          component={AddItemScreen}
          options={{ title: 'Add Item' }}
        />
        <Stack.Screen
          name="EditItem"
          component={EditItemScreen}
          options={{ title: 'Edit Item' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  addButton: {
    color: '#1a73e8',
    fontWeight: '600',
    fontSize: 16,
  },
});

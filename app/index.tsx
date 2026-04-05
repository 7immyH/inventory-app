import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase, type InventoryItem } from '../lib/supabase';
import type { RootStackParamList } from '../App';

type HomeNav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type Section = { title: string; data: InventoryItem[] };

function groupByType(items: InventoryItem[]): Section[] {
  const map: Record<string, InventoryItem[]> = {};
  for (const item of items) {
    if (!map[item.type]) map[item.type] = [];
    map[item.type].push(item);
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([title, data]) => ({ title, data }));
}

export default function HomeScreen() {
  const navigation = useNavigation<HomeNav>();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAll() {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .order('code');
      if (error) {
        setError(error.message);
      } else {
        setItems(data ?? []);
      }
      setLoading(false);
    }
    fetchAll();
  }, []);

  const filtered = query.trim()
    ? items.filter(
        (i) =>
          i.code.toLowerCase().includes(query.toLowerCase()) ||
          i.label.toLowerCase().includes(query.toLowerCase())
      )
    : items;

  const sections = groupByType(filtered);

  const renderItem = useCallback(
    ({ item }: { item: InventoryItem }) => (
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate('ItemDetail', { code: item.code })}
        activeOpacity={0.7}
      >
        <Text style={styles.rowCode}>{item.code}</Text>
        <Text style={styles.rowLabel}>{item.label}</Text>
        {item.condition && (
          <Text style={styles.rowCondition}>{item.condition}</Text>
        )}
      </TouchableOpacity>
    ),
    [navigation]
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchBar}
        placeholder="Search code or label…"
        placeholderTextColor="#aaa"
        value={query}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
        autoCorrect={false}
      />

      {loading && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      )}

      {error && (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!loading && !error && (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionCount}>{section.data.length}</Text>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptyText}>No items found</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled
        />
      )}

      <TouchableOpacity
        style={styles.scanFab}
        onPress={() => navigation.navigate('Scanner')}
        activeOpacity={0.85}
      >
        <Text style={styles.scanFabText}>Scan QR</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    margin: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    fontSize: 15,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
    color: '#111',
  },
  listContent: {
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#ececec',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionCount: {
    fontSize: 12,
    color: '#999',
  },
  row: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  rowCode: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#888',
    marginBottom: 2,
  },
  rowLabel: {
    fontSize: 15,
    color: '#111',
    fontWeight: '500',
  },
  rowCondition: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    color: '#aaa',
    fontSize: 15,
  },
  errorText: {
    color: '#c00',
    fontSize: 14,
    textAlign: 'center',
  },
  scanFab: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    backgroundColor: '#1a73e8',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 4,
  },
  scanFabText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});

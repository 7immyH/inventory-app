import { useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase, type InventoryItem } from '../../lib/supabase';
import type { RootStackParamList } from '../../App';

type ItemDetailRoute = RouteProp<RootStackParamList, 'ItemDetail'>;
type ItemDetailNav = NativeStackNavigationProp<RootStackParamList, 'ItemDetail'>;

const CONDITION_COLOR: Record<string, string> = {
  New: '#2e7d32',
  Good: '#1565c0',
  Worn: '#e65100',
  Faulty: '#b71c1c',
};

export default function ItemDetailScreen() {
  const { params } = useRoute<ItemDetailRoute>();
  const navigation = useNavigation<ItemDetailNav>();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate('EditItem', { code: params.code })}>
          <Text style={styles.editButton}>Edit</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, params.code]);

  useEffect(() => {
    async function fetchItem() {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .eq('code', params.code)
        .single();

      if (error) {
        setError(error.message);
      } else {
        setItem(data);
      }
      setLoading(false);
    }
    fetchItem();
  }, [params.code]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !item) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorCode}>{params.code}</Text>
        <Text style={styles.errorText}>{error ?? 'Item not found'}</Text>
      </View>
    );
  }

  const conditionColor = CONDITION_COLOR[item.condition ?? ''] ?? '#666';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.code}>{item.code}</Text>
        <Text style={styles.label}>{item.label}</Text>
      </View>

      {item.condition && (
        <View style={[styles.badge, { backgroundColor: conditionColor }]}>
          <Text style={styles.badgeText}>{item.condition}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Row label="Type" value={item.type} />
        <Row label="Subtype" value={item.subtype} />
        {item.spec && <Row label="Spec" value={item.spec} />}
        {item.length_ft != null && (
          <Row label="Length" value={`${item.length_ft} ft`} />
        )}
        {item.location && <Row label="Location" value={item.location} />}
        {item.assigned_to && <Row label="Assigned to" value={item.assigned_to} />}
        {item.notes && <Row label="Notes" value={item.notes} />}
      </View>

      <View style={styles.qrContainer}>
        <Text style={styles.qrLabel}>QR Code</Text>
        <QRCode value={item.code} size={180} />
        <Text style={styles.qrCode}>{item.code}</Text>
      </View>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f5f5f5',
  },
  header: {
    marginBottom: 12,
  },
  code: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#888',
    marginBottom: 4,
  },
  label: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 16,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  rowLabel: {
    fontSize: 14,
    color: '#555',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  errorCode: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: '#888',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 15,
    color: '#c00',
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    marginTop: 24,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  qrLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  qrCode: {
    marginTop: 12,
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#444',
  },
  editButton: {
    color: '#1a73e8',
    fontWeight: '600',
    fontSize: 16,
  },
});

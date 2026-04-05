import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase, type InventoryItem } from '../../lib/supabase';
import type { RootStackParamList } from '../../App';

type EditItemRoute = RouteProp<RootStackParamList, 'EditItem'>;
type EditItemNav = NativeStackNavigationProp<RootStackParamList, 'EditItem'>;

const CONDITIONS = ['New', 'Good', 'Worn', 'Faulty'];

export default function EditItemScreen() {
  const { params } = useRoute<EditItemRoute>();
  const navigation = useNavigation<EditItemNav>();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [label, setLabel] = useState('');
  const [spec, setSpec] = useState('');
  const [lengthFt, setLengthFt] = useState('');
  const [condition, setCondition] = useState('');
  const [location, setLocation] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    async function fetchItem() {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .eq('code', params.code)
        .single();

      if (error) {
        Alert.alert('Error', error.message);
        navigation.goBack();
        return;
      }

      const item: InventoryItem = data;
      setLabel(item.label);
      setSpec(item.spec ?? '');
      setLengthFt(item.length_ft != null ? String(item.length_ft) : '');
      setCondition(item.condition ?? '');
      setLocation(item.location ?? '');
      setAssignedTo(item.assigned_to ?? '');
      setNotes(item.notes ?? '');
      setLoading(false);
    }
    fetchItem();
  }, [params.code]);

  async function handleSave() {
    setSaving(true);
    const { error } = await supabase
      .from('inventory')
      .update({
        label,
        spec: spec || null,
        length_ft: lengthFt ? parseFloat(lengthFt) : null,
        condition: condition || null,
        location: location || null,
        assigned_to: assignedTo || null,
        notes: notes || null,
      })
      .eq('code', params.code);
    setSaving(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      navigation.goBack();
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.codeTag}>
          <Text style={styles.codeTagText}>{params.code}</Text>
        </View>

        <Section title="Details">
          <Label text="Label *" />
          <TextInput
            style={styles.input}
            value={label}
            onChangeText={setLabel}
            placeholder="e.g. HDMI 2.1 Cable"
          />

          <Label text="Spec" />
          <TextInput
            style={styles.input}
            value={spec}
            onChangeText={setSpec}
            placeholder="e.g. 21, U3, 850FM"
            autoCapitalize="characters"
          />

          <Label text="Length (ft)" />
          <TextInput
            style={styles.input}
            value={lengthFt}
            onChangeText={setLengthFt}
            placeholder="e.g. 6"
            keyboardType="decimal-pad"
          />
        </Section>

        <Section title="Status">
          <Label text="Condition" />
          <View style={styles.chips}>
            {CONDITIONS.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, condition === c && styles.chipSelected]}
                onPress={() => setCondition(c)}
              >
                <Text style={[styles.chipText, condition === c && styles.chipTextSelected]}>
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Label text="Location" />
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="e.g. Shelf A"
          />

          <Label text="Assigned to" />
          <TextInput
            style={styles.input}
            value={assignedTo}
            onChangeText={setAssignedTo}
            placeholder="e.g. Studio PC"
          />

          <Label text="Notes" />
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any additional notes…"
            multiline
            numberOfLines={3}
          />
        </Section>

        <TouchableOpacity
          style={[styles.saveButton, !label && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!label || saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={styles.fieldLabel}>{text}</Text>;
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  codeTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#e8f0fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 20,
  },
  codeTagText: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#1a73e8',
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
  },
  fieldLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 15,
    color: '#111',
    backgroundColor: '#fafafa',
  },
  textArea: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f5f5f5',
  },
  chipSelected: {
    backgroundColor: '#1a73e8',
    borderColor: '#1a73e8',
  },
  chipText: {
    fontSize: 13,
    color: '#555',
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#fff',
  },
  saveButton: {
    backgroundColor: '#1a73e8',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#aaa',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});

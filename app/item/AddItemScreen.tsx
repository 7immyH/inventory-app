import { useState } from 'react';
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
import QRCode from 'react-native-qrcode-svg';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../../lib/supabase';
import type { RootStackParamList } from '../../App';

type AddItemNav = NativeStackNavigationProp<RootStackParamList, 'AddItem'>;

const TYPES = ['AC', 'PWR', 'PSU', 'DSP', 'USB'];
const CONDITIONS = ['New', 'Good', 'Worn', 'Faulty'];

function buildCode(type: string, subtype: string, spec: string, seq: string) {
  const parts = [type, subtype, spec, seq.padStart(3, '0')];
  return parts.filter(Boolean).join('-').toUpperCase();
}

export default function AddItemScreen() {
  const navigation = useNavigation<AddItemNav>();

  const [type, setType] = useState('');
  const [subtype, setSubtype] = useState('');
  const [spec, setSpec] = useState('');
  const [seq, setSeq] = useState('001');
  const [label, setLabel] = useState('');
  const [lengthFt, setLengthFt] = useState('');
  const [condition, setCondition] = useState('New');
  const [location, setLocation] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [savedCode, setSavedCode] = useState<string | null>(null);

  const code = buildCode(type, subtype, spec, seq);
  const canSave = type && subtype && label;

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    const { error } = await supabase.from('inventory').insert({
      code,
      label,
      type,
      subtype,
      spec: spec || null,
      length_ft: lengthFt ? parseFloat(lengthFt) : null,
      condition,
      location: location || null,
      assigned_to: assignedTo || null,
      notes: notes || null,
    });
    setSaving(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setSavedCode(code);
    }
  }

  if (savedCode) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successTitle}>Item Saved</Text>
        <Text style={styles.successCode}>{savedCode}</Text>
        <View style={styles.qrBox}>
          <QRCode value={savedCode} size={200} />
        </View>
        <Text style={styles.qrHint}>Screenshot or print this QR label</Text>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigation.navigate('ItemDetail', { code: savedCode })}
        >
          <Text style={styles.doneButtonText}>View Item</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addAnotherButton}
          onPress={() => navigation.replace('AddItem')}
        >
          <Text style={styles.addAnotherText}>Add Another</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.codePreview}>
          <Text style={styles.codePreviewLabel}>Code preview</Text>
          <Text style={styles.codePreviewValue}>{code || '—'}</Text>
        </View>

        <Section title="Classification">
          <Label text="Type *" />
          <View style={styles.chips}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, type === t && styles.chipSelected]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.chipText, type === t && styles.chipTextSelected]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Label text="Subtype *" />
          <TextInput
            style={styles.input}
            placeholder="e.g. HMI, A2C, ATX"
            value={subtype}
            onChangeText={setSubtype}
            autoCapitalize="characters"
          />

          <Label text="Spec" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 21, U3, 850FM"
            value={spec}
            onChangeText={setSpec}
            autoCapitalize="characters"
          />

          <Label text="Sequence" />
          <TextInput
            style={styles.input}
            placeholder="001"
            value={seq}
            onChangeText={setSeq}
            keyboardType="number-pad"
            maxLength={3}
          />
        </Section>

        <Section title="Details">
          <Label text="Label *" />
          <TextInput
            style={styles.input}
            placeholder="e.g. HDMI 2.1 Cable"
            value={label}
            onChangeText={setLabel}
          />

          <Label text="Length (ft)" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 6"
            value={lengthFt}
            onChangeText={setLengthFt}
            keyboardType="decimal-pad"
          />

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
            placeholder="e.g. Shelf A"
            value={location}
            onChangeText={setLocation}
          />

          <Label text="Assigned to" />
          <TextInput
            style={styles.input}
            placeholder="e.g. Studio PC"
            value={assignedTo}
            onChangeText={setAssignedTo}
          />

          <Label text="Notes" />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any additional notes…"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </Section>

        <TouchableOpacity
          style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!canSave || saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Item</Text>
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
  codePreview: {
    backgroundColor: '#1a73e8',
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    alignItems: 'center',
  },
  codePreviewLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  codePreviewValue: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'monospace',
    fontWeight: '700',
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
    marginTop: 4,
  },
  saveButtonDisabled: {
    backgroundColor: '#aaa',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#f5f5f5',
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2e7d32',
    marginBottom: 6,
  },
  successCode: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: '#555',
    marginBottom: 24,
  },
  qrBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
  },
  qrHint: {
    fontSize: 13,
    color: '#999',
    marginBottom: 32,
  },
  doneButton: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 40,
    paddingVertical: 13,
    borderRadius: 10,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  addAnotherButton: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 13,
  },
  addAnotherText: {
    color: '#1a73e8',
    fontWeight: '600',
    fontSize: 15,
  },
});

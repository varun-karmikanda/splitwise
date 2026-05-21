// src/app/index.tsx
import { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Animated, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabInset, Spacing } from '@/constants/theme';

const palette = {
  bg: '#0A0E1A',
  surface: '#111827',
  card: '#141C2E',
  border: '#1E2D4A',
  accent1: '#00F5C4',
  accent2: '#7C3AFF',
  accent3: '#FF6B6B',
  accent4: '#FFD93D',
  text: '#E8F0FE',
  muted: '#5A6A8A',
  inputBg: '#0D1424',
};

const TIP_OPTIONS = [5, 10, 15, 25, 50];

function accentForTip(t: number) {
  if (t <= 10) return palette.accent1;
  if (t <= 25) return palette.accent2;
  return palette.accent3;
}

function useAnimatedNumber(value: number) {
  const anim = useRef(new Animated.Value(value)).current;
  const displayed = useRef(value);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [value]);

  return anim;
}

export default function SplitterScreen() {
  const [bill, setBill] = useState('');
  const [tipPct, setTipPct] = useState(15);
  const [customTip, setCustomTip] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [people, setPeople] = useState(5);

  const billVal = parseFloat(bill) || 0;
  const activeTip = isCustom ? parseFloat(customTip) || 0 : tipPct;
  const tipAmount = billVal * (activeTip / 100);
  const total = billVal + tipAmount;
  const tipPerPerson = people > 0 ? tipAmount / people : 0;
  const totalPerPerson = people > 0 ? total / people : 0;

  const animTipPP = useAnimatedNumber(tipPerPerson);
  const animTotalPP = useAnimatedNumber(totalPerPerson);

  const handleReset = () => {
    setBill('');
    setTipPct(15);
    setCustomTip('');
    setIsCustom(false);
    setPeople(5);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <SafeAreaView edges={['top']}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerDots}>
              <View style={[styles.dot, { backgroundColor: palette.accent1 }]} />
              <Text style={styles.version}>v2.0.1</Text>
              <View style={[styles.dot, { backgroundColor: palette.accent1 }]} />
            </View>
            <Text style={styles.title}>SPLITTER</Text>
            <Text style={styles.subtitle}>BILL · TIP · SPLIT</Text>
          </View>

          {/* Bill Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Bill Amount</Text>
            <View style={[
              styles.inputBox,
              { borderColor: bill ? palette.accent1 + '90' : palette.border },
            ]}>
              <Text style={[styles.dollarSign, { color: bill ? palette.accent1 : palette.muted }]}>
                $
              </Text>
              <TextInput
                style={styles.billInput}
                value={bill}
                onChangeText={setBill}
                placeholder="0.00"
                placeholderTextColor={palette.muted}
                keyboardType="decimal-pad"
                keyboardAppearance="dark"
              />
            </View>
          </View>

          {/* Tip Selector */}
          <View style={styles.section}>
            <Text style={styles.label}>Tip Percentage</Text>
            <View style={styles.tipGrid}>
              {TIP_OPTIONS.map(t => {
                const active = !isCustom && tipPct === t;
                const color = accentForTip(t);
                return (
                  <TouchableOpacity
                    key={t}
                    activeOpacity={0.75}
                    onPress={() => { setTipPct(t); setIsCustom(false); }}
                    style={[
                      styles.tipBtn,
                      {
                        backgroundColor: active ? color + '22' : palette.surface,
                        borderColor: active ? color : palette.border,
                      },
                    ]}
                  >
                    <Text style={[styles.tipBtnText, { color: active ? color : palette.muted }]}>
                      {t}%
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setIsCustom(true)}
                style={[
                  styles.tipBtn,
                  {
                    backgroundColor: isCustom ? palette.accent4 + '22' : palette.surface,
                    borderColor: isCustom ? palette.accent4 : palette.border,
                  },
                ]}
              >
                <Text style={[styles.tipBtnText, { color: isCustom ? palette.accent4 : palette.muted }]}>
                  Custom
                </Text>
              </TouchableOpacity>
            </View>
            {isCustom && (
              <View style={[styles.inputBox, { borderColor: palette.accent4 + '80', marginTop: 8 }]}>
                <TextInput
                  style={[styles.billInput, { color: palette.accent4, flex: 1 }]}
                  value={customTip}
                  onChangeText={setCustomTip}
                  placeholder="Enter %"
                  placeholderTextColor={palette.muted}
                  keyboardType="decimal-pad"
                  keyboardAppearance="dark"
                  autoFocus
                />
                <Text style={[styles.dollarSign, { color: palette.accent4 }]}>%</Text>
              </View>
            )}
          </View>

          {/* People Counter */}
          <View style={styles.section}>
            <Text style={styles.label}>Number of People</Text>
            <View style={[styles.inputBox, { paddingHorizontal: 16 }]}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPeople(p => Math.max(1, p - 1))}
                style={[styles.counterBtn, { borderColor: palette.accent3 + '50', backgroundColor: palette.accent3 + '15' }]}
              >
                <Text style={[styles.counterBtnText, { color: palette.accent3 }]}>−</Text>
              </TouchableOpacity>
              <View style={styles.counterCenter}>
                <Text style={styles.counterNum}>{people}</Text>
                <Text style={styles.counterLabel}>{people === 1 ? 'PERSON' : 'PEOPLE'}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPeople(p => p + 1)}
                style={[styles.counterBtn, { borderColor: palette.accent1 + '50', backgroundColor: palette.accent1 + '15' }]}
              >
                <Text style={[styles.counterBtnText, { color: palette.accent1 }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Results Card */}
          <View style={styles.resultsCard}>
            <View style={styles.resultsGrid}>
              <View style={[styles.resultCell, { borderColor: palette.accent1 + '25', backgroundColor: palette.accent1 + '0D' }]}>
                <Text style={[styles.resultLabel, { color: palette.accent1 }]}>TIP / PERSON</Text>
                <Animated.Text style={[styles.resultValue, { color: palette.accent1 }]}>
                  {/* Animated.Text can't interpolate toFixed cleanly, use a listener pattern or just show static */}
                  ${tipPerPerson.toFixed(2)}
                </Animated.Text>
              </View>
              <View style={[styles.resultCell, { borderColor: palette.accent2 + '25', backgroundColor: palette.accent2 + '0D' }]}>
                <Text style={[styles.resultLabel, { color: palette.accent2 }]}>TOTAL / PERSON</Text>
                <Text style={[styles.resultValue, { color: palette.accent2 }]}>
                  ${totalPerPerson.toFixed(2)}
                </Text>
              </View>
            </View>
            <View style={styles.resultsDivider} />
            <View style={styles.resultsSummary}>
              <View style={styles.resultsSummaryLeft}>
                <View>
                  <Text style={styles.summaryLabel}>TIP</Text>
                  <Text style={styles.summaryValue}>${tipAmount.toFixed(2)}</Text>
                </View>
                <View>
                  <Text style={styles.summaryLabel}>TOTAL</Text>
                  <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
                </View>
              </View>
              <View style={[styles.tipBadge, {
                backgroundColor: accentForTip(activeTip) + '20',
                borderColor: accentForTip(activeTip) + '50',
              }]}>
                <Text style={[styles.tipBadgeText, { color: accentForTip(activeTip) }]}>
                  {activeTip}%
                </Text>
              </View>
            </View>
          </View>

          {/* Reset */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleReset}
            style={styles.resetBtn}
          >
            <Text style={styles.resetText}>↺  RESET</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>SPLITTER · DARK EDITION</Text>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  scroll: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two },

  header: { alignItems: 'center', marginBottom: 28, marginTop: 8 },
  headerDots: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  version: { fontSize: 11, letterSpacing: 4, color: palette.muted, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  title: { fontSize: 44, fontWeight: '800', color: palette.accent1, letterSpacing: -1 },
  subtitle: { fontSize: 12, color: palette.muted, letterSpacing: 3, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },

  section: { marginBottom: 16 },
  label: { fontSize: 11, letterSpacing: 2, color: palette.muted, marginBottom: 8, textTransform: 'uppercase', fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },

  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: palette.inputBg, borderRadius: 14,
    borderWidth: 1, borderColor: palette.border,
    paddingVertical: 4,
  },
  dollarSign: { fontSize: 22, fontWeight: '700', paddingHorizontal: 14, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  billInput: {
    flex: 1, fontSize: 28, fontWeight: '700',
    color: palette.text, textAlign: 'right',
    paddingVertical: 14, paddingRight: 16,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },

  tipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tipBtn: {
    width: '31%', paddingVertical: 14, borderRadius: 10,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  tipBtnText: { fontSize: 16, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },

  counterBtn: { width: 44, height: 44, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  counterBtnText: { fontSize: 24, fontWeight: '700', lineHeight: 28 },
  counterCenter: { flex: 1, alignItems: 'center' },
  counterNum: { fontSize: 36, fontWeight: '700', color: palette.text, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  counterLabel: { fontSize: 11, color: palette.muted, letterSpacing: 1 },

  resultsCard: {
    borderRadius: 20, backgroundColor: palette.card,
    borderWidth: 1, borderColor: palette.border,
    padding: 20, marginBottom: 16,
  },
  resultsGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  resultCell: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1 },
  resultLabel: { fontSize: 10, letterSpacing: 2, marginBottom: 4, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  resultValue: { fontSize: 24, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  resultsDivider: { height: 1, backgroundColor: palette.border, marginBottom: 14 },
  resultsSummary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultsSummaryLeft: { flexDirection: 'row', gap: 20 },
  summaryLabel: { fontSize: 10, color: palette.muted, letterSpacing: 1, marginBottom: 2, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  summaryValue: { fontSize: 15, fontWeight: '600', color: palette.text, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  tipBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  tipBadgeText: { fontSize: 14, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },

  resetBtn: {
    backgroundColor: palette.accent1 + '15', borderWidth: 1,
    borderColor: palette.accent1 + '60', borderRadius: 14,
    paddingVertical: 18, alignItems: 'center', marginBottom: 12,
  },
  resetText: { color: palette.accent1, fontSize: 14, fontWeight: '800', letterSpacing: 4 },
  footer: { textAlign: 'center', fontSize: 11, color: palette.muted, letterSpacing: 1, marginBottom: 8, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
});
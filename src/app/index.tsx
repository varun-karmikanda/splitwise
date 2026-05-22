import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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

const accentForTip = (t: number) => {
  if (t <= 10) return palette.accent1;
  if (t <= 25) return palette.accent2;
  return palette.accent3;
};

function AnimatedNumber({
  value,
  prefix = '',
  decimals = 2,
  style,
}: {
  value: number;
  prefix?: string;
  decimals?: number;
  style?: object;
}) {
  const animVal = useRef(new Animated.Value(value)).current;
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const listener = animVal.addListener(({ value: v }) => setDisplay(v));
    Animated.timing(animVal, {
      toValue: value,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => animVal.removeListener(listener);
  }, [value]);

  return (
    <Text style={[styles.monoNumber, style]}>
      {prefix}{display.toFixed(decimals)}
    </Text>
  );
}

function GlowPulse({ color }: { color: string }) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        borderRadius: 10,
        backgroundColor: `${color}44`,
        opacity,
      }}
    />
  );
}

function GradientTitle() {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 2500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-280, 280],
  });

  return (
    <MaskedView
      maskElement={
        <Text style={styles.title} allowFontScaling={false}>
          SPLITWISE
        </Text>
      }
    >
      {/* Base gradient */}
      <LinearGradient
        colors={[palette.accent1, palette.accent2, palette.accent3]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[styles.title, { opacity: 0 }]} allowFontScaling={false}>
          SPLITWISE
        </Text>
      </LinearGradient>

      {/* Shimmer sweep */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 120,
          transform: [{ translateX }],
        }}
      >
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.45)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
    </MaskedView>
  );
}

function ScanLine() {
  const pos = useRef(new Animated.Value(-4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pos, {
          toValue: 200,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(800),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0, right: 0,
        height: 2,
        backgroundColor: `${palette.accent1}60`,
        transform: [{ translateY: pos }],
      }}
    />
  );
}

function CornerBrackets() {
  const size = 18;
  const bw = 2;
  const color = `${palette.accent2}90`;
  const corners: Array<{ top?: number; bottom?: number; left?: number; right?: number }> = [
    { top: 0, left: 0 },
    { top: 0, right: 0 },
    { bottom: 0, left: 0 },
    { bottom: 0, right: 0 },
  ];
  return (
    <>
      {corners.map((pos, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: size, height: size,
            borderTopWidth: pos.top === 0 ? bw : 0,
            borderBottomWidth: pos.bottom === 0 ? bw : 0,
            borderLeftWidth: pos.left === 0 ? bw : 0,
            borderRightWidth: pos.right === 0 ? bw : 0,
            borderColor: color,
            ...pos,
          }}
        />
      ))}
    </>
  );
}

export default function SplitterScreen() {
  const [bill, setBill] = useState('');
  const [tipPct, setTipPct] = useState(0);
  const [customTip, setCustomTip] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [people, setPeople] = useState(1);
  const [tipOpen, setTipOpen] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(32)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        delay: 80,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        delay: 80,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const billVal = parseFloat(bill) || 0;
  const activeTip = isCustom ? parseFloat(customTip) || 0 : tipPct;
  const tipAmount = billVal * (activeTip / 100);
  const total = billVal + tipAmount;
  const tipPerPerson = people > 0 ? tipAmount / people : 0;
  const totalPerPerson = people > 0 ? total / people : 0;

  const handleReset = () => {
    setBill('');
    setTipPct(0);
    setCustomTip('');
    setIsCustom(false);
    setPeople(1);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.screen}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View pointerEvents="none" style={styles.orbTop} />
          <View pointerEvents="none" style={styles.orbBottom} />

          <Animated.View
            style={[
              styles.container,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <GradientTitle />
            </View>

            {/* Bill Input */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Bill Amount</Text>
              <View style={[styles.inputShell, bill.length > 0 && styles.inputShellActive]}>
                <Text style={[styles.currency, bill.length > 0 && styles.currencyActive]}>$</Text>
                <TextInput
                  value={bill}
                  onChangeText={setBill}
                  placeholder="0.00"
                  placeholderTextColor={palette.muted}
                  keyboardType="decimal-pad"
                  style={styles.billInput}
                  selectionColor={palette.accent1}
                />
              </View>
            </View>

            {/* Tip Selector */}
<View style={styles.section}>
  <Text style={styles.sectionLabel}>Tip Percentage</Text>

  {/* Dropdown toggle */}
  <Pressable
    onPress={() => setTipOpen(prev => !prev)}
    style={({ pressed }) => [
      styles.inputShell,
      tipOpen && styles.inputShellActive,
      { paddingVertical: 14, justifyContent: 'space-between', opacity: pressed ? 0.8 : 1 },
    ]}
  >
    <Text style={[styles.currency, { fontSize: 16 }]}>
      {isCustom ? `Custom — ${customTip || 0}%` : tipPct === 0 ? 'Select tip...' : `${tipPct}%`}
    </Text>
    <Text style={{ color: palette.accent1, fontSize: 18, transform: [{ rotate: tipOpen ? '180deg' : '0deg' }] }}>
      ▾
    </Text>
  </Pressable>

  {/* Dropdown panel */}
  {tipOpen && (
    <View style={[styles.resultsCard, { marginTop: 6, marginBottom: 0, padding: 12 }]}>
      <View style={styles.tipGrid}>
        {TIP_OPTIONS.map((t) => {
          const active = !isCustom && tipPct === t;
          const color = accentForTip(t);
          return (
            <Pressable
              key={t}
              onPress={() => {
                setTipPct(t);
                setIsCustom(false);
                setTipOpen(false);
              }}
              style={({ pressed }) => [
                styles.tipButton,
                {
                  backgroundColor: active ? `${color}22` : palette.surface,
                  borderColor: active ? color : palette.border,
                  opacity: pressed ? 0.82 : 1,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                },
              ]}
            >
              {active && <GlowPulse color={color} />}
              <Text style={[styles.tipButtonText, { color: active ? color : palette.muted }]}>
                {t}%
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => { setIsCustom(true); }}
          style={({ pressed }) => [
            styles.tipButton,
            {
              backgroundColor: isCustom ? `${palette.accent4}22` : palette.surface,
              borderColor: isCustom ? palette.accent4 : palette.border,
              opacity: pressed ? 0.82 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}
        >
          {isCustom && <GlowPulse color={palette.accent4} />}
          <Text style={[styles.customTipText, { color: isCustom ? palette.accent4 : palette.muted }]}>
            Custom
          </Text>
        </Pressable>
      </View>

      {isCustom && (
        <View style={[styles.customTipShell, { marginTop: 8 }]}>
          <TextInput
            value={customTip}
            onChangeText={setCustomTip}
            placeholder="Enter %"
            placeholderTextColor={palette.muted}
            keyboardType="decimal-pad"
            autoFocus
            style={styles.customTipInput}
            selectionColor={palette.accent4}
            onSubmitEditing={() => setTipOpen(false)}
          />
          <Pressable onPress={() => setTipOpen(false)}>
            <Text style={[styles.customTipSuffix, { marginLeft: 8 }]}>% ✓</Text>
          </Pressable>
        </View>
      )}
    </View>
  )}
</View>

            {/* People Counter */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Number of People</Text>
              <View style={styles.peopleShell}>
                <Pressable
                  onPress={() => setPeople((p) => Math.max(1, p - 1))}
                  style={({ pressed }) => [
                    styles.peopleBtn,
                    styles.peopleBtnMinus,
                    { transform: [{ scale: pressed ? 0.9 : 1 }] },
                  ]}
                >
                  <Text style={styles.peopleBtnTextMinus}>−</Text>
                </Pressable>

                <View style={styles.peopleCenter}>
                  <Text style={styles.peopleCount}>{people}</Text>
                  <Text style={styles.peopleLabel}>
                    {people === 1 ? 'PERSON' : 'PEOPLE'}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setPeople((p) => p + 1)}
                  style={({ pressed }) => [
                    styles.peopleBtn,
                    styles.peopleBtnPlus,
                    { transform: [{ scale: pressed ? 0.9 : 1 }] },
                  ]}
                >
                  <Text style={styles.peopleBtnTextPlus}>+</Text>
                </Pressable>
              </View>
            </View>

            {/* Results Card */}
            <View style={styles.resultsCard}>
              <ScanLine />
              <CornerBrackets />

              <View style={styles.resultsGrid}>
                <View style={[styles.metricCard, styles.metricCardTip]}>
                  <Text style={styles.metricLabelTip}>TIP / PERSON</Text>
                  <AnimatedNumber
                    value={tipPerPerson}
                    prefix="$"
                    style={{ color: palette.accent1, fontSize: 24, fontWeight: '700' }}
                  />
                </View>
                <View style={[styles.metricCard, styles.metricCardTotal]}>
                  <Text style={styles.metricLabelTotal}>TOTAL / PERSON</Text>
                  <AnimatedNumber
                    value={totalPerPerson}
                    prefix="$"
                    style={{ color: palette.accent2, fontSize: 24, fontWeight: '700' }}
                  />
                </View>
              </View>

              <View style={styles.resultsFooter}>
                <View style={styles.footerPair}>
                  <View>
                    <Text style={styles.smallLabel}>TIP</Text>
                    <AnimatedNumber value={tipAmount} prefix="$" style={{ color: palette.text, fontSize: 15 }} />
                  </View>
                  <View>
                    <Text style={styles.smallLabel}>TOTAL</Text>
                    <AnimatedNumber value={total} prefix="$" style={{ color: palette.text, fontSize: 15 }} />
                  </View>
                </View>
                <View
                  style={[
                    styles.tipBadge,
                    {
                      backgroundColor: `${accentForTip(activeTip)}20`,
                      borderColor: `${accentForTip(activeTip)}50`,
                    },
                  ]}
                >
                  <Text style={[styles.tipBadgeText, { color: accentForTip(activeTip) }]}>
                    {activeTip}%
                  </Text>
                </View>
              </View>
            </View>

            {/* Reset */}
            <Pressable
              onPress={handleReset}
              style={({ pressed }) => [
                styles.resetButton,
                { transform: [{ scale: pressed ? 0.97 : 1 }], opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.resetButtonText}>↺  RESET</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const mono = Platform.select({ ios: 'Courier New', android: 'monospace', default: 'monospace' });

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  flex: { flex: 1 },
  screen: {
    flexGrow: 1,
    backgroundColor: palette.bg,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
    alignItems: 'center',
  },
  orbTop: {
    position: 'absolute',
    left: '5%',
    top: '3%',
    width: 260,
    height: 260,
    borderRadius: 260,
    backgroundColor: `${palette.accent2}12`,
  },
  orbBottom: {
    position: 'absolute',
    right: '-4%',
    bottom: '8%',
    width: 200,
    height: 200,
    borderRadius: 200,
    backgroundColor: `${palette.accent1}0E`,
  },
  container: {
    width: '100%',
    maxWidth: 420,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 7,
    backgroundColor: palette.accent1,
  },
  version: {
    color: palette.muted,
    fontSize: 11,
    letterSpacing: 4,
    textTransform: 'uppercase',
    fontFamily: mono,
  },
  title: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '800',
    letterSpacing: -2,
    textAlign: 'center',
    color: palette.text,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 13,
    letterSpacing: 3,
    fontFamily: mono,
    marginTop: 4,
  },
  section: { marginBottom: 16 },
  sectionLabel: {
    color: palette.muted,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    fontFamily: mono,
    marginBottom: 8,
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: palette.inputBg,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 16,
  },
  inputShellActive: { borderColor: `${palette.accent1}70` },
  currency: {
    color: palette.muted,
    fontSize: 22,
    fontWeight: '700',
    fontFamily: mono,
    marginRight: 6,
  },
  currencyActive: { color: palette.accent1 },
  billInput: {
    flex: 1,
    color: palette.text,
    textAlign: 'right',
    paddingVertical: 18,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: mono,
  },
  tipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tipButton: {
    flexBasis: '31.5%',
    flexGrow: 1,
    minHeight: 52,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  tipButtonText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: mono,
  },
  customTipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  customTipShell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${palette.accent4}60`,
    backgroundColor: palette.inputBg,
    marginTop: 8,
    paddingHorizontal: 16,
  },
  customTipInput: {
    flex: 1,
    color: palette.accent4,
    paddingVertical: 14,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: mono,
  },
  customTipSuffix: {
    color: palette.accent4,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: mono,
  },
  peopleShell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.inputBg,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  peopleBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  peopleBtnMinus: {
    backgroundColor: `${palette.accent3}18`,
    borderColor: `${palette.accent3}55`,
  },
  peopleBtnPlus: {
    backgroundColor: `${palette.accent1}18`,
    borderColor: `${palette.accent1}55`,
  },
  peopleBtnTextMinus: {
    color: palette.accent3,
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
  },
  peopleBtnTextPlus: {
    color: palette.accent1,
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
  },
  peopleCenter: { alignItems: 'center' },
  peopleCount: {
    color: palette.text,
    fontSize: 36,
    fontWeight: '700',
    fontFamily: mono,
  },
  peopleLabel: {
    color: palette.muted,
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 2,
    fontFamily: mono,
  },
  resultsCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    padding: 20,
    marginBottom: 14,
    overflow: 'hidden',
  },
  resultsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    marginTop: 8,
  },
  metricCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  metricCardTip: {
    backgroundColor: `${palette.accent1}0D`,
    borderColor: `${palette.accent1}30`,
  },
  metricCardTotal: {
    backgroundColor: `${palette.accent2}0D`,
    borderColor: `${palette.accent2}30`,
  },
  metricLabelTip: {
    color: palette.accent1,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 6,
    fontFamily: mono,
  },
  metricLabelTotal: {
    color: palette.accent2,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 6,
    fontFamily: mono,
  },
  monoNumber: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: mono,
  },
  resultsFooter: {
    borderTopWidth: 1,
    borderTopColor: palette.border,
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerPair: {
    flexDirection: 'row',
    gap: 20,
  },
  smallLabel: {
    color: palette.muted,
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 3,
    fontFamily: mono,
  },
  tipBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  tipBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: mono,
  },
  resetButton: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: `${palette.accent1}55`,
    backgroundColor: `${palette.accent1}12`,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 12,
  },
  resetButtonText: {
    color: palette.accent1,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  footerText: {
    textAlign: 'center',
    color: palette.muted,
    fontSize: 11,
    letterSpacing: 2,
    fontFamily: mono,
  },
});
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Line, Rect } from "react-native-svg";

const { width } = Dimensions.get("window");
const pitchWidth = width * 0.9;
const pitchHeight = pitchWidth * 0.6;

const formatDate = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
};

/* ───────── Slider (2↔3 players) ───────── */
function PlayerCountSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  const knobPosition = useSharedValue(value === 2 ? 0 : 1);
  useEffect(() => {
    knobPosition.value = withTiming(value === 2 ? 0 : 1, { duration: 180 });
  }, [value, knobPosition]);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: knobPosition.value * 50 }],
  }));
  const onToggle = () => onChange(value === 2 ? 3 : 2);
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onToggle}>
      <View style={sliderStyles.container}>
        <Animated.View style={[sliderStyles.knob, animatedStyle]} />
        <View style={sliderStyles.labelRow}>
          <Text style={[sliderStyles.label, value === 2 && sliderStyles.activeLabel]}>2</Text>
          <Text style={[sliderStyles.label, value === 3 && sliderStyles.activeLabel]}>3</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
const sliderStyles = StyleSheet.create({
  container: {
    width: 100,
    height: 40,
    backgroundColor: "#333",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#fff",
    justifyContent: "center",
    overflow: "hidden",
  },
  knob: { position: "absolute", width: 50, height: 40, borderRadius: 20, backgroundColor: "#FFD700" },
  labelRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 },
  label: { color: "#ccc", fontSize: 16, fontWeight: "bold" },
  activeLabel: { color: "#000" },
});

/* ───────── Stepper Component ───────── */
function Stepper({
  value,
  onChange,
  color,
}: {
  value: number;
  onChange: (n: number) => void;
  color: string;
}) {
  return (
    <View style={[stepperStyles.container, { borderColor: color }]}>
      <TouchableOpacity
        onPress={() => onChange(Math.max(0, value - 1))}
        activeOpacity={0.7}
        style={[stepperStyles.button, { backgroundColor: color }]}
      >
        <Text style={stepperStyles.btnText}>−</Text>
      </TouchableOpacity>
      <Text style={stepperStyles.value}>{value}</Text>
      <TouchableOpacity
        onPress={() => onChange(value + 1)}
        activeOpacity={0.7}
        style={[stepperStyles.button, { backgroundColor: color }]}
      >
        <Text style={stepperStyles.btnText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}
const stepperStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1c1c1c",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 6,
  },
  button: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  btnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  value: { color: "#fff", fontSize: 16, fontWeight: "600", minWidth: 22, textAlign: "center" },
});

/* ───────── Main Screen ───────── */
export default function PitchScreen() {
  const [team1Count, setTeam1Count] = useState(2);
  const [team2Count, setTeam2Count] = useState(2);

  const [selectedPlayer, setSelectedPlayer] = useState<{ team: number; index: number } | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const playerList = [
    { id: 1, name: "Uğur", surname: "Özgürbüz" },
    { id: 2, name: "Ergün", surname: "Yıldız" },
    { id: 3, name: "Alican", surname: "Yılmaz" },
    { id: 4, name: "Uğur", surname: "Çetin" },
    { id: 5, name: "Mesutcan", surname: "Tepe" },
    { id: 6, name: "Guest", surname: "Player" },
  ];
  const [team1Players, setTeam1Players] = useState<{ mark: string; playerId?: number }[]>([{ mark: "" }, { mark: "" }]);
  const [team2Players, setTeam2Players] = useState<{ mark: string; playerId?: number }[]>([{ mark: "" }, { mark: "" }]);

  useEffect(() => {
    setTeam1Players((prev) => {
      const u = [...prev];
      while (u.length < team1Count) u.push({ mark: "" });
      return u.slice(0, team1Count);
    });
  }, [team1Count]);
  useEffect(() => {
    setTeam2Players((prev) => {
      const u = [...prev];
      while (u.length < team2Count) u.push({ mark: "" });
      return u.slice(0, team2Count);
    });
  }, [team2Count]);

  const selectedIds = [
    ...team1Players.map((p) => p.playerId).filter(Boolean),
    ...team2Players.map((p) => p.playerId).filter(Boolean),
  ] as number[];

  const handlePlayerPress = (team: number, index: number) => {
    setSelectedPlayer({ team, index });
    setModalVisible(true);
  };
  const handleSelectFromList = (p: { id: number; name: string; surname: string }) => {
    if (!selectedPlayer) return;
    const initials = `${p.name[0]}${p.surname[0]}`.toUpperCase();
    if (selectedPlayer.team === 1) {
      const u = [...team1Players];
      u[selectedPlayer.index] = { mark: initials, playerId: p.id };
      setTeam1Players(u);
    } else {
      const u = [...team2Players];
      u[selectedPlayer.index] = { mark: initials, playerId: p.id };
      setTeam2Players(u);
    }
    setModalVisible(false);
    setSelectedPlayer(null);
  };

  const renderPlayers = (team: number, count: number, slots: { mark: string }[]) => {
    const baseX = team === 1 ? pitchWidth * 0.25 : pitchWidth * 0.75;
    const baseY = pitchHeight / (count + 1);
    return Array.from({ length: count }).map((_, i) => {
      const mark = slots[i]?.mark || (i + 1).toString();
      return (
        <TouchableOpacity
          key={`${team}-${i}`}
          activeOpacity={0.8}
          onPress={() => handlePlayerPress(team, i)}
          style={[
            styles.player,
            {
              left: baseX - 20,
              top: baseY * (i + 1) - 20,
              backgroundColor: team === 1 ? "#2196F3" : "#E91E63",
            },
          ]}
        >
          <Text style={styles.playerText}>{mark}</Text>
        </TouchableOpacity>
      );
    });
  };

  /* ───────── Match State ───────── */
  const [matchDate, setMatchDate] = useState<Date>(new Date());
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [confirmSaveVisible, setConfirmSaveVisible] = useState(false);

  type SetRow = { team1: number; team2: number; saved: boolean };
  const [setScores, setSetScores] = useState<SetRow[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const teamWins = (sets: SetRow[]) => {
    let t1 = 0,
      t2 = 0;
    sets.forEach((s) => {
      if (s.saved) {
        if (s.team1 > s.team2) t1++;
        else if (s.team2 > s.team1) t2++;
      }
    });
    return { t1, t2 };
  };
  const winner = useMemo(() => {
    const { t1, t2 } = teamWins(setScores);
    if (t1 >= 3) return 1;
    if (t2 >= 3) return 2;
    return null;
  }, [setScores]);

  const addSetScore = () => {
    if (winner) return;
    setSetScores((prev) => [...prev, { team1: 0, team2: 0, saved: false }]);
    setEditingIndex(setScores.length);
  };
  const updateSetValue = (idx: number, side: "team1" | "team2", val: number) => {
    setSetScores((prev) => {
      const cp = [...prev];
      cp[idx] = { ...cp[idx], [side]: Math.max(0, val) };
      return cp;
    });
  };
  const saveSet = (idx: number) => {
    setSetScores((prev) => {
      const cp = [...prev];
      cp[idx] = { ...cp[idx], saved: true };
      return cp;
    });
    setEditingIndex(null);
  };
  const editSet = (idx: number) => setEditingIndex(idx);
  const deleteSet = (idx: number) => {
    setSetScores((prev) => prev.filter((_, i) => i !== idx));
    if (editingIndex === idx) setEditingIndex(null);
  };
  const setWinnerSide = (s: SetRow) =>
    s.team1 > s.team2 ? "team1" : s.team2 > s.team1 ? "team2" : null;

  /* ───────── Layout ───────── */
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#121212" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: 40 }}>
        <Text style={[styles.title, { marginTop: 28 }]}>🏐 FootTennis Match Setup</Text>

        {/* Selectors */}
        <View style={styles.selectorContainer}>
          <View style={styles.teamSelector}>
            <Text style={styles.teamTitle}>Team 1</Text>
            <PlayerCountSlider value={team1Count} onChange={setTeam1Count} />
          </View>
          <View style={styles.teamSelector}>
            <Text style={styles.teamTitle}>Team 2</Text>
            <PlayerCountSlider value={team2Count} onChange={setTeam2Count} />
          </View>
        </View>

        {/* Pitch */}
        <View style={styles.pitchContainer}>
          <Svg height={pitchHeight} width={pitchWidth}>
            <Rect x="0" y="0" width={pitchWidth} height={pitchHeight} fill="#4CAF50" stroke="#fff" strokeWidth="2" rx="10" />
            <Line x1={pitchWidth / 2} y1="0" x2={pitchWidth / 2} y2={pitchHeight} stroke="#fff" strokeWidth="3" />
          </Svg>
          {renderPlayers(1, team1Count, team1Players)}
          {renderPlayers(2, team2Count, team2Players)}
        </View>

        {/* Match panel */}
        <View style={styles.matchPanel}>
          <Text style={styles.panelTitle}>📅 Match Info</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setDateModalVisible(true)}>
            <Text style={styles.dateButtonText}>Match Date: {formatDate(matchDate)}</Text>
          </TouchableOpacity>

          {/* Sets */}
          {setScores.map((set, idx) => {
            const isEditing = editingIndex === idx;
            const winSide = set.saved ? setWinnerSide(set) : null;
            return (
              <View key={idx} style={styles.setCard}>
                <View style={styles.setHeaderRow}>
                  <Text style={styles.setTitle}>Set {idx + 1}</Text>
                  <View style={styles.setActions}>
                    {isEditing ? (
                      <>
                        <TouchableOpacity style={styles.saveBtnSmall} onPress={() => saveSet(idx)}>
                          <Text style={styles.saveBtnSmallText}>Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.deleteBtnSmall} onPress={() => deleteSet(idx)}>
                          <Text style={styles.deleteBtnSmallText}>🗑</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <TouchableOpacity style={styles.updateBtn} onPress={() => editSet(idx)}>
                        <Text style={styles.updateBtnText}>Update</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {isEditing ? (
                  <View style={styles.stepperRow}>
                    <Stepper
                      color="#2196F3"
                      value={set.team1}
                      onChange={(v) => updateSetValue(idx, "team1", v)}
                    />
                    <Text style={styles.setDash}>-</Text>
                    <Stepper
                      color="#E91E63"
                      value={set.team2}
                      onChange={(v) => updateSetValue(idx, "team2", v)}
                    />
                  </View>
                ) : (
                  <View style={styles.scoresRow}>
                    <View style={[styles.scoreDisplay, winSide === "team1" && styles.winningScoreBox]}>
                      <Text style={styles.scoreText}>{set.team1}</Text>
                    </View>
                    <Text style={styles.setDash}>-</Text>
                    <View style={[styles.scoreDisplay, winSide === "team2" && styles.winningScoreBox]}>
                      <Text style={styles.scoreText}>{set.team2}</Text>
                    </View>
                  </View>
                )}
              </View>
            );
          })}

          {!winner ? (
            <TouchableOpacity style={styles.addBtn} onPress={addSetScore}>
              <Text style={styles.addBtnText}>➕ Add Set Score</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>🏆 Match Summary</Text>
              <Text style={styles.summaryDate}>Date: {formatDate(matchDate)}</Text>
              {setScores
                .filter((s) => s.saved)
                .map((s, i) => (
                  <Text key={i} style={styles.summaryLine}>
                    Set {i + 1}: {s.team1} - {s.team2} {s.team1 === s.team2 ? "" : s.team1 > s.team2 ? "(Team 1)" : "(Team 2)"}
                  </Text>
                ))}
              <Text style={styles.summaryWinner}>Winner: Team {winner}</Text>
            </View>
          )}
        </View>

        {/* Date modal */}
        <Modal
          visible={dateModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setDateModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.dateModalBox}>
              <Text style={styles.modalTitle}>Pick Match Date</Text>
              <DateTimePicker
                value={matchDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(_, d) => d && setMatchDate(d)}
              />
              <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: "#555", flex: 1 }]}
                  onPress={() => setDateModalVisible(false)}
                >
                  <Text style={[styles.modalButtonText, { color: "#ddd" }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: "#FFD700", flex: 1 }]}
                  onPress={() => setDateModalVisible(false)}
                >
                  <Text style={[styles.modalButtonText, { color: "#000" }]}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ───────── Styles ───────── */
const styles = StyleSheet.create({
  title: { color: "#fff", fontSize: 24, fontWeight: "bold", marginBottom: 12 },
  selectorContainer: { flexDirection: "row", justifyContent: "space-between", width: "90%", marginBottom: 12 },
  teamSelector: { flex: 1, alignItems: "center" },
  teamTitle: { color: "#fff", fontSize: 18, marginBottom: 8 },

  pitchContainer: { position: "relative", width: pitchWidth, height: pitchHeight, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  player: { position: "absolute", width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
  playerText: { color: "#fff", fontWeight: "bold" },

  matchPanel: { width: "90%", backgroundColor: "#1e1e1e", borderRadius: 12, marginTop: 8, padding: 14, marginBottom: 28 },
  panelTitle: { color: "#FFD700", fontWeight: "bold", fontSize: 18, marginBottom: 10 },
  dateButton: { backgroundColor: "#333", borderRadius: 8, paddingVertical: 10, alignItems: "center", marginBottom: 10 },
  dateButtonText: { color: "#fff", fontSize: 16 },

  setCard: { backgroundColor: "#1b1b1b", borderRadius: 10, borderWidth: 1, borderColor: "#2a2a2a", padding: 10, marginBottom: 10 },
  setHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  setTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  setActions: { flexDirection: "row", columnGap: 8 },

  stepperRow: { marginTop: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  setDash: { color: "#fff", fontSize: 18, fontWeight: "700", marginHorizontal: 8 },

  scoresRow: { marginTop: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  scoreDisplay: { flex: 1, marginHorizontal: 4, backgroundColor: "#2a2a2a", borderRadius: 10, borderWidth: 1, borderColor: "#444", height: 42, alignItems: "center", justifyContent: "center" },
  scoreText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  winningScoreBox: { backgroundColor: "rgba(76,175,80,0.28)" },

  updateBtn: { backgroundColor: "#888", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  updateBtnText: { color: "#111", fontWeight: "bold" },
  saveBtnSmall: { backgroundColor: "#FFD700", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  saveBtnSmallText: { color: "#000", fontWeight: "bold" },
  deleteBtnSmall: { backgroundColor: "#B00020", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 },
  deleteBtnSmallText: { color: "#fff", fontWeight: "bold" },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center" },
  dateModalBox: { width: "90%", backgroundColor: "#1e1e1e", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#333" },
  modalTitle: { color: "#FFD700", fontSize: 20, fontWeight: "bold", textAlign: "center" },
  modalButton: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 20, marginVertical: 6, width: "48%", alignItems: "center", alignSelf: "center" },
  modalButtonText: { fontWeight: "bold", color: "#000", fontSize: 16 },

  summaryCard: { marginTop: 12, backgroundColor: "#161616", borderRadius: 10, borderWidth: 1, borderColor: "#2a2a2a", padding: 12 },
  summaryTitle: { color: "#FFD700", fontWeight: "bold", fontSize: 16 },
  summaryDate: { color: "#bbb", marginTop: 4 },
  summaryLine: { color: "#ddd", marginTop: 4 },
  summaryWinner: { color: "#fff", marginTop: 8, fontWeight: "700" },

  addBtn: { backgroundColor: "#FFD700", borderRadius: 8, paddingVertical: 10, marginTop: 8 },
  addBtnText: { color: "#000", fontWeight: "bold", textAlign: "center" },
});

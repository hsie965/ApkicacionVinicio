import { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Animated, {
    Easing,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withSpring,
    withTiming
} from "react-native-reanimated";
import { getRandomQuestion } from "../logic/questions";

const TIME_LIMIT = 15;

export default function GameScreen() {
  // 🕹️ MODOS DE JUEGO: null = Menú principal, "PVP" = Humano vs Humano, "AI" = Humano vs IA
  const [gameMode, setGameMode] = useState(null);

  // 🎮 ESTADOS DEL TABLERO
  const [board, setBoard] = useState(Array(9).fill(""));
  const [turn, setTurn] = useState("X");
  const [winner, setWinner] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  //  ESTADOS DEL TORNEO
  const [score, setScore] = useState({ X: 0, O: 0 });
  const [totalGames, setTotalGames] = useState(0);
  const [tournamentWinner, setTournamentWinner] = useState(null);

  // ⏱️ CRONÓMETRO
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const timerRef = useRef(null);

  // 🎨 ANIMACIONES
  const progressWidth = useSharedValue(1); 
  const scoreXScale = useSharedValue(1);    
  const scoreOScale = useSharedValue(1);    
  const leaderboardBg = useSharedValue(0);  
  const questionPop = useSharedValue(0);    
  const endScreenPop = useSharedValue(0);   
  const timerPulse = useSharedValue(1); 

  //  EFECTO CONTROLADOR DE LA IA
  useEffect(() => {
    if (gameMode === "AI" && turn === "O" && !winner && !tournamentWinner && !currentQuestion) {
      clearInterval(timerRef.current);

      const aiTimeout = setTimeout(() => {
        const bestMove = getBestMove(board);
        if (bestMove !== null) {
          executeMove(bestMove, "O");
        }
      }, 1000);

      return () => clearTimeout(aiTimeout);
    }
  }, [turn, winner, tournamentWinner, currentQuestion, gameMode]);

  // Inteligencia de la IA
  const getBestMove = (currentBoard) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let [a, b, c] of lines) {
      if (currentBoard[a] === "O" && currentBoard[b] === "O" && currentBoard[c] === "") return c;
      if (currentBoard[a] === "O" && currentBoard[c] === "O" && currentBoard[b] === "") return b;
      if (currentBoard[b] === "O" && currentBoard[c] === "O" && currentBoard[a] === "") return a;
    }
    for (let [a, b, c] of lines) {
      if (currentBoard[a] === "X" && currentBoard[b] === "X" && currentBoard[c] === "") return c;
      if (currentBoard[a] === "X" && currentBoard[c] === "X" && currentBoard[b] === "") return b;
      if (currentBoard[b] === "X" && currentBoard[c] === "X" && currentBoard[a] === "") return a;
    }
    if (currentBoard[4] === "") return 4;
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => currentBoard[i] === "");
    if (availableCorners.length > 0) {
      return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }
    const availableMoves = currentBoard.map((val, idx) => val === "" ? idx : null).filter(val => val !== null);
    return availableMoves.length > 0 ? availableMoves[Math.floor(Math.random() * availableMoves.length)] : null;
  };

  // ⏱️ EFECTO CRONÓMETRO (Solo corre si el turno actual pertenece a un humano)
  useEffect(() => {
    if (!gameMode || currentQuestion || winner || tournamentWinner) return;
    if (gameMode === "AI" && turn === "O") {
      clearInterval(timerRef.current);
      return;
    }

    setTimeLeft(TIME_LIMIT);
    progressWidth.value = 1;
    progressWidth.value = withTiming(0, { duration: TIME_LIMIT * 1000 });

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const nextTime = prev - 1;
        
        if (nextTime <= 4 && nextTime > 0) {
          timerPulse.value = withRepeat(
            withSequence(withTiming(1.2, { duration: 250 }), withTiming(1, { duration: 250 })),
            -1,
            true
          );
        }

        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerPulse.value = withTiming(1, { duration: 200 });
          setTurn((t) => (t === "X" ? "O" : "X"));
          return TIME_LIMIT;
        }
        return nextTime;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [turn, currentQuestion, winner, tournamentWinner, gameMode]);

  // 🎮 PULSAR CASILLA
  const handleMove = (index, triggerShake) => {
    if (board[index] !== "") {
      triggerShake();
      return;
    }
    if (currentQuestion !== null || winner || tournamentWinner) return;
    if (gameMode === "AI" && turn === "O") return; 

    clearInterval(timerRef.current); 
    setSelectedIndex(index);
    setCurrentQuestion(getRandomQuestion());
    
    questionPop.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.quad) });
  };

  // ✅ RESPUESTA TRIVIA
  const handleAnswer = (isCorrect) => {
    questionPop.value = withTiming(0, { duration: 250, easing: Easing.in(Easing.quad) });

    setTimeout(() => {
      if (isCorrect) {
        executeMove(selectedIndex, turn);
      } else {
        setTurn(turn === "X" ? "O" : "X");
      }
      setCurrentQuestion(null);
      setSelectedIndex(null);
    }, 250);
  };

  // ⚙️ INYECTAR SÍMBOLO EN EL TABLERO
  const executeMove = (index, player) => {
    const newBoard = [...board];
    newBoard[index] = player;
    const win = checkWinner(newBoard);

    if (win) {
      setWinner(win);
      const newScore = { ...score, [win]: score[win] + 1 };
      setScore(newScore);
      setTotalGames(totalGames + 1);

      if (win === "X") {
        scoreXScale.value = withSequence(withSpring(1.4), withSpring(1));
        leaderboardBg.value = withSequence(withTiming(1, { duration: 150 }), withTiming(0, { duration: 400 }));
      } else {
        scoreOScale.value = withSequence(withSpring(1.4), withSpring(1));
        leaderboardBg.value = withSequence(withTiming(2, { duration: 150 }), withTiming(0, { duration: 400 }));
      }

      if (newScore[win] === 3) {
        setTournamentWinner(win);
        endScreenPop.value = withTiming(1, { duration: 500 });
      }
    } else if (!newBoard.includes("")) {
      setWinner("Empate");
      setTotalGames(totalGames + 1);
    }

    setBoard(newBoard);
    if (!win && newBoard.includes("")) {
      setTurn(player === "X" ? "O" : "X");
    }
  };

  const checkWinner = (currentBoard) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let [a, b, c] of lines) {
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return currentBoard[a];
      }
    }
    return null;
  };

  const nextGame = () => {
    setBoard(Array(9).fill(""));
    setWinner(null);
    setTurn("X");
  };

  const exitToMenu = () => {
    setGameMode(null);
    setBoard(Array(9).fill(""));
    setTurn("X");
    setWinner(null);
    setScore({ X: 0, O: 0 });
    setTotalGames(0);
    setTournamentWinner(null);
    endScreenPop.value = 0;
  };

  // 🎨 ESTILOS ANIMADOS
  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
    backgroundColor: interpolateColor(progressWidth.value, [0.2, 0.7], ["#ef4444", "#10b981"])
  }));

  const animatedLeaderboardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(leaderboardBg.value, [0, 1, 2], ["#1e293b", "#00d4ff15", "#ff4d6d15"])
  }));

  const animScoreX = useAnimatedStyle(() => ({ transform: [{ scale: scoreXScale.value }] }));
  const animScoreO = useAnimatedStyle(() => ({ transform: [{ scale: scoreOScale.value }] }));
  const animatedQuestionStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - questionPop.value) * 150 }], opacity: questionPop.value }));
  const animatedEndStyle = useAnimatedStyle(() => ({ transform: [{ scale: endScreenPop.value }], opacity: endScreenPop.value }));
  const animatedTimerTextStyle = useAnimatedStyle(() => ({ transform: [{ scale: timerPulse.value }], color: timeLeft <= 4 ? "#ef4444" : "#ffffff" }));

  // 🔲 CASILLA ANIMADA
  const Cell = ({ value, index }) => {
    const scale = useSharedValue(1);
    const shakeX = useSharedValue(0);
    const glow = useSharedValue(0);

    useEffect(() => {
      if (value !== "") {
        glow.value = withRepeat(withSequence(withTiming(1, { duration: 1000 }), withTiming(0.3, { duration: 1000 })), -1, true);
      } else { glow.value = 0; }
    }, [value]);

    const cellStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }, { translateX: shakeX.value }],
      borderColor: value === "" ? "#27273a" : (value === "X" ? "#00d4ff" : "#ff4d6d"),
      borderWidth: value !== "" ? 2 : 1,
      shadowColor: value === "X" ? "#00d4ff" : "#ff4d6d",
      shadowOpacity: glow.value * 0.6,
      shadowRadius: glow.value * 10,
    }));

    const triggerShake = () => {
      shakeX.value = withSequence(withTiming(-12, { duration: 60 }), withTiming(12, { duration: 60 }), withTiming(-12, { duration: 60 }), withTiming(12, { duration: 60 }), withTiming(0, { duration: 60 }));
    };

    const press = () => {
      scale.value = withSequence(withSpring(1.2), withSpring(1));
      handleMove(index, triggerShake);
    };

    return (
      <TouchableOpacity onPress={press} activeOpacity={0.8} style={{ margin: 6 }}>
        <Animated.View style={[{ width: 95, height: 95, justifyContent: "center", alignItems: "center", borderRadius: 18, backgroundColor: "#1e1e2f", elevation: 4 }, cellStyle]}>
          <Text style={{ fontSize: 38, fontWeight: "900", color: value === "X" ? "#00d4ff" : "#ff4d6d" }}>{value}</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  // 🏠 PANTALLA DE MENÚ PRINCIPAL
  if (gameMode === null) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0f172a", justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontSize: 42, fontWeight: "900", color: "#ffffff", marginBottom: 10 }}>TIC TAC TOE-QUIZ</Text>
        <Text style={{ fontSize: 16, color: "#94a3b8", marginBottom: 50, fontWeight: "600" }}>Al mejor de 5 partidas</Text>

        <TouchableOpacity onPress={() => setGameMode("PVP")} style={{
          width: "80%", backgroundColor: "#1e293b", paddingVertical: 18, borderRadius: 20, alignItems: "center", marginBottom: 15, borderWidth: 1, borderColor: "#334155"
        }}>
          <Text style={{ color: "#00d4ff", fontSize: 20, fontWeight: "bold" }}>Player 1 vs Player 2 </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setGameMode("AI")} style={{
          width: "80%", backgroundColor: "#1e293b", paddingVertical: 18, borderRadius: 20, alignItems: "center", borderWidth: 1, borderColor: "#334155"
        }}>
          <Text style={{ color: "#ff4d6d", fontSize: 20, fontWeight: "bold" }}>  Player 1 vs IA</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 🎮 PANTALLA DEL JUEGO ACTIVO
  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a", justifyContent: "center", alignItems: "center" }}>
      
      {/* Marcador */}
      <Animated.View style={[{
        width: "85%", padding: 15, borderRadius: 20, flexDirection: "row",
        justifyContent: "space-between", alignItems: "center", marginBottom: 25, borderWidth: 1, borderColor: "#334155"
      }, animatedLeaderboardStyle]}>
        <View>
          <Text style={{ fontSize: 13, color: "#94a3b8", fontWeight: "600", textTransform: "uppercase" }}>Rondas</Text>
          <Text style={{ fontSize: 20, color: "white", fontWeight: "bold" }}>{totalGames} / 5</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Animated.View style={[{ alignItems: "center", marginRight: 20 }, animScoreX]}>
            <Text style={{ fontSize: 14, color: "#00d4ff", fontWeight: "bold" }}>{gameMode === "AI" ? "Tú (X)" : "Jugador X"}</Text>
            <Text style={{ fontSize: 28, color: "white", fontWeight: "900" }}>{score.X}</Text>
          </Animated.View>
          <Text style={{ fontSize: 22, color: "#475569", fontWeight: "bold" }}>VS</Text>
          <Animated.View style={[{ alignItems: "center", marginLeft: 20 }, animScoreO]}>
            <Text style={{ fontSize: 14, color: "#ff4d6d", fontWeight: "bold" }}>{gameMode === "AI" ? "IA (O)" : "Jugador O"}</Text>
            <Text style={{ fontSize: 28, color: "white", fontWeight: "900" }}>{score.O}</Text>
          </Animated.View>
        </View>
      </Animated.View>

      {/* Cronómetro / Estado del Turno */}
      {!winner && !currentQuestion && !tournamentWinner && (
        <View style={{ width: "85%", marginBottom: 25, alignItems: "center" }}>
          {gameMode === "AI" && turn === "O" ? (
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#ff4d6d", marginBottom: 6 }}>Se esta pensando la mejor respuesta..</Text>
          ) : (
            <>
              <Animated.Text style={[{ fontSize: 16, fontWeight: "700", marginBottom: 6 }, animatedTimerTextStyle]}>
                Turno de {turn} ({timeLeft}s)
              </Animated.Text>
              <View style={{ width: "100%", height: 6, backgroundColor: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                <Animated.View style={[{ height: "100%" }, animatedProgressStyle]} />
              </View>
            </>
          )}
        </View>
      )}

      {winner && !tournamentWinner && (
        <Text style={{ fontSize: 22, color: "#fbbf24", fontWeight: "bold", marginBottom: 25 }}>
          {winner === "Empate" ? "🤝 ¡Empate en la ronda!" : (gameMode === "AI" ? (winner === "X" ? "¡Ganaste la ronda! ¡Felicidades!" : " La IA ganó la ronda") : `🎊 Ronda para: ${winner}`)}
        </Text>
      )}

      {/* Tablero */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", width: 330, justifyContent: "center" }}>
        {board.map((cell, i) => (
          <Cell key={i} value={cell} index={i} />
        ))}
      </View>

      {/* Botones de Control de Partida */}
      <View style={{ flexDirection: "row", marginTop: 35, gap: 15 }}>
        {winner && !tournamentWinner && (
          <TouchableOpacity onPress={nextGame} style={{
            backgroundColor: "#10b981", paddingVertical: 14, paddingHorizontal: 25, borderRadius: 50, elevation: 5
          }}>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>Siguiente Ronda ➡️</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={exitToMenu} style={{
          backgroundColor: "#334155", paddingVertical: 14, paddingHorizontal: 25, borderRadius: 50, borderWidth: 1, borderColor: "#475569"
        }}>
          <Text style={{ color: "#e2e8f0", fontSize: 16, fontWeight: "bold" }}>Regresar al menu, para seleccionar otro modo de juego</Text>
        </TouchableOpacity>
      </View>

      {/* Pregunta */}
      {currentQuestion && (
        <Animated.View style={[{
          position: "absolute", bottom: 40, backgroundColor: "#fff", padding: 22, borderRadius: 24, width: "90%", elevation: 10, zIndex: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20
        }, animatedQuestionStyle]}>
          <Text style={{ fontSize: 14, color: "#64748b", fontWeight: "bold", marginBottom: 4, textTransform: "uppercase" }}>Selecciona tu respuesta para poder marcar tu casilla</Text>
          <Text style={{ fontSize: 18, fontWeight: "800", marginBottom: 15, color: "#1e293b" }}>{currentQuestion.text}</Text>
          {currentQuestion.options.map((opt, i) => (
            <TouchableOpacity key={i} onPress={() => handleAnswer(i === currentQuestion.correct)} style={{ padding: 14, marginTop: 10, backgroundColor: "#f8fafc", borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0" }}>
              <Text style={{ fontSize: 15, color: "#334155", fontWeight: "600" }}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      {/* Pantalla Final */}
      {tournamentWinner && (
        <Animated.View style={[{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(15, 23, 42, 0.98)", justifyContent: "center", alignItems: "center", zIndex: 30
        }, animatedEndStyle]}>
          <Text style={{ fontSize: 60, marginBottom: 10 }}>{gameMode === "AI" && tournamentWinner === "O" ? "🤖" : "🏆"}</Text>
          <Text style={{ fontSize: 32, fontWeight: "900", color: "#fbbf24", textAlign: "center", paddingHorizontal: 20 }}>
            {gameMode === "AI" ? (tournamentWinner === "X" ? "¡ERES EL CAMPEÓN!" : "LA IA HA GANADO EL TORNEO") : `¡${tournamentWinner} GANÓ EL TORNEO!`}
          </Text>
          <Text style={{ fontSize: 18, color: "#94a3b8", marginTop: 5, marginBottom: 35, fontWeight: "600" }}>Resultado Final: {score.X} - {score.O}</Text>
          <TouchableOpacity onPress={resetTournament} style={{ backgroundColor: "#3b82f6", paddingVertical: 16, paddingHorizontal: 45, borderRadius: 50, shadowColor: "#3b82f6", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 8 }}>
            <Text style={{ color: "white", fontSize: 18, fontWeight: "bold" }}>Nueva Serie 🔄</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}
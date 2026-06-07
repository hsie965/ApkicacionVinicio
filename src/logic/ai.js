export function getBestMove(board, player) {
  const opponent = player === "X" ? "O" : "X";

  const checkWinner = (b) => {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let [a, b1, c] of lines) {
      if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
    }
    return null;
  };

  const minimax = (newBoard, current) => {
    const winner = checkWinner(newBoard);

    if (winner === player) return { score: 10 };
    if (winner === opponent) return { score: -10 };
    if (!newBoard.includes("")) return { score: 0 };

    let moves = [];

    newBoard.forEach((cell, i) => {
      if (cell === "") {
        let move = { index: i };

        newBoard[i] = current;
        let result = minimax(newBoard, current === player ? opponent : player);
        move.score = result.score;
        newBoard[i] = "";

        moves.push(move);
      }
    });

    let bestMove;
    if (current === player) {
      let bestScore = -Infinity;
      moves.forEach((m, i) => {
        if (m.score > bestScore) {
          bestScore = m.score;
          bestMove = i;
        }
      });
    } else {
      let bestScore = Infinity;
      moves.forEach((m, i) => {
        if (m.score < bestScore) {
          bestScore = m.score;
          bestMove = i;
        }
      });
    }

    return moves[bestMove];
  };

  return minimax([...board], player).index;
}
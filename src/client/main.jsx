import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Chess } from "chess.js";
import "./style.css";

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const symbols = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }
};

function App() {
  const [game, setGame] = useState(() => new Chess());
  const [selected, setSelected] = useState(null);
  const [moves, setMoves] = useState([]);
  const [orientation, setOrientation] = useState("w");

  const board = useMemo(() => {
    const rows = game.board();
    return orientation === "w" ? rows : [...rows].reverse().map(row => [...row].reverse());
  }, [game, orientation]);

  const status = game.isCheckmate()
    ? `Échec et mat — ${game.turn() === "w" ? "Noirs" : "Blancs"} gagnent`
    : game.isDraw()
      ? "Partie nulle"
      : game.isCheck()
        ? "Échec !"
        : `Aux ${game.turn() === "w" ? "Blancs" : "Noirs"} de jouer`;

  function playSquare(square) {
    if (game.isGameOver()) return;
    const piece = game.get(square);

    if (selected) {
      try {
        const next = new Chess(game.fen());
        const result = next.move({ from: selected, to: square, promotion: "q" });
        if (result) {
          setGame(next);
          setSelected(null);
          setMoves([]);
          return;
        }
      } catch {
        // Un déplacement invalide ne modifie pas la partie.
      }
    }

    if (piece && piece.color === game.turn()) {
      setSelected(square);
      setMoves(game.moves({ square, verbose: true }).map(move => move.to));
    } else {
      setSelected(null);
      setMoves([]);
    }
  }

  function newGame() {
    setGame(new Chess());
    setSelected(null);
    setMoves([]);
    setOrientation("w");
  }

  function undoMove() {
    const previousMoves = game.history({ verbose: true }).slice(0, -1);
    const next = new Chess();
    for (const move of previousMoves) {
      next.move({ from: move.from, to: move.to, promotion: move.promotion });
    }
    setGame(next);
    setSelected(null);
    setMoves([]);
  }

  const history = game.history({ verbose: true });
  const movePairs = [];
  for (let i = 0; i < history.length; i += 2) {
    movePairs.push({ number: i / 2 + 1, white: history[i]?.san, black: history[i + 1]?.san });
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">♞</span> chess<span>W</span></a>
        <nav><a className="nav-active" href="#jouer">Jouer</a><a href="#classement">Classement</a><a href="#apprendre">Apprendre</a></nav>
        <button className="profile-button" onClick={() => alert("Les comptes arriveront dans une prochaine version.")}>Se connecter <span>↗</span></button>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="pulse"></span> LE JEU COMMENCE ICI</div>
        <h1>Un coup d’avance.<br /><em>À chaque partie.</em></h1>
        <p>Joue, réfléchis et progresse. Les échecs comme tu les aimes, sans distraction.</p>
      </section>

      <section className="play-layout" id="jouer">
        <div className="board-column">
          <div className="player-line"><div className="player-avatar dark-avatar">♟</div><div><strong>Adversaire</strong><small>Joueur invité</small></div><span className="player-rating">—</span></div>
          <div className="board-frame">
            <div className="chessboard">
              {board.flatMap((row, rowIndex) => row.map((piece, colIndex) => {
                const actualRow = orientation === "w" ? rowIndex : 7 - rowIndex;
                const actualCol = orientation === "w" ? colIndex : 7 - colIndex;
                const square = files[actualCol] + (8 - actualRow);
                const light = (actualRow + actualCol) % 2 === 0;
                const isSelected = selected === square;
                const isTarget = moves.includes(square);
                return <button key={square} aria-label={square} onClick={() => playSquare(square)} className={`square ${light ? "light" : "dark"} ${isSelected ? "selected" : ""} ${isTarget ? "target" : ""}`}>
                  {piece && <span className={`piece ${piece.color === "w" ? "white-piece" : "black-piece"}`}>{symbols[piece.color][piece.type]}</span>}
                  {colIndex === 0 && <span className="coordinate rank">{8 - actualRow}</span>}
                  {rowIndex === 7 && <span className="coordinate file">{files[actualCol]}</span>}
                </button>;
              }))}
            </div>
          </div>
          <div className="player-line bottom-player"><div className="player-avatar light-avatar">♙</div><div><strong>Toi</strong><small>Joueur local</small></div><span className="player-rating">—</span></div>
        </div>

        <aside className="game-panel">
          <div className="panel-heading"><div><span className="section-kicker">PARTIE LOCALE</span><h2>Échiquier</h2></div><span className="live-dot">● En cours</span></div>
          <div className="turn-card"><span className="turn-icon">{game.turn() === "w" ? "♙" : "♟"}</span><div><small>ÉTAT DE LA PARTIE</small><strong>{status}</strong></div></div>
          <div className="panel-actions"><button className="primary-action" onClick={newGame}>＋ Nouvelle partie</button><button className="secondary-action" onClick={undoMove} disabled={history.length === 0}>↶ Annuler</button><button className="secondary-action" onClick={() => setOrientation(value => value === "w" ? "b" : "w")}>⇅ Retourner</button></div>
          <div className="moves-section"><div className="moves-title"><h3>Coups joués</h3><span>{history.length} coups</span></div>
            <div className="move-list">{movePairs.length === 0 ? <div className="empty-moves"><span>♟</span><p>La partie n'a pas encore commencé.</p><small>Déplace une pièce pour jouer ton premier coup.</small></div> : movePairs.map(pair => <div className="move-row" key={pair.number}><span>{pair.number}.</span><strong>{pair.white}</strong><strong>{pair.black || "…"}</strong></div>)}</div>
          </div>
          <div className="coming-soon"><span>✦</span><div><strong>La suite arrive</strong><p>Comptes, parties en ligne et classement seront ajoutés progressivement.</p></div></div>
        </aside>
      </section>
      <footer><span>♞ CHESSW</span><span>Joue à ton rythme.</span><span>© 2026 ChessW</span></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

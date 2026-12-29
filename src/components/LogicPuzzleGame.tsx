import { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameDialog } from "./GameDialog";
import { L } from "@/lib/lang";

interface LogicPuzzleGameProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CardItem {
  id: number;
  label: string;
  icon: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const TECH_CARDS = [
  { label: "React", icon: "react" },
  { label: "Laravel", icon: "laravel" },
  { label: "Docker", icon: "docker" },
  { label: "PostgreSQL", icon: "postgresql" },
  { label: "TypeScript", icon: "typescript" },
  { label: "Python", icon: "python" },
];

export default function LogicPuzzleGame({ isOpen, onClose }: LogicPuzzleGameProps) {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [time, setTime] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [bestTime, setBestTime] = useState<number | null>(null);

  // Initialize Game
  const initGame = () => {
    // Create pairs
    const pairs = [...TECH_CARDS, ...TECH_CARDS].map((item, index) => ({
      id: index,
      label: item.label,
      icon: item.icon,
      isFlipped: false,
      isMatched: false,
    }));

    // Shuffle cards
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }

    setCards(pairs);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setTime(0);
    setIsCompleted(false);
  };

  useEffect(() => {
    if (isOpen) {
      initGame();
      const savedBest = localStorage.getItem("logicpuzzle_besttime");
      if (savedBest) setBestTime(parseInt(savedBest, 10));
    }
  }, [isOpen]);

  // Timer
  useEffect(() => {
    if (!isOpen || isCompleted) return;
    const interval = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, isCompleted]);

  const handleCardClick = (index: number) => {
    if (flippedCards.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedCards, index];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = newFlipped;

      if (newCards[firstIdx].label === newCards[secondIdx].label) {
        // Match!
        setTimeout(() => {
          newCards[firstIdx].isMatched = true;
          newCards[secondIdx].isMatched = true;
          setCards([...newCards]);
          setFlippedCards([]);
          const newMatches = matches + 1;
          setMatches(newMatches);

          if (newMatches === TECH_CARDS.length) {
            setIsCompleted(true);
            if (!bestTime || time < bestTime) {
              setBestTime(time);
              localStorage.setItem("logicpuzzle_besttime", time.toString());
            }
          }
        }, 300);
      } else {
        // Unflip after delay
        setTimeout(() => {
          newCards[firstIdx].isFlipped = false;
          newCards[secondIdx].isFlipped = false;
          setCards([...newCards]);
          setFlippedCards([]);
        }, 800);
      }
    }
  };

  return (
    <GameDialog open={isOpen} onClose={onClose} title={L('Jogo da memória', 'Memory game')} tone="#8b5cf6"
      sub={L('Encontre os pares no menor tempo.', 'Find the pairs in the shortest time.')}
      stats={[[L('Tempo', 'Time'), `${time} s`], [L('Jogadas', 'Moves'), moves], [L('Recorde', 'Best'), bestTime ? `${bestTime} s` : L('Nenhum', 'None')]]}
      tools={<Button variant="secondary" size="icon" onClick={initGame} aria-label={L('Recomeçar', 'Restart')}><RotateCcw className="size-5" /></Button>}>
      <div className="deck">
        {cards.map((card, idx) => {
          const up = card.isFlipped || card.isMatched;
          return (
            <button key={card.id} type="button" className="flip" data-up={up} data-ok={card.isMatched} onClick={() => handleCardClick(idx)} aria-label={up ? card.label : `${L('Carta', 'Card')} ${idx + 1}`}>
              <span><i>JN</i><b><img src={`./assets/tech/${card.icon}.svg`} alt="" />{card.label}</b></span>
            </button>
          );
        })}
        {isCompleted && (
          <div className="over">
            <h4>{L('Pares completos', 'All pairs found')}</h4>
            <p>{time} {L('segundos', 'seconds')}, {moves} {L('jogadas', 'moves')}</p>
            <Button size="lg" onClick={initGame}><RotateCcw className="size-5" />{L('Jogar de novo', 'Play again')}</Button>
          </div>
        )}
      </div>
    </GameDialog>
  );
}

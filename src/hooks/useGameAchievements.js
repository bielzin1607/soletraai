/**
 * Hook reutilizável para processar conquistas durante e após o jogo.
 *
 * Uso nos game screens:
 *   const { toastQueue, consumeToast, reportCorrect, reportGameEnd } = useGameAchievements();
 */
import { useRef, useState, useCallback } from 'react';
import { processCombo, processSpeed, processGameEnd } from '../utils/achievements';

export default function useGameAchievements() {
  // Fila de conquistas para o AchievementToast exibir
  const [toastQueue, setToastQueue] = useState([]);

  // Chama quando o AchievementToast consome o primeiro item da fila
  const consumeToast = useCallback(() => {
    setToastQueue(q => q.slice(1));
  }, []);

  const push = useCallback((achievements) => {
    if (!achievements || achievements.length === 0) return;
    setToastQueue(q => [...q, ...achievements]);
  }, []);

  /**
   * Chamar em onCorrect() com o combo atual e o timeLeft no momento do acerto.
   */
  const reportCorrect = useCallback(async ({ combo, timeLeft }) => {
    const [comboNew, speedNew] = await Promise.all([
      processCombo(combo),
      processSpeed(timeLeft),
    ]);
    push([...comboNew, ...speedNew]);
  }, [push]);

  /**
   * Chamar em finishGame() antes de navegar para Results.
   * Retorna o array de conquistas novas (para passar ao Results).
   */
  const reportGameEnd = useCallback(async (params) => {
    const newAchievements = await processGameEnd(params);
    push(newAchievements);
    return newAchievements;
  }, [push]);

  return { toastQueue, consumeToast, reportCorrect, reportGameEnd };
}

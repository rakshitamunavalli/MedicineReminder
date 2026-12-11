import { useEffect } from "react";
import { startAlarm, stopAlarm, speak, stopSpeaking } from "../utils/alarm";

export default function AlarmScreen({ dose, onTaken, onSnooze }) {
  const { name, dosage, instructions } = dose.medicine;
  const snoozesLeft = 2 - (dose.snoozeCount || 0);

  useEffect(() => {
    startAlarm();
    const sentence =
      `Time to take your medicine. ${name}, ${dosage}.` +
      (instructions ? ` ${instructions}.` : "");
    speak(sentence);
    const id = setInterval(() => speak(sentence), 9000); // repeat every 9 seconds
    return () => {
      clearInterval(id);
      stopAlarm();
      stopSpeaking();
    };
  }, [name, dosage, instructions]);

  return (
    <div className="alarm">
      <div className="alarm-icon">💊</div>
      <h1>Time to take your medicine</h1>
      <h2>{name} · {dosage}</h2>
      {instructions && <p>{instructions}</p>}
      <button className="alarm-btn" onClick={onTaken}>✅ I took it</button>
      {snoozesLeft > 0 && (
        <button className="alarm-btn alarm-snooze" onClick={onSnooze}>
          😴 Snooze ({snoozesLeft} left)
        </button>
      )}
    </div>
  );
}
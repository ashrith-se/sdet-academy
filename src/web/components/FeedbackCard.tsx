import type { Feedback } from '../feedback.js';

/** Coaching text shown ABOVE the real run output. It never replaces tests, stdout, stderr, type errors or screenshots. */
export function FeedbackCard({ feedback }: { feedback: Feedback }) {
  return (
    <section className={`coach coach-${feedback.tone} ${feedback.tone === 'success' ? 'quiz-pop' : ''}`} aria-label="Coach feedback">
      {feedback.xpGain ? (
        <p className="xp-burst" role="status" aria-label={`You earned ${feedback.xpGain} XP`}>
          <span aria-hidden="true">⭐</span> +{feedback.xpGain} XP
        </p>
      ) : null}
      <p className="coach-headline">{feedback.headline}</p>
      {feedback.lines.map((l, i) => (
        <p key={i} className="text-sm">{l}</p>
      ))}
      <p className="text-sm"><b>Next step:</b> {feedback.nextStep}</p>
    </section>
  );
}

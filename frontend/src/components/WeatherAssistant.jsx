import { useState } from 'react';
import './WeatherAssistant.css';

const SUGGESTED_QUESTIONS = [
  'Should I carry an umbrella today?',
  'What should I wear today?',
  'Best time for a walk today?',
  'How does the upcoming forecast look?',
];

const WeatherAssistant = ({ weather, unit = 'C' }) => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [interactionId, setInteractionId] = useState(null);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState('');

  const cityName = weather?.location?.name || 'this city';

  const submitQuestion = async (rawQuestion) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || asking) return;

    setAskError('');
    setAsking(true);
    setQuestion('');
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);

    try {
      const response = await fetch('http://localhost:5000/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          weather,
          unit,
          previousInteractionId: interactionId,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to get an answer from Gemini.');
      }

      if (data?.interactionId) {
        setInteractionId(data.interactionId);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data?.answer || 'No response received.',
        },
      ]);
    } catch (err) {
      setAskError(
        err instanceof Error ? err.message : 'Unable to reach the AI assistant.'
      );
    } finally {
      setAsking(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuestion(question);
  };

  const handleClear = () => {
    setMessages([]);
    setInteractionId(null);
    setAskError('');
  };

  return (
    <section className="card qa-section" aria-label="Weather AI Q&A">
      <div className="qa-header">
        <div className="qa-title-group">
          <span className="qa-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.4l-1.9-5.8L4 10.7l6.1-1.9z" />
            </svg>
          </span>
          <div>
            <h2 className="section-title qa-title">Ask Weather AI</h2>
            <p className="qa-subtitle">
              Ask follow-up questions about {cityName}&apos;s forecast
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            className="qa-clear-btn"
            onClick={handleClear}
            disabled={asking}
          >
            Clear
          </button>
        )}
      </div>

      <div className="qa-chips" role="group" aria-label="Suggested weather questions">
        {SUGGESTED_QUESTIONS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="qa-chip"
            onClick={() => submitQuestion(prompt)}
            disabled={asking}
          >
            {prompt}
          </button>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="qa-messages" aria-live="polite">
          {messages.map((msg, idx) => (
            <div
              key={`${msg.role}-${idx}`}
              className={`qa-bubble ${
                msg.role === 'user' ? 'qa-bubble-user' : 'qa-bubble-ai'
              }`}
            >
              {msg.text}
            </div>
          ))}
          {asking && (
            <div className="qa-bubble qa-bubble-ai qa-thinking">
              Thinking about {cityName}&apos;s forecast...
            </div>
          )}
        </div>
      )}

      {askError && (
        <div className="qa-error" role="alert">
          {askError}
        </div>
      )}

      <form className="qa-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="qa-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`Ask anything about ${cityName}'s weather...`}
          aria-label="Ask a question about the weather"
          maxLength={500}
          disabled={asking}
        />
        <button
          type="submit"
          className="qa-send-btn"
          disabled={asking || !question.trim()}
        >
          <span>{asking ? 'Asking...' : 'Ask'}</span>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      </form>
    </section>
  );
};

export default WeatherAssistant;

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { spring } from './animations.js';
import { Signal } from './Signal.jsx';

const MAX_QUESTION_LENGTH = 500;
// The server accepts this many messages: always odd, from a question to a question.
const MAX_MESSAGES = 11;
const SUGGESTIONS = ['How do I resolve an incident?', 'Who can delete an incident?', 'What do the severities mean?'];

export function Assistant() {
  const { data } = useApi('/assistant');
  return data && <AssistantChat ai={data.ai} />;
}

function AssistantChat({ ai }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState('');
  const buttonRef = useRef(null);
  const inputRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, thinking, error, open]);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  async function ask(text) {
    const question = text.trim();
    if (!question || thinking) return;

    const conversation = [...messages, { role: 'user', content: question }];
    setMessages(conversation);
    setDraft('');
    setError('');
    setThinking(true);
    try {
      const { reply } = await api('/assistant', {
        method: 'POST',
        body: { messages: conversation.slice(-MAX_MESSAGES) },
      });
      setMessages([...conversation, { role: 'assistant', content: reply }]);
    } catch (err) {
      // Put the question back in the box so it can be sent again.
      setMessages(messages);
      setDraft(question);
      setError(err.message);
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <div className="assistant" onKeyDown={(event) => event.key === 'Escape' && open && close()}>
      <AnimatePresence>
        {open && (
          <motion.section
            id="assistant-panel"
            className="assistant-panel"
            aria-label="Help assistant"
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.94, transition: { duration: 0.18 } }}
            transition={spring}
          >
            <header className="assistant-head">
              <h2>Help</h2>
              <button type="button" className="button-ghost" onClick={close}>Close</button>
            </header>

            <div className="assistant-messages" role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
              {messages.length === 0 && !thinking && (
                <>
                  <p>
                    Ask anything about using IncidentDesk.{' '}
                    {ai ? 'Answers come from AI and can be wrong.' : 'You get ready-made answers from the help guide.'}
                  </p>
                  <div className="assistant-suggestions">
                    {SUGGESTIONS.map((suggestion, index) => (
                      <motion.button
                        key={suggestion}
                        type="button"
                        className="button-plain"
                        onClick={() => ask(suggestion)}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ ...spring, delay: 0.12 + index * 0.07 }}
                      >
                        {suggestion}
                      </motion.button>
                    ))}
                  </div>
                </>
              )}
              {messages.map((message, index) => (
                <motion.p
                  key={index}
                  className={`bubble bubble-${message.role}`}
                  initial={{ opacity: 0, y: 14, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={spring}
                >
                  <span className="visually-hidden">{message.role === 'user' ? 'You: ' : 'Assistant: '}</span>
                  {message.content}
                </motion.p>
              ))}
              {thinking && (
                <motion.div className="assistant-thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Signal />
                  <span className="visually-hidden">Thinking</span>
                </motion.div>
              )}
              {error && <p className="alert" role="alert">{error}</p>}
              <div ref={endRef} />
            </div>

            <form className="assistant-form" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                aria-label="Your question"
                placeholder="Type a question"
                maxLength={MAX_QUESTION_LENGTH}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <button type="submit" disabled={thinking}>Ask</button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        ref={buttonRef}
        type="button"
        className="assistant-toggle"
        aria-expanded={open}
        aria-controls={open ? 'assistant-panel' : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...spring, delay: 0.5 }}
      >
        {open ? 'Close help' : 'Need help?'}
      </motion.button>
    </div>
  );
}

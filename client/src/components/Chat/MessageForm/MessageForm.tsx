import React, { useState } from 'react';
import { apiMessages } from '../../../api/message';
import type { Message } from '../../../types/Message';

type Props = {
  roomId: string;
  author: string;
  onSend: (newMessage: Message) => void;
};

export const MessageForm: React.FC<Props> = ({ roomId, author, onSend }) => {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizeText = text.trim();

    if (!normalizeText) {
      return;
    }

    try {
      const { data } = await apiMessages.createMessage(
        roomId,
        author,
        normalizeText,
      );
      onSend(data);
      setText('');
    } catch {
      setError(`Couldn't send message`);
    }
  };

  return (
    <form onSubmit={handleSendMessage} className="mt-3">
      <div className="field has-addons">
        <div className="control is-expanded">
          <input
            className="input"
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>

        <div className="control">
          <button type="submit" className="button is-warning">
            Send ›
          </button>
        </div>
      </div>

      {error && <p className="help is-danger">{error}</p>}
    </form>
  );
};

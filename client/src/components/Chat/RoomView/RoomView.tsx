import type React from 'react';
import type { Room } from '../../../types/Room';
import { useEffect, useState } from 'react';
import type { Message } from '../../../types/Message';
import { apiMessages } from '../../../api/message';
import { MessageForm } from '../MessageForm';
import { WS_URL } from '../../../api/axios';

type Props = {
  selectedRoom: Room;
  author: string;
};

export const RoomView: React.FC<Props> = ({ selectedRoom, author }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState('');

  const addMessage = (newMessage: Message) => {
    setMessages((prev) => {
      return prev.some((mes) => mes.id === newMessage.id)
        ? prev
        : [...prev, newMessage];
    });
  };

  useEffect(() => {
    let isActive = true;

    const loadMessages = async () => {
      try {
        const { data } = await apiMessages.getMessages(selectedRoom.id);

        if (!isActive) {
          return;
        }

        setMessages((prev) => [
          ...data,
          ...prev.filter((msg) => !data.some((h) => h.id === msg.id)),
        ]);
      } catch {
        if (isActive) {
          setError(`Couldn't load messages`);
        }
      }
    };

    loadMessages();
    return () => {
      isActive = false;
    };
  }, [selectedRoom.id]);

  useEffect(() => {
    const socket = new WebSocket(WS_URL);

    socket.addEventListener('open', () => {
      socket.send(JSON.stringify({ roomId: selectedRoom.id }));
    });

    socket.addEventListener('message', (event) => {
      const newMessage = JSON.parse(event.data);

      addMessage(newMessage);
    });

    return () => socket.close();
  }, [selectedRoom.id]);

  return (
    <div className="room-view">
      <h2 className="title is-4"># {selectedRoom.name}</h2>

      {error && <p className="help is-danger">{error}</p>}

      {!error && messages.length === 0 && (
        <p className="has-text-grey has-text-centered">
          No messages yet. Say hi! 👋
        </p>
      )}

      <div className="messages">
        {messages.map((message) => (
          <div key={message.id} className="box mb-3">
            <p>
              <span className="has-text-weight-bold">{message.author}</span>{' '}
              <span className="is-size-7 has-text-grey">
                {new Date(message.date).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </p>
            <p>{message.text}</p>
          </div>
        ))}
      </div>
      <MessageForm
        author={author}
        roomId={selectedRoom.id}
        onSend={addMessage}
      />
    </div>
  );
};

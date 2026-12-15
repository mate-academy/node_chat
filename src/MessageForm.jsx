import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:5001/messages';

export const MessageForm = ({username, roomId}) => {
  const [text, setText] = useState('');

  return (
    <form
      className="field is-horizontal"
      onSubmit={async (event) => {
        event.preventDefault();
        
       await axios.post(API_URL, { text, author: username, roomId });
        
        setText('');
      }}
    >
      <input
        type="text"
        className="input"
        placeholder="Enter a message"
        value={text}
        onChange={event => setText(event.target.value)}
      />
      <button className="button">Send</button>
    </form>
  );
};

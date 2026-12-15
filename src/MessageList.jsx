export const MessageList = ({ messages }) => (
  <ul>
    {messages.map(message => (
      <li key={message.id}>
        <b>{message.author}</b>{' '}
        <small>{new Date(message.time).toLocaleTimeString()}</small>
        <div>{message.text}</div>
      </li>
    ))}
  </ul>
);

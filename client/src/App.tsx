import { useState } from 'react';
import { UserNameForm } from './components/UserNameForm';
import { Chat } from './components/Chat';

export const App = () => {
  const [userName, setUserName] = useState(() => localStorage.getItem('user'));

  const saveUserName = (name: string) => {
    localStorage.setItem('user', name);
    setUserName(name);
  };

  return (
    <div>
      {userName ? (
        <Chat userName={userName} />
      ) : (
        <UserNameForm onSubmit={saveUserName} />
      )}
    </div>
  );
};

import type React from 'react';
import { useState } from 'react';

type Props = {
  onSubmit: (user: string) => void;
};

export const UserNameForm: React.FC<Props> = ({ onSubmit }) => {
  const [name, setName] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizeName = name.trim();

    if (!normalizeName) {
      return;
    }

    onSubmit(normalizeName);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
    </form>
  );
};

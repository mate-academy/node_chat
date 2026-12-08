import type React from 'react';
import { useState } from 'react';
import { apiUsers } from '../../api/users';

type Props = {
  onSubmit: (user: string) => void;
};

export const UserNameForm: React.FC<Props> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizeName = name.trim();

    if (!normalizeName) {
      return;
    }

    try {
      const { data } = await apiUsers.createUser(normalizeName);
      onSubmit(data.name);
    } catch {
      setError('Something went wrong. Try again.');
    }
  };

  return (
    <section className="hero is-fullheight">
      <div className="hero-body">
        <div className="container">
          <div className="columns is-centered">
            <div className="column is-4">
              <form className="box" onSubmit={handleSubmit}>
                <h1 className="title has-text-centered">Chat App</h1>

                <div className="field">
                  <label className="label" htmlFor="name">
                    Name
                  </label>
                  <div className="control">
                    <input
                      autoFocus
                      id="name"
                      className="input"
                      type="text"
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                    {error && <p className="help is-danger">{error}</p>}
                  </div>
                </div>

                <button
                  type="submit"
                  className="button is-fullwidth is-warning"
                >
                  Continue
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

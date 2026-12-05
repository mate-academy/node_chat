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

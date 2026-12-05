import type React from 'react';
import { Sidebar } from './Sidebar';
import { RoomView } from './RoomView';

type Props = {
  userName: string;
};

export const Chat: React.FC<Props> = ({ userName }) => {
  return (
    <section className="hero is-fullheight">
      <div className="hero-body">
        <div className="container">
          <div className="box chat">
            <div className="columns">
              <aside className="column is-3 has-background-dark">
                <Sidebar userName={userName} />
              </aside>
              <main className="column">
                <RoomView />
              </main>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import type React from 'react';

type Props = {
  userName: string;
};

export const Sidebar: React.FC<Props> = ({ userName }) => {
  return (
    <div>
      <div>{userName}</div>
    </div>
  );
};

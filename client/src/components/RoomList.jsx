import { useState } from 'react';

export function RoomList({
  rooms,
  currentRoomId,
  onJoin,
  onCreate,
  onRename,
  onDelete,
}) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');

  async function handleCreate(event) {
    event.preventDefault();

    const name = newName.trim();

    if (name && (await onCreate(name))) {
      setNewName('');
    }
  }

  function startEditing(room) {
    setEditingId(room.id);
    setDraft(room.name);
  }

  async function handleRename(event) {
    event.preventDefault();

    const name = draft.trim();

    if (name && (await onRename(editingId, name))) {
      setEditingId(null);
    }
  }

  function handleDelete(room) {
    const isConfirmed = window.confirm(
      `Delete room "${room.name}" with all its messages?`,
    );

    if (isConfirmed) {
      onDelete(room.id);
    }
  }

  return (
    <aside className="rooms">
      <h2>Rooms</h2>

      {rooms.length === 0 && <p className="muted">No rooms yet</p>}

      <ul>
        {rooms.map((room) => (
          <li
            key={room.id}
            className={room.id === currentRoomId ? 'room active' : 'room'}
          >
            {editingId === room.id ? (
              <form className="inline-form" onSubmit={handleRename}>
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={50}
                  autoFocus
                />
                <button type="submit">Save</button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <button
                  type="button"
                  className="room-name"
                  onClick={() => onJoin(room.id)}
                >
                  {room.name}
                </button>
                <button
                  type="button"
                  className="icon"
                  title="Rename"
                  onClick={() => startEditing(room)}
                >
                  ✎
                </button>
                <button
                  type="button"
                  className="icon"
                  title="Delete"
                  onClick={() => handleDelete(room)}
                >
                  ✕
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          placeholder="New room name"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          maxLength={50}
        />
        <button type="submit" disabled={!newName.trim()}>
          Create
        </button>
      </form>
    </aside>
  );
}

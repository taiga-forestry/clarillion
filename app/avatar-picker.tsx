"use client";

import { AVATAR_OPTIONS } from "../src/game/avatars.js";

type AvatarPickerProps = {
  selectedAvatar: string | null;
  busy?: boolean;
  onSelect: (avatarUrl: string) => void;
};

export function AvatarPicker({ selectedAvatar, busy = false, onSelect }: AvatarPickerProps) {
  return (
    <div className="avatar-picker" role="group" aria-label="Choose an avatar">
      <p className="eyebrow">CHOOSE YOUR AVATAR</p>
      <div className="avatar-options">
        {AVATAR_OPTIONS.map((avatarUrl, index) => (
          <button
            type="button"
            key={avatarUrl}
            className={`avatar-option${selectedAvatar === avatarUrl ? " selected" : ""}`}
            onClick={() => onSelect(avatarUrl)}
            disabled={busy}
            aria-label={`Choose avatar ${index + 1}`}
            aria-pressed={selectedAvatar === avatarUrl}
          >
            <img src={avatarUrl} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function Avatar({ avatarUrl, name, size = "medium" }: { avatarUrl: string | null; name: string; size?: "small" | "medium" | "large" }) {
  return avatarUrl ? <img className={`avatar avatar-${size}`} src={avatarUrl} alt={`${name}'s avatar`} /> : <span className={`avatar avatar-${size} avatar-fallback`} aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>;
}

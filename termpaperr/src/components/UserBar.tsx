import type { User } from "../types/user";
import { formatRoleLabel, isAdminRole, isAuthorRole } from "../utils/roles";

interface UserBarProps {
  user: User | null;
  onLogout: () => void;
}

function UserBar({ user, onLogout }: UserBarProps) {
  if (!user) return null;

  const roleClass = isAdminRole(user.role)
    ? "user-bar__role--admin"
    : isAuthorRole(user.role)
      ? "user-bar__role--author"
      : "user-bar__role--user";

  return (
    <div className="user-bar">
      <div className="user-bar__info">
        {user.name ? (
          <span className="user-bar__name">{user.name}</span>
        ) : null}
        <span className="user-bar__email">{user.email}</span>
        <span className={`user-bar__role ${roleClass}`}>
          {formatRoleLabel(user.role)}
        </span>
      </div>
      <button
        type="button"
        className="auth-button auth-button--secondary"
        onClick={onLogout}
      >
        Вийти
      </button>
    </div>
  );
}

export default UserBar;

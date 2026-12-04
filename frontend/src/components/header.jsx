import "./header.css";

function Header() {

  const user = JSON.parse(localStorage.getItem("user")) || {};

  const role = user.role || "User";
  const name = user.name || role;

  const getPanelTitle = () => {
    if (role === "Admin") {
      return "Admin Panel";
    }

    if (role === "Office") {
      return "Office Panel";
    }

    if (role === "Teacher") {
      return "Teacher Panel";
    }

    if (role === "Student") {
      return "Student Panel";
    }

    return "FinEdge Panel";
  };

  const getRoleText = () => {
    if (role === "Admin") {
      return "Administrator";
    }

    if (role === "Office") {
      return "Office Administrator";
    }

    if (role === "Teacher") {
      return "Teacher";
    }

    if (role === "Student") {
      return "Student";
    }

    return "User";
  };

  return (
    <header className="header">

      <div className="header-left">
        <h2>{getPanelTitle()}</h2>
        <p>Finedge IT Finishing School</p>
      </div>

      <div className="header-right">

        <button className="notification-button">
          🔔
        </button>

        <div className="admin-profile">

          <div className="admin-avatar">
            {name.charAt(0).toUpperCase()}
          </div>

          <div className="admin-details">
            <strong>{name}</strong>
            <span>{getRoleText()}</span>
          </div>

        </div>

      </div>

    </header>
  );
}

export default Header;

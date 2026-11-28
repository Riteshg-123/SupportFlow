
import { Link } from "react-router-dom";
import "../styles/Sidebar.css";
import {
  FaTachometerAlt,
  FaTicketAlt,
  FaPlusCircle,
  FaSignOutAlt,
  FaUsers,
} from "react-icons/fa";

function Sidebar() {
  const storedUser = localStorage.getItem("user");
  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="sidebar">
      <h2 className="sidebar-logo">SupportFlow</h2>

      <ul className="sidebar-menu">
        <li>
          <Link to="/dashboard">
            <FaTachometerAlt /> Dashboard
          </Link>
        </li>

        <li>
          <Link to="/tickets">
            <FaTicketAlt /> Tickets
          </Link>
        </li>

        <li>
          <Link to="/create-ticket">
            <FaPlusCircle /> Create Ticket
          </Link>
        </li>

        {isAdmin && (
          <li>
            <Link to="/agent-workload">
              <FaUsers /> Agent Workload
            </Link>
          </li>
        )}
      </ul>

      <button className="logout-btn" onClick={handleLogout}>
        <FaSignOutAlt /> Logout
      </button>
    </div>
  );
}

export default Sidebar;

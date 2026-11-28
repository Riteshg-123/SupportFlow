import Sidebar from "../components/Sidebar";
import "../styles/Dashboard.css";
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import {
  FaTicketAlt,
  FaClock,
  FaSpinner,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaHourglassHalf,
} from "react-icons/fa";

function Dashboard() {
    const [stats, setStats] = useState({
      total: 0,
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0,
      onTrack: 0,
      atRisk: 0,
      overdue: 0,
      completedSla: 0,
    });

    const [user, setUser] = useState(null);
    const [recentTickets, setRecentTickets] = useState([]);
    const [allTickets, setAllTickets] = useState([]);
    const [selectedSla, setSelectedSla] = useState(null);

    useEffect(() => {
        const loggedInUser = JSON.parse(
          localStorage.getItem("user")
        );

        setUser(loggedInUser);

        fetchStats();
        fetchRecentTickets();
    }, []);

const fetchStats = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "http://localhost:5000/api/tickets/stats",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = response.data.data;

    setStats({
      total: data.total,
      open: data.byStatus.open,
      inProgress: data.byStatus.in_progress,
      resolved: data.byStatus.resolved,
      closed: data.byStatus.closed,

      onTrack: data.bySLA.onTrack,
      atRisk: data.bySLA.atRisk,
      overdue: data.bySLA.overdue,
      completedSla: data.bySLA.completed,
    });
  } catch (error) {
    console.error("Error fetching ticket stats:", error);
  }
};

const fetchRecentTickets = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "http://localhost:5000/api/tickets",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const tickets = response.data.data.tickets;

    setAllTickets(tickets);

    // Latest 5 tickets
    const latestTickets = [...tickets]
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      )
      .slice(0, 5);

    setRecentTickets(latestTickets);
  } catch (error) {
    console.error("Error fetching recent tickets:", error);
  }
};

const filteredSlaTickets = selectedSla
  ? allTickets.filter(
      (ticket) => ticket.slaStatus === selectedSla
    )
  : [];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <div className="dashboard-container">
          <h1 className="dashboard-title">
            {user?.role === "admin" && "Admin Dashboard"}
            {user?.role === "agent" && "Agent Dashboard"}
            {user?.role === "customer" && "Customer Dashboard"}
          </h1>

          <p className="dashboard-subtitle">
            {user?.role === "admin" &&
              "Manage tickets, assignments, and support operations"}
            {user?.role === "agent" &&
              "View and manage your assigned support tickets"}
            {user?.role === "customer" &&
              "Track your support requests and ticket status"}
          </p>

          <div className="stats-container">

              <div className="stat-card">
                <FaTicketAlt size={32} />
                <h3>Total Tickets</h3>
                <h2>{stats.total}</h2>
              </div>

              <div className="stat-card">
                <FaClock size={32} />
                <h3>Open Tickets</h3>
                <h2>{stats.open}</h2>
              </div>

              <div className="stat-card">
                <FaSpinner size={32} />
                <h3>In Progress</h3>
                <h2>{stats.inProgress}</h2>
              </div>

              <div className="stat-card">
                <FaCheckCircle size={32} />
                <h3>Resolved Tickets</h3>
                <h2>{stats.resolved}</h2>
              </div>

              <div className="stat-card">
                <FaTimesCircle size={32} />
                <h3>Closed Tickets</h3>
                <h2>{stats.closed}</h2>
              </div>

          </div>

          {/* SLA Statistics */}
          <div className="sla-dashboard-section">

            <div className="sla-dashboard-heading">
              <h2>SLA Overview</h2>
              <p>Monitor ticket resolution deadlines and performance</p>
            </div>

            <div className="stats-container">

              <div
                className={`stat-card sla-ontrack ${selectedSla === "on_track" ? "selected" : ""}`}
                onClick={() => setSelectedSla(selectedSla === "on_track" ? null : "on_track")}
                style={{ cursor: "pointer" }}
              >
                <FaCheckCircle size={32} />
                <h3>On Track</h3>
                <h2>{stats.onTrack}</h2>
              </div>

              <div
                className={`stat-card sla-atrisk ${selectedSla === "at_risk" ? "selected" : ""}`}
                onClick={() => setSelectedSla(selectedSla === "at_risk" ? null : "at_risk")}
                style={{ cursor: "pointer" }}
              >
                <FaHourglassHalf size={32} />
                <h3>At Risk</h3>
                <h2>{stats.atRisk}</h2>
              </div>

              <div
                className={`stat-card sla-overdue ${selectedSla === "overdue" ? "selected" : ""}`}
                onClick={() => setSelectedSla(selectedSla === "overdue" ? null : "overdue")}
                style={{ cursor: "pointer" }}
              >
                <FaExclamationTriangle size={32} />
                <h3>Overdue</h3>
                <h2>{stats.overdue}</h2>
              </div>

              <div
                className={`stat-card sla-completed ${selectedSla === "completed" ? "selected" : ""}`}
                onClick={() => setSelectedSla(selectedSla === "completed" ? null : "completed")}
                style={{ cursor: "pointer" }}
              >
                <FaCheckCircle size={32} />
                <h3>Completed</h3>
                <h2>{stats.completedSla}</h2>
              </div>

            </div>
          </div>

          {selectedSla && (
          <div className="recent-tickets-section">

            <div className="recent-tickets-header">
              <div>
                <h2>
                  {selectedSla === "on_track" && "On Track Tickets"}
                  {selectedSla === "at_risk" && "At Risk Tickets"}
                  {selectedSla === "overdue" && "Overdue Tickets"}
                  {selectedSla === "completed" && "Completed Tickets"}
                </h2>

                <p>
                  {filteredSlaTickets.length} ticket(s) found
                </p>
              </div>
            </div>

            {filteredSlaTickets.length === 0 ? (
              <div className="no-recent-tickets">
                <p>No tickets found for this SLA status.</p>
              </div>
            ) : (
              <div className="recent-tickets-list">

                {filteredSlaTickets.map((ticket) => (
                  <div className="recent-ticket-row" key={ticket._id}>

                    <div className="ticket-main-info">
                      <h3>{ticket.title}</h3>

                      <p>
                        {ticket.category} •{" "}
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="ticket-meta">

                      <span className={`priority-badge ${ticket.priority}`}>
                        {ticket.priority}
                      </span>

                      <span className={`status-badge ${ticket.status}`}>
                        {ticket.status === "in_progress"
                          ? "In Progress"
                          : ticket.status.charAt(0).toUpperCase() +
                            ticket.status.slice(1)}
                      </span>

                      <Link
                        to={`/tickets/${ticket._id}`}
                        className="view-ticket-btn"
                      >
                        View
                      </Link>

                    </div>

                  </div>
                ))}

              </div>
            )}
          </div>
        )}

          <div className="recent-tickets-section">

            <div className="recent-tickets-header">
              <div>
                <h2>Recent Tickets</h2>
                <p>Latest support requests</p>
              </div>
            </div>

            {recentTickets.length === 0 ? (
              <div className="no-recent-tickets">
                <p>No tickets found.</p>
              </div>
            ) : (
              <div className="recent-tickets-list">

                {recentTickets.map((ticket) => (
                  <div
                    className="recent-ticket-row"
                    key={ticket._id}
                  >

                    <div className="ticket-main-info">
                      <h3>{ticket.title}</h3>

                      <p>
                        {ticket.category} •{" "}
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="ticket-meta">

                      <span
                        className={`priority-badge ${ticket.priority}`}
                      >
                        {ticket.priority}
                      </span>

                      <span
                        className={`status-badge ${ticket.status}`}
                      >
                        {ticket.status === "in_progress"
                          ? "In Progress"
                          : ticket.status.charAt(0).toUpperCase() +
                            ticket.status.slice(1)}
                      </span>

                      <Link
                        to={`/tickets/${ticket._id}`}
                        className="view-ticket-btn"
                      >
                        View
                      </Link>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}

export default Dashboard;

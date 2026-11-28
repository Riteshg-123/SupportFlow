
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import "../styles/AgentWorkload.css";

function AgentWorkload() {
  const [workload, setWorkload] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkload = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:5000/api/tickets/workload",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setWorkload(response.data.data.workload);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load agent workload."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWorkload();
  }, []);

  const totalAssigned = workload.reduce(
    (sum, agent) => sum + agent.total,
    0
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">
        <div className="workload-container">
          <h1>Agent Workload</h1>
          <p className="workload-subtitle">
            Monitor agent assignments and ticket progress.
          </p>

          <div className="workload-summary">
            <div className="workload-card">
              <span>Total Agents</span>
              <h2>{loading ? "—" : workload.length}</h2>
            </div>

            <div className="workload-card">
              <span>Total Assigned Tickets</span>
              <h2>{loading ? "—" : totalAssigned}</h2>
            </div>
          </div>

          <section className="workload-table-section">
            <h2>Agent Performance Overview</h2>

            {loading ? (
              <p>Loading agent workload...</p>
            ) : error ? (
              <p className="workload-error">{error}</p>
            ) : workload.length === 0 ? (
              <p>No agents found.</p>
            ) : (
              <div className="workload-table-wrapper">
                <table className="workload-table">
                  <thead>
                    <tr>
                      <th>Agent</th>
                      <th>Total Assigned</th>
                      <th>Open</th>
                      <th>In Progress</th>
                      <th>Resolved</th>
                    </tr>
                  </thead>

                  <tbody>
                    {workload.map((agent) => (
                      <tr key={agent._id}>
                        <td>
                          <strong>{agent.name}</strong>
                          <small>{agent.email}</small>
                        </td>
                        <td>{agent.total}</td>
                        <td>{agent.open}</td>
                        <td>{agent.inProgress}</td>
                        <td>{agent.resolved}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default AgentWorkload;

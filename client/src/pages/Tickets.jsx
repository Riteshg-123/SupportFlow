
import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Tickets.css";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [user, setUser] = useState(null);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loggedInUser = JSON.parse(
      localStorage.getItem("user")
    );

    setUser(loggedInUser);
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/tickets",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTickets(response.data.data.tickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load tickets. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

const handleDelete = async (ticketId) => {
  const result = await Swal.fire({
    title: "Delete ticket?",
    text: "Are you sure you want to delete this ticket? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    reverseButtons: true,
  });

  if (!result.isConfirmed) return;

  try {
    const token = localStorage.getItem("token");

    await axios.delete(
      `http://localhost:5000/api/tickets/${ticketId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Ticket deleted successfully!");
    fetchTickets();
  } catch (error) {
    console.error(error);

    toast.error(
      error.response?.data?.message ||
        "Failed to delete ticket"
    );
  }
};


  // Get unique categories from actual ticket data
  const categories = [
    ...new Set(
      tickets
        .map((ticket) => ticket.category)
        .filter(Boolean)
    ),
  ].sort();

  // Apply search, filters, and sorting
  const filteredTickets = [...tickets]
    .filter((ticket) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        ticket.title?.toLowerCase().includes(searchText) ||
        ticket.description?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        ticket.priority === priorityFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        ticket.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");
    setSortOrder("newest");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <div className="tickets-container">
          <h1 className="tickets-title">All Tickets</h1>

          {/* Search and filters */}
          <div className="ticket-filters">
            <input
              type="text"
              className="ticket-search"
              placeholder="Search by title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
          </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort tickets"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            <button
              type="button"
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

          <p className="ticket-results-count">
            Showing {filteredTickets.length} of {tickets.length} tickets
          </p>

          {loading ? (
            <p className="ticket-message">Loading tickets...</p>
          ) : errorMessage ? (
            <p className="ticket-message ticket-error">
              {errorMessage}
            </p>
          ) : filteredTickets.length === 0 ? (
            <div className="ticket-empty-state">
              <h3>No tickets found</h3>
              <p>
                Try changing your search or clearing the filters.
              </p>
              <button
                type="button"
                className="clear-filters-btn"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="tickets-table-wrapper">
              <table className="tickets-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Category</th>
                    <th>Created By</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket._id}>
                      <td>{ticket.title}</td>

                      <td>
                        {ticket.status === "in_progress"
                          ? "In Progress"
                          : ticket.status.charAt(0).toUpperCase() +
                            ticket.status.slice(1)}
                      </td>

                      <td>
                        {ticket.priority.charAt(0).toUpperCase() +
                          ticket.priority.slice(1)}
                      </td>

                      <td>{ticket.category}</td>

                      <td>
                        {ticket.createdBy
                          ? ticket.createdBy.name
                          : "Unknown User"}
                      </td>

                      <td className="ticket-actions">
                        <Link
                          to={`/tickets/${ticket._id}`}
                          className="view-ticket-btn"
                        >
                          View
                        </Link>

                        {user?.role === "admin" && (
                          <button
                            type="button"
                            className="delete-ticket-btn"
                            onClick={() => handleDelete(ticket._id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Tickets;

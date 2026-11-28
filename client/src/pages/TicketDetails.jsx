import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import "../styles/TicketDetails.css";
import { toast } from "react-toastify";

function TicketDetails() {
  const { id } = useParams();

  const [ticket, setTicket] = useState(null);
  const [status, setStatus] = useState("");
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState(null);
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");

  const [error, setError] = useState("");

  useEffect(() => {
  const loggedInUser = JSON.parse(
    localStorage.getItem("user")
  );

  setUser(loggedInUser);

    fetchTicket();
    fetchComments();
    fetchActivities();

    if (loggedInUser?.role === "admin") {
      fetchAgents();
    }
  }, []);

  const fetchTicket = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `http://localhost:5000/api/tickets/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTicket(response.data.data.ticket);
      setStatus(response.data.data.ticket.status);
    } catch (error) {
      console.error("Error fetching ticket:", error);

      setError(
        error.response?.data?.message ||
        "Unable to access this ticket"
      );
    }
  };

  const fetchComments = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      `http://localhost:5000/api/comments/ticket/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setComments(response.data.data.comments);
  } catch (error) {
    console.error(error);
  }
};

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `http://localhost:5000/api/tickets/${id}/activities`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setActivities(response.data.data.activities);
    } catch (error) {
      console.error("Error fetching ticket activities:", error);
    } finally {
      setActivityLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const agentUsers = response.data.data.users.filter(
        (user) => user.role === "agent"
      );

      setAgents(agentUsers);
    } catch (error) {
      console.error("Error fetching agents:", error);
    }
};

  const assignTicket = async () => {
  if (!selectedAgent) {
    toast.warning("Please select an agent");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    await axios.patch(
      `http://localhost:5000/api/tickets/${id}/assign`,
      {
        assignedTo: selectedAgent,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Ticket assigned successfully!");

    setSelectedAgent("");

    fetchTicket();
    fetchActivities();
  } catch (error) {
    console.error(error);

    toast.error(
      error.response?.data?.message ||
      "Failed to assign ticket"
    );
  }
};

  const updateStatus = async () => {
  try {
    const token = localStorage.getItem("token");

    await axios.put(
      `http://localhost:5000/api/tickets/${id}`,
      {
        status,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Status updated successfully!");

    fetchTicket();
    fetchActivities();
  } catch (error) {
    console.error(error);

    toast.error(
      error.response?.data?.message ||
      "Failed to update status"
    );
  }
};

  const addComment = async () => {
  if (!newComment.trim()) return;

  try {
    const token = localStorage.getItem("token");

    await axios.post(
      "http://localhost:5000/api/comments",
      {
        ticket: id,
        message: newComment,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.success("Comment added successfully!");

    setNewComment("");

    fetchComments();
    fetchActivities();
  } catch (error) {
    console.error(error);

    toast.error(
      error.response?.data?.message ||
      "Failed to add comment"
    );
  }
};


const getAttachmentBlob = async (attachment) => {
  const token = localStorage.getItem("token");
  const filename = attachment.url.split("/").pop();

  const response = await axios.get(
    `http://localhost:5000/api/tickets/${id}/attachments/${encodeURIComponent(filename)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      },
      responseType: "blob"
    }
  );

  return new Blob([response.data], {
    type: attachment.fileType
  });
};

// View attachment
const handleAttachmentView = async (attachment) => {
  const previewWindow = window.open("about:blank", "_blank");

  try {
    const blob = await getAttachmentBlob(attachment);
    const fileUrl = URL.createObjectURL(blob);

    if (previewWindow) {
      previewWindow.location.href = fileUrl;
    } else {
      toast.warning("Please allow pop-ups to view attachments.");
      URL.revokeObjectURL(fileUrl);
      return;
    }

    setTimeout(() => {
      URL.revokeObjectURL(fileUrl);
    }, 300000);

  } catch (error) {
    if (previewWindow) previewWindow.close();

    console.error("Attachment view error:", error);
    toast.error("Unable to view attachment. Please try again.");
  }
};

// Download attachment
const handleAttachmentDownload = async (attachment) => {
  try {
    const blob = await getAttachmentBlob(attachment);
    const fileUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = attachment.fileName;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      URL.revokeObjectURL(fileUrl);
    }, 60000);

  } catch (error) {
    console.error("Attachment download error:", error);
    toast.error("Unable to download attachment. Please try again.");
  }
};


  if (!ticket) {
    return (
      <div className="ticket-error">
        {error || "Loading..."}
      </div>
    );
  }

  return (
  <div className="dashboard-layout">

    <Sidebar />

    <div className="main-content">

      <div className="ticket-details-container">

        <h1>{ticket.title}</h1>

        <div className="ticket-info">

          <p>
            <strong>Description:</strong>
            {ticket.description}
          </p>

          <p>
            <strong>Priority:</strong>
            {ticket.priority}
          </p>

          <p>
            <strong>Category:</strong>
            {ticket.category}
          </p>

          <p>
            <strong>Created By:</strong>
            {ticket.createdBy
              ? ticket.createdBy.name
              : "Unknown User"}
          </p>

          <p>
            <strong>Assigned To:</strong>
            {ticket.assignedTo
              ? ticket.assignedTo.name
              : "Not Assigned"}
          </p>

          <p>
            <strong>Created At:</strong>
            {new Date(
              ticket.createdAt
            ).toLocaleString()}
          </p>

          {/* SLA Information */}
          <div className="sla-info">

            <h3>SLA Tracking</h3>

            <p>
              <strong>Due Date:</strong>{" "}
              {ticket.slaDueDate
                ? new Date(ticket.slaDueDate).toLocaleString()
                : "Not Available"}
            </p>

            <p>
              <strong>SLA Status:</strong>{" "}
              <span className={`sla-badge ${ticket.slaStatus}`}>
                {ticket.slaStatus === "on_track" && "On Track"}
                {ticket.slaStatus === "at_risk" && "At Risk"}
                {ticket.slaStatus === "overdue" && "Overdue"}
                {ticket.slaStatus === "completed" && "Completed"}
              </span>
            </p>

            {ticket.resolvedAt && (
              <p>
                <strong>Resolved At:</strong>{" "}
                {new Date(ticket.resolvedAt).toLocaleString()}
              </p>
            )}

          </div>

        </div>

        {/* Ticket Attachments */}
        <div className="ticket-attachments-section">
          <div className="attachments-heading">
            <div>
              <h2>Attachments</h2>
              <p>Files uploaded with this support ticket</p>
            </div>

            <span className="attachment-count">
              {ticket.attachments?.length || 0} Files
            </span>
          </div>

          {!ticket.attachments || ticket.attachments.length === 0 ? (
            <div className="no-attachments">
              <span className="attachment-empty-icon">📂</span>
              <p>No attachments uploaded for this ticket.</p>
            </div>
          ) : (
            <div className="ticket-attachments-list">
              {ticket.attachments.map((attachment, index) => {
                const isImage = attachment.fileType?.startsWith("image/");
                const isPdf = attachment.fileType === "application/pdf";

                return (
                  <div
                    className="ticket-attachment-item"
                    key={`${attachment.url}-${index}`}
                  >
                    <div className="attachment-file-icon">
                      {isImage ? "🖼️" : isPdf ? "📕" : "📄"}
                    </div>

                    <div className="attachment-file-details">
                      <strong title={attachment.fileName}>
                        {attachment.fileName}
                      </strong>

                      <small>
                        {isImage ? "Image" : isPdf ? "PDF Document" : "File"}
                        {" · "}
                        {(attachment.fileSize / (1024 * 1024)).toFixed(2)} MB
                      </small>
                    </div>

                    <div className="attachment-actions">
                      <button
                        type="button"
                        className="attachment-view-btn"
                        onClick={() => handleAttachmentView(attachment)}
                      >
                        View
                      </button>

                      <button
                        type="button"
                        className="attachment-download-btn"
                        onClick={() => handleAttachmentDownload(attachment)}
                      >
                        ↓ Download
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

          {user && user.role === "admin" && (
              <div className="assignment-section">

                <h3>Assign Ticket</h3>

                <select
                  value={selectedAgent}
                  onChange={(e) =>
                    setSelectedAgent(e.target.value)
                  }
                >
                  <option value="">Select Agent</option>

                  {agents.map((agent) => (
                    <option
                      key={agent._id}
                      value={agent._id}
                    >
                      {agent.name} ({agent.email})
                    </option>
                  ))}
                </select>

                <button
                  onClick={assignTicket}
                  className="assign-btn"
                >
                  Assign Ticket
                </button>

              </div>
            )}

          {user && (user.role === "agent" || user.role === "admin") ? (
          <div className="status-section">

            <h3>Status</h3>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <button
              onClick={updateStatus}
              className="update-btn"
            >
              Update Status
            </button>

          </div>
        ) : (
          <div className="status-section">

            <h3>Status</h3>

            <p className={`ticket-status ${ticket.status}`}>
              {ticket.status === "open" && "Open"}
              {ticket.status === "in_progress" && "In Progress"}
              {ticket.status === "resolved" && "Resolved"}
              {ticket.status === "closed" && "Closed"}
            </p>

          </div>
        )}

      {/* Ticket Activity History */}
      <div className="activity-section">

        <div className="activity-heading">
          <div>
            <h2>Activity History</h2>
            <p>Track all updates and actions on this ticket</p>
          </div>

          <span className="activity-count">
            {activities.length} Activities
          </span>
        </div>

        {activityLoading ? (
          <p className="activity-empty">Loading activity history...</p>
        ) : activities.length === 0 ? (
          <p className="activity-empty">
            No activity history available yet.
          </p>
        ) : (
          <div className="activity-timeline">

            {activities.map((activity) => (

              <div className="activity-item" key={activity._id}>

                <div className={`activity-icon ${activity.action}`}>
                  {activity.action === "created" && "🎫"}
                  {activity.action === "assigned" && "👤"}
                  {activity.action === "status_updated" && "🔄"}
                  {activity.action === "comment_added" && "💬"}
                  {activity.action === "resolved" && "✅"}
                  {activity.action === "closed" && "🔒"}
                </div>

                <div className="activity-content">

                  <div className="activity-title-row">
                    <strong>
                      {activity.description}
                    </strong>

                    <span className="activity-date">
                      {new Date(activity.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p>
                    By{" "}
                    <strong>
                      {activity.performedBy?.name || "Unknown User"}
                    </strong>

                    {activity.performedBy?.role && (
                      <span className="activity-role">
                        {activity.performedBy.role}
                      </span>
                    )}
                  </p>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

      <hr />

      <h2>Comments</h2>

        {comments.length === 0 ? (
          <p>No comments yet.</p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment._id}
              className="comment-card"
            >
              <strong>
                {comment.user
                  ? comment.user.name
                  : "Unknown User"}
              </strong>

              <p>{comment.message}</p>
            </div>
          ))
        )}

        <textarea
          rows="4"
          value={newComment}
          onChange={(e) =>
            setNewComment(e.target.value)
          }
          placeholder="Write a comment..."
        />

        <button
          onClick={addComment}
          className="comment-btn"
        >
          Add Comment
        </button>

      </div>

    </div>

  </div>
);
}

export default TicketDetails;

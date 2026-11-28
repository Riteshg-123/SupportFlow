
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import "../styles/CreateTicket.css";
import { toast } from "react-toastify";

function CreateTicket() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Authentication");
  const [priority, setPriority] = useState("low");

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
  ];

  // Release preview URLs when files change or component unmounts
  useEffect(() => {
    return () => {
      files.forEach((file) => {
        URL.revokeObjectURL(file.previewUrl);
      });
    };
  }, [files]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    const validFiles = [];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        toast.warning(
          `${file.name}: Only JPG, PNG, WEBP and PDF files are allowed.`
        );
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.warning(`${file.name}: File size cannot exceed 5 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    const remainingSlots = 5 - files.length;
    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.warning("You can upload a maximum of 5 files.");
    }

    const newFiles = filesToAdd.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file)
    }));

    setFiles((prev) => [...prev, ...newFiles]);

    // Allow selecting the same file again later
    e.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((prev) => {
      const updatedFiles = [...prev];
      URL.revokeObjectURL(updatedFiles[index].previewUrl);
      updatedFiles.splice(index, 1);
      return updatedFiles;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.warning("Please enter ticket title and description.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("priority", priority);

      files.forEach((item) => {
        formData.append("attachments", item.file);
      });

      const response = await axios.post(
        "http://localhost:5000/api/tickets",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success("Ticket created successfully!");

      console.log(response.data);

      setTitle("");
      setDescription("");
      setCategory("Authentication");
      setPriority("low");

      setFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (error) {
      console.error("Create ticket error:", error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Failed to create ticket"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="main-content">
        <div className="create-ticket-container">

          <h1>Create New Ticket</h1>

          <form onSubmit={handleSubmit}>

            <div>
              <label>Title</label>
              <br />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter ticket title"
                required
              />
            </div>

            <br />

            <div>
              <label>Description</label>
              <br />
              <textarea
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your issue"
                required
              />
            </div>

            <br />

            <div>
              <label>Category</label>
              <br />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Authentication</option>
                <option>Bug</option>
                <option>Feature Request</option>
                <option>Technical Support</option>
              </select>
            </div>

            <br />

            <div>
              <label>Priority</label>
              <br />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <br />

            {/* Attachment Section */}
            <div className="attachment-section">
              <label>Attach Screenshots / Documents</label>

              <p>
                Supported formats: JPG, PNG, WEBP, PDF.
                Maximum 5 files, 5 MB each.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleFileChange}
                disabled={files.length >= 5}
              />

              {files.length > 0 && (
                <div className="attachment-preview-list">
                  {files.map((item, index) => (
                    <div
                      className="attachment-preview-item"
                      key={`${item.file.name}-${index}`}
                    >
                      {item.file.type.startsWith("image/") ? (
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="attachment-thumbnail"
                        />
                      ) : (
                        <div className="attachment-pdf-icon">
                          PDF
                        </div>
                      )}

                      <div className="attachment-file-info">
                        <span>{item.file.name}</span>
                        <small>
                          {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                        </small>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="remove-attachment-btn"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p>{files.length} / 5 files selected</p>
            </div>

            <br />

            <button type="submit" disabled={loading}>
              {loading ? "Creating Ticket..." : "Create Ticket"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateTicket;

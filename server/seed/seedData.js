
const path = require("path");

// Load environment variables from server/.env
require("dotenv").config({
  path: path.join(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const connectDB = require("../config/db");

// Import existing models
const User = require("../models/User");
const Ticket = require("../models/Ticket");
const Comment = require("../models/Comment");
const TicketActivity = require("../models/TicketActivity");

// Demo login credentials
const DEMO_PASSWORD = "Demo@123";

// Safety switch: prevents accidental database deletion
if (process.env.RUN_DEMO_SEED !== "true") {
  console.error(
    "Seeding blocked. Set RUN_DEMO_SEED=true to continue."
  );
  process.exit(1);
}


const verifyDatabase = async () => {
  await connectDB();

  const expectedDatabase = process.env.DEMO_DATABASE_NAME;
  const actualDatabase = mongoose.connection.name;

  if (!expectedDatabase) {
    throw new Error("DEMO_DATABASE_NAME is missing from .env");
  }

  if (actualDatabase !== expectedDatabase) {
    throw new Error(
      `Database mismatch! Expected: ${expectedDatabase}, Connected: ${actualDatabase}`
    );
  }

  console.log(`Database verified: ${actualDatabase}`);
};

const adminData = [
  {
    name: "Rahul Sharma",
    email: "rahul.sharma@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "admin",
  },
  {
    name: "Priya Deshmukh",
    email: "priya.deshmukh@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "admin",
  },
];

const agentData = [
  {
    name: "Amit Patil",
    email: "amit.patil@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "agent",
  },
  {
    name: "Sneha Kulkarni",
    email: "sneha.kulkarni@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "agent",
  },
  {
    name: "Rohit Joshi",
    email: "rohit.joshi@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "agent",
  },
  {
    name: "Neha More",
    email: "neha.more@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "agent",
  },
  {
    name: "Akash Shah",
    email: "akash.shah@supportflow.example.com",
    password: DEMO_PASSWORD,
    role: "agent",
  },
];

const customerData = [
  { name: "Kunal Mehta", email: "kunal.mehta@example.com" },
  { name: "Ananya Rao", email: "ananya.rao@example.com" },
  { name: "Siddharth Gupta", email: "siddharth.gupta@example.com" },
  { name: "Pooja Nair", email: "pooja.nair@example.com" },
  { name: "Vikram Desai", email: "vikram.desai@example.com" },
  { name: "Riya Chavan", email: "riya.chavan@example.com" },
  { name: "Arjun Malhotra", email: "arjun.malhotra@example.com" },
  { name: "Ishita Verma", email: "ishita.verma@example.com" },
  { name: "Aditya Pawar", email: "aditya.pawar@example.com" },
  { name: "Kavya Iyer", email: "kavya.iyer@example.com" },
  { name: "Nikhil Jadhav", email: "nikhil.jadhav@example.com" },
  { name: "Meera Reddy", email: "meera.reddy@example.com" },
  { name: "Varun Kapoor", email: "varun.kapoor@example.com" },
  { name: "Tanvi Joshi", email: "tanvi.joshi@example.com" },
  { name: "Omkar Shinde", email: "omkar.shinde@example.com" },
].map((customer) => ({
  ...customer,
  password: DEMO_PASSWORD,
  role: "customer",
}));


const createDemoUsers = async () => {
  const allUserData = [
    ...adminData,
    ...agentData,
    ...customerData,
  ];

  const createdUsers = [];

  for (const userData of allUserData) {
    const user = new User(userData);

    // save() triggers your existing bcrypt password hashing middleware
    await user.save();

    createdUsers.push(user);
  }

  const admins = createdUsers.filter(
    (user) => user.role === "admin"
  );

  const agents = createdUsers.filter(
    (user) => user.role === "agent"
  );

  const customers = createdUsers.filter(
    (user) => user.role === "customer"
  );

  console.log("Demo users created successfully:");
  console.log(`Admins: ${admins.length}`);
  console.log(`Agents: ${agents.length}`);
  console.log(`Customers: ${customers.length}`);

  return { admins, agents, customers };
};


const ticketTemplates = [
  {
    title: "Unable to login to customer dashboard",
    description: "I am unable to log in to my account even after entering the correct email and password. The page keeps showing an invalid credentials error.",
    category: "Account & Login",
    priority: "high",
    status: "open",
    customerIndex: 0,
    agentIndex: 0,
    ageHours: 2,
  },
  {
    title: "Payment deducted but order not confirmed",
    description: "The amount was deducted from my UPI account, but my order is still showing payment pending. Please verify the transaction.",
    category: "Payment & Billing",
    priority: "high",
    status: "in_progress",
    customerIndex: 1,
    agentIndex: 1,
    ageHours: 6.5,
  },
  {
    title: "Unable to download monthly invoice",
    description: "The invoice download option is not working in my billing section. I need the invoice for my company records.",
    category: "Payment & Billing",
    priority: "medium",
    status: "open",
    customerIndex: 2,
    agentIndex: 2,
    ageHours: 3,
  },
  {
    title: "Application crashes after updating",
    description: "After installing the latest application update, the application closes automatically whenever I open the reports page.",
    category: "Technical Issue",
    priority: "high",
    status: "in_progress",
    customerIndex: 3,
    agentIndex: 0,
    ageHours: 12,
  },
  {
    title: "Request to update registered mobile number",
    description: "I have changed my mobile number and need help updating it in my account profile.",
    category: "Account & Login",
    priority: "low",
    status: "open",
    customerIndex: 4,
    agentIndex: 3,
    ageHours: 5,
  },
  {
    title: "Incorrect amount displayed on invoice",
    description: "The invoice generated for this month shows an amount different from the payment confirmation. Please check the billing calculation.",
    category: "Payment & Billing",
    priority: "medium",
    status: "in_progress",
    customerIndex: 5,
    agentIndex: 4,
    ageHours: 20,
  },
  {
    title: "Unable to reset account password",
    description: "I requested a password reset link multiple times but have not received the email.",
    category: "Account & Login",
    priority: "medium",
    status: "open",
    customerIndex: 6,
    agentIndex: 1,
    ageHours: 30,
  },
  {
    title: "Dashboard reports showing incorrect data",
    description: "The dashboard is displaying incorrect monthly sales figures. The totals do not match the downloaded report.",
    category: "Technical Issue",
    priority: "high",
    status: "open",
    customerIndex: 7,
    agentIndex: 2,
    ageHours: 12,
  },
  {
    title: "Subscription renewal payment failed",
    description: "My subscription renewal failed even though my bank account has sufficient balance. Please help me complete the renewal.",
    category: "Payment & Billing",
    priority: "high",
    status: "in_progress",
    customerIndex: 8,
    agentIndex: 3,
    ageHours: 7,
  },
  {
    title: "Request for additional user access",
    description: "We need to add two more employees to our company workspace. Please guide us through the process.",
    category: "Account & Login",
    priority: "low",
    status: "open",
    customerIndex: 9,
    agentIndex: 4,
    ageHours: 8,
  },
  {
    title: "Email notifications are not being received",
    description: "I am not receiving ticket update notifications or account activity emails. Please investigate the notification settings.",
    category: "Technical Issue",
    priority: "medium",
    status: "resolved",
    customerIndex: 10,
    agentIndex: 0,
    ageHours: 60,
  },
  {
    title: "Unable to upload documents",
    description: "The document upload feature displays an error when I try to upload PDF files larger than 2 MB.",
    category: "Technical Issue",
    priority: "high",
    status: "open",
    customerIndex: 11,
    agentIndex: 1,
    ageHours: 12,
  },
  {
    title: "Refund not received after cancellation",
    description: "My order was cancelled several days ago, but the refund has not appeared in my original payment account.",
    category: "Payment & Billing",
    priority: "high",
    status: "in_progress",
    customerIndex: 12,
    agentIndex: 2,
    ageHours: 10,
  },
  {
    title: "Profile information not updating",
    description: "Changes made to my company profile are not being saved. The previous information appears again after refreshing.",
    category: "Account & Login",
    priority: "medium",
    status: "open",
    customerIndex: 13,
    agentIndex: 3,
    ageHours: 20,
  },
  {
    title: "Request for technical assistance",
    description: "We are experiencing slow loading times while accessing the customer management module. Please investigate.",
    category: "Technical Issue",
    priority: "low",
    status: "closed",
    customerIndex: 14,
    agentIndex: 4,
    ageHours: 120,
  },
  {
    title: "Duplicate transaction recorded",
    description: "The same payment appears twice in my transaction history. Please verify and correct the duplicate entry.",
    category: "Payment & Billing",
    priority: "high",
    status: "open",
    customerIndex: 0,
    agentIndex: 2,
    ageHours: 12,
  },
  {
    title: "Cannot access shared workspace",
    description: "My team invited me to a shared workspace, but I receive an access denied message when opening the invitation.",
    category: "Account & Login",
    priority: "medium",
    status: "in_progress",
    customerIndex: 1,
    agentIndex: 3,
    ageHours: 20,
  },
  {
    title: "Search functionality not working",
    description: "Searching for customer records returns no results even when the records exist in the system.",
    category: "Technical Issue",
    priority: "low",
    status: "open",
    customerIndex: 2,
    agentIndex: 4,
    ageHours: 10,
  },
  {
    title: "Unable to change subscription plan",
    description: "The upgrade option is not responding when I try to move from the basic plan to the professional plan.",
    category: "Payment & Billing",
    priority: "medium",
    status: "resolved",
    customerIndex: 3,
    agentIndex: 0,
    ageHours: 48,
  },
  {
    title: "Account temporarily locked",
    description: "My account was locked after several login attempts. I need assistance restoring access.",
    category: "Account & Login",
    priority: "high",
    status: "open",
    customerIndex: 4,
    agentIndex: 1,
    ageHours: 12,
  },


  {
    title: "Two-factor authentication code not received",
    description: "I am not receiving the OTP required to complete two-factor authentication. Please help me regain access.",
    category: "Account & Login",
    priority: "high",
    status: "in_progress",
    customerIndex: 5,
    agentIndex: 0,
    ageHours: 5,
  },
  {
    title: "Unable to view previous payment history",
    description: "The payment history section is not displaying transactions from previous months. I need these records for reconciliation.",
    category: "Payment & Billing",
    priority: "medium",
    status: "open",
    customerIndex: 6,
    agentIndex: 1,
    ageHours: 4,
  },
  {
    title: "Exported customer report has missing records",
    description: "The exported customer report contains fewer records than the dashboard. Please investigate the export functionality.",
    category: "Technical Issue",
    priority: "high",
    status: "in_progress",
    customerIndex: 7,
    agentIndex: 2,
    ageHours: 9,
  },
  {
    title: "Request to change company account email",
    description: "Our company email address has changed. Please guide us through updating the primary account email.",
    category: "Account & Login",
    priority: "low",
    status: "open",
    customerIndex: 8,
    agentIndex: 3,
    ageHours: 6,
  },
  {
    title: "Payment receipt is not available",
    description: "The payment was successful, but I cannot download the receipt from the transaction details page.",
    category: "Payment & Billing",
    priority: "medium",
    status: "resolved",
    customerIndex: 9,
    agentIndex: 4,
    ageHours: 36,
  },
  {
    title: "Application loading slowly during peak hours",
    description: "The application takes several minutes to load customer records during business hours. Please check the performance.",
    category: "Technical Issue",
    priority: "high",
    status: "open",
    customerIndex: 10,
    agentIndex: 0,
    ageHours: 10,
  },
  {
    title: "Unable to remove former employee access",
    description: "A former employee still appears in our workspace user list. We need assistance removing their access.",
    category: "Account & Login",
    priority: "medium",
    status: "in_progress",
    customerIndex: 11,
    agentIndex: 1,
    ageHours: 15,
  },
  {
    title: "Subscription invoice email not received",
    description: "The latest subscription invoice is available in the billing section, but the invoice email was never delivered.",
    category: "Payment & Billing",
    priority: "low",
    status: "closed",
    customerIndex: 12,
    agentIndex: 2,
    ageHours: 72,
  },
  {
    title: "Dashboard session expires unexpectedly",
    description: "My dashboard session expires after a few minutes even while I am actively working. Please check the session timeout.",
    category: "Technical Issue",
    priority: "medium",
    status: "open",
    customerIndex: 13,
    agentIndex: 3,
    ageHours: 8,
  },
  {
    title: "Request to reactivate suspended account",
    description: "Our account was suspended unexpectedly. Please review the account status and help us restore access.",
    category: "Account & Login",
    priority: "high",
    status: "resolved",
    customerIndex: 14,
    agentIndex: 4,
    ageHours: 30,
  },
];


const SLA_HOURS = {
  high: 8,
  medium: 24,
  low: 48,
};

const createDemoTickets = async (customers, agents) => {
  const createdTickets = [];

  for (const [index, template] of ticketTemplates.entries()) {
    const createdAt = new Date(
      Date.now() - template.ageHours * 60 * 60 * 1000
    );

    const slaDueDate = new Date(
      createdAt.getTime() +
        SLA_HOURS[template.priority] * 60 * 60 * 1000
    );

    const isCompleted = ["resolved", "closed"].includes(
      template.status
    );

    let slaStatus = "on_track";
    let resolvedAt = null;

    if (isCompleted) {
      slaStatus = "completed";

      resolvedAt = new Date(
        createdAt.getTime() +
          (template.ageHours * 0.7 * 60 * 60 * 1000)
      );
    } else if (slaDueDate <= new Date()) {
      slaStatus = "overdue";
    } else {
      const remainingHours =
        (slaDueDate.getTime() - Date.now()) /
        (1000 * 60 * 60);

      if (
        remainingHours <=
        SLA_HOURS[template.priority] * 0.25
      ) {
        slaStatus = "at_risk";
      }
    }

    const ticket = new Ticket({
      title: template.title,
      description: template.description,
      category: template.category,
      priority: template.priority,
      status: template.status,

      createdBy: customers[template.customerIndex]._id,
      assignedTo: agents[template.agentIndex]._id,

      slaDueDate,
      slaStatus,
      resolvedAt,

      attachments: [],

      createdAt,
      updatedAt: resolvedAt || createdAt,
    });

    await ticket.save();

    createdTickets.push(ticket);
  }

  console.log(
    `Successfully created ${createdTickets.length} demo tickets`
  );

  return createdTickets;
};


const commentTemplates = [
  {
    customerMessage:
      "I have included the relevant details. Please check this issue and help me resolve it.",
    agentMessage:
      "Thank you for reporting this issue. I am checking the details and will update you shortly.",
  },
  {
    customerMessage:
      "I tried again, but the issue is still occurring. Please investigate.",
    agentMessage:
      "We have received your update. Our support team is investigating the issue.",
  },
  {
    customerMessage:
      "Please let me know if you need any additional information from my side.",
    agentMessage:
      "Thank you for your patience. We are reviewing your request and will share an update.",
  },
  {
    customerMessage:
      "This issue is affecting our daily work. Please provide an update.",
    agentMessage:
      "We understand the inconvenience. We are working on identifying the cause.",
  },
  {
    customerMessage:
      "Could you please confirm whether this issue has been resolved?",
    agentMessage:
      "We have reviewed your request and are working on the next steps.",
  },
];

const createDemoComments = async (tickets, customers, agents) => {
  let commentCount = 0;

  for (const [index, ticket] of tickets.entries()) {
    const template = commentTemplates[index % commentTemplates.length];

    const elapsedTime =
      Date.now() - ticket.createdAt.getTime();

    const customerCommentDate = new Date(
      ticket.createdAt.getTime() + elapsedTime * 0.25
    );

    const agentCommentDate = new Date(
      ticket.createdAt.getTime() + elapsedTime * 0.60
    );

    const comments = [
      {
        ticket: ticket._id,
        user: ticket.createdBy,
        message: template.customerMessage,
        createdAt: customerCommentDate,
        updatedAt: customerCommentDate,
      },
      {
        ticket: ticket._id,
        user: ticket.assignedTo,
        message: template.agentMessage,
        createdAt: agentCommentDate,
        updatedAt: agentCommentDate,
      },
    ];

    await Comment.insertMany(comments);

    commentCount += comments.length;
  }

  console.log(
    `Successfully created ${commentCount} demo comments`
  );
};


const createDemoActivities = async (tickets, customers, agents) => {
  const activities = [];

  for (const ticket of tickets) {
    const createdAt = ticket.createdAt;
    const customerId = ticket.createdBy;
    const agentId = ticket.assignedTo;

    // Ticket created
    activities.push({
      ticket: ticket._id,
      action: "created",
      description: "Ticket was created by the customer.",
      performedBy: customerId,
      createdAt,
      updatedAt: createdAt,
    });

    // Ticket assigned
    const assignedDate = new Date(
      createdAt.getTime() + 2 * 60 * 1000
    );

    activities.push({
      ticket: ticket._id,
      action: "assigned",
      description: "Ticket was assigned to a support agent.",
      performedBy: agentId,
      createdAt: assignedDate,
      updatedAt: assignedDate,
    });

    // Comment added
    const commentDate = new Date(
      createdAt.getTime() +
        (Date.now() - createdAt.getTime()) * 0.60
    );

    activities.push({
      ticket: ticket._id,
      action: "comment_added",
      description: "A support agent added a comment.",
      performedBy: agentId,
      createdAt: commentDate,
      updatedAt: commentDate,
    });

    // Status update
    if (ticket.status !== "open") {
      const statusDate = new Date(
        createdAt.getTime() +
          (Date.now() - createdAt.getTime()) * 0.65
      );

      activities.push({
        ticket: ticket._id,
        action: "status_updated",
        description: `Ticket status was updated to ${ticket.status.replace("_", " ")}.`,
        performedBy: agentId,
        createdAt: statusDate,
        updatedAt: statusDate,
      });
    }

    // Resolved or closed
    if (ticket.status === "resolved" || ticket.status === "closed") {
      const completedDate = ticket.resolvedAt || new Date();

      activities.push({
        ticket: ticket._id,
        action: ticket.status === "closed" ? "closed" : "resolved",
        description:
          ticket.status === "closed"
            ? "Ticket was closed successfully."
            : "Ticket was resolved successfully.",
        performedBy: agentId,
        createdAt: completedDate,
        updatedAt: completedDate,
      });
    }
  }

  await TicketActivity.insertMany(activities);

  console.log(
    `Successfully created ${activities.length} ticket activities`
  );
};


const clearExistingData = async () => {
  console.log("Clearing existing SupportFlow demo data...");

  // Delete dependent records first
  await TicketActivity.deleteMany({});
  await Comment.deleteMany({});
  await Ticket.deleteMany({});
  await User.deleteMany({});

  console.log("Existing demo data cleared successfully.");
};


const main = async () => {
  try {
    // 1. Connect and verify the database
    await verifyDatabase();

    // 2. Clear old records
    await clearExistingData();

    // 3. Create demo users
    const { admins, agents, customers } =
      await createDemoUsers();

    // 4. Create demo tickets
    const tickets = await createDemoTickets(
      customers,
      agents
    );

    // 5. Create ticket comments
    await createDemoComments(
      tickets,
      customers,
      agents
    );

    // 6. Create activity history
    await createDemoActivities(
      tickets,
      customers,
      agents
    );

    console.log("\n================================");
    console.log("SUPPORTFLOW DEMO DATA CREATED");
    console.log("================================");
    console.log(`Admins: ${admins.length}`);
    console.log(`Agents: ${agents.length}`);
    console.log(`Customers: ${customers.length}`);
    console.log(`Tickets: ${tickets.length}`);
    console.log(`Comments: ${tickets.length * 2}`);
    console.log("================================");

  } catch (error) {
    console.error("Demo seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

main();

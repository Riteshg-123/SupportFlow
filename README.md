# SupportFlow

A MERN Stack Customer Support Ticket Management System.

## Features

- User Authentication (JWT)
- Role Based Access Control (Admin, Agent, Customer)
- Ticket Management
- Comment System
- MongoDB Atlas Integration
- Password Hashing using bcrypt
- Protected API Routes

## Tech Stack

Frontend:
- React.js
- Vite

Backend:
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

Authentication:
- JWT
- bcryptjs

## API Endpoints

### Auth
POST /api/auth/login

### Users
GET /api/users
POST /api/users
PUT /api/users/:id
DELETE /api/users/:id

### Tickets
GET /api/tickets
POST /api/tickets
PUT /api/tickets/:id
DELETE /api/tickets/:id

### Comments
GET /api/comments/ticket/:ticketId
POST /api/comments
DELETE /api/comments/:id

## Installation

### Backend

cd server
npm install
npm run dev

### Frontend

cd client
npm install
npm run dev

## Author

Ritesh Gotad
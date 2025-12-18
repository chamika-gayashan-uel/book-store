# 📚 Book Store MERN Stack Project

This project is a full-stack **Book Store application** developed using the **MERN stack** with integrated **blockchain functionality**.  
The system is structured into three main modules: **frontend**, **backend**, and **smart contracts**, each maintained in a separate directory.

---

## 📁 Project Structure

book-store-mern/
│
├── frontend/ # React.js application (Vite)
├── backend/ # Express.js server application
└── smart-contract/ # Blockchain smart contracts (Hardhat + Thirdweb)

---

## 🛠 Technology Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js with Express.js
- **Database:** MongoDB
- **Blockchain:** Ethereum
- **Smart Contracts:** Hardhat (initialized using Thirdweb)
- **Styling:** Tailwind CSS

---

## 📦 Prerequisites

Before running the project, ensure the following are installed:

- Node.js (v18 or later)
- npm (Node Package Manager)
- MongoDB (local or cloud)
- Web3 wallet (e.g., MetaMask)

---

## ⚙️ Installation & Setup

All required libraries must be installed using **npm install** inside each module directory.

---

### 🔹 Backend Setup (Express.js)

The backend is an **Express.js application** responsible for API handling, authentication, database operations, and blockchain interaction.

```bash
cd backend
npm install
npm run dev
```  
---
### 🔹 Frontend Setup (React.js)

The frontend is a React.js Single Page Application, initialized using Vite, and handles user interaction and UI rendering.

```bash
cd frontend
npm install
npm run dev
```  
---
### 🔹 Smart Contract Setup (Hardhat + Thirdweb)

The smart contract module is a Hardhat-based blockchain application, initialized using Thirdweb, and manages blockchain transactions and royalty logic.

```bash
cd smart-contract
npm install
npx hardhat compile
npx hardhat run scripts/deploy.js
```  

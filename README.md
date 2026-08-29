# 🏎️ LicenFlow - React Frontend

A modern, responsive, and intuitive React-based Web Application built for managing driver and vehicle licensing operations (**LicenFlow**). This repository represents the independent **Frontend Layer**, which communicates via REST APIs with an external ASP.NET Core Web API backend.

---

## 🎨 Key Features & UI Highlights

* **Modern & Clean UI:** Designed with modern admin dashboard aesthetics, fully customized with RTL (Right-to-Left) layout support.
* **Interactive Dashboard:** Live real-time system metrics, analytics, and record counts fetched directly from backend endpoints.
* **Seamless Navigation:** Client-side routing powered by `React Router v6` for fast, single-page transitions without page reloads.
* **Authentication Flow & Protected Routes:** Secured route handling with persistent user authentication states using `localStorage`.
* **Comprehensive Licensing Services:** Dedicated views for License Renewal, Replacement (Damaged/Lost), International License Issuance, and License Detain/Release workflows.

---

## 🛠️ Tech Stack & Dependencies

* **Core Framework:** React 18+
* **Routing:** React Router DOM (v6)
* **Styling & Layout:** Inline Styling / CSS-in-JS + Modern CSS3 (Flexbox & Grid)
* **API Communication:** Fetch API / Axios
* **Tooling & Environment:** Node.js, npm, VS Code / Cursor

---

⚡ Getting Started & Setup
## 1. Prerequisites
Make sure you have Node.js (v16+ recommended) and npm installed on your system.

## 2. Installation
Clone the repository and install the project dependencies:

`git clone [https://github.com/HananNosirat/LicenFlow-Frontend.git](https://github.com/HananNosirat/LicenFlow-Frontend.git)
cd LicenFlow-Frontend
npm install`


## 3. Backend API Configuration
Ensure your ASP.NET Core Web API backend is running locally (default endpoint: http://localhost:5290 or your configured API port) so the React app can retrieve and send data successfully.

## 4. Running the Development Server
Start the local React development server:

`npm start
The app will open automatically in your browser at http://localhost:5174.`

🚀 Deployment / Push Commands
To commit and push this README.md to your GitHub repository:

`git add README.md
git commit -m "Add official English README documentation for React Frontend"
git push origin main`


## 📂 Project Directory Structure

```text
src/
├── components/                   # Application Modules & View Components
│   ├── ApplicationsList.jsx       # Applications management list
│   ├── Dashboard.jsx              # Main analytics & stats dashboard
│   ├── DetainLicense.jsx          # License detention management
│   ├── InternationalLicenses.jsx  # Issue international driver licenses
│   ├── InternationalLicensesList.jsx # International licenses directory
│   ├── Login.jsx                  # User login & authentication modal
│   ├── PeopleList.jsx             # People directory management
│   ├── ReleaseLicense.jsx         # Release detained licenses
│   ├── RenewLicense.jsx           # Driving license renewal module
│   ├── ReplacementLicense.jsx     # Damaged/Lost replacement module
│   ├── Sidebar.jsx                # Responsive navigation sidebar
│   └── UsersList.jsx              # System users management
│
├── App.jsx                       # Main application layout, routing & header
├── index.js                      # Application entry point
└── App.css                       # Global styles & resets
```


## 🎬 Video Demo

[![Watch Application Demo]
`https://drive.google.com/file/d/1LloUIEXaGRrMO0gUmU8wYnSUBZmYFH_5/view?usp=drive_link`

> **Thank you for watching!**  
> *Note: This demo highlights key features of the application. For full workflows and implementation details, please explore the repository code.*


💻 Developer
Developed and maintained by Hanan.

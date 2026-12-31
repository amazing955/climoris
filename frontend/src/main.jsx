// Import React's DOM renderer so the App component can appear in the browser.
import React from "react";
import ReactDOM from "react-dom/client";

// Import the main dashboard component and its global styles.
import App from "./App.jsx";
import "./styles.css";

// Render the application inside the root element from index.html.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

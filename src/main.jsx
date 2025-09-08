import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./pages/App";
import RegistroPage from "./pages/RegistroPage";

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<RegistroPage />
	</StrictMode>
);

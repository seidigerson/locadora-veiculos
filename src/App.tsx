import { Route, Routes } from "react-router-dom";
import { Alert } from "./components/Alert";
import { Navbar } from "./components/Navbar";
import Home from "./pages/Home";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="*"
          element={
            <div className="container py-4">
              <Alert type="warning" message="Página não encontrada ou ainda em construção." />
            </div>
          }
        />
      </Routes>
    </>
  );
}
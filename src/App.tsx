import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { UserProvider, useUser } from "./context/UserContext";
import { SocketProvider } from "./context/SocketContext";
import UserSetup from "./components/UserSetup/UserSetup";
import GameHub from "./components/GameHub";
import PictionaryGame from "./games/Pictionary/PictionaryGame";
import BattleshipGame from "./games/Battleship/BattleshipGame";
import CardGame from "./games/CardGame/CardGame";
import "./App.css";

const AppRoutes = () => {
  try {
    const { isAuthenticated } = useUser();

    if (!isAuthenticated) {
      return <UserSetup />;
    }

    return (
      <Routes>
        <Route path="/" element={<GameHub />} />
        <Route path="/pictionary" element={<PictionaryGame />} />
        <Route path="/battleship" element={<BattleshipGame />} />
        <Route path="/cards" element={<CardGame />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  } catch (error) {
    console.error("Error in AppRoutes:", error);
    return (
      <div style={{ padding: "2rem", color: "white", textAlign: "center" }}>
        <h1>Error Loading App</h1>
        <p>{String(error)}</p>
        <button onClick={() => window.location.reload()}>Reload Page</button>
      </div>
    );
  }
};

function App() {
  return (
    <UserProvider>
      <SocketProvider>
        <Router>
          <AppRoutes />
        </Router>
      </SocketProvider>
    </UserProvider>
  );
}

export default App;

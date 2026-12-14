import { useEffect } from "react";
import { api } from "./services/api";

function App() {
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const data = await api.get("/health");

        console.log(data);
      } catch (error) {
        console.error(error);
      }
    };

    checkConnection();
  }, []);

  return (
    <h1>Mi aplicación</h1>
  );
}

export default App;
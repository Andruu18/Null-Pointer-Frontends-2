import { useEffect } from "react";
import { api } from "./services/api";
import { BotonSOS } from "./Components/BotonSOS/ButtonSOS";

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
    <>
      <h1>Mi aplicación</h1>
      <BotonSOS />
    </>
  );
}

export default App;
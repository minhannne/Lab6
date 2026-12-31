import { AuthForm } from "./AuthForm";
import { EvidenceUpload } from "./EvidenceUpload";
import "./App.css";

function App() {
  return (
    <main>
      <h1 lang="en">Evidence Feed</h1>
      <AuthForm />
      <EvidenceUpload />
    </main>
  );
}

export default App;
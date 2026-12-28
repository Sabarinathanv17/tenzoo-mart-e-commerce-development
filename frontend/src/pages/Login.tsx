import { useState } from "react";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/api/auth/login/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: email,
          password: password,
        }),
      }
    );

    const data = await response.json();
    
    console.log("STATUS:", response.status);
    console.log("LOGIN RESPONSE:", data);


    if (!response.ok) {
      console.log(data);
      alert("Login failed");
      return;
    }

    localStorage.setItem("access", data.access);
    localStorage.setItem("tenzoo_api_token", data.access);
    localStorage.setItem("refresh", data.refresh);
    localStorage.setItem("tenzoo_refresh_token", data.refresh);

    console.log("SAVED ACCESS:", localStorage.getItem("access"));

    console.log("LOGIN FUNCTION WORKING");

    alert("Login successful!");

    console.log(data);
  } catch (error) {
    console.error(error);
    alert("Server connection failed");
  }
};

  return (
    <div>
      <h2>Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <br />

        <button type="submit">
          Login
        </button>
      </form>
    </div>
  );
}
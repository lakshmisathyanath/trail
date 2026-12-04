import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import "./login.css";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");


  const handleLogin = async (event) => {

    event.preventDefault();

    setError("");

    try {

      const response = await axios.post(
        "/admin_mod/login/",
        {
          email: email,
          password: password
        }
      );

      const user = response.data;


      // Save logged-in user
      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );


      // Open page according to role
      if (user.role === "Admin") {

        navigate("/dashboard");

      } else if (user.role === "Teacher") {

        navigate("/teacher");

      } else if (user.role === "Office") {

        navigate("/office");

      } else if (user.role === "Student") {

        navigate("/student");

      }

    } catch (error) {

      if (error.response) {

        setError(error.response.data.error);

      } else {

        setError("Unable to connect to server");

      }

    }
  };


  return (

    <div className="page">

      {/* LEFT PANEL */}

      <div className="left-panel">

        <div className="brand-block">

          <p className="welcome-text">
            Welcome to
          </p>

          <h1 className="logo-title">
            Fin<span className="logo-orange">e</span>dge
          </h1>

          <p className="tagline">
            Empowering education with technology.
            <br />
            Streamline. Manage. Succeed.
          </p>

        </div>

      </div>


      {/* RIGHT PANEL */}

      <div className="right-panel">

        <div className="login-card">

          <h2>
            Welcome Back!
          </h2>

          <p className="subtitle">
            Sign in to access your dashboard
          </p>


          {/* LOGIN FORM */}

          <form
            onSubmit={handleLogin}
            className="login-form"
          >

            <label>

              <span>
                Email
              </span>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="admin@finedge.com"
                required
              />

            </label>


            <label>

              <span>
                Password
              </span>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="••••••"
                required
              />

            </label>


            <div className="link-row">

              <a href="#">
                Forgot Password?
              </a>

            </div>


            {error ? (
              <p className="error-text">
                {error}
              </p>
            ) : null}


            <button
              type="submit"
              className="login-btn"
            >
              Sign In
            </button>

          </form>

        </div>

      </div>

    </div>

  );
}

export default Login;

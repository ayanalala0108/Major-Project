async function signin() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  try {
    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      msg.style.color = "green";
      msg.textContent = "✅ Registered successfully!";
      setTimeout(() => (window.location.href = "login.html"), 1500);
    } else {
      msg.style.color = "red";
      msg.textContent = "❌ " + data.message;
    }
  } catch (err) {
    msg.style.color = "red";
    msg.textContent = "⚠️ " + err.message;
  }
}

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  try {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      msg.style.color = "green";
      msg.textContent = "✅ Login successful!";
      localStorage.setItem("token", data.token);
      setTimeout(() => (window.location.href = "upload.html"), 1500);
    } else {
      msg.style.color = "red";
      msg.textContent = "❌ " + data.message;
    }
  } catch (err) {
    msg.style.color = "red";
    msg.textContent = "⚠️ " + err.message;
  }
}
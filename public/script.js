let token = localStorage.getItem('token');

// Auth Functions
document.getElementById('register-btn').addEventListener('click', async () => {
  const username = prompt('Username:');
  const password = prompt('Password:');
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  alert(await res.text());
});

document.getElementById('login-btn').addEventListener('click', async () => {
  const username = prompt('Username:');
  const password = prompt('Password:');
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (data.token) {
    token = data.token;
    localStorage.setItem('token', token);
    document.getElementById('booking').style.display = 'block';
    document.getElementById('logout-btn').style.display = 'inline';
    document.getElementById('login-btn').style.display = 'none';
    document.getElementById('register-btn').style.display = 'none';
  } else {
    alert('Login failed');
  }
});

document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('token');
  token = null;
  document.getElementById('booking').style.display = 'none';
  document.getElementById('logout-btn').style.display = 'none';
  document.getElementById('login-btn').style.display = 'inline';
  document.getElementById('register-btn').style.display = 'inline';
});

// Booking Form
document.getElementById('booking-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const patientName = document.getElementById('patient-name').value;
  const contact = document.getElementById('contact').value;
  const hospital = document.getElementById('hospital').value;
  const emergency = document.getElementById('emergency').value;
  const res = await fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ patientName, contact, hospital, emergency })
  });
  alert(await res.text());
});

// Chatbot
document.getElementById('send-chat').addEventListener('click', async () => {
  const input = document.getElementById('chat-input').value;
  const messages = document.getElementById('messages');
  messages.innerHTML += `<p>You: ${input}</p>`;
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: input })
  });
  const data = await res.json();
  messages.innerHTML += `<p>Bot: ${data.response}</p>`;
  document.getElementById('chat-input').value = '';
});

// Voice Assistant
document.getElementById('voice-btn').addEventListener('click', () => {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.onresult = async (event) => {
    const transcript = event.results[0][0].transcript;
    document.getElementById('voice-output').textContent = `You said: ${transcript}`;
    const res = await fetch('/api/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript })
    });
    const data = await res.json();
    alert(data.message);
  };
  recognition.start();
});
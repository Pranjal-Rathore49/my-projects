import { useState } from 'react';
import axios from 'axios';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', {
        name, email, password
      });
      alert(res.data.msg);
    } catch (err) {
      console.error(err.response.data);
      alert(err.response.data.msg || 'Error registering');
    }
  };

  return (
    <form onSubmit={handleRegister}>
      <input type="text" placeholder="Name" onChange={e => setName(e.target.value)} required />
      <input type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
      <button type="submit">Register</button>
    </form>
  );
}

export default Register;

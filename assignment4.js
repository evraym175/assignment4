const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());

function readUsers() {

  const data = fs.readFileSync(path.join(__dirname, 'users.json'), 'utf8');
  return JSON.parse(data);
}

function writeUsers(users) {
  const data = JSON.stringify(users, null, 2);
  fs.writeFileSync(path.join(__dirname, 'users.json'), data, 'utf8');
}

// 1
app.post('/user', (req, res) => {
  const { name, age, email } = req.body;

  if (!name || !age || !email) {
    return res.status(400).json({ message: "Name, age, and email are required." });
  }

  const users = readUsers();

  const existingUser = users.find(user => user.email === email);

  if (existingUser) {
    return res.status(400).json({ message: "Email already exists." });
  }

   const lastUser = users[users.length - 1];
  const newId = lastUser ? lastUser.id + 1 : 1;

  const newUser = {
    id: newId,
    name: name,
    age: age,
    email: email
  };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json({ message: "User added successfully." });
});

// 7.
app.get('/user/:id', (req, res) => {
  const id = parseInt(req.params.id);

  const users = readUsers();

  const user = users.find(user => user.id === id);
  if (!user) {
    return res.status(404).json({ message: "User ID not found." });
  }

  res.json(user);
});

// 5.
app.get('/user', (req, res) => {

  const users = readUsers();
  res.json(users);
});

// 4.
app.get('/user/getByName', (req, res) => {

  const name = req.query.name;

  if (!name) {
    return res.status(400).json({ message: "Name query parameter is required." });
  }

  const users = readUsers();

  const user = users.find(user => user.name.toLowerCase() === name.toLowerCase());

  if (!user) {
    return res.status(404).json({ message: "User name not found." });
  }

  res.json(user);
});

// 6.
app.get('/user/filter', (req, res) => {

  const minAge = parseInt(req.query.minAge);

  if (isNaN(minAge)) {
    return res.status(400).json({ message: "minAge must be a number." });
  }

  const users = readUsers();
  const filteredUsers = users.filter(user => user.age >= minAge);

  if (filteredUsers.length === 0) {

    return res.status(404).json({ message: "no user found" });
  }

  res.json(filteredUsers);
});

// 2
app.patch('/user/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, age, email } = req.body;

  const users = readUsers();
  const userIndex = users.findIndex(user => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  
  if (email) {
    
    const emailExists = users.find(user => user.email === email && user.id !== id);
    if (emailExists) {
      return res.status(400).json({ message: "Email already exists." });
    }
  }

  // Update send feilds 
  if (name !== undefined) users[userIndex].name = name;
  if (age !== undefined) users[userIndex].age = age;
  if (email !== undefined) users[userIndex].email = email;

  writeUsers(users);
  res.json({ message: "User updated successfully." });
});

// 3.
app.delete('/user/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const users = readUsers();
  const userIndex = users.findIndex(user => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  // Remove
  users.splice(userIndex, 1);
  writeUsers(users);

  res.json({ message: "User deleted successfully." });
});


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

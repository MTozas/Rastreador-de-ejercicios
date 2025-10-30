const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cors = require('cors');

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Variables en memoria para usuarios y ejercicios
let users = [];
let exercises = [];

// Ruta para crear usuario
app.post('/api/users', (req, res) => {
  const { username } = req.body;
  const user = { username, _id: (users.length + 1).toString() };
  users.push(user);
  res.json(user);
});

// Ruta para obtener todos los usuarios
app.get('/api/users', (req, res) => {
  res.json(users);
});

// Ruta para agregar ejercicio
app.post('/api/users/:_id/exercises', (req, res) => {
  const { _id } = req.params;
  const { description, duration, date } = req.body;
  const user = users.find(u => u._id === _id);
  if (!user) return res.status(400).json({ error: 'Usuario no encontrado' });

  const exercise = {
    _id: (exercises.length + 1).toString(),
    userId: _id,
    description,
    duration: Number(duration),
    date: date ? new Date(date).toDateString() : new Date().toDateString()
  };
  exercises.push(exercise);

  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    _id: user._id,
    date: exercise.date
  });
});

// Ruta para obtener log de ejercicios
app.get('/api/users/:_id/logs', (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;
  const user = users.find(u => u._id === _id);
  if (!user) return res.status(400).json({ error: 'Usuario no encontrado' });

  let log = exercises.filter(e => e.userId === _id);

  if (from) log = log.filter(e => new Date(e.date) >= new Date(from));
  if (to) log = log.filter(e => new Date(e.date) <= new Date(to));
  if (limit) log = log.slice(0, Number(limit));

  log = log.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date
  }));

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  });
});

// Servidor
const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Servidor ejecutándose en puerto ' + listener.address().port);
});

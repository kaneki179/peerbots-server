// ============================================================
// index.js — Serveur Socket.io pour PEERbots
// Ce fichier est le SERVEUR. Il fait le lien entre
// la tablette de l'enfant (Robot Face)
// et la tablette du thérapeute (Contrôleur)
// ============================================================

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Page de test — ouvre http://localhost:3001 dans le navigateur pour vérifier
app.get('/', (req, res) => {
  res.send('<h1>Serveur PEERbots actif !</h1>');
});

io.on('connection', (socket) => {
  console.log('Appareil connecté :', socket.id);

  socket.on('join-room', (roomCode) => {
    socket.join(roomCode);
    console.log('Salle rejointe :', roomCode);
    socket.to(roomCode).emit('partner-connected');
    socket.emit('room-joined', roomCode);
  });

  socket.on('send-expression', ({ roomCode, expression }) => {
    socket.to(roomCode).emit('receive-expression', expression);
  });

  socket.on('send-speech', ({ roomCode, text }) => {
    socket.to(roomCode).emit('receive-speech', text);
  });

  socket.on('send-scenario', ({ roomCode, scenario }) => {
    socket.to(roomCode).emit('receive-scenario', scenario);
  });
  // Ajoute juste cette ligne dans io.on('connection', ...) :
// après le socket.on('send-scenario', ...)

  socket.on('end-session', ({ roomCode }) => {
  socket.to(roomCode).emit('session-ended');
  console.log('Session terminée :', roomCode);
  });
  socket.on('disconnect', () => {
    console.log('Appareil déconnecté :', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log('Serveur demarre sur le port', PORT);
});
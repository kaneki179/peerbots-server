const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  // Augmenter la limite pour les données audio base64
  maxHttpBufferSize: 10e6, // 10 MB max
});

app.get('/', (req, res) => {
  res.send('<h1>Serveur PEERbots actif !</h1>');
});

io.on('connection', (socket) => {
  console.log('✅ Connecté :', socket.id);

  // Rejoindre une salle
  socket.on('join-room', (roomCode) => {
    socket.join(roomCode);
    console.log(`📡 ${socket.id} → salle "${roomCode}"`);
    socket.to(roomCode).emit('partner-connected');
    socket.emit('room-joined', roomCode);
  });

  // Envoyer une expression
  socket.on('send-expression', ({ roomCode, expression }) => {
    console.log(`😊 Expression "${expression}" → "${roomCode}"`);
    socket.to(roomCode).emit('receive-expression', expression);
  });

  // Envoyer du texte TTS
  socket.on('send-speech', ({ roomCode, text }) => {
    console.log(`🗣️ TTS "${text}" → "${roomCode}"`);
    socket.to(roomCode).emit('receive-speech', text);
  });

  // Envoyer l'audio réel du thérapeute
  socket.on('send-audio', ({ roomCode, audioBase64, mimeType, text }) => {
    const sizeKo = audioBase64 ? Math.round(audioBase64.length * 0.75 / 1024) : 0;
    console.log(`🎙️ Audio (${mimeType}, ~${sizeKo} Ko) → "${roomCode}"`);
    socket.to(roomCode).emit('receive-audio', {
      audioBase64,
      mimeType: mimeType || 'audio/webm',
      text: text || '',
    });
  });

  // Envoyer un scénario complet
  socket.on('send-scenario', ({ roomCode, scenario }) => {
    console.log(`📋 Scénario "${scenario.name}" → "${roomCode}"`);
    socket.to(roomCode).emit('receive-scenario', scenario);
  });

  // Terminer la session
  socket.on('end-session', ({ roomCode }) => {
    console.log(`🔚 Session terminée → "${roomCode}"`);
    socket.to(roomCode).emit('session-ended');
  });

  socket.on('disconnect', () => {
    console.log('❌ Déconnecté :', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Serveur PEERbots démarré sur le port ${PORT}`);
});
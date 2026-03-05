const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const PORT = 3000;

const path = require('path');
app.use(express.static(path.join(__dirname,'public')));/*front*/

app.use(cors());
app.use(bodyParser.json());

// Archivos de datos
const moviesFile = 'peliculas.txt';
const seriesFile = 'series.txt';

// Helper: leer archivo non-blocking y convertir a objetos
function readFile(file, type, callback) {
  fs.readFile(file, 'utf8', (err, data) => {
    if (err) return callback(err);
    const lines = data.trim().split('\n');
    const items = lines.map(line => {
      const parts = line.split(',').map(p => p.trim());
      if (type === 'movie') {
        return { nombre: parts[0], director: parts[1], año: parts[2] };
      } else if (type === 'series') {
        return { nombre: parts[0], año: parts[1], temporadas: parts[2] };
      }
    });
    callback(null, items);
  });
}

// Helper: escribir archivo
function writeFile(file, items, type, callback) {
  const lines = items.map(item => {
    if (type === 'movie') return `${item.nombre}, ${item.director}, ${item.año}`;
    if (type === 'series') return `${item.nombre}, ${item.año}, ${item.temporadas}`;
  });
  fs.writeFile(file, lines.join('\n'), callback);
}

// GET: películas o series
app.get('/catalogo', (req, res) => {
  const tipo = req.query.tipo; // "movie" o "series"
  if (tipo !== 'movie' && tipo !== 'series') {
    return res.status(400).json({ error: 'Tipo inválido' });
  }
  const file = tipo === 'movie' ? moviesFile : seriesFile;
  readFile(file, tipo, (err, items) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(items);
  });
});

// POST: agregar película o serie
app.post('/catalogo', (req, res) => {
  const tipo = req.query.tipo; // "movie" o "series"
  const data = req.body;

  //  Validación inicial
  if (!data || !tipo) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  // Validación específica según tipo
  if (tipo === 'movie') {
    if (!data.nombre || !data.director || !data.año) {
      return res.status(400).json({ error: 'Faltan campos en la película' });
    }
  } else if (tipo === 'series') {
    if (!data.nombre || !data.año || !data.temporadas) {
      return res.status(400).json({ error: 'Faltan campos en la serie' });
    }
  } else {
    return res.status(400).json({ error: 'Tipo inválido' });
  }

  // Normalización de strings
  data.nombre = data.nombre.trim();
  if (data.director) data.director = data.director.trim();
  data.año = data.año.trim();
  if (data.temporadas) data.temporadas = data.temporadas.trim();

  // 4️Leer archivo y agregar nueva entrada
  const file = tipo === 'movie' ? moviesFile : seriesFile;

  readFile(file, tipo, (err, items) => {
    if (err) return res.status(500).json({ error: err.message });

    items.push(data);

    writeFile(file, items, tipo, err => {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: `${tipo} agregada correctamente` });
    });
  });
});

// DELETE: eliminar por nombre
app.delete('/catalogo/:tipo/:nombre', (req, res) => {
  const { tipo, nombre } = req.params;
  if (!nombre || (tipo !== 'movie' && tipo !== 'series'))
    return res.status(400).json({ error: 'Parámetros inválidos' });

  const file = tipo === 'movie' ? moviesFile : seriesFile;
  readFile(file, tipo, (err, items) => {
    if (err) return res.status(500).json({ error: err.message });
    const filtered = items.filter(item => item.nombre !== nombre);
    writeFile(file, filtered, tipo, err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: `${tipo} eliminada correctamente` });
    });
  });
});

// Rechazar otros métodos
app.all('/catalogo', (req, res) => {
  if (!['GET', 'POST', 'DELETE'].includes(req.method))
    return res.status(405).json({ error: 'Método no permitido' });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
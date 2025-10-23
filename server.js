const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database configuration
const pool = new Pool({
  user: process.env.DB_USER || 'postg',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'baseuser',
  password: process.env.DB_PASSWORD || 'admin123',
  port: process.env.DB_PORT || 5432,
});

// Create people table if it doesn't exist
const createTableQuery = `
  CREATE TABLE IF NOT EXISTS personas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    apellido VARCHAR(255) NOT NULL,
    edad INTEGER NOT NULL,
    email VARCHAR(255),
    telefono VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;

pool.query(createTableQuery)
  .then(() => console.log('People table ready'))
  .catch(err => console.error('Error creating people table:', err));

// Routes

// Get all people
app.get('/api/personas', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM personas ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error retrieving people' });
  }
});

// Get a specific person
app.get('/api/personas/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM personas WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Person not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error retrieving person' });
  }
});

// Create a new person
app.post('/api/personas', async (req, res) => {
  const { nombre, apellido, edad, email, telefono } = req.body;
  
  // Validation
  if (!nombre) {
    return res.status(400).json({ error: 'First name is required' });
  }
  
  if (!apellido) {
    return res.status(400).json({ error: 'Last name is required' });
  }
  
  if (isNaN(edad) || edad < 0 || edad > 150) {
    return res.status(400).json({ error: 'Valid age is required (0-150)' });
  }
  
  try {
    const result = await pool.query(
      'INSERT INTO personas (nombre, apellido, edad, email, telefono) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nombre, apellido, edad, email, telefono]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error creating person' });
  }
});

// Update a person
app.put('/api/personas/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, edad, email, telefono } = req.body;
  
  // Validation
  if (!nombre) {
    return res.status(400).json({ error: 'First name is required' });
  }
  
  if (!apellido) {
    return res.status(400).json({ error: 'Last name is required' });
  }
  
  if (isNaN(edad) || edad < 0 || edad > 150) {
    return res.status(400).json({ error: 'Valid age is required (0-150)' });
  }
  
  try {
    const result = await pool.query(
      'UPDATE personas SET nombre = $1, apellido = $2, edad = $3, email = $4, telefono = $5 WHERE id = $6 RETURNING *',
      [nombre, apellido, edad, email, telefono, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Person not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating person' });
  }
});

// Delete a person
app.delete('/api/personas/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query('DELETE FROM personas WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Person not found' });
    }
    
    res.json({ message: 'Person deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error deleting person' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

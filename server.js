const express = require('express');
const mysql = require('mysql2');
const AWS = require('aws-sdk');
const app = express();
const port = 8080;
app.use(express.json()); // :white_tick: Add this line to handle JSON bodies
const secretsManager = new AWS.SecretsManager({ region: 'us-east-1' });
let db;
secretsManager.getSecretValue({ SecretId: 'rds-secret' }, (err, data) => {
  if (err) throw err;
  const secret = JSON.parse(data.SecretString);
  console.log(secret);
  console.log("connecting to db", secret.DBURL);
  db = mysql.createConnection({
    host: secret.DBURL,
    user: secret.USERNAME,
    password: secret.PASSWORD,
    database: secret.DBNAME,
    port: '3306'
  });
  db.connect(err => {
    if (err) throw err;
    console.log("Connected to DB!");
  });
});
// :white_tick: GET Route: Fetch all users
app.get('/data', (req, res) => {
  db.query('SELECT * FROM users', (err, result) => {
    if (err) res.status(500).send("DB error");
    else res.json(result);
  });
});
// :white_tick: POST Route: Add new user
app.post('/add-user', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).send("Name is required");
  db.query('INSERT INTO users (name) VALUES (?)', [name], (err, result) => {
    if (err) return res.status(500).send("DB error while inserting");
    res.send(" User added successfully");
  });
});
app.listen(port, '0.0.0.0', () => {
  console.log(`Backend running on port ${port}`);
});

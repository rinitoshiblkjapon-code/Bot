const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('el bot esta vivo!~');
});

app.listen(3000, () => {
  console.log('servidor keep-alive corriendo en el puerto 8080');
});

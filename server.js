const { connect, disconnect } = require('./src/mongodb');
const express = require('express')
const app = express()
const port = process.env.PORT || 3001

// Middleware para parsear JSON
app.use(express.json())
// bodyparser para parsear el body
app.use(express.urlencoded({ extended: true }))




app.get('/', (req, res) => {
  res.send('Bienvenido a la API de frutas')
})

/* app.use('/frutas', async (req, res, next) => {
  const client = await connect()
  const db = client.db('verduleria')
  const collection = db.collection('frutas')
  app.locals.db = db
  app.locals.collection = collection
  next()
})
app.use('/frutas', async (req, res, next) => {
  // Cada vez que se llame a esta ruta, se cierra la conexión
  res.on('finish', async () => {
    await disconnect()
  })
  next()
})
 */
app.get('/frutas', async (req, res) => {
  const frutas = await app.locals.collection.find({}).toArray()
  if (frutas.length === 0) {
    return res.status(404).send('No se encontraron frutas')
  }
  res.json(frutas)
})

app.get('/frutas/:id', async (req, res) => {
  /* const id = Number(req.params.id) O parseInt(req.params.id) */
  const id = +req.params.id
  /* const fruta = await collection.findOne({ id: id }) */
  const fruta = await app.locals.collection.findOne({ id })
  if (!fruta) {
    return res.status(404).send('No se encontró la fruta')
  }
  res.json(fruta)
})

app.get('/frutas/importe/:precio', async (req, res) => {
  const precio = Number(req.params.precio)
  const frutas = await app.locals.collection.find({ importe: { $gte: precio } }).toArray()
  if (frutas.length === 0) {
    return res.status(404).send(`No se encontraron frutas con un importe mayor a ${precio}`)
  }
  res.json(frutas)
})

app.get('/frutas/nombre/:nombre', async (req, res) => {
  const nombre = req.params.nombre
  const frutas = await app.locals.collection.find({ nombre: { $regex: nombre, $options: 'i' } }).toArray()
  if (frutas.length === 0) {
    return res.status(404).send(`No se encontraron frutas que contengan el nombre ${nombre}`)
  }
  res.json(frutas)
})

/* app.post('/frutas', (req, res) => {
  const { id, imagen, nombre, importe, stock } = req.body
  const fruta = { id, imagen, nombre, importe, stock }
  if (!id) return res.status(400).send('No se envió el id')
  if (!imagen) return res.status(400).send('No se envió la imagen')
  if (!nombre) return res.status(400).send('No se envió el nombre')
  if (!importe) return res.status(400).send('No se envió el importe')
  if (!stock) return res.status(400).send('No se envió el stock')
  if (!fruta) return res.status(400).send('No se envió ninguna fruta')
  app.locals.collection.insertOne(fruta)
    .then(() => {
      res.send('Fruta agregada correctamente')
    }).catch((err) => {
      res.status(500).send('Error al agregar la fruta')
    });
}) */


app.post('/frutas', async (req, res) => {
  const fruta = req.body
  if (!fruta) return res.status(400).send('No se envió ninguna fruta')
  const result = await app.locals.collection.insertOne(fruta)
  if (!result.result.ok) return res.status(500).send('Error al agregar la fruta')
  res.status(201).send('Fruta agregada correctamente')
})

// Actualizar fruta con el id recibido
app.put('/frutas/:id', async (req, res) => {
  const id = +req.params.id
  const fruta = req.body
  if (!id) return res.status(400).send('No se envió el id')
  if (!fruta) return res.status(400).send('No se envió ninguna fruta')
  const result = await app.locals.collection.updateOne({ id: id }, { $set: fruta })
  if (result.matchedCount === 0) return res.status(404).send('No se encontró la fruta para actualizar')
  res.status(200).send({ message: 'Fruta actualizada correctamente', frutaActualizada: fruta })
})

// Actualiza o crea una nueva fruta con el id recibido
/* app.put('/frutas/:id', async (req, res) => {
  const id = +req.params.id
  const fruta = req.body
  if (!id) return res.status(400).send('No se envió el id')
  if (!fruta) return res.status(400).send('No se envió ninguna fruta')
  const result = await app.locals.collection.findOneAndUpdate({ id: id }, { $set: fruta }, { returnDocument: 'after' })
  res.status(200).send({ message: 'Fruta actualizada correctamente', frutaActualizada: result })
})
 */

/* app.delete('/frutas/:id', (req, res) => {
  const id = +req.params.id
  if (!id) return res.status(400).send('No se envió el id')
  app.locals.collection.deleteOne({ id: id })
    .then(result => {
      if (result.deletedCount === 0) return res.status(404).send('No se encontró la fruta para eliminar')
      res.status(204).send()
    }).catch(err => {
      res.status(500).send('Error al eliminar la fruta')
    })
}) */

app.delete('/frutas/:id', async (req, res) => {
  const id = +req.params.id
  if (!id) return res.status(400).send('No se envió el id')
  const result = await app.locals.collection.deleteOne({ id })
  if (result.deletedCount === 0) return res.status(404).send('No se encontró la fruta')
  res.status(204).send()
})

app.use((req, res, next) => {
  res.status(404).send('No encontrado')
})

process.on('SIGINT', async () => {
  console.log('\n🛑 Cerrando conexión con MongoDB...');
  await disconnect()
  process.exit(0);
});

app.listen(port, async () => {
  const client = await connect()
  if (!client) {
    console.log('Error al conectarse a la BD')
    return
  }
  app.locals.db = db = client.db('verduleria')
  app.locals.collection = db.collection('frutas')

  console.log(`http://127.0.0.1:${port}`)
})
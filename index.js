const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const app = express()
require('dotenv').config()
const userRoutes = require('./routes/users/users')
const refreshRoutes = require('./routes/users/refreshtoken')
const auth = require('./middleware/middleware')
const postRoutes = require('./routes/posts/posts')
const myDB = require("mongoose");
const commentRoutes = require('./routes/comments/comments')
const singlePost = require('./routes/posts/post')

const port = process.env.PORT || 2000
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.use('/auth', userRoutes)
app.use('/auth', refreshRoutes)

app.use('/posts', auth, postRoutes )
app.use('/comments', auth, commentRoutes)
app.use('/post', auth, singlePost)

myDB.connect(process.env.MONGO_URI).then(async () => {
  console.log("Connected to MongoDB")
}).catch((err) => {
  console.error("Error connecting to MongoDB:", err)
  process.exit(1);
});

app.listen(port, () => {
  console.log(`Server running on ${port}`)
})
const express = require('express')
const app = express()
const {open} = require('sqlite')
const sql3 = require('sqlite3')
const path = require('path')
const bcrypt = require('bcrypt')
const dbpath = path.join(__dirname, 'userData.db')
let db = null
app.use(express.json())
const connecting = async () => {
  try {
    db = await open({filename: dbpath, driver: sql3.Database})
    app.listen(3000, () => {
      console.log('server started')
    })
  } catch (e) {
    process.exit(1)
  }
}
connecting()
app.post('/register/', async (request, response) => {
  const {username, name, password, gender, location} = request.body
  const hashedpassword = await bcrypt.hash(password, 10)
  const query = `select * from user where username="${username}"`
  const result = await db.get(query)
  if (result === undefined) {
    if (password.length < 5) {
      response.status(400)
      response.send('Password is too short')
      return
    } else {
      const query = `insert into user (username,name,password,gender,location)values("${username}","${name}","${hashedpassword}","${gender}","${location}"
      )`
      const result = await db.run(query)
      response.send('User created successfully')
      return
    }
  } else {
    response.status(400)
    response.send('User already exists')
    return
  }
})

app.post('/login', async (request, response) => {
  const {username, password} = request.body
  const query = `select * from user where username="${username}"`
  const result = await db.get(query)

  if (result === undefined) {
    response.status(400)
    response.send('Invalid user')
  } else {
    const query = `select * from user where username="${username}"`
    const result = await db.get(query)
    const pass = await bcrypt.compare(password, result.password)
    if (pass === false) {
      response.status(400)
      response.send('Invalid password')
    } else {
      response.status(200)
      response.send('Login success!')
    }
  }
})

app.put('/change-password/', async (request, response) => {
  const {username, oldPassword, newPassword} = request.body

  const query = `SELECT * FROM user WHERE username="${username}"`
  const result = await db.get(query)

  const pass = await bcrypt.compare(oldPassword, result.password)

  if (pass === false) {
    response.status(400)
    response.send('Invalid current password')
  } else if (newPassword.length < 5) {
    response.status(400)
    response.send('Password is too short')
  } else {
    const newp = await bcrypt.hash(newPassword, 10)

    const updateQuery = `
      UPDATE user
      SET password="${newp}"
      WHERE username="${username}"
    `

    await db.run(updateQuery)

    response.send('Password updated')
  }
})
module.exports = app

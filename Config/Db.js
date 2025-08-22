const mysql = require("mysql2")

require('dotenv').config()

const db = mysql.createPool({
  host:process.env.DB_HOST,
  user:process.env.DB_USER,
  password:process.env.DB_PASS,
  database:"Mcdonalds",
  
  
})

db.query("SELECT 1", (err, results) => {
  if (err) {
    console.log("❌ Database connection failed:", err)
  } else {
    console.log("✅ Database Connected Successfully..🔥🔥")
  }
})


module.exports = db

const express = require("express");
const cors = require('cors')
const app = express();
const path = require('path')
app.use(cors())

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
}));

const FeedBackRoutes = require('./FeedRoutes/FeedBackRoutes')
app.use(express.urlencoded({ extended: true }));



app.use(express.json())
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const PORT = process.env.PORT || 8080;

app.use("/api/feedbacks",FeedBackRoutes)
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

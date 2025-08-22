const db = require("../config/Db");


// Generate Serial Number
function generateSerialNo(callback) {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ""); 

  const sql = "SELECT serial_no FROM feedbacks WHERE serial_no LIKE ? ORDER BY serial_no DESC LIMIT 1";

  db.query(sql, [`${dateStr}%`], (err, rows) => {
    if (err) {
      console.error("Database error in generateSerialNo:", err);
      return callback(err);
    }

    if (rows.length > 0) {
      const lastSerial = rows[0].serial_no;
      const lastNumber = parseInt(lastSerial.slice(8));
      const newNumber = lastNumber + 1;
      callback(null, dateStr + String(newNumber).padStart(3, "0"));
    } else {
      callback(null, dateStr + "001"); 
    }
  });
}

// 🔹 Add Feedback
exports.addFeedback = (req, res) => {
  try {
    const { name, phone, email, first_time, food_liked, time_slot } = req.body;
    const photo = req.file ? req.file.filename : null;

    
    const invalidNames = ["pqr", "xyz", "aaa"];
    const trimmedName = name?.toString().trim();
    if (!trimmedName || invalidNames.includes(trimmedName.toLowerCase())) {
      return res.status(400).json({ error: "Invalid name" });
    }

    const blockedNumbers = ["1234567890", "9876543210"];
    if (!/^[6-9]\d{9}$/.test(phone) || blockedNumbers.includes(phone)) {
      return res.status(400).json({ error: "Invalid phone number" });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (!["Yes", "No"].includes(first_time)) {
      return res.status(400).json({ error: "Invalid value for first_time" });
    }

    let foods = [];
    if (food_liked) {
      if (Array.isArray(food_liked)) {
        foods = food_liked;
      } else if (typeof food_liked === "string") {
        try {
          foods = JSON.parse(food_liked);
          if (!Array.isArray(foods)) foods = [foods];
        } catch {
          foods = [food_liked]; 
        }
      }
    }
    const availableFoods = ["Big Mac", "Fries", "McNuggets", "Drinks", "Desserts"];
    if (!foods.length || !foods.every(f => availableFoods.includes(f))) {
      return res.status(400).json({ error: "Select at least one valid food item" });
    }

    const validSlots = ["Morning", "Afternoon", "Evening", "Late Night"];
    if (!validSlots.includes(time_slot)) {
      return res.status(400).json({ error: "Invalid time slot" });
    }

    if (!photo) {
      return res.status(400).json({ error: "Photo is required" });
    }


    generateSerialNo((err, serial_no) => {
      if (err) return res.status(500).json({ error: "Failed to generate serial number" });

      const sql = `
        INSERT INTO feedbacks
        (serial_no, name, phone, email, first_time, food_liked, time_slot, photo, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;

      db.query(sql, [serial_no, trimmedName, phone, email, first_time, JSON.stringify(foods), time_slot, photo], (err, result) => {
        if (err) {
          console.error("Database error inserting feedback:", err);
          return res.status(500).json({ error: "Failed to save feedback" });
        }

        res.status(201).json({
          message: "Feedback submitted successfully! ☑️",
          serial_no,
        });
      });
    });
  } catch (err) {
    console.error("Critical synchronous error in addFeedback:", err);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
};



exports.getFeedBacks = (req, res) => {
  const sql = "SELECT * FROM feedbacks ORDER BY created_at DESC";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching feedbacks:", err);
      return res.status(500).json({ error: "Failed to fetch feedbacks" });
    }
    res.status(200).json({ message: "Feedbacks fetched successfully", data: results });
  });
};


exports.getFeedBackById = (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) return res.status(400).json({ error: "Invalid feedback ID" });

  const sql = "SELECT * FROM feedbacks WHERE id = ?";
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error("Error fetching feedback:", err);
      return res.status(500).json({ error: "Failed to fetch feedback" });
    }
    if (!results[0]) return res.status(404).json({ error: "Feedback not found" });

    res.status(200).json({ message: "Feedback fetched successfully", data: results[0] });
  });
};


exports.deleteFeedBack = (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) return res.status(400).json({ error: "Invalid feedback ID" });

  const sql = "DELETE FROM feedbacks WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error deleting feedback:", err);
      return res.status(500).json({ error: "Failed to delete feedback" });
    }
    if (result.affectedRows === 0) return res.status(404).json({ error: "Feedback not found" });

    res.status(200).json({ message: "Feedback deleted successfully" });
  });
};

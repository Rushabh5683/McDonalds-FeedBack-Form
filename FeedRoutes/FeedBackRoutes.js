const express = require('express')
const multer = require('multer')
const { addFeedback, getFeedBacks, getFeedBackById, deleteFeedBack } = require('../Controllers/FeedBackController')

const router = express.Router()


router.get('/getfeedbacks',getFeedBacks)
router.get("/feedback/:id",getFeedBackById)
router.delete('/deletefeedback/:id',deleteFeedBack)

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads"); 
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/addfeedback", upload.single("Photo"),addFeedback);



module.exports = router

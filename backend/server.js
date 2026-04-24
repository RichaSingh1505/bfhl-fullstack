const express = require("express");
const cors = require("cors");
const processData = require("./utils/processor");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body;

    const result = processData(data);

    res.json({
      user_id: "richasingh_15052003",
      email_id: "rs6109@srmist.edu.in",
      college_roll_number: "RA2311003030056",
      ...result
    });

  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

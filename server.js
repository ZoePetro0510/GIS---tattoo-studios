const express = require("express");
const cors = require("cors");
const bodyParser = require('body-parser');
const { MongoClient } = require("mongodb");
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors()); // Allows frontend to communicate with backend
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve static files from current directory

const uri = "mongodb://localhost:27017"; // MongoDB connection URL
const client = new MongoClient(uri);

async function connectDB() {
    await client.connect();
    console.log("Connected to MongoDB");
}
connectDB();

const db = client.db("GIS"); // Your database
const visitors = db.collection("visitors"); // Collection for registered users

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// Handle Registration
app.post("/register", async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: "All fields are required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await visitors.insertOne({ username, email, password: hashedPassword });
        console.log("Inserted User:", username, email);
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        console.error("Error inserting user:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Handle Login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
    }

    try {
        const user = await visitors.findOne({ username });
        console.log("User found:", user);

        if (user && await bcrypt.compare(password, user.password)) {
            console.log("Password match");
            res.status(200).send('Login successful');
        } else {
            console.log("Invalid username or password");
            res.status(401).send('Invalid username or password');
        }
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Start Server
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));

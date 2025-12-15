import daliRoutes from "./api/dali.js";
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const app = express();
app.use("/api/dali", daliRoutes);
app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log('Server listening on ' + PORT));

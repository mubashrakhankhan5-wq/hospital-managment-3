const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');


const app = express();
app.use(cors());
app.use(express.json());

const connectionString = 'postgresql://neondb_owner:npg_zNT23UGFCDtu@ep-bitter-moon-am268bt1-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'

const pool = new Pool({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
});

// --- AUTO SEED DATA FUNCTION ---
// Ye function tables banayega aur 10 tables ka data insert karey ga
async function seedDatabase() {
    try {
        // Table creation queries
        await pool.query(`
            CREATE TABLE IF NOT EXISTS Patients (patient_id INT PRIMARY KEY, name VARCHAR(50), age INT, gender VARCHAR(10), phone VARCHAR(15));
            CREATE TABLE IF NOT EXISTS Departments (dept_id INT PRIMARY KEY, dept_name VARCHAR(50));
            CREATE TABLE IF NOT EXISTS Doctors (doctor_id INT PRIMARY KEY, name VARCHAR(50), specialization VARCHAR(50), dept_id INT);
            CREATE TABLE IF NOT EXISTS Nurses (nurse_id INT PRIMARY KEY, name VARCHAR(50), dept_id INT);
            CREATE TABLE IF NOT EXISTS Rooms (room_id INT PRIMARY KEY, type VARCHAR(20), status VARCHAR(20));
            CREATE TABLE IF NOT EXISTS Appointments (app_id INT PRIMARY KEY, patient_id INT, doctor_id INT, date DATE);
            CREATE TABLE IF NOT EXISTS Admissions (admission_id INT PRIMARY KEY, patient_id INT, room_id INT, date DATE);
            CREATE TABLE IF NOT EXISTS Medicines (med_id INT PRIMARY KEY, name VARCHAR(50), price INT);
            CREATE TABLE IF NOT EXISTS Prescriptions (pres_id INT PRIMARY KEY, patient_id INT, doctor_id INT, med_id INT);
            CREATE TABLE IF NOT EXISTS Billing (bill_id INT PRIMARY KEY, patient_id INT, amount INT, date DATE);
        `);

        // Check if data exists, if not, insert
        const check = await pool.query("SELECT COUNT(*) FROM Patients");
        if (parseInt(check.rows[0].count) === 0) {
            await pool.query(`
                INSERT INTO Patients VALUES (1,'Ali Khan',25,'Male','0300'), (2,'Sara Ahmed',30,'Female','0301');
                INSERT INTO Departments VALUES (1,'Cardiology'), (2,'Neurology'), (3,'Orthopedics');
                INSERT INTO Doctors VALUES (1,'Dr Ali','Cardiologist',1), (2,'Dr Sara','Neurologist',2);
                INSERT INTO Nurses VALUES (1,'Nurse A',1), (2,'Nurse B',2);
                INSERT INTO Rooms VALUES (1,'General','Available'), (2,'Private','Occupied');
                INSERT INTO Medicines VALUES (1,'Paracetamol',50), (2,'Ibuprofen',80);
                INSERT INTO Billing VALUES (1,1,500,'2025-03-01'), (2,2,700,'2025-03-02');
                -- Add more inserts here for all 10 tables...
            `);
            console.log("✅ Data Seeded Successfully!");
        }
    } catch (err) { console.error("❌ Seeding Error:", err.message); }
}

seedDatabase();

// --- API ROUTES ---
app.get('/:table', async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM ${req.params.table} ORDER BY 1 ASC`);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/:table', async (req, res) => {
    try {
        const keys = Object.keys(req.body);
        const values = Object.values(req.body);
        const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
        const query = `INSERT INTO ${req.params.table} (${keys.join(', ')}) VALUES (${placeholders})`;
        await pool.query(query, values);
        res.json({ message: "Success" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/:table/:idCol/:id', async (req, res) => {
    try {
        await pool.query(`DELETE FROM ${req.params.table} WHERE ${req.params.idCol} = $1`, [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/stats/dashboard', async (req, res) => {
    try {
        const p = await pool.query('SELECT COUNT(*) FROM Patients');
        const d = await pool.query('SELECT COUNT(*) FROM Doctors');
        const b = await pool.query('SELECT SUM(amount) FROM Billing');
        res.json({ patients: p.rows[0].count, doctors: d.rows[0].count, revenue: b.rows[0].sum || 0 });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.listen(3000, () => console.log("Server running: http://localhost:3000"));
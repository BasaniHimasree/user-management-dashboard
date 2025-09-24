const express = require('express');
const path = require('path');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

const dbPath = path.join(__dirname, 'database.db');
let db = null;

const initializeDBandServer = async () => {
    try {
        db = await open({
            filename: dbPath,
            driver: sqlite3.Database,
        });
        const server = app.listen(3000, () => {
            console.log('Server Running at http://localhost:3000/');
        });
        module.exports = server; 
    } catch (e) {
        console.log(`DB Error: ${e.message}`);
        process.exit(1);
    }
};

initializeDBandServer();





// API 1
app.get('/users/', async (request, response) => {
    const getUserQuery = `
    SELECT 
    *
    FROM
    user;`;
    const userArray = await db.all(getUserQuery);
    response.send(userArray
    );
});

// API 2
app.post('/users/', async (request, response) => {
    const userDetails = request.body;
    const { firstname, lastname, email, department } = userDetails;
    const addUserQuery = `
    INSERT INTO 
    user (firstname, lastname, email, department)
    VALUES ('${firstname}', '${lastname}', '${email}', '${department}');`;
    const dbResponse = await db.run(addUserQuery);
    const userId = dbResponse.lastID;
    response.send('User Successfully Added');
});

// API 3
app.get('/users/:userId/', async (request, response) => {
    const { userId } = request.params;
    const getUserQuery1 = `
    SELECT 
    *
    FROM
    user
    WHERE 
    user_id = ${userId};`;
    const userlist = await db.get(getUserQuery1);
    response.send(userlist);
});

// API 4
app.put('/users/:userId/', async (request, response) => {
    const { userId } = request.params;
    const userDetails = request.body;
    const { firstname, lastname, email, department } = userDetails;
    const updateUserQuery = `
    UPDATE user
    SET 
    firstname = "${firstname}",
    lastname = "${lastname}",
    email = "${email}",
    department = "${department}"
    WHERE 
    user_id = ${userId};`;
    await db.run(updateUserQuery);
    response.send('User details updated');
});

// API 5
app.delete('/user/:userId/', async (request, response) => {
    const { userId } = request.params;
    const deleteUserQuery = `
    DELETE
    FROM
    user
    WHERE
    user_id = ${userId};`;
    await db.run(deleteUserQuery);
    response.send('User Deleted');
});

module.exports=app
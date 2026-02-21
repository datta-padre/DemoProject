import mysql from 'mysql2';
import util from 'util'

const conn = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"root",
    database:"project"
});

const exe = util.promisify(conn.query).bind(conn);

export default exe;






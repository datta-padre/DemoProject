import express from "express";
import bodyParser from "body-parser";
import exe from "./conn.js";
import userRoute from "./routes/user.js";
import adminRoute from "./routes/admin.js";
import managerRoute from "./routes/manager.js";
import nodemailer from 'nodemailer'
import session from 'express-session'
import bcrypt from "bcrypt";

const app = express();

app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true,
  })
);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

app.use("/user", userRoute);
app.use("/admin", adminRoute);
app.use("/manager", managerRoute);

app.get("/", (req, res) => {
  res.render("login.ejs");
});

app.get("/create_account",(req,res)=>{
  res.render("Create_account.ejs")
})

app.post("/register",async (req, res) => {
    const { user_name, user_email,user_mobile, user_password,user_dob } = req.body;

    const sql = "INSERT INTO users (user_name, user_email,user_mobile, user_password,dob) VALUES (?, ?, ? ,? , ?)";

    var data = await exe(sql,[user_name,user_email,user_mobile,user_password,user_dob]);
    res.redirect("/");

});
app.post("/check_login", async (req, res) => {

    const { user_email, user_password } = req.body;

    const sql = "SELECT * FROM users WHERE user_email = ? AND status = 'active'";
    const data = await exe(sql, [user_email]);

    if (data.length === 0) {
      return res.redirect("/");
    }

    const user = data[0];

    // 2️⃣ Compare password
    const isMatch = await bcrypt.compare(user_password, user.user_password);

    if (!isMatch) {
      return res.redirect("/");
    }

    if (user.role === "user") {
      res.redirect("/user");
    } else if (user.role === "admin") {
      res.redirect("/admin");
    } else if (user.role === "manager") {
      res.redirect("/manager");
    }

});

app.get("/forgot_password",(req,res)=>{
  res.render("froget.ejs")
})

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "dattapadre357@gmail.com",      // your email
    pass: "tjcq ggke vqpi pktu"    // Gmail App Password
  }
});

app.post("/Send_otp", async(req,res)=>{
  var email = req.body.user_email;
  var data = {"email":email}

  var otp = Math.floor(100000 + Math.random() * 900000);
  req.session.OTP = otp;

    const mailOptions = {
      from: "dattapadre357@gmail.com",
      to: email,
      subject:`OTP ${otp}`,
      text:"Byyyyy"
    };

    const info = await transporter.sendMail(mailOptions);

  console.log(req.session.OTP);
  res.render("check_otp.ejs",{data})
})

app.post("/verify-otp",(req,res)=>{

  if(req.session.OTP == req.body.otp){
    var data ={"email":req.body.email}
    console.log(data)
    res.render("NewPassword.ejs",{data});
  }else{
    res.send("wrong otp ")
  }
  
})

app.post("/change-password",async(req,res)=>{
  var d = req.body;

  var hashedPassword = await bcrypt.hash(d.newpassword, 10);

  const sql = "UPDATE users SET user_password = ? WHERE user_email = ?";

  await exe(sql, [hashedPassword, d.email]);
  res.redirect("/")
})

app.listen(1000);

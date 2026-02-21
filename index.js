import express from "express";
import bodyParser from "body-parser";
import exe from "./conn.js";
import userRoute from "./routes/user.js";
import adminRoute from "./routes/admin.js";
import managerRoute from "./routes/manager.js";

const app = express();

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
  const d = req.body;

  const sql = `SELECT * FROM users WHERE user_email ='${d.user_email}' AND user_password = '${d.user_password}' AND status='active'`;

  const data = await exe(sql);

  if (data.length > 0) {
    if (data[0].role === "user") {
      res.redirect("/user");
    } else if (data[0].role === "admin") {
      res.redirect("/admin");
    } else if (data[0].role === "manager") {
      res.redirect("/manager");
    }
  } else {
    // res.send("Invalid");
    // alert("Invalid user and Password")
    res.redirect("/")
  }
});

app.get("/forgot_password",(req,res)=>{
  res.render("froget.ejs")
})

app.post("/Send_otp",(req,res)=>{
  var email = req.body.user_email;
  var data = {"email":email}
  console.log(data)
  res.render("check_otp.ejs",{data})
})

app.listen(1000);

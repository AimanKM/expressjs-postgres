require("dotenv").config();
import bodyParser from "body-parser";
import express from "express";
import { PrismaClient }  from"@prisma/client";

const prisma = new PrismaClient();

const app = express();
const port = process.env.PORT || 3333;

app.use(bodyParser.json());
app.use(bodyParser.raw({ type: "application/vnd.custom-type" }));
app.use(bodyParser.text({ type: "text/html" }));

app.post("/", async (req, res) => {
  const user = await prisma.user.create({
    data: {
      name: 'Aiman',
      email: 'sdswds@gmail.com',
    }
  });
  res.send(user);
});

app.get('/', async (req, res) => {
  const user = await prisma.user.findMany();
  res.json(user);
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});

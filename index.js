import express from 'express';
import { NodeSSH } from 'node-ssh';


import { UserModel } from './module/usermodule.js';
import { connectDB } from './db/db.js';
import axios from 'axios';
import multer from 'multer';

const app = express();
app.use(express.json())
const ssh = new NodeSSH();
connectDB()

const SSH_CONFIG = {
  host: '172.23.7.198',
  username: 'vasanth',
  password: 'vasanth', 
};

const CLIENT_URL='http://172.23.7.198:5000'

const REPO_URL = 'https://github.com/itsmegithup/newone.git';
const TARGET_DIR = '/mnt/c/deploy-app';

app.get('/deploy', async (req, res) => {
  try {
    // connect SSH
    await ssh.connect(SSH_CONFIG);

    // run commands on server
    const result = await ssh.execCommand(`
      if [ -d "${TARGET_DIR}" ]; then
        cd ${TARGET_DIR} && git pull
      else
        git clone ${REPO_URL} ${TARGET_DIR}
      fi
    `);
    res.json({
      success: true,
      stdout: result.stdout,
      stderr: result.stderr,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});


app.post("/user", async (req, res) => {
  try {
    console.log(req.body);
    
    const user = await UserModel.create(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/todo", async (req, res) => {
  try {
    console.log(req.body);

    const response = await axios.post(
      `${CLIENT_URL}/todo`, 
      req.body 
    );

    res.status(201).json({
      success: true,
      data: response.data, 
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

const upload = multer({ storage: multer.memoryStorage() });

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // create form data
    const formData = new FormData();
    formData.append("file", req.file.buffer, req.file.originalname);

    // forward to next server
    const response = await axios.post(
      `${CLIENT_URL}/upload`,
      formData,
      {
        headers: formData.getHeaders(),
      }
    );

    res.json({
      success: true,
      data: response.data,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

app.get("/files/:filename", async (req, res) => {
  try {
    const { filename } = req.params;

    const fileUrl = `${CLIENT_URL}/files/${filename}`;

    const response = await axios({
      method: "GET",
      url: fileUrl,
      responseType: "stream", // important
    });

    // forward headers (optional but good)
    res.setHeader("Content-Type", response.headers["content-type"]);

    // pipe file to client
    response.data.pipe(res);

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});
app.get('/',(req,res)=>{
    res.send('hello')
})

app.listen(4000, () => {
  console.log('Working on http://localhost:4000');
});
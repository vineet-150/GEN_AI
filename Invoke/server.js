
import express from 'express';
import { generate } from './app.js';
import cors from 'cors';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Welcome to ChatGPT');
});

app.post('/chat', async (req, res) => {
    try {
        const { message,threadId} = req.body;

        //todo: validate above fields
        if(!message || !threadId){

             res.status(400).json({message:"All field are required"});
             return;


        }

        console.log('Message:', message);

        const result = await generate(message,threadId);

        res.json({ message: result });

    } catch (error) {
        console.error('Error:', error);

        res.status(500).json({
            error: 'Something went wrong'
        });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

import 'dotenv/config';
import app from './src/app.js';
import connectDb from './src/config/database.js';

await connectDb();

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

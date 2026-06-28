require('dotenv').config();
const app = require('./src/app');
const { testConnection } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function startServer() {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📚 Library Management System ready`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  });
}

startServer();

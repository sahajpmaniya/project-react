const mongoose = require('mongoose');
const Product = require('./models/Product');
const Client = require('./models/Client');
require('dotenv').config();

const sampleProducts = [
  {
    name: 'Website Development',
    description: 'Complete website development with responsive design',
    category: 'Development',
    price: 50000,
    unit: 'project',
    inStock: true,
    timesUsed: 5
  },
  {
    name: 'Logo Design',
    description: 'Professional logo design with multiple concepts',
    category: 'Design',
    price: 5000,
    unit: 'piece',
    inStock: true,
    timesUsed: 12
  },
  {
    name: 'SEO Consultation',
    description: 'Search engine optimization consultation and strategy',
    category: 'Marketing',
    price: 2000,
    unit: 'hour',
    inStock: true,
    timesUsed: 8
  },
  {
    name: 'Content Writing',
    description: 'Professional content writing for websites and blogs',
    category: 'Content',
    price: 500,
    unit: 'piece',
    inStock: true,
    timesUsed: 25
  },
  {
    name: 'Mobile App Development',
    description: 'Native mobile app development for iOS and Android',
    category: 'Development',
    price: 75000,
    unit: 'project',
    inStock: true,
    timesUsed: 3
  }
];

const sampleClients = [
  {
    name: 'John Smith',
    email: 'john.smith@example.com',
    phone: '+1-555-0123',
    company: 'Tech Solutions Inc.',
    address: {
      street: '123 Business Ave',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    }
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@startup.com',
    phone: '+1-555-0456',
    company: 'Startup Ventures',
    address: {
      street: '456 Innovation Blvd',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'USA'
    }
  },
  {
    name: 'Michael Brown',
    email: 'michael@retailcorp.com',
    phone: '+1-555-0789',
    company: 'Retail Corp',
    address: {
      street: '789 Commerce St',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'USA'
    }
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await Client.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample products
    const products = await Product.insertMany(sampleProducts);
    console.log(`Inserted ${products.length} products`);

    // Insert sample clients
    const clients = await Client.insertMany(sampleClients);
    console.log(`Inserted ${clients.length} clients`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
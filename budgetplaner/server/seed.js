const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const bcrypt = require("bcryptjs");

// Load models
const User = require("./models/User");
const Expense = require("./models/Expense");
const Committee = require("./models/Committee");

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '.env') });

// Connect to MongoDB
const connectDB = require("./config/db");

// Sample data
const users = [
  {
    name: "Admin User",
    email: "admin@example.com",
    password: "password123",
    role: "admin",
    monthlyIncome: 5000,
    avatar: "https://randomuser.me/api/portraits/men/1.jpg",
  },
  {
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
    role: "user",
    monthlyIncome: 3500,
    avatar: "https://randomuser.me/api/portraits/men/2.jpg",
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "password123",
    role: "user",
    monthlyIncome: 4200,
    avatar: "https://randomuser.me/api/portraits/women/1.jpg",
  },
  {
    name: "Bob Johnson",
    email: "bob@example.com",
    password: "password123",
    role: "user",
    monthlyIncome: 3800,
    avatar: "https://randomuser.me/api/portraits/men/3.jpg",
  },
  {
    name: "Alice Williams",
    email: "alice@example.com",
    password: "password123",
    role: "user",
    monthlyIncome: 4500,
    avatar: "https://randomuser.me/api/portraits/women/2.jpg",
  },
];

// Expense categories
const expenseCategories = [
  "Food",
  "Transportation",
  "Housing",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Education",
  "Shopping",
  "Travel",
  "Miscellaneous",
];

// Committee types
const committeeTypes = ["weekly", "monthly", "yearly"];

// Function to generate random expenses for a user
const generateExpenses = (userId, count = 10) => {
  const expenses = [];
  const currentDate = new Date();
  
  for (let i = 0; i < count; i++) {
    // Generate a random date within the last 3 months
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - Math.floor(Math.random() * 3),
      Math.floor(Math.random() * 28) + 1
    );
    
    expenses.push({
      user: userId,
      amount: Math.floor(Math.random() * 200) + 10, // Random amount between 10 and 210
      category: expenseCategories[Math.floor(Math.random() * expenseCategories.length)],
      date: date,
      note: `Sample expense ${i + 1}`,
    });
  }
  
  return expenses;
};

// Function to create committees
const createCommittees = async (userIds) => {
  const committees = [];
  const currentDate = new Date();
  
  // Create 3 sample committees
  for (let i = 0; i < 3; i++) {
    const type = committeeTypes[i % committeeTypes.length];
    const startDate = new Date();
    const endDate = new Date();
    
    // Set end date based on committee type
    if (type === "weekly") {
      endDate.setDate(startDate.getDate() + 7 * 10); // 10 weeks
    } else if (type === "monthly") {
      endDate.setMonth(startDate.getMonth() + 6); // 6 months
    } else {
      endDate.setFullYear(startDate.getFullYear() + 1); // 1 year
    }
    
    // Create committee members
    const members = userIds.map(userId => ({
      user: userId,
      hasContributed: Math.random() > 0.5, // Randomly set contribution status
    }));
    
    // Create committee messages
    const messages = [];
    for (let j = 0; j < 5; j++) {
      messages.push({
        sender: userIds[Math.floor(Math.random() * userIds.length)],
        text: `This is message ${j + 1} in the committee chat.`,
        timestamp: new Date(currentDate - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)), // Random time in the last week
      });
    }
    
    committees.push({
      name: `Sample Committee ${i + 1}`,
      type: type,
      amount: (i + 1) * 500, // 500, 1000, 1500
      startDate: startDate,
      endDate: endDate,
      status: ["pending", "active", "completed"][i % 3],
      creator: userIds[0], // First user is the creator
      members: members,
      messages: messages,
    });
  }
  
  return committees;
};

// Seed data function
const seedData = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Clear existing data
    await User.deleteMany({});
    await Expense.deleteMany({});
    await Committee.deleteMany({});
    
    console.log("Database cleared");
    
    // Create users
    const createdUsers = [];
    for (const user of users) {
      const newUser = new User(user);
      await newUser.save();
      createdUsers.push(newUser);
    }
    
    console.log(`${createdUsers.length} users created`);
    
    // Create expenses for each user
    const userIds = createdUsers.map(user => user._id);
    let expensesCount = 0;
    
    for (const userId of userIds) {
      const userExpenses = generateExpenses(userId);
      await Expense.insertMany(userExpenses);
      expensesCount += userExpenses.length;
    }
    
    console.log(`${expensesCount} expenses created`);
    
    // Create committees
    const committees = await createCommittees(userIds);
    await Committee.insertMany(committees);
    
    console.log(`${committees.length} committees created`);
    
    console.log("Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

// Run the seed function
seedData();

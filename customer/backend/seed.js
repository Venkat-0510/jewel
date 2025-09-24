// Data Seeding Script for Customer Backend

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import Branch from './models/Branch.js';
import Rate from './models/Rate.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jewelry_showroom';

// Sample products data
const sampleProducts = [
    {
        name: "Elegant Gold Ring",
        sku: "GR001",
        category: "Rings",
        collections: ["Wedding", "Daily Wear"],
        tags: ["elegant", "traditional", "gold"],
        metalType: "Gold",
        stoneType: "Diamond",
        purity: "22K",
        weight: 3.5,
        size: "7",
        makingCharges: 2500,
        price: 45000,
        description: "A beautiful gold ring with diamond setting, perfect for special occasions.",
        images: [
            { url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400", alt: "Elegant Gold Ring" }
        ]
    },
    {
        name: "Pearl Necklace Set",
        sku: "NS002",
        category: "Necklaces",
        collections: ["Wedding", "Festive Offers"],
        tags: ["pearl", "elegant", "traditional"],
        metalType: "Gold",
        stoneType: "None",
        purity: "18K",
        weight: 8.2,
        makingCharges: 3500,
        price: 75000,
        description: "Classic pearl necklace set with matching earrings, perfect for weddings.",
        images: [
            { url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400", alt: "Pearl Necklace Set" }
        ]
    },
    {
        name: "Diamond Earrings",
        sku: "ER003",
        category: "Earrings",
        collections: ["Diamond Specials"],
        tags: ["diamond", "sparkling", "modern"],
        metalType: "Gold",
        stoneType: "Diamond",
        purity: "18K",
        weight: 2.1,
        makingCharges: 1800,
        price: 32000,
        description: "Stunning diamond earrings that catch the light beautifully.",
        images: [
            { url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400", alt: "Diamond Earrings" }
        ]
    },
    {
        name: "Silver Bangles Set",
        sku: "BS004",
        category: "Bangles",
        collections: ["Daily Wear"],
        tags: ["silver", "traditional", "daily wear"],
        metalType: "Silver",
        stoneType: "None",
        purity: "92.5%",
        weight: 45.0,
        makingCharges: 800,
        price: 8500,
        description: "Set of traditional silver bangles, perfect for daily wear.",
        images: [
            { url: "https://images.unsplash.com/photo-1617038260317-02b558e5a5f8?w=400", alt: "Silver Bangles Set" }
        ]
    },
    {
        name: "Platinum Wedding Ring",
        sku: "WR005",
        category: "Rings",
        collections: ["Wedding"],
        tags: ["platinum", "wedding", "premium"],
        metalType: "Platinum",
        stoneType: "Diamond",
        purity: "95%",
        weight: 4.2,
        makingCharges: 4200,
        price: 125000,
        description: "Premium platinum wedding ring with diamond setting.",
        images: [
            { url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400", alt: "Platinum Wedding Ring" }
        ]
    },
    {
        name: "Gold Chain Necklace",
        sku: "CN006",
        category: "Necklaces",
        collections: ["Daily Wear"],
        tags: ["gold", "chain", "simple"],
        metalType: "Gold",
        stoneType: "None",
        purity: "22K",
        weight: 12.5,
        makingCharges: 1500,
        price: 28000,
        description: "Simple and elegant gold chain necklace.",
        images: [
            { url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400", alt: "Gold Chain Necklace" }
        ]
    },
    {
        name: "Emerald Bracelet",
        sku: "BR007",
        category: "Bracelets",
        collections: ["Festive Offers"],
        tags: ["emerald", "green", "festive"],
        metalType: "Gold",
        stoneType: "Emerald",
        purity: "18K",
        weight: 6.8,
        makingCharges: 2200,
        price: 55000,
        description: "Beautiful emerald bracelet with gold setting.",
        images: [
            { url: "https://images.unsplash.com/photo-1617038260317-02b558e5a5f8?w=400", alt: "Emerald Bracelet" }
        ]
    },
    {
        name: "Ruby Earrings",
        sku: "ER008",
        category: "Earrings",
        collections: ["Diamond Specials"],
        tags: ["ruby", "red", "precious"],
        metalType: "Gold",
        stoneType: "Ruby",
        purity: "18K",
        weight: 1.8,
        makingCharges: 1600,
        price: 42000,
        description: "Stunning ruby earrings with gold setting.",
        images: [
            { url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400", alt: "Ruby Earrings" }
        ]
    }
];

// Sample branches data
const sampleBranches = [
    {
        name: "JEWEL Main Showroom",
        address: "123 MG Road, Bangalore, Karnataka 560001",
        phone: "+91-80-12345678",
        email: "main@jewel.com",
        location: {
            lat: 12.9716,
            lng: 77.5946
        },
        hours: "9:00 AM - 8:00 PM",
        description: "Our flagship showroom in the heart of Bangalore"
    },
    {
        name: "JEWEL Delhi Branch",
        address: "456 Connaught Place, New Delhi, Delhi 110001",
        phone: "+91-11-98765432",
        email: "delhi@jewel.com",
        location: {
            lat: 28.6139,
            lng: 77.2090
        },
        hours: "10:00 AM - 9:00 PM",
        description: "Premium showroom in Delhi's commercial district"
    },
    {
        name: "JEWEL Mumbai Branch",
        address: "789 Linking Road, Bandra West, Mumbai, Maharashtra 400050",
        phone: "+91-22-87654321",
        email: "mumbai@jewel.com",
        location: {
            lat: 19.0760,
            lng: 72.8777
        },
        hours: "10:00 AM - 9:00 PM",
        description: "Trendy showroom in Mumbai's fashion hub"
    },
    {
        name: "JEWEL Chennai Branch",
        address: "321 T. Nagar, Chennai, Tamil Nadu 600017",
        phone: "+91-44-76543210",
        email: "chennai@jewel.com",
        location: {
            lat: 13.0827,
            lng: 80.2707
        },
        hours: "9:30 AM - 8:30 PM",
        description: "Traditional jewelry showroom in Chennai"
    }
];

// Sample rates data
const sampleRates = [
    {
        goldRate: 5500,
        silverRate: 85,
        notes: "Initial rates for the system"
    }
];

// Connect to database
async function connectDB() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
}

// Clear existing data
async function clearData() {
    try {
        await Product.deleteMany({});
        await Branch.deleteMany({});
        await Rate.deleteMany({});
        console.log('✅ Cleared existing data');
    } catch (error) {
        console.error('❌ Error clearing data:', error);
    }
}

// Seed products
async function seedProducts() {
    try {
        await Product.insertMany(sampleProducts);
        console.log(`✅ Seeded ${sampleProducts.length} products`);
    } catch (error) {
        console.error('❌ Error seeding products:', error);
    }
}

// Seed branches
async function seedBranches() {
    try {
        await Branch.insertMany(sampleBranches);
        console.log(`✅ Seeded ${sampleBranches.length} branches`);
    } catch (error) {
        console.error('❌ Error seeding branches:', error);
    }
}

// Seed rates
async function seedRates() {
    try {
        await Rate.insertMany(sampleRates);
        console.log(`✅ Seeded ${sampleRates.length} rate entries`);
    } catch (error) {
        console.error('❌ Error seeding rates:', error);
    }
}

// Main seeding function
async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');
        
        await connectDB();
        await clearData();
        await seedProducts();
        await seedBranches();
        await seedRates();
        
        console.log('🎉 Database seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - Products: ${sampleProducts.length}`);
        console.log(`   - Branches: ${sampleBranches.length}`);
        console.log(`   - Rate entries: ${sampleRates.length}`);
        
    } catch (error) {
        console.error('❌ Seeding failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
        process.exit(0);
    }
}

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    seedDatabase();
}

export { seedDatabase, sampleProducts, sampleBranches, sampleRates };

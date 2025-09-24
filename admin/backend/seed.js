// Data Seeding Script for Admin Backend

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import Product from './models/Product.js';
import Branch from './models/Branch.js';
import Rate from './models/Rate.js';
import Admin from './models/Admin.js';
import Booking from './models/Booking.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jewelry_showroom';

// Sample admin data
const sampleAdmins = [
    {
        username: 'admin',
        password: 'admin123',
        role: 'admin'
    },
    {
        username: 'manager',
        password: 'manager123',
        role: 'manager'
    }
];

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
        ],
        status: "active"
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
        ],
        status: "active"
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
        ],
        status: "active"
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
        ],
        status: "active"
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
        ],
        status: "active"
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

// Sample bookings data
const sampleBookings = [
    {
        name: "Priya Sharma",
        phone: "9876543210",
        email: "priya@example.com",
        preferredDateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        store: null, // Will be set after branches are created
        product: null, // Will be set after products are created
        message: "Interested in wedding jewelry collection",
        status: "pending"
    },
    {
        name: "Rajesh Kumar",
        phone: "8765432109",
        email: "rajesh@example.com",
        preferredDateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        store: null, // Will be set after branches are created
        product: null, // Will be set after products are created
        message: "Looking for diamond earrings",
        status: "confirmed"
    },
    {
        name: "Anita Singh",
        phone: "7654321098",
        email: "anita@example.com",
        preferredDateTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
        store: null, // Will be set after branches are created
        product: null, // Will be set after products are created
        message: "Need to see pearl necklace sets",
        status: "pending"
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
        await Admin.deleteMany({});
        await Booking.deleteMany({});
        console.log('✅ Cleared existing data');
    } catch (error) {
        console.error('❌ Error clearing data:', error);
    }
}

// Hash passwords for admins
async function hashPasswords(admins) {
    for (let admin of admins) {
        admin.passwordHash = await bcrypt.hash(admin.password, 10);
        delete admin.password; // Remove the plain password field
    }
    return admins;
}

// Seed admins
async function seedAdmins() {
    try {
        const hashedAdmins = await hashPasswords(sampleAdmins);
        await Admin.insertMany(hashedAdmins);
        console.log(`✅ Seeded ${sampleAdmins.length} admins`);
    } catch (error) {
        console.error('❌ Error seeding admins:', error);
    }
}

// Seed products
async function seedProducts() {
    try {
        const products = await Product.insertMany(sampleProducts);
        console.log(`✅ Seeded ${sampleProducts.length} products`);
        return products;
    } catch (error) {
        console.error('❌ Error seeding products:', error);
        return [];
    }
}

// Seed branches
async function seedBranches() {
    try {
        const branches = await Branch.insertMany(sampleBranches);
        console.log(`✅ Seeded ${sampleBranches.length} branches`);
        return branches;
    } catch (error) {
        console.error('❌ Error seeding branches:', error);
        return [];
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

// Seed bookings
async function seedBookings(products, branches) {
    try {
        if (products.length === 0 || branches.length === 0) {
            console.log('⚠️ Skipping bookings - no products or branches available');
            return;
        }

        const bookingsWithReferences = sampleBookings.map(booking => ({
            ...booking,
            store: branches[Math.floor(Math.random() * branches.length)]._id,
            product: products[Math.floor(Math.random() * products.length)]._id
        }));

        await Booking.insertMany(bookingsWithReferences);
        console.log(`✅ Seeded ${sampleBookings.length} bookings`);
    } catch (error) {
        console.error('❌ Error seeding bookings:', error);
    }
}

// Main seeding function
async function seedDatabase() {
    try {
        console.log('🌱 Starting admin database seeding...');
        
        await connectDB();
        await clearData();
        
        await seedAdmins();
        const products = await seedProducts();
        const branches = await seedBranches();
        await seedRates();
        await seedBookings(products, branches);
        
        console.log('🎉 Admin database seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - Admins: ${sampleAdmins.length}`);
        console.log(`   - Products: ${sampleProducts.length}`);
        console.log(`   - Branches: ${sampleBranches.length}`);
        console.log(`   - Rate entries: ${sampleRates.length}`);
        console.log(`   - Bookings: ${sampleBookings.length}`);
        console.log('\n🔑 Admin Credentials:');
        console.log('   - Username: admin, Password: admin123');
        console.log('   - Username: manager, Password: manager123');
        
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

export { seedDatabase, sampleAdmins, sampleProducts, sampleBranches, sampleRates, sampleBookings };

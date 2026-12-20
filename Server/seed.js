const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Category = require("./models/categoryModel");

// 1. Load env variables
dotenv.config();

// The default categories available to service providers.
const rawCategories = [
  { 
    name: "Plumbing", 
    image: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Cleaning", 
    image: "https://images.unsplash.com/photo-1581578731117-104f2a863a30?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Electrical", 
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Painting", 
    image: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Moving", 
    image: "https://images.unsplash.com/photo-1603732551681-2e91159b9dc2?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Landscaping", 
    image: "https://images.unsplash.com/photo-1558904541-efa843a96f01?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Carpentry", 
    image: "https://images.unsplash.com/photo-1611021061285-19a87d55f147?q=80&w=1000&auto=format&fit=crop" 
  },
  { 
    name: "Appliance Repair", 
    image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=1000&auto=format&fit=crop" 
  },
  { name: "Tractor Repair & Servicing" },
  { name: "Borewell Drilling & Repair" },
  { name: "Motor Pump Repair" },
  { name: "Submersible Pump Installation" },
  { name: "Solar Panel Installation" },
  { name: "Inverter & Battery Services" },
  { name: "Water Tank Installation" },
  { name: "Water Purifier Services" },
  { name: "Septic Tank Cleaning" },
  { name: "Drainage & Sewer Cleaning" },
  { name: "Roof Repair & Construction" },
  { name: "House Construction" },
  { name: "Masonry & Brickwork" },
  { name: "Tile & Flooring Work" },
  { name: "Bathroom Construction" },
  { name: "Kitchen Construction" },
  { name: "Welding & Fabrication" },
  { name: "Iron Gate & Grill Work" },
  { name: "Hand Pump Repair" },
  { name: "Agricultural Equipment Repair" }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to database for seeding.");

    const categoriesWithSlugs = rawCategories.map((cat) => ({
      ...cat,
      slug: cat.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    }));

    await Category.bulkWrite(
      categoriesWithSlugs.map((category) => ({
        updateOne: {
          filter: { name: category.name },
          update: { $setOnInsert: category },
          upsert: true,
        },
      }))
    );
    console.log("Default categories are available.");
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

importData();
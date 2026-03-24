import { stitch } from "@google/stitch-sdk";
import 'dotenv/config';

async function runDemo() {
  console.log("==========================================");
  console.log("🚀 Testing Google Stitch SDK Integration");
  console.log("==========================================\n");
  
  // Verify API Key exists
  if (!process.env.STITCH_API_KEY || process.env.STITCH_API_KEY.includes('your_api_key')) {
    console.error("❌ ERROR: Missing STITCH_API_KEY!");
    console.error("Please get your API key from https://stitch.withgoogle.com/settings");
    console.error("and add it to your .env file as STITCH_API_KEY=...\n");
    process.exit(1);
  }

  try {
    console.log("1. Creating a new Stitch Project...");
    const project = await stitch.createProject("WildCamp Demo");
    console.log(`   ✅ Success! Project ID: ${project.projectId}\n`);
    
    const prompt = "A beautiful pricing card for a 'Glamping Weekend' package. Include a featured image, a price of $199/night, bullet points for included meals, and a vibrant Book Now button.";
    console.log(`2. Generating a UI screen from prompt:`);
    console.log(`   "${prompt}"\n`);
    
    // Generate UI
    console.log("   (This usually takes 10-20 seconds to design and code...)");
    const screen = await project.generate(prompt);
    
    // Retrieve URLs
    const htmlUrl = await screen.getHtml();
    const screenshotUrl = await screen.getImage();
    
    console.log(`   ✅ User Interface Generated Successfully!\n`);
    console.log("==========================================");
    console.log(`🌐 Download HTML Code: \n${htmlUrl}\n`);
    console.log(`🖼️  Preview Screenshot: \n${screenshotUrl}`);
    console.log("==========================================\n");
    
  } catch (error) {
    console.error("❌ Stitch API Error:", error.message);
    if (error.code) console.error(`Error Code: ${error.code}`);
  }
}

runDemo();

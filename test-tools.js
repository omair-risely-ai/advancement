// Test if advancement tools can be loaded
async function testTools() {
  try {
    console.log('Loading advancement tools...');
    const { advancementTools } = await import('./lib/tools/index.ts');
    console.log('Success! Tools loaded:', Object.keys(advancementTools));
    console.log('Total tools:', Object.keys(advancementTools).length);

    // Test if each tool is valid
    for (const [name, tool] of Object.entries(advancementTools)) {
      console.log(`\nTool: ${name}`);
      console.log('  - Has execute:', typeof tool?.execute === 'function');
      console.log('  - Has description:', typeof tool?.description);
      console.log('  - Has parameters:', tool?.parameters !== undefined);
    }
  } catch (error) {
    console.error('Error loading tools:', error);
    console.error('Stack:', error.stack);
  }
}

testTools();

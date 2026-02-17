async function testAdvancement() {
  const response = await fetch('http://localhost:3001/api/chat/advancement', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [
        {
          role: 'user',
          content: 'Give me a complete profile for Michael Thompson'
        }
      ]
    })
  });

  console.log('Status:', response.status);
  console.log('Headers:', Object.fromEntries(response.headers.entries()));

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let fullResponse = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    fullResponse += chunk;
    console.log('Chunk:', chunk);
  }

  console.log('\n\nFull Response:\n', fullResponse);
}

testAdvancement().catch(console.error);

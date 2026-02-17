export const handler = async (event: unknown) => {
  console.log("Hello World!");
  console.log("Event:", JSON.stringify(event, null, 2));

  return {
    statusCode: 200,
    body: "Hello World!",
  };
};

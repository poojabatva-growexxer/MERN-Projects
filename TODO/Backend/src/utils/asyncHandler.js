// asyncHandler wraps async route handlers so you don't need try/catch in every controller.
// Any error thrown inside will be automatically forwarded to Express's error middleware.

// Usage:
//   const myController = asyncHandler(async (req, res) => {
//     const data = await SomeModel.find();
//     res.json(new ApiResponse(200, data));
//   });

const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch(next);
    //                                                      
    // If the async function throws, next(error) is called,
    // which sends the error to our global error middleware.
  };
};

export { asyncHandler };
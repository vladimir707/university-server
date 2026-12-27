const { isValidAge } = require("./userValidation");

test("should return true for a positive integer", () => {
   
    expect(isValidAge(24)).toBe(true);
});
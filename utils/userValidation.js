function isValidAge(age) {

    if (age !== undefined) {
        if (typeof age !== "number" && typeof age !== "string") {
            return false;
        }
        const ageNumber = Number(age);
        if (!Number.isInteger(ageNumber) || ageNumber <= 0) {
            return false;
        }
        return true;
    }
    return false;
}

   
module.exports = { isValidAge };
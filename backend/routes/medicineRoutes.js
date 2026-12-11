const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  createMedicine, getMedicines, updateMedicine, deleteMedicine,
} = require("../controllers/medicineController");

router.use(protect, authorize("patient")); // caregiver access comes in step 2B

router.route("/").post(createMedicine).get(getMedicines);
router.route("/:id").put(updateMedicine).delete(deleteMedicine);

module.exports = router;
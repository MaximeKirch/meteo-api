import express from 'express';
import measureController from '../controllers/measure.controller.js';

const router = express.Router();

router.post('/', measureController.createMeasurement);
router.get('/latest', measureController.getLatest);
router.get('/', measureController.getHistory);

export default router;

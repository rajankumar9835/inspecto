import { Router } from 'express'
import { analyzeImage } from '../controllers/analyzeImage.js'

const router = Router()
router.post('/inspect', analyzeImage)
export default router